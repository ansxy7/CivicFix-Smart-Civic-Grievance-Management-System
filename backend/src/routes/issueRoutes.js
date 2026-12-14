const express = require('express');
const { body } = require('express-validator');
const {
  createIssue,
  getMyIssues,
  getAllIssues,
  getIssueById,
  updateIssueStatus,
  simulateIssueStatus,
} = require('../controllers/issueController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { uploadIssueImage } = require('../middleware/uploadMiddleware');
const { ISSUE_CATEGORIES, ISSUE_STATUSES } = require('../models/Issue');

const router = express.Router();

router.use(protect);

router.get('/my', getMyIssues);

router.get('/', authorizeRoles('admin'), getAllIssues);

router.post(
  '/',
  uploadIssueImage.single('image'),
  [
    body('title')
      .trim()
      .notEmpty()
      .withMessage('Issue title is required')
      .isLength({ min: 5, max: 120 })
      .withMessage('Title must be between 5 and 120 characters'),
    body('description')
      .trim()
      .notEmpty()
      .withMessage('Description is required')
      .isLength({ min: 10, max: 2000 })
      .withMessage('Description must be between 10 and 2000 characters'),
    body('category')
      .notEmpty()
      .withMessage('Category is required')
      .isIn(ISSUE_CATEGORIES)
      .withMessage(`Category must be one of: ${ISSUE_CATEGORIES.join(', ')}`),
    body('location')
      .trim()
      .notEmpty()
      .withMessage('Location is required')
      .isLength({ min: 3, max: 200 })
      .withMessage('Location must be between 3 and 200 characters'),
  ],
  createIssue
);

router.get('/:id', getIssueById);

// Demo status simulation for the complaint owner
router.patch('/:id/simulate-status', simulateIssueStatus);

router.patch(
  '/:id/status',
  authorizeRoles('admin'),
  [
    body('status')
      .notEmpty()
      .withMessage('Status is required')
      .isIn(ISSUE_STATUSES)
      .withMessage(`Status must be one of: ${ISSUE_STATUSES.join(', ')}`),
    body('note')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Status note cannot exceed 500 characters'),
  ],
  updateIssueStatus
);

module.exports = router;
