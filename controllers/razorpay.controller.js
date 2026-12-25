import Razorpay from 'razorpay';
import crypto from 'crypto';
import db from '../models/index.js';
import { calculateOrderTotals, reserveOrderStock } from '../utils/orderCalculator.js';
import { generateOrderNumber, generateInvoiceNumber } from '../utils/helpers.js';
import { sendOrderConfirmationEmail } from '../utils/notificationService.js';
import { timingSafeHexEqual } from '../middlewares/security.js';

const Order = db.order;

const getRazorpayInstance = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw Object.assign(new Error('Razorpay API keys are not configured.'), { status: 503 });
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
};

const getRazorpayKey = (_req, res) => {
  return res.json({
    success: true,
    configured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
    data: process.env.RAZORPAY_KEY_ID || '',
  });
};

const createOrder = async (req, res) => {
  try {
    const { cartItems, shippingDetails, currency = 'INR' } = req.body;
    const { subtotal, shippingAmount, fragileFee, total } = await calculateOrderTotals(cartItems, shippingDetails);

    if (total <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid calculated order amount.' });
    }

    const razorpay = getRazorpayInstance();
    const rzpOrder = await razorpay.orders.create({
      amount: Math.round(total * 100),
      currency,
      receipt: `modst_${Date.now()}`,
      notes: {
        customerEmail: shippingDetails?.email || '',
        customerName: shippingDetails?.name || '',
      },
    });

    return res.json({
      success: true,
      message: 'Razorpay order created successfully',
      data: rzpOrder,
      breakdown: { subtotal, shippingAmount, fragileFee, total },
    });
  } catch (error) {
    return res.status(error.status || 500).json({ success: false, message: error.message });
  }
};

const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, cartItems, shippingDetails, notes = '' } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Missing Razorpay payment fields.' });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return res.status(503).json({ success: false, message: 'Razorpay secret not configured.' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (!timingSafeHexEqual(expectedSignature, razorpay_signature)) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature.' });
    }

    // Idempotency check if webhook already saved it
    const existing = await Order.findOne({ razorpayOrderId: razorpay_order_id });
    if (existing) {
      return res.json({ success: true, message: 'Payment already verified', data: existing });
    }

    const { subtotal, shippingAmount, fragileFee, total, dbOrderItems } = await calculateOrderTotals(
      cartItems,
      shippingDetails
    );

    const orderNumber = generateOrderNumber();
    const invoiceNumber = await generateInvoiceNumber(Order);

    const order = await Order.create({
      orderNumber,
      invoiceNumber,
      invoiceDate: new Date(),
      user: req.userId || null,
      orderItems: dbOrderItems,
      shippingAddress: shippingDetails,
      paymentMethod: 'Razorpay',
      paymentStatus: 'paid',
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      paymentSource: 'frontend_verify',
      subtotal,
      shippingAmount,
      fragileFee,
      total,
      isPaid: true,
      paidAt: new Date(),
      status: 'confirmed',
      notes: String(notes || ''),
    });

    await reserveOrderStock(dbOrderItems, order._id, req.userId || null).catch((err) =>
      console.error('[Razorpay] Post-payment stock reservation warning:', err.message)
    );

    sendOrderConfirmationEmail(order).catch(() => {});

    return res.json({
      success: true,
      message: 'Payment verified and order created successfully',
      data: order,
    });
  } catch (error) {
    return res.status(error.status || 500).json({ success: false, message: error.message });
  }
};

export default { getRazorpayKey, createOrder, verifyPayment };
