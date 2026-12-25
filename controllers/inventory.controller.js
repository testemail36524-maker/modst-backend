import db from '../models/index.js';

const { product: Product, inventoryMovement: InventoryMovement } = db;

const getInventory = async (_req, res) => {
  try {
    const products = await Product.find({})
      .select('name slug sku stockQuantity status categoryName price updatedAt')
      .sort({ name: 1 });
    return res.json({ success: true, data: products });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to load inventory.' });
  }
};

const adjustInventory = async (req, res) => {
  try {
    const { productId, quantityChange, reason } = req.body;
    const delta = parseInt(quantityChange, 10);

    // Atomic update preventing stock from dropping below 0
    const filter = delta < 0 ? { _id: productId, stockQuantity: { $gte: Math.abs(delta) } } : { _id: productId };
    const updatedProduct = await Product.findOneAndUpdate(filter, { $inc: { stockQuantity: delta } }, { new: true });

    if (!updatedProduct) {
      const exists = await Product.findById(productId);
      if (!exists) return res.status(404).json({ success: false, message: 'Product not found.' });
      return res.status(409).json({
        success: false,
        message: `Stock cannot fall below zero. Current stock: ${exists.stockQuantity}`,
      });
    }

    const movement = await InventoryMovement.create({
      product: updatedProduct._id,
      quantityChange: delta,
      previousStock: updatedProduct.stockQuantity - delta,
      newStock: updatedProduct.stockQuantity,
      reason,
      createdBy: req.userId,
    });

    return res.status(201).json({
      success: true,
      message: 'Inventory adjusted successfully',
      data: movement,
      newStock: updatedProduct.stockQuantity,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const getMovements = async (_req, res) => {
  try {
    const movements = await InventoryMovement.find({})
      .populate('product', 'name sku')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(250);
    return res.json({ success: true, data: movements });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to load inventory movements.' });
  }
};

export default { getInventory, adjustInventory, getMovements };
