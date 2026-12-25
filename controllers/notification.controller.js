import db from '../models/index.js';
import { sendEmail, sendWhatsApp } from '../utils/notificationService.js';

const NotificationLog = db.notificationLog;

const getNotifications = async (_req, res) => {
  try {
    const logs = await NotificationLog.find({})
      .populate('order', 'orderNumber')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(200);
    return res.json({ success: true, data: logs });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to fetch notifications.' });
  }
};

const createDraftNotification = async (req, res) => {
  try {
    const log = await NotificationLog.create({
      ...req.body,
      status: 'draft',
      createdBy: req.userId,
    });
    return res.status(201).json({ success: true, message: 'Draft saved', data: log });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const sendNotification = async (req, res) => {
  try {
    const { channel, recipient, subject, message, templateKey, user, order } = req.body;
    let providerResponse;
    let status = 'sent';

    try {
      if (channel === 'email') {
        providerResponse = await sendEmail({
          to: recipient,
          subject: subject || 'An update from MODST',
          text: message,
        });
      } else {
        providerResponse = await sendWhatsApp({ to: recipient, message });
      }
    } catch (providerErr) {
      status = 'failed';
      await NotificationLog.create({
        channel,
        recipient,
        subject: subject || '',
        message,
        templateKey: templateKey || '',
        user: user || null,
        order: order || null,
        status,
        providerResponse: { error: providerErr.message },
        createdBy: req.userId,
      });
      return res.status(providerErr.status || 502).json({
        success: false,
        message: providerErr.message,
      });
    }

    const log = await NotificationLog.create({
      channel,
      recipient,
      subject: subject || '',
      message,
      templateKey: templateKey || '',
      user: user || null,
      order: order || null,
      status,
      providerResponse,
      createdBy: req.userId,
    });

    return res.status(201).json({ success: true, message: 'Notification sent successfully', data: log });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const deleteNotification = async (req, res) => {
  try {
    const removed = await NotificationLog.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ success: false, message: 'Notification log not found.' });
    return res.json({ success: true, message: 'Notification log deleted' });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to delete notification.' });
  }
};

export default { getNotifications, createDraftNotification, sendNotification, deleteNotification };
