const express = require('express');
const {
  getAnalytics,
  getFinancialAnalytics,
  getDashboardAnalytics
} = require('../controllers/analytics');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Apply authentication middleware
router.use(protect);

// Dashboard analytics - accessible to Clerk and Manager
router.get('/dashboard', authorize('Clerk', 'Manager'), getDashboardAnalytics);

// Manager-only routes
router.use(authorize('Manager'));
router.get('/', getAnalytics);
router.get('/financial', getFinancialAnalytics);

module.exports = router;