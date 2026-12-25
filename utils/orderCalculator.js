import db from '../models/index.js';

const { product: Product, shipping: Shipping, inventoryMovement: InventoryMovement } = db;

/**
 * Single source of truth for order pricing & shipping calculation.
 * Never trusts client-supplied prices or totals.
 */
export const calculateOrderTotals = async (cartItems, shippingDetails = {}, discountAmount = 0) => {
  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    throw Object.assign(new Error('Cart must contain at least one item.'), { status: 400 });
  }

  let subtotal = 0;
  let totalWeight = 0;
  let fragileFee = 0;
  const dbOrderItems = [];

  for (const item of cartItems) {
    const productId = item.productId || item.product || item._id;
    const qty = Math.max(1, parseInt(item.quantity ?? item.qty ?? 1, 10) || 1);

    if (!productId) {
      throw Object.assign(new Error(`Product ID is missing for item "${item.name || 'unknown'}".`), { status: 400 });
    }

    const dbProduct = await Product.findById(productId);
    if (!dbProduct) {
      throw Object.assign(new Error(`Product not found: ${productId}`), { status: 404 });
    }

    if (dbProduct.status !== 'active') {
      throw Object.assign(new Error(`Product "${dbProduct.name}" is currently unavailable.`), { status: 400 });
    }

    if (dbProduct.stockQuantity < qty) {
      throw Object.assign(
        new Error(`Insufficient stock for "${dbProduct.name}". Available: ${dbProduct.stockQuantity}`),
        { status: 409 }
      );
    }

    let unitPrice = Number(dbProduct.price) || 0;
    if (item.size && Array.isArray(dbProduct.variants) && dbProduct.variants.length > 0) {
      const variant = dbProduct.variants.find((v) => v.size === item.size);
      if (variant && variant.price >= 0) {
        unitPrice = Number(variant.price);
      }
    }

    const lineTotal = Number((unitPrice * qty).toFixed(2));
    subtotal += lineTotal;
    totalWeight += (Number(dbProduct.weightGrams) || 0) * qty;
    if (dbProduct.markAsFragile) {
      fragileFee += (Number(dbProduct.fragileHandlingFee) || 0) * qty;
    }

    dbOrderItems.push({
      product: dbProduct._id,
      name: dbProduct.name,
      sku: dbProduct.sku || '',
      image: dbProduct.primaryImage || dbProduct.images?.[0] || '',
      size: item.size || '',
      quantity: qty,
      unitPrice,
      lineTotal,
    });
  }

  const shippingConfig = await Shipping.findOne({});
  let shippingAmount = 0;
  const threshold = shippingConfig?.freeShippingThreshold ?? 1999;

  if (shippingConfig && subtotal < threshold) {
    const isMaharashtra = shippingDetails?.state?.trim().toLowerCase() === 'maharashtra';
    const baseRate = isMaharashtra ? shippingConfig.maharashtraBaseRate : shippingConfig.indiaBaseRate;
    const weightRate = isMaharashtra ? shippingConfig.maharashtraWeightRate : shippingConfig.indiaWeightRate;

    let extraWeightCharge = 0;
    if (totalWeight > 500) {
      extraWeightCharge = Math.ceil((totalWeight - 500) / 500) * weightRate;
    }
    shippingAmount = baseRate + extraWeightCharge;
  }

  const safeDiscount = Math.min(subtotal, Math.max(0, Number(discountAmount) || 0));
  const total = Number(Math.max(0, subtotal + shippingAmount + fragileFee - safeDiscount).toFixed(2));

  return {
    subtotal: Number(subtotal.toFixed(2)),
    shippingAmount: Number(shippingAmount.toFixed(2)),
    fragileFee: Number(fragileFee.toFixed(2)),
    discountAmount: Number(safeDiscount.toFixed(2)),
    total,
    dbOrderItems,
  };
};

/**
 * Atomically decrements stock for each order item, rolling back on any failure.
 */
export const reserveOrderStock = async (orderItems, orderId, userId = null) => {
  const decremented = [];
  try {
    for (const item of orderItems) {
      if (!item.product) continue;
      const updated = await Product.findOneAndUpdate(
        { _id: item.product, stockQuantity: { $gte: item.quantity } },
        { $inc: { stockQuantity: -item.quantity } },
        { new: true }
      );

      if (!updated) {
        throw Object.assign(
          new Error(`Insufficient stock while reserving "${item.name}".`),
          { status: 409 }
        );
      }

      decremented.push({ product: item.product, quantity: item.quantity });
      await InventoryMovement.create({
        product: item.product,
        quantityChange: -item.quantity,
        previousStock: updated.stockQuantity + item.quantity,
        newStock: updated.stockQuantity,
        reason: `Order placed (${orderId})`,
        order: orderId,
        createdBy: userId,
      });
    }
  } catch (err) {
    // Rollback already-decremented items
    for (const d of decremented) {
      await Product.findByIdAndUpdate(d.product, { $inc: { stockQuantity: d.quantity } });
    }
    throw err;
  }
};

/**
 * Restores stock when an order is cancelled or refunded (idempotent via stockRestored flag).
 */
export const restoreOrderStock = async (order, userId = null) => {
  if (!order || order.stockRestored) return;

  for (const item of order.orderItems || []) {
    if (!item.product) continue;
    const updated = await Product.findByIdAndUpdate(
      item.product,
      { $inc: { stockQuantity: item.quantity } },
      { new: true }
    );
    if (updated) {
      await InventoryMovement.create({
        product: item.product,
        quantityChange: item.quantity,
        previousStock: updated.stockQuantity - item.quantity,
        newStock: updated.stockQuantity,
        reason: `Order cancelled/refunded (${order.orderNumber})`,
        order: order._id,
        createdBy: userId,
      });
    }
  }
  order.stockRestored = true;
};
