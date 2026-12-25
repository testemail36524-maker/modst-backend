import db from '../models/index.js';

const { user: User, product: Product } = db;

const getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate('wishlist');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    return res.json({ success: true, data: user.wishlist || [] });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to load wishlist.' });
  }
};

const addToWishlist = async (req, res) => {
  try {
    const product = await Product.findById(req.body.productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $addToSet: { wishlist: product._id } },
      { new: true }
    ).populate('wishlist');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    return res.json({
      success: true,
      message: 'Product added to wishlist',
      data: user.wishlist || [],
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const removeFromWishlist = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.userId,
      { $pull: { wishlist: req.params.productId } },
      { new: true }
    ).populate('wishlist');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    return res.json({
      success: true,
      message: 'Product removed from wishlist',
      data: user.wishlist || [],
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export default { getWishlist, addToWishlist, removeFromWishlist };
