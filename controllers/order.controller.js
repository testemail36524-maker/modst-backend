import db from '../models/index.js';
import { calculateOrderTotals, reserveOrderStock, restoreOrderStock } from '../utils/orderCalculator.js';
import { generateOrderNumber, generateInvoiceNumber } from '../utils/helpers.js';
import { sendOrderConfirmationEmail, sendOrderStatusEmail } from '../utils/notificationService.js';

const Order = db.order;

const createOrder = async (req, res) => {
  try {
    const { orderItems, shippingAddress, paymentMethod = 'COD', discountAmount = 0, notes = '' } = req.body;

    // Server-side price, weight, fragile & shipping calculation (never trust frontend totals)
    const { subtotal, shippingAmount, fragileFee, discountAmount: safeDiscount, total, dbOrderItems } =
      await calculateOrderTotals(orderItems, shippingAddress, discountAmount);

    const orderNumber = generateOrderNumber();
    const invoiceNumber = await generateInvoiceNumber(Order);

    const order = await Order.create({
      orderNumber,
      invoiceNumber,
      invoiceDate: new Date(),
      user: req.userId || null,
      orderItems: dbOrderItems,
      shippingAddress,
      paymentMethod,
      paymentStatus: 'pending',
      paymentSource: req.user?.isAdminRole?.() ? 'admin' : 'cod',
      status: 'pending',
      subtotal,
      shippingAmount,
      fragileFee,
      discountAmount: safeDiscount,
      total,
      notes,
    });

    // Atomically decrement product stock & record inventory movements
    try {
      await reserveOrderStock(dbOrderItems, order._id, req.userId || null);
    } catch (stockErr) {
      await Order.findByIdAndDelete(order._id);
      return res.status(stockErr.status || 409).json({ success: false, message: stockErr.message });
    }

    sendOrderConfirmationEmail(order).catch((e) => console.warn('[Order] Email notify skipped:', e.message));

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: order,
    });
  } catch (error) {
    return res.status(error.status || 400).json({ success: false, message: error.message });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.userId }).sort({ createdAt: -1 }).limit(100);
    return res.json({ success: true, data: orders });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to load your orders.' });
  }
};

const getOrders = async (req, res) => {
  try {
    const isAll = req.query.all === 'true';
    const pageSize = isAll ? 0 : Math.min(Number(req.query.limit) || 50, 250);
    const page = Math.max(1, Number(req.query.page) || 1);

    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;

    const total = await Order.countDocuments(filter);
    let query = Order.find(filter)
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });

    if (!isAll) query = query.limit(pageSize).skip(pageSize * (page - 1));
    const orders = await query;

    return res.json({
      success: true,
      data: orders,
      pagination: { page, pages: isAll ? 1 : Math.ceil(total / pageSize), total },
    });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to load orders.' });
  }
};

const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email phone');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    const isAdmin = req.user?.isAdminRole?.();
    const isOwner = order.user && String(order.user._id) === String(req.userId);
    if (!isAdmin && !isOwner) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order.' });
    }

    return res.json({ success: true, data: order });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to fetch order.' });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    const oldStatus = order.status;
    const { status, paymentStatus, trackingNumber, carrier, estimatedDelivery, notes, shippingAddress } = req.body;

    if (status) {
      order.status = status;
      if (status === 'delivered') {
        order.isDelivered = true;
        order.deliveredAt = new Date();
      }
      if ((status === 'cancelled' || status === 'refunded') && !order.stockRestored) {
        await restoreOrderStock(order, req.userId);
      }
    }

    if (paymentStatus) {
      order.paymentStatus = paymentStatus;
      if (paymentStatus === 'paid' && !order.isPaid) {
        order.isPaid = true;
        order.paidAt = new Date();
      }
    }

    if (trackingNumber !== undefined) order.trackingNumber = trackingNumber;
    if (carrier !== undefined) order.carrier = carrier;
    if (estimatedDelivery !== undefined) order.estimatedDelivery = estimatedDelivery;
    if (notes !== undefined) order.notes = notes;
    if (shippingAddress) order.shippingAddress = { ...order.shippingAddress.toObject(), ...shippingAddress };

    const updated = await order.save();

    if (status && status !== oldStatus && ['confirmed', 'shipped', 'delivered', 'cancelled'].includes(status)) {
      sendOrderStatusEmail(updated, status.toUpperCase()).catch(() => {});
    }

    return res.json({ success: true, message: 'Order updated successfully', data: updated });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    order.status = 'cancelled';
    await restoreOrderStock(order, req.userId);
    await order.save();

    return res.json({ success: true, message: 'Order cancelled and stock restored.', data: order });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to cancel order.' });
  }
};

export default { createOrder, getMyOrders, getOrders, getOrderById, updateOrderStatus, cancelOrder };
