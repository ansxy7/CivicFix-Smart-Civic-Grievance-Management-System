const fs = require('fs');
const path = require('path');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');
const { Issue, ISSUE_CATEGORIES, ISSUE_STATUSES } = require('../models/Issue');
const { uploadsDir } = require('../middleware/uploadMiddleware');

/**
 * Aggregate counts by status for a given match filter.
 */
const computeStats = async (matchFilter = {}) => {
  const rows = await Issue.aggregate([
    { $match: matchFilter },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const counts = {
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
  };

  for (const row of rows) {
    counts.total += row.count;
    if (row._id === 'Pending') counts.pending = row.count;
    else if (row._id === 'In Progress') counts.inProgress = row.count;
    else if (row._id === 'Resolved') counts.resolved = row.count;
  }

  return counts;
};

const cleanupUploadedFile = (file) => {
  if (!file || !file.filename) return;
  const target = path.join(uploadsDir, file.filename);
  fs.unlink(target, () => { });
};

/**
 * POST /api/issues
 * Report a new civic issue (citizen or admin).
 */
const createIssue = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      cleanupUploadedFile(req.file);
      return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
    }

    const { title, description, category, location } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : '';

    const issue = await Issue.create({
      title: title.trim(),
      description: description.trim(),
      category,
      location: location.trim(),
      imageUrl,
      status: 'Pending',
      reportedBy: req.user._id,
      statusHistory: [
        {
          status: 'Pending',
          note: 'Complaint submitted and logged for municipal review.',
          updatedBy: req.user._id,
          updatedAt: new Date(),
        },
      ],
    });

    await issue.populate('reportedBy', 'name email locality');
    await issue.populate('statusHistory.updatedBy', 'name role');

    return res.status(201).json({
      message: 'Civic issue reported successfully.',
      issue,
    });
  } catch (error) {
    cleanupUploadedFile(req.file);
    return next(error);
  }
};

/**
 * GET /api/issues/my
 * Get all issues reported by the authenticated user along with summary counts.
 */
const getMyIssues = async (req, res, next) => {
  try {
    const { status, category, search } = req.query;
    const filter = { reportedBy: req.user._id };

    if (status && ISSUE_STATUSES.includes(status)) {
      filter.status = status;
    }
    if (category && ISSUE_CATEGORIES.includes(category)) {
      filter.category = category;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { location: regex }];
    }

    const [issues, stats] = await Promise.all([
      Issue.find(filter)
        .populate('reportedBy', 'name email locality')
        .sort({ createdAt: -1 }),
      computeStats({ reportedBy: new mongoose.Types.ObjectId(req.user._id) }),
    ]);

    return res.status(200).json({
      issues,
      stats,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/issues
 * Admin: get all reported issues with optional category, status, and search filters.
 */
const getAllIssues = async (req, res, next) => {
  try {
    const { status, category, search } = req.query;
    const filter = {};

    if (status && ISSUE_STATUSES.includes(status)) {
      filter.status = status;
    }
    if (category && ISSUE_CATEGORIES.includes(category)) {
      filter.category = category;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { location: regex }];
    }

    const [issues, stats] = await Promise.all([
      Issue.find(filter)
        .populate('reportedBy', 'name email locality')
        .sort({ createdAt: -1 }),
      computeStats({}),
    ]);

    return res.status(200).json({
      issues,
      stats,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/issues/:id
 * Get single issue details and full status history (owner or admin only).
 */
const getIssueById = async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id)
      .populate('reportedBy', 'name email locality')
      .populate('statusHistory.updatedBy', 'name role');

    if (!issue) {
      return res.status(404).json({ message: 'Issue not found.' });
    }

    const isOwner = issue.reportedBy._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Access denied. You cannot view this complaint.' });
    }

    return res.status(200).json({ issue });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/issues/:id/status
 * Admin: update issue status and append an entry to statusHistory.
 */
const updateIssueStatus = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
    }

    const { status, note } = req.body;
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({ message: 'Issue not found.' });
    }

    const trimmedNote = note ? note.trim() : '';
    const defaultNotes = {
      Pending: 'Complaint returned to pending queue.',
      'In Progress': 'Municipal team assigned and actively working on resolution.',
      Resolved: 'Issue resolved and verified by municipal administrator.',
    };

    issue.status = status;
    issue.statusHistory.push({
      status,
      note: trimmedNote || defaultNotes[status],
      updatedBy: req.user._id,
      updatedAt: new Date(),
    });

    await issue.save();
    await issue.populate('reportedBy', 'name email locality');
    await issue.populate('statusHistory.updatedBy', 'name role');

    return res.status(200).json({
      message: `Issue status updated to ${status}.`,
      issue,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/issues/:id/simulate-status
 * Demo: Allow a citizen to simulate status progression
 * for their own reported complaint.
 */
const simulateIssueStatus = async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        message: 'Issue not found.',
      });
    }

    // Only the person who reported the issue can simulate its status.
    if (issue.reportedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'You cannot update someone else\'s complaint.',
      });
    }

    // Determine the next status.
    let nextStatus;

    if (issue.status === 'Pending') {
      nextStatus = 'In Progress';
    } else if (issue.status === 'In Progress') {
      nextStatus = 'Resolved';
    } else {
      return res.status(400).json({
        message: 'This issue is already resolved.',
      });
    }

    const demoNotes = {
      'In Progress':
        'DEMO: Municipal team assigned and working on this issue.',
      Resolved:
        'DEMO: Issue marked as resolved for demonstration purposes.',
    };

    issue.status = nextStatus;

    issue.statusHistory.push({
      status: nextStatus,
      note: demoNotes[nextStatus],
      updatedBy: req.user._id,
      updatedAt: new Date(),
    });

    await issue.save();

    await issue.populate('reportedBy', 'name email locality');
    await issue.populate('statusHistory.updatedBy', 'name role');

    return res.status(200).json({
      message: `Demo status updated to ${nextStatus}.`,
      issue,
    });

  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createIssue,
  getMyIssues,
  getAllIssues,
  getIssueById,
  updateIssueStatus,
  simulateIssueStatus,
};
