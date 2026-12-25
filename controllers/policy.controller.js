import db from '../models/index.js';

const Policy = db.policy;

const getPolicies = async (req, res) => {
  try {
    const filter = req.query.admin === 'true' ? {} : { isPublished: true };
    const items = await Policy.find(filter).sort({ policyKey: 1 });
    return res.json({ success: true, data: items });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to fetch policies.' });
  }
};

const getPolicyByKey = async (req, res) => {
  try {
    const item = await Policy.findOne({ policyKey: req.params.key.toLowerCase(), isPublished: true });
    if (!item) return res.status(404).json({ success: false, message: 'Policy not found.' });
    return res.json({ success: true, data: item });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to fetch policy.' });
  }
};

const createPolicy = async (req, res) => {
  try {
    const created = await Policy.create(req.body);
    return res.status(201).json({ success: true, message: 'Policy created', data: created });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: 'Policy key already exists.' });
    return res.status(400).json({ success: false, message: error.message });
  }
};

const updatePolicyById = async (req, res) => {
  try {
    const updated = await Policy.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: 'Policy not found.' });
    return res.json({ success: true, message: 'Policy updated', data: updated });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const upsertPolicyByKey = async (req, res) => {
  try {
    const policyKey = req.params.key.toLowerCase();
    const updated = await Policy.findOneAndUpdate(
      { policyKey },
      { $set: { ...req.body, policyKey } },
      { new: true, upsert: true, runValidators: true }
    );
    return res.json({ success: true, message: 'Policy saved', data: updated });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const deletePolicy = async (req, res) => {
  try {
    const removed = await Policy.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ success: false, message: 'Policy not found.' });
    return res.json({ success: true, message: 'Policy deleted' });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to delete policy.' });
  }
};

export default { getPolicies, getPolicyByKey, createPolicy, updatePolicyById, upsertPolicyByKey, deletePolicy };
