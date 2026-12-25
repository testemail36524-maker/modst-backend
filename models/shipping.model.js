import mongoose from 'mongoose';

const shippingSchema = new mongoose.Schema(
  {
    freeShippingThreshold: { type: Number, default: 1999, min: 0 },
    maharashtraBaseRate: { type: Number, default: 60, min: 0 },
    maharashtraWeightRate: { type: Number, default: 30, min: 0 },
    indiaBaseRate: { type: Number, default: 99, min: 0 },
    indiaWeightRate: { type: Number, default: 45, min: 0 },
    estimatedMaharashtraDays: { type: String, default: '2–4 business days' },
    estimatedPanIndiaDays: { type: String, default: '3–7 business days' },
  },
  { timestamps: true }
);

export default mongoose.model('Shipping', shippingSchema);
