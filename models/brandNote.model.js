import mongoose from 'mongoose';

const brandNoteSchema = new mongoose.Schema(
  {
    eyebrow: { type: String, default: '03 / Notes & nuances' },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    topNotes: { type: String, default: 'The first impression' },
    heartNotes: { type: String, default: 'The heart of the fragrance' },
    baseNotes: { type: String, default: 'The lasting signature' },
    imageOneUrl: { type: String, default: '' },
    imageTwoUrl: { type: String, default: '' },
    sortOrder: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('BrandNote', brandNoteSchema);
