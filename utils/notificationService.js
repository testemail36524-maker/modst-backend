import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import { escapeHtml } from './helpers.js';

dotenv.config();

const BRAND_NAME = 'm o d s t';

let transporter = null;
if (process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp-relay.brevo.com',
    port: Number(process.env.SMTP_PORT) || 2525,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    connectionTimeout: 30000,
    greetingTimeout: 30000,
    socketTimeout: 30000,
  });

  transporter.verify((err) => {
    if (err) console.warn('[NotificationService] SMTP warning:', err.message);
    else console.log('[NotificationService] SMTP ready.');
  });
}

/**
 * Sends a transactional or custom email via SMTP (Brevo) or Resend API.
 * All plain text content is HTML-escaped to prevent HTML injection / XSS.
 */
export const sendEmail = async ({ to, subject, html, text }) => {
  const safeHtml = html || `<pre style="font-family:Montserrat,Arial,sans-serif;white-space:pre-wrap;">${escapeHtml(text || '')}</pre>`;
  const fromAddress = process.env.SMTP_FROM || process.env.EMAIL_FROM || 'hello@modst.in';

  if (transporter) {
    const info = await transporter.sendMail({
      from: `"${BRAND_NAME}" <${fromAddress}>`,
      to,
      subject,
      html: safeHtml,
      text: text || undefined,
    });
    return { provider: 'smtp', messageId: info.messageId };
  }

  if (process.env.RESEND_API_KEY) {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress.includes('<') ? fromAddress : `${BRAND_NAME} <${fromAddress}>`,
        to: [to],
        subject,
        html: safeHtml,
      }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.message || 'Resend email delivery failed');
    return { provider: 'resend', ...data };
  }

  throw Object.assign(
    new Error('Email provider is not configured (set SMTP_USER/SMTP_PASS or RESEND_API_KEY).'),
    { status: 503 }
  );
};

/**
 * Sends a WhatsApp message via Meta WhatsApp Cloud API.
 */
export const sendWhatsApp = async ({ to, message }) => {
  const {
    META_WHATSAPP_TOKEN: token,
    META_WHATSAPP_PHONE_NUMBER_ID: phoneId,
    META_GRAPH_VERSION = 'v21.0',
  } = process.env;

  if (!token || !phoneId) {
    throw Object.assign(
      new Error('WhatsApp provider is not configured (set META_WHATSAPP_TOKEN and META_WHATSAPP_PHONE_NUMBER_ID).'),
      { status: 503 }
    );
  }

  const sanitizedPhone = String(to || '').replace(/\D/g, '');
  if (!sanitizedPhone) {
    throw Object.assign(new Error('Valid recipient phone number is required.'), { status: 400 });
  }

  const r = await fetch(`https://graph.facebook.com/${META_GRAPH_VERSION}/${phoneId}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: sanitizedPhone,
      type: 'text',
      text: { preview_url: false, body: String(message || '') },
    }),
  });

  const data = await r.json();
  if (!r.ok) throw new Error(data.error?.message || 'WhatsApp delivery failed');
  return { provider: 'meta_whatsapp', ...data };
};

export const sendOrderConfirmationEmail = async (order) => {
  const to = order?.shippingAddress?.email;
  if (!to) return null;

  const itemsHtml = (order.orderItems || [])
    .map(
      (item) => `
      <tr style="border-bottom:1px solid #eee;">
        <td style="padding:10px 0;">${escapeHtml(item.name)}</td>
        <td style="padding:10px 0;text-align:center;">${Number(item.quantity)}</td>
        <td style="padding:10px 0;text-align:right;">₹${Number(item.lineTotal).toLocaleString('en-IN')}</td>
      </tr>`
    )
    .join('');

  const html = `
    <div style="font-family:Montserrat,Arial,sans-serif;max-width:600px;margin:20px auto;background:#fff;border:1px solid #e2dfd8;border-radius:10px;overflow:hidden;">
      <div style="background:#111;color:#fff;padding:28px;text-align:center;">
        <div style="font-size:22px;letter-spacing:5px;">m o d s t</div>
        <div style="font-size:10px;letter-spacing:1.5px;margin-top:6px;color:#b9d9e9;">ORDER CONFIRMED</div>
      </div>
      <div style="padding:28px;">
        <p>Hello ${escapeHtml(order.shippingAddress.name)},</p>
        <p>Thank you for your order <strong>${escapeHtml(order.orderNumber)}</strong>.</p>
        <table style="width:100%;border-collapse:collapse;font-size:13px;margin:18px 0;">
          <thead>
            <tr style="border-bottom:1px solid #ddd;text-align:left;color:#777;">
              <th style="padding-bottom:8px;">Item</th>
              <th style="padding-bottom:8px;text-align:center;">Qty</th>
              <th style="padding-bottom:8px;text-align:right;">Total</th>
            </tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
        </table>
        <p style="font-size:15px;"><strong>Total: ₹${Number(order.total).toLocaleString('en-IN')}</strong></p>
      </div>
    </div>`;

  return sendEmail({
    to,
    subject: `Order Confirmed — ${order.orderNumber}`,
    html,
  });
};

export const sendOrderStatusEmail = async (order, statusLabel) => {
  const to = order?.shippingAddress?.email;
  if (!to) return null;

  const trackingBlock = order.trackingNumber
    ? `<p>Tracking: <strong>${escapeHtml(order.trackingNumber)}</strong>${order.carrier ? ` (${escapeHtml(order.carrier)})` : ''}</p>`
    : '';

  const html = `
    <div style="font-family:Montserrat,Arial,sans-serif;max-width:600px;margin:20px auto;background:#fff;border:1px solid #e2dfd8;border-radius:10px;overflow:hidden;">
      <div style="background:#111;color:#fff;padding:24px;text-align:center;">
        <div style="font-size:20px;letter-spacing:5px;">m o d s t</div>
      </div>
      <div style="padding:26px;">
        <p>Hello ${escapeHtml(order.shippingAddress.name)},</p>
        <p>Your order <strong>${escapeHtml(order.orderNumber)}</strong> status is now: <strong>${escapeHtml(statusLabel)}</strong>.</p>
        ${trackingBlock}
      </div>
    </div>`;

  return sendEmail({
    to,
    subject: `Order Update (${statusLabel}) — ${order.orderNumber}`,
    html,
  });
};
