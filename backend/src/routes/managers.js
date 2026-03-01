const express = require('express');
const router = express.Router();
const {
  getManagers,
  getManager,
  createManager,
  updateManager,
  deleteManager,
  viewReports,
  viewFinancials,
  addTeamMember,
  removeTeamMember,
  addGoal,
  updateGoalStatus,
  getManagerPerformance,
  getDashboardData,
  addNotification,
  markNotificationAsRead
} = require('../controllers/managers');
const { protect, authorize, isManagement, checkPermission } = require('../middleware/auth');
const { validateStaffRegistration } = require('../middleware/validation');

// All routes require authentication
router.use(protect);

// @desc    Get all managers
// @route   GET /api/managers
// @access  Private (Manager only)
router.get('/', authorize('Manager'), getManagers);

// @desc    Create new manager
// @route   POST /api/managers
// @access  Private (Senior Manager only)
router.post('/', authorize('Manager'), validateStaffRegistration, createManager);

// @desc    Get dashboard data
// @route   GET /api/managers/dashboard
// @access  Private (Manager only)
router.get('/dashboard', authorize('Manager'), getDashboardData);

// @desc    Get single manager
// @route   GET /api/managers/:id
// @access  Private (Manager can access own data, Senior Manager can access all)
router.get('/:id', authorize('Manager'), getManager);

// @desc    Update manager
// @route   PUT /api/managers/:id
// @access  Private (Manager can update own data, Senior Manager can update all)
router.put('/:id', authorize('Manager'), updateManager);

// @desc    Delete manager
// @route   DELETE /api/managers/:id
// @access  Private (Senior Manager only)
router.delete('/:id', authorize('Manager'), deleteManager);

// @desc    View reports
// @route   GET /api/managers/:id/reports
// @access  Private (Manager with report viewing permission)
router.get('/:id/reports', authorize('Manager'), checkPermission('canViewAllReports'), viewReports);

// @desc    View financials
// @route   GET /api/managers/:id/financials
// @access  Private (Manager with financial viewing permission)
router.get('/:id/financials', authorize('Manager'), checkPermission('canViewFinancials'), viewFinancials);

// @desc    Add team member
// @route   POST /api/managers/:id/team-members
// @access  Private (Manager with staff management permission)
router.post('/:id/team-members', authorize('Manager'), checkPermission('canManageStaff'), addTeamMember);

// @desc    Remove team member
// @route   DELETE /api/managers/:id/team-members/:memberId
// @access  Private (Manager with staff management permission)
router.delete('/:id/team-members/:memberId', authorize('Manager'), checkPermission('canManageStaff'), removeTeamMember);

// @desc    Add goal
// @route   POST /api/managers/:id/goals
// @access  Private (Manager only - own goals)
router.post('/:id/goals', authorize('Manager'), addGoal);

// @desc    Update goal status
// @route   PUT /api/managers/:id/goals/:goalIndex
// @access  Private (Manager only - own goals)
router.put('/:id/goals/:goalIndex', authorize('Manager'), updateGoalStatus);

// @desc    Get manager performance
// @route   GET /api/managers/:id/performance
// @access  Private (Manager can view own performance, Senior Manager can view all)
router.get('/:id/performance', authorize('Manager'), getManagerPerformance);

// @desc    Add notification
// @route   POST /api/managers/:id/notifications
// @access  Private (Manager only)
router.post('/:id/notifications', authorize('Manager'), addNotification);

// @desc    Mark notification as read
// @route   PUT /api/managers/:id/notifications/:notificationId/read
// @access  Private (Manager only - own notifications)
router.put('/:id/notifications/:notificationId/read', authorize('Manager'), markNotificationAsRead);

module.exports = router;