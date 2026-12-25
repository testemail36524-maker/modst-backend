import db from '../models/index.js';

const HomepageSection = db.homepageSection;

const getHomepageSections = async (req, res) => {
  try {
    const filter = req.query.admin === 'true' ? {} : { isPublished: true };
    const sections = await HomepageSection.find(filter).sort({ sortOrder: 1, createdAt: 1 });
    return res.json({ success: true, data: sections });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to load homepage sections.' });
  }
};

const createHomepageSection = async (req, res) => {
  try {
    const created = await HomepageSection.create(req.body);
    return res.status(201).json({ success: true, message: 'Section created', data: created });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: 'Section key already exists.' });
    return res.status(400).json({ success: false, message: error.message });
  }
};

const updateHomepageSection = async (req, res) => {
  try {
    const updated = await HomepageSection.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: 'Homepage section not found.' });
    return res.json({ success: true, message: 'Section updated', data: updated });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const deleteHomepageSection = async (req, res) => {
  try {
    const removed = await HomepageSection.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ success: false, message: 'Homepage section not found.' });
    return res.json({ success: true, message: 'Section removed' });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to delete section.' });
  }
};

export default { getHomepageSections, createHomepageSection, updateHomepageSection, deleteHomepageSection };
