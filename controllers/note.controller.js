import db from '../models/index.js';

const BrandNote = db.brandNote;

const getNotes = async (req, res) => {
  try {
    const filter = req.query.admin === 'true' ? {} : { isPublished: true };
    const notes = await BrandNote.find(filter).sort({ sortOrder: 1, createdAt: 1 });
    return res.json({ success: true, data: notes });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to load brand notes.' });
  }
};

const createNote = async (req, res) => {
  try {
    const created = await BrandNote.create(req.body);
    return res.status(201).json({ success: true, message: 'Note created', data: created });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const updateNote = async (req, res) => {
  try {
    const updated = await BrandNote.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: 'Brand note not found.' });
    return res.json({ success: true, message: 'Note updated', data: updated });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const deleteNote = async (req, res) => {
  try {
    const removed = await BrandNote.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ success: false, message: 'Brand note not found.' });
    return res.json({ success: true, message: 'Note removed' });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to delete note.' });
  }
};

export default { getNotes, createNote, updateNote, deleteNote };
