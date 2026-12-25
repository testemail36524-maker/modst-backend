import db from '../models/index.js';

const { review: Review, product: Product } = db;

const createReview = async (req, res) => {
  try {
    const { name, rating, comment, productId, productName, imageUrl, videoUrl, isApproved } = req.body;
    let resolvedProductName = productName || '';
    if (productId) {
      const p = await Product.findById(productId);
      if (!p) return res.status(404).json({ success: false, message: 'Product not found.' });
      resolvedProductName = resolvedProductName || p.name;
    }

    const isAdmin = req.user?.isAdminRole?.() || false;
    const review = await Review.create({
      user: req.userId || null,
      product: productId || null,
      productName: resolvedProductName,
      name: name || req.user?.name || 'modst customer',
      rating: Number(rating) || 5,
      comment: comment || '',
      imageUrl: imageUrl || '',
      videoUrl: videoUrl || '',
      isApproved: isAdmin ? (isApproved ?? true) : false,
    });

    return res.status(201).json({ success: true, message: 'Review submitted successfully', data: review });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const getPublicReviews = async (_req, res) => {
  try {
    const reviews = await Review.find({ isApproved: true })
      .populate('product', 'name slug')
      .sort({ createdAt: -1 })
      .limit(50);
    return res.json({ success: true, data: reviews });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to load reviews.' });
  }
};

const getProductReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ product: req.params.productId, isApproved: true })
      .sort({ createdAt: -1 })
      .limit(50);
    return res.json({ success: true, data: reviews });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to load product reviews.' });
  }
};

const getAllReviews = async (_req, res) => {
  try {
    const reviews = await Review.find({})
      .populate('product', 'name')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(200);
    return res.json({ success: true, data: reviews });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to load all reviews.' });
  }
};

const updateReviewStatus = async (req, res) => {
  try {
    const updated = await Review.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: 'Review not found.' });
    return res.json({ success: true, message: 'Review updated', data: updated });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const deleteReview = async (req, res) => {
  try {
    const removed = await Review.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ success: false, message: 'Review not found.' });
    return res.json({ success: true, message: 'Review deleted' });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to delete review.' });
  }
};

export default { createReview, getPublicReviews, getProductReviews, getAllReviews, updateReviewStatus, deleteReview };
