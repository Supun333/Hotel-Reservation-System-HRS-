const express = require('express');
const router = express.Router();
const {
  getTravelCompanies,
  getTravelCompany,
  createTravelCompany,
  updateTravelCompany,
  deleteTravelCompany,
  getTravelCompanyReservations,
  getTravelCompanyBilling,
  blockRooms,
  generateCompanyBill,
  updateCreditLimit,
  getTravelCompanyAnalytics
} = require('../controllers/travelCompanies');
const { protect, authorize, isStaff, isManagement } = require('../middleware/auth');
const { validateTravelCompanyRegistration } = require('../middleware/validation');

// All routes require authentication
router.use(protect);

// @desc    Get all travel companies
// @route   GET /api/travel-companies
// @access  Private (Staff only)
router.get('/', isStaff, getTravelCompanies);

// @desc    Create new travel company
// @route   POST /api/travel-companies
// @access  Private (Manager only)
router.post('/', authorize('Manager'), validateTravelCompanyRegistration, createTravelCompany);

// @desc    Get travel company analytics
// @route   GET /api/travel-companies/analytics
// @access  Private (Manager only)
router.get('/analytics', authorize('Manager'), getTravelCompanyAnalytics);

// @desc    Get single travel company
// @route   GET /api/travel-companies/:id
// @access  Private (Travel Company can access own data, Staff can access all)
router.get('/:id', getTravelCompany);

// @desc    Update travel company
// @route   PUT /api/travel-companies/:id
// @access  Private (Travel Company can update own data, Manager can update all)
router.put('/:id', updateTravelCompany);

// @desc    Delete travel company
// @route   DELETE /api/travel-companies/:id
// @access  Private (Manager only)
router.delete('/:id', authorize('Manager'), deleteTravelCompany);

// @desc    Get travel company reservations
// @route   GET /api/travel-companies/:id/reservations
// @access  Private (Travel Company can access own data, Staff can access all)
router.get('/:id/reservations', getTravelCompanyReservations);

// @desc    Get travel company billing
// @route   GET /api/travel-companies/:id/billing
// @access  Private (Travel Company can access own data, Staff can access all)
router.get('/:id/billing', getTravelCompanyBilling);

// @desc    Block rooms for travel company
// @route   POST /api/travel-companies/:id/block-rooms
// @access  Private (Travel Company can block own rooms, Staff can block for any company)
router.post('/:id/block-rooms', blockRooms);

// @desc    Generate company bill
// @route   POST /api/travel-companies/:id/generate-bill
// @access  Private (Staff only)
router.post('/:id/generate-bill', isStaff, generateCompanyBill);

// @desc    Update credit limit
// @route   PUT /api/travel-companies/:id/credit-limit
// @access  Private (Manager only)
router.put('/:id/credit-limit', authorize('Manager'), updateCreditLimit);

module.exports = router;