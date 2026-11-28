import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: ['project_created', 'project_updated', 'project_deleted', 'message', 'system'],
    },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    actor: { type: String, default: 'System', trim: true },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

activitySchema.index({ createdAt: -1 });

export default mongoose.model('Activity', activitySchema);
