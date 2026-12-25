import crypto from 'crypto';
import Razorpay from 'razorpay';
import db from '../models/index.js';
import { generateOrderNumber, generateInvoiceNumber } from '../utils/helpers.js';
import { timingSafeHexEqual } from '../middlewares/security.js';

const Order = db.order;

const handleWebhook = async (req, res) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return res.status(503).json({ success: false, message: 'Webhook secret not configured.' });
  }

  const signature = req.headers['x-razorpay-signature'];
  if (!signature) {
    return res.status(400).json({ success: false, message: 'Missing webhook signature.' });
  }

  const expected = crypto.createHmac('sha256', webhookSecret).update(req.body).digest('hex');
  if (!timingSafeHexEqual(expected, signature)) {
    return res.status(400).json({ success: false, message: 'Invalid webhook signature.' });
  }

  let event;
  try {
    event = JSON.parse(req.body.toString());
  } catch {
    return res.status(400).json({ success: false, message: 'Invalid JSON body.' });
  }

  if (event.event === 'payment.captured') {
    const payment = event.payload?.payment?.entity;
    if (payment?.order_id) {
      const existing = await Order.findOne({ razorpayOrderId: payment.order_id });
      if (!existing) {
        const amountPaid = (payment.amount || 0) / 100;
        const invoiceNumber = await generateInvoiceNumber(Order).catch(() => undefined);
        await Order.create({
          orderNumber: generateOrderNumber(),
          invoiceNumber,
          invoiceDate: new Date(),
          orderItems: [{ name: 'Captured Payment Order (Reconcile)', quantity: 1, unitPrice: amountPaid, lineTotal: amountPaid }],
          shippingAddress: {
            name: payment.notes?.customerName || 'Webhook Customer',
            email: payment.email || payment.notes?.customerEmail || 'reconcile@modst.in',
            phone: payment.contact || '0000000000',
            address: 'Reconcile via Razorpay Dashboard',
            city: 'Unknown',
            state: 'Unknown',
            postalCode: '000000',
            country: 'India',
          },
          paymentMethod: `Razorpay (${(payment.method || 'online').toUpperCase()})`,
          paymentStatus: 'paid',
          razorpayOrderId: payment.order_id,
          razorpayPaymentId: payment.id,
          razorpaySignature: 'webhook-verified',
          paymentSource: 'webhook',
          subtotal: amountPaid,
          total: amountPaid,
          isPaid: true,
          paidAt: new Date(),
          status: 'confirmed',
        }).catch((err) => console.error('[Webhook] Save failed:', err.message));
      }
    }
  }

  return res.status(200).json({ success: true, message: 'Webhook processed' });
};

const checkOrderStatus = async (req, res) => {
  try {
    const { razorpayOrderId } = req.params;
    const dbOrder = await Order.findOne({ razorpayOrderId });
    if (dbOrder) {
      return res.json({ success: true, status: 'paid', orderInDB: true, orderId: dbOrder._id });
    }

    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return res.status(503).json({ success: false, message: 'Razorpay not configured.' });
    }

    const rzp = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
    const rzpOrder = await rzp.orders.fetch(razorpayOrderId);
    return res.json({
      success: true,
      status: rzpOrder.status,
      orderInDB: false,
      amountPaid: (rzpOrder.amount_paid || 0) / 100,
    });
  } catch {
    return res.status(500).json({ success: false, message: 'Could not check payment status.' });
  }
};

export default { handleWebhook, checkOrderStatus };
