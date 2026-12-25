import db from '../models/index.js';
import { slugify } from '../utils/helpers.js';

const Collection = db.collection;

const createCollection = async (req, res) => {
  try {
    const payload = { ...req.body, slug: req.body.slug ? slugify(req.body.slug) : slugify(req.body.name) };
    const created = await Collection.create(payload);
    return res.status(201).json({ success: true, message: 'Collection created', data: created });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const getCollections = async (_req, res) => {
  try {
    const items = await Collection.find({}).sort({ sortOrder: 1, createdAt: -1 });
    return res.json({ success: true, data: items });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to fetch collections.' });
  }
};

const updateCollection = async (req, res) => {
  try {
    const payload = { ...req.body };
    if (payload.name && !payload.slug) payload.slug = slugify(payload.name);
    const updated = await Collection.findByIdAndUpdate(req.params.id, { $set: payload }, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: 'Collection not found.' });
    return res.json({ success: true, message: 'Collection updated', data: updated });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const deleteCollection = async (req, res) => {
  try {
    const removed = await Collection.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ success: false, message: 'Collection not found.' });
    return res.json({ success: true, message: 'Collection removed' });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to delete collection.' });
  }
};

export default { createCollection, getCollections, updateCollection, deleteCollection };
