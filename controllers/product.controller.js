import mongoose from 'mongoose';
import db from '../models/index.js';
import { escapeRegex, slugify } from '../utils/helpers.js';
import { deleteMediaByUrl } from '../utils/mediaCleanup.js';

const { product: Product, category: Category } = db;

const resolveCategory = async (payload) => {
  if (payload.category && mongoose.Types.ObjectId.isValid(payload.category)) {
    const cat = await Category.findById(payload.category);
    if (cat) {
      payload.category = cat._id;
      payload.categoryName = cat.name;
    }
  } else if (payload.categoryName) {
    const cat = await Category.findOne({ name: new RegExp(`^${escapeRegex(payload.categoryName)}$`, 'i') });
    if (cat) {
      payload.category = cat._id;
      payload.categoryName = cat.name;
    }
  }
  if (!payload.category) delete payload.category;
  if (!payload.collectionId) delete payload.collectionId;
  if (!payload.sku) delete payload.sku;
  if (payload.compareAtPrice === '') delete payload.compareAtPrice;
  if (payload.weightGrams === '') delete payload.weightGrams;
  if (payload.fragileHandlingFee === '') delete payload.fragileHandlingFee;
  return payload;
};

const createProduct = async (req, res) => {
  try {
    const payload = await resolveCategory({ ...req.body });
    payload.slug = payload.slug ? slugify(payload.slug) : slugify(payload.name);
    if (!payload.primaryImage && Array.isArray(payload.images) && payload.images.length > 0) {
      payload.primaryImage = payload.images[0];
    }
    payload.createdBy = req.userId;

    const product = await Product.create(payload);
    return res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'Product slug or SKU already exists.' });
    }
    return res.status(400).json({ success: false, message: error.message });
  }
};

const getProducts = async (req, res) => {
  try {
    const isAll = req.query.all === 'true';
    const pageSize = isAll ? 0 : Math.min(Number(req.query.limit) || 50, 250);
    const page = Math.max(1, Number(req.query.page) || 1);
    const isAdminReq = req.query.admin === 'true';

    const filter = {};
    if (!isAdminReq) {
      filter.status = 'active';
    } else if (req.query.status) {
      filter.status = req.query.status;
    }

    const search = req.query.search || req.query.keyword;
    if (search) {
      const safe = escapeRegex(search);
      filter.$or = [
        { name: { $regex: safe, $options: 'i' } },
        { fragranceFamily: { $regex: safe, $options: 'i' } },
        { categoryName: { $regex: safe, $options: 'i' } },
        { sku: { $regex: safe, $options: 'i' } },
      ];
    }

    if (req.query.category) {
      if (mongoose.Types.ObjectId.isValid(req.query.category)) {
        filter.category = req.query.category;
      } else {
        filter.categoryName = new RegExp(`^${escapeRegex(req.query.category)}$`, 'i');
      }
    }

    if (req.query.scent || req.query.fragranceFamily) {
      filter.fragranceFamily = new RegExp(`^${escapeRegex(req.query.scent || req.query.fragranceFamily)}$`, 'i');
    }

    if (req.query.collection && mongoose.Types.ObjectId.isValid(req.query.collection)) {
      filter.collectionId = req.query.collection;
    }

    if (req.query.isFeatured === 'true') filter.isFeatured = true;
    if (req.query.isBestSeller === 'true') filter.isBestSeller = true;

    const total = await Product.countDocuments(filter);
    let query = Product.find(filter)
      .populate('category', 'name slug')
      .populate('collectionId', 'name slug')
      .sort({ sortOrder: 1, createdAt: -1 });

    if (!isAll) {
      query = query.limit(pageSize).skip(pageSize * (page - 1));
    }

    const products = await query;
    return res.json({
      success: true,
      message: 'Products fetched successfully',
      data: products,
      pagination: {
        page,
        pages: isAll ? 1 : Math.ceil(total / pageSize),
        total,
      },
    });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to fetch products.' });
  }
};

const getProductById = async (req, res) => {
  try {
    const param = req.params.id;
    const query = mongoose.Types.ObjectId.isValid(param)
      ? Product.findById(param)
      : Product.findOne({ slug: param.toLowerCase() });

    const product = await query
      .populate('category', 'name slug description')
      .populate('collectionId', 'name slug');

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    return res.json({ success: true, message: 'Product fetched successfully', data: product });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to fetch product.' });
  }
};

const updateProduct = async (req, res) => {
  try {
    const payload = await resolveCategory({ ...req.body });
    if (payload.slug) payload.slug = slugify(payload.slug);
    if (!payload.primaryImage && Array.isArray(payload.images) && payload.images.length > 0) {
      payload.primaryImage = payload.images[0];
    }

    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: payload },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    return res.json({ success: true, message: 'Product updated successfully', data: updated });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'Product slug or SKU already exists.' });
    }
    return res.status(400).json({ success: false, message: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    const candidateUrls = Array.from(
      new Set(
        [
          product.primaryImage,
          ...(product.images || []),
          ...((product.notes || []).map((n) => n?.img)),
        ].filter(Boolean)
      )
    );
    if (candidateUrls.length > 0) {
      const stillReferenced = await Product.find({
        $or: [
          { primaryImage: { $in: candidateUrls } },
          { images: { $in: candidateUrls } },
          { 'notes.img': { $in: candidateUrls } },
        ],
      }).select('primaryImage images notes.img');
      const usedSet = new Set();
      stillReferenced.forEach((p) => {
        if (p.primaryImage) usedSet.add(p.primaryImage);
        (p.images || []).forEach((u) => usedSet.add(u));
        (p.notes || []).forEach((n) => n?.img && usedSet.add(n.img));
      });
      await Promise.all(
        candidateUrls.filter((u) => !usedSet.has(u)).map((u) => deleteMediaByUrl(u))
      );
    }
    return res.json({ success: true, message: 'Product deleted successfully' });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to delete product.' });
  }
};

const reorderProducts = async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items)) {
      return res.status(400).json({ success: false, message: 'Invalid items array.' });
    }

    const bulkOps = items
      .filter((item) => mongoose.Types.ObjectId.isValid(item._id))
      .map((item, index) => ({
        updateOne: { filter: { _id: item._id }, update: { $set: { sortOrder: index } } },
      }));

    if (bulkOps.length > 0) await Product.bulkWrite(bulkOps);
    return res.json({ success: true, message: 'Products reordered successfully' });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to reorder products.' });
  }
};

export default {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  reorderProducts,
};
