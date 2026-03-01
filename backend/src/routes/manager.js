const express = require('express');
const {
  getDashboardData,
  getRevenueAnalytics,
  getOccupancyAnalytics,
  getTeamData,
  getTeamPerformance
} = require('../controllers/manager');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Apply authentication and authorization middleware
router.use(protect);
router.use(authorize('Manager'));

// Dashboard routes
router.get('/dashboard', getDashboardData);
router.get('/revenue', getRevenueAnalytics);
router.get('/occupancy', getOccupancyAnalytics);
router.get('/team', getTeamData);
router.get('/team/performance', getTeamPerformance);

module.exports = router;