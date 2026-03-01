const express = require('express');
const router = express.Router();
const {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  getCustomerReservations,
  getCustomerRecentReservations,
  getCustomerBilling,
  getCustomerBillingHistory,
  updateCustomerPreferences,
  addLoyaltyPoints,
  getCustomerAnalytics,
  getCustomerStats
} = require('../controllers/customers');
const { protect, authorize, canAccessCustomerData, isStaff } = require('../middleware/auth');
const { validateCustomerRegistration } = require('../middleware/validation');

// All routes require authentication
router.use(protect);

// @desc    Get all customers
// @route   GET /api/customers
// @access  Private (Staff only)
router.get('/', authorize('Clerk', 'Manager'), getCustomers);

// @desc    Create new customer
// @route   POST /api/customers
// @access  Private (Staff only)
router.post('/', authorize('Clerk', 'Manager'), validateCustomerRegistration, createCustomer);

// @desc    Get customer analytics
// @route   GET /api/customers/analytics
// @access  Private (Manager only)
router.get('/analytics', authorize('Manager'), getCustomerAnalytics);

// @desc    Get single customer
// @route   GET /api/customers/:id
// @access  Private (Customer can access own data, Staff can access all)
router.get('/:id', canAccessCustomerData, getCustomer);

// @desc    Update customer
// @route   PUT /api/customers/:id
// @access  Private (Customer can update own data, Staff can update all)
router.put('/:id', canAccessCustomerData, updateCustomer);

// @desc    Delete customer
// @route   DELETE /api/customers/:id
// @access  Private (Manager only)
router.delete('/:id', authorize('Manager'), deleteCustomer);

// @desc    Get customer reservations
// @route   GET /api/customers/:id/reservations
// @access  Private (Customer can access own data, Staff can access all)
router.get('/:id/reservations', canAccessCustomerData, getCustomerReservations);

// @desc    Get customer recent reservations
// @route   GET /api/customers/:id/recent-reservations
// @access  Private (Customer can access own data, Staff can access all)
router.get('/:id/recent-reservations', canAccessCustomerData, getCustomerRecentReservations);

// @desc    Get customer billing
// @route   GET /api/customers/:id/billing
// @access  Private (Customer can access own data, Staff can access all)
router.get('/:id/billing', canAccessCustomerData, getCustomerBilling);

// @desc    Get customer billing history
// @route   GET /api/customers/:id/billing-history
// @access  Private (Customer can access own data, Staff can access all)
router.get('/:id/billing-history', canAccessCustomerData, getCustomerBillingHistory);

// @desc    Update customer preferences
// @route   PUT /api/customers/:id/preferences
// @access  Private (Customer can update own preferences, Staff can update all)
router.put('/:id/preferences', canAccessCustomerData, updateCustomerPreferences);

// @desc    Add loyalty points
// @route   POST /api/customers/:id/loyalty-points
// @access  Private (Staff only)
router.post('/:id/loyalty-points', isStaff, addLoyaltyPoints);

// @desc    Get customer stats
// @route   GET /api/customers/:id/stats
// @access  Private (Customer can access own data, Staff can access all)
router.get('/:id/stats', canAccessCustomerData, getCustomerStats);

module.exports = router;