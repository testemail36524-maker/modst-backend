import db from '../models/index.js';

const Setting = db.setting;

const getPublicSettings = async (_req, res) => {
  try {
    const settings = await Setting.find({ isPublic: true }).sort({ key: 1 });
    return res.json({ success: true, data: settings });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to load public settings.' });
  }
};

const getAllSettings = async (_req, res) => {
  try {
    const settings = await Setting.find({}).sort({ key: 1 });
    return res.json({ success: true, data: settings });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to load settings.' });
  }
};

const createSetting = async (req, res) => {
  try {
    const created = await Setting.create(req.body);
    return res.status(201).json({ success: true, message: 'Setting created', data: created });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: 'Setting key already exists.' });
    return res.status(400).json({ success: false, message: error.message });
  }
};

const updateSettingById = async (req, res) => {
  try {
    const patch = {};
    if (req.body.key !== undefined) patch.key = req.body.key;
    if (req.body.value !== undefined) patch.value = req.body.value;
    if (req.body.group !== undefined) patch.group = req.body.group;
    if (req.body.isPublic !== undefined) patch.isPublic = req.body.isPublic;

    const updated = await Setting.findByIdAndUpdate(req.params.id, { $set: patch }, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ success: false, message: 'Setting not found.' });
    return res.json({ success: true, message: 'Setting updated', data: updated });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const upsertSettingByKey = async (req, res) => {
  try {
    const patch = {};
    if (req.body.value !== undefined) patch.value = req.body.value;
    if (req.body.group !== undefined) patch.group = req.body.group;
    if (req.body.isPublic !== undefined) patch.isPublic = req.body.isPublic;

    const updated = await Setting.findOneAndUpdate(
      { key: req.params.key },
      { $set: patch, $setOnInsert: { key: req.params.key } },
      { new: true, upsert: true, runValidators: true }
    );
    return res.json({ success: true, message: 'Setting saved', data: updated });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const deleteSetting = async (req, res) => {
  try {
    const removed = await Setting.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ success: false, message: 'Setting not found.' });
    return res.json({ success: true, message: 'Setting deleted' });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to delete setting.' });
  }
};

export default { getPublicSettings, getAllSettings, createSetting, updateSettingById, upsertSettingByKey, deleteSetting };
