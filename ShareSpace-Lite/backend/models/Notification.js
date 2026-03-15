import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['message', 'bid', 'system', 'review'], required: true },
    content: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    relatedItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item' },
  },
  { timestamps: true }
);

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
