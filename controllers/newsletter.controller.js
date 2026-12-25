import db from '../models/index.js';

const Newsletter = db.newsletter;

const subscribe = async (req, res) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const entry = await Newsletter.findOneAndUpdate(
      { email },
      { email, isSubscribed: true },
      { upsert: true, new: true }
    );
    return res.status(201).json({ success: true, message: 'Subscribed successfully', data: entry });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const getSubscribers = async (_req, res) => {
  try {
    const items = await Newsletter.find({}).sort({ createdAt: -1 }).limit(500);
    return res.json({ success: true, data: items });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to load subscribers.' });
  }
};

const deleteSubscriber = async (req, res) => {
  try {
    const removed = await Newsletter.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ success: false, message: 'Subscriber not found.' });
    return res.json({ success: true, message: 'Subscriber removed' });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to remove subscriber.' });
  }
};

export default { subscribe, getSubscribers, deleteSubscriber };
