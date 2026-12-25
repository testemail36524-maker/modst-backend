import db from '../models/index.js';

const Banner = db.banner;

const getBanners = async (req, res) => {
  try {
    const filter = req.query.admin === 'true' ? {} : { isActive: true };
    const items = await Banner.find(filter).sort({ sortOrder: 1, createdAt: -1 });
    return res.json({ success: true, data: items });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to load banners.' });
  }
};

const createBanner = async (req, res) => {
  try {
    const created = await Banner.create(req.body);
    return res.status(201).json({ success: true, message: 'Banner created', data: created });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const updateBanner = async (req, res) => {
  try {
    const updated = await Banner.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: 'Banner not found.' });
    return res.json({ success: true, message: 'Banner updated', data: updated });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const deleteBanner = async (req, res) => {
  try {
    const removed = await Banner.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ success: false, message: 'Banner not found.' });
    return res.json({ success: true, message: 'Banner removed' });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to delete banner.' });
  }
};

export default { getBanners, createBanner, updateBanner, deleteBanner };
