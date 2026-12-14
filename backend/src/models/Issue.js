const mongoose = require('mongoose');

const ISSUE_CATEGORIES = [
  'Pothole',
  'Garbage Accumulation',
  'Broken Streetlight',
  'Water Leakage',
  'Drainage Issue',
  'Other',
];

const ISSUE_STATUSES = ['Pending', 'In Progress', 'Resolved'];

const statusUpdateSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ISSUE_STATUSES,
      required: true,
    },
    note: {
      type: String,
      trim: true,
      maxlength: [500, 'Status update note cannot exceed 500 characters'],
      default: '',
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Issue title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Issue description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      enum: {
        values: ISSUE_CATEGORIES,
        message: 'Invalid issue category',
      },
      required: [true, 'Issue category is required'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      minlength: [3, 'Location must be at least 3 characters'],
      maxlength: [200, 'Location cannot exceed 200 characters'],
    },
    imageUrl: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ISSUE_STATUSES,
      default: 'Pending',
      index: true,
    },
    statusHistory: {
      type: [statusUpdateSchema],
      default: [],
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

issueSchema.index({ reportedBy: 1, createdAt: -1 });
issueSchema.index({ category: 1, status: 1, createdAt: -1 });

const Issue = mongoose.model('Issue', issueSchema);

module.exports = {
  Issue,
  ISSUE_CATEGORIES,
  ISSUE_STATUSES,
};
