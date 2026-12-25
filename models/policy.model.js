import mongoose from 'mongoose';

const policySchema = new mongoose.Schema(
  {
    policyKey: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    content: { type: String, default: '' },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Policy', policySchema);
