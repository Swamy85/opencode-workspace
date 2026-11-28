import mongoose from 'mongoose';

export const PROJECT_CATEGORIES = ['Web', 'Mobile', 'DevOps', 'AI/ML', 'Data', 'Design'];
export const PROJECT_STATUSES = ['planned', 'active', 'on-hold', 'completed'];
export const PROJECT_PRIORITIES = ['low', 'medium', 'high', 'critical'];

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'A project title is required'], trim: true, maxlength: 120 },
    description: { type: String, required: [true, 'A project description is required'], trim: true, maxlength: 500 },
    category: {
      type: String,
      required: true,
      enum: { values: PROJECT_CATEGORIES, message: 'Invalid project category: {VALUE}' },
    },
    budget: { type: Number, required: true, min: [0, 'Budget cannot be negative'] },
    status: {
      type: String,
      enum: { values: PROJECT_STATUSES, message: 'Invalid status: {VALUE}' },
      default: 'active',
    },
    priority: {
      type: String,
      enum: { values: PROJECT_PRIORITIES, message: 'Invalid priority: {VALUE}' },
      default: 'medium',
    },
    progress: { type: Number, default: 0, min: [0, 'Progress cannot be below 0'], max: [100, 'Progress cannot exceed 100'] },
    owner: { type: String, default: 'Unassigned', trim: true, maxlength: 80 },
    teamSize: { type: Number, default: 1, min: 1, max: 100 },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (tags) => tags.length <= 8,
        message: 'A project can have at most 8 tags',
      },
    },
    dueDate: { type: Date },
  },
  { timestamps: true }
);

// Full-Text Indexing for Search (Topic 152)
projectSchema.index({ title: 'text', description: 'text' });
projectSchema.index({ status: 1, category: 1, priority: 1 });
projectSchema.index({ createdAt: -1 });

export default mongoose.model('Project', projectSchema);
