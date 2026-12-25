import mongoose from 'mongoose';

const homepageSectionSchema = new mongoose.Schema(
  {
    sectionKey: { type: String, required: true, unique: true, trim: true },
    eyebrow: { type: String, default: '' },
    title: { type: String, default: '' },
    subtitle: { type: String, default: '' },
    body: { type: String, default: '' },
    mediaUrl: { type: String, default: '' },
    secondaryMediaUrl: { type: String, default: '' },
    mediaList: [{ type: String }],
    mediaType: { type: String, enum: ['image', 'video', 'url', ''], default: 'image' },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
    sortOrder: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('HomepageSection', homepageSectionSchema);
