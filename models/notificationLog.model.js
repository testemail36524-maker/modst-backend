import mongoose from 'mongoose';

const notificationLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
    channel: { type: String, enum: ['email', 'whatsapp'], required: true },
    templateKey: { type: String, default: '' },
    recipient: { type: String, required: true, trim: true },
    subject: { type: String, default: '' },
    message: { type: String, required: true },
    status: { type: String, enum: ['draft', 'queued', 'sent', 'failed'], default: 'draft' },
    providerResponse: { type: mongoose.Schema.Types.Mixed, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

export default mongoose.model('NotificationLog', notificationLogSchema);
