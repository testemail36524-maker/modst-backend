import db from '../models/index.js';

const Video = db.video;

const getVideos = async (req, res) => {
  try {
    const filter = req.query.admin === 'true' ? {} : { isPublished: true };
    const items = await Video.find(filter).populate('product', 'name slug').sort({ sortOrder: 1, createdAt: -1 });
    return res.json({ success: true, data: items });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to load videos.' });
  }
};

const createVideo = async (req, res) => {
  try {
    const created = await Video.create(req.body);
    return res.status(201).json({ success: true, message: 'Video created', data: created });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const updateVideo = async (req, res) => {
  try {
    const updated = await Video.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: 'Video not found.' });
    return res.json({ success: true, message: 'Video updated', data: updated });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const deleteVideo = async (req, res) => {
  try {
    const removed = await Video.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ success: false, message: 'Video not found.' });
    return res.json({ success: true, message: 'Video removed' });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to delete video.' });
  }
};

export default { getVideos, createVideo, updateVideo, deleteVideo };
