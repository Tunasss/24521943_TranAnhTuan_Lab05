import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, trim: true, maxlength: 64 },
    senderUid: { type: String, required: true, trim: true },
    senderName: { type: String, required: true, trim: true, maxlength: 80 },
    role: {
      type: String,
      enum: ['member', 'analyst', 'moderator', 'agent-assisted'],
      default: 'member',
    },
    text: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

messageSchema.index({ roomId: 1, createdAt: 1 });

export const Message = mongoose.models.Message || mongoose.model('Message', messageSchema);
