import mongoose from 'mongoose';
import db from '../models/index.js';
import { slugify } from '../utils/helpers.js';
import { deleteMediaByUrl } from '../utils/mediaCleanup.js';

const { category: Category, product: Product } = db;

const createCategory = async (req, res) => {
  try {
    const payload = { ...req.body };
    payload.slug = payload.slug ? slugify(payload.slug) : slugify(payload.name);
    const created = await Category.create(payload);
    return res.status(201).json({ success: true, message: 'Category created successfully', data: created });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'Category slug already exists.' });
    }
    return res.status(400).json({ success: false, message: error.message });
  }
};

const getCategories = async (req, res) => {
  try {
    const filter = req.query.admin === 'true' ? {} : { showOnHomePage: { $ne: false } };
    const categories = await Category.find(filter).sort({ sortOrder: 1, name: 1 });
    return res.json({ success: true, message: 'Categories fetched successfully', data: categories });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to fetch categories.' });
  }
};

const getCategoryById = async (req, res) => {
  try {
    const cat = await Category.findById(req.params.id);
    if (!cat) return res.status(404).json({ success: false, message: 'Category not found.' });
    return res.json({ success: true, data: cat });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to fetch category.' });
  }
};

const updateCategory = async (req, res) => {
  try {
    const payload = { ...req.body };
    if (payload.name && !payload.slug) payload.slug = slugify(payload.name);
    const updated = await Category.findByIdAndUpdate(
      req.params.id,
      { $set: payload },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: 'Category not found.' });
    return res.json({ success: true, message: 'Category updated successfully', data: updated });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const cat = await Category.findByIdAndDelete(req.params.id);
    if (!cat) return res.status(404).json({ success: false, message: 'Category not found.' });

    // Delete associated category images/videos and do not transfer products to another category
    await Promise.all([deleteMediaByUrl(cat.mediaUrl), deleteMediaByUrl(cat.videoUrl)]);
    await Product.updateMany(
      { $or: [{ category: cat._id }, { categoryName: cat.name }] },
      { $unset: { category: '' }, $set: { categoryName: '' } }
    );

    return res.json({ success: true, message: 'Category and its media deleted successfully' });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to delete category.' });
  }
};

const reorderCategories = async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items)) return res.status(400).json({ success: false, message: 'Invalid items array.' });
    const bulkOps = items
      .filter((i) => mongoose.Types.ObjectId.isValid(i._id))
      .map((i, idx) => ({ updateOne: { filter: { _id: i._id }, update: { $set: { sortOrder: idx } } } }));
    if (bulkOps.length > 0) await Category.bulkWrite(bulkOps);
    return res.json({ success: true, message: 'Categories reordered successfully' });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to reorder categories.' });
  }
};

export default { createCategory, getCategories, getCategoryById, updateCategory, deleteCategory, reorderCategories };
