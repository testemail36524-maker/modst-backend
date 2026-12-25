import mongoose from 'mongoose';

const productNoteSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    desc: { type: String, default: '' },
    img: { type: String, default: '' },
  },
  { _id: false }
);

const productVariantSchema = new mongoose.Schema(
  {
    size: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0, default: 0 },
    compareAtPrice: { type: Number, min: 0 },
    sku: { type: String, unique: true, sparse: true, trim: true },
    stockQuantity: { type: Number, default: 25, min: 0 },
    status: {
      type: String,
      enum: ['draft', 'active', 'archived'],
      default: 'active',
    },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    categoryName: { type: String, default: 'Parfum', trim: true },
    collectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Collection' },
    fragranceFamily: { type: String, default: 'Fresh', trim: true },
    smallNote: { type: String, default: '', trim: true },
    wearTime: { type: String, default: 'Pulse points', trim: true },
    lastingHours: { type: String, default: '6–8 hours', trim: true },
    productType: { type: String, default: 'Eau de Parfum', trim: true },
    whatItDoes: { type: String, default: '' },
    ingredients: { type: String, default: '' },
    manufacturingDetails: { type: String, default: '' },
    specifications: [{ type: String }],
    notes: [productNoteSchema],
    variants: [productVariantSchema],
    primaryImage: { type: String, default: '' },
    images: [{ type: String }],
    mediaRatio: { type: String, default: '4/5' },
    mediaFit: { type: String, enum: ['cover', 'contain'], default: 'cover' },
    isFeatured: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    weightGrams: { type: Number, default: 150, min: 0 },
    fragileHandlingFee: { type: Number, default: 0, min: 0 },
    markAsFragile: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);
