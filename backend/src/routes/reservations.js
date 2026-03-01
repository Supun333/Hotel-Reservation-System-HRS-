const express = require('express');
const router = express.Router();
const {
  getReservations,
  getAllReservations,
  getReservation,
  createReservation,
  updateReservation,
  deleteReservation,
  cancelReservation,
  checkInReservation,
  checkOutReservation,
  modifyCheckoutDate,
  addNote,
  getReservationHistory,
  checkRoomAvailability,
  getReservationAnalytics,
  getTodaysCheckIns,
  getTodaysCheckOuts
} = require('../controllers/reservations');
const { 
  protect, 
  authorize, 
  canAccessReservationData, 
  isStaff,
  checkPermission 
} = require('../middleware/auth');
const { validateReservation } = require('../middleware/validation');

// All routes require authentication
router.use(protect);

// @desc    Get all reservations (for staff)
// @route   GET /api/reservations/all
// @access  Private (Staff only)
router.get('/all', isStaff, getAllReservations);

// @desc    Get all reservations
// @route   GET /api/reservations
// @access  Private (Staff can see all, Customers/TravelCompanies see own)
router.get('/', getReservations);

// @desc    Create new reservation
// @route   POST /api/reservations
// @access  Private (All authenticated users)
router.post('/', validateReservation, createReservation);

// @desc    Check room availability
// @route   POST /api/reservations/check-availability
// @access  Private (All authenticated users)
router.post('/check-availability', checkRoomAvailability);

// @desc    Get reservation analytics
// @route   GET /api/reservations/analytics
// @access  Private (Manager only)
router.get('/analytics', authorize('Manager'), getReservationAnalytics);

// @desc    Get today's check-ins
// @route   GET /api/reservations/checkins/today
// @access  Private (Staff only)
router.get('/checkins/today', isStaff, getTodaysCheckIns);

// @desc    Get today's check-outs
// @route   GET /api/reservations/checkouts/today
// @access  Private (Staff only)
router.get('/checkouts/today', isStaff, getTodaysCheckOuts);

// @desc    Get single reservation
// @route   GET /api/reservations/:id
// @access  Private (Customer/TravelCompany can access own, Staff can access all)
router.get('/:id', canAccessReservationData, getReservation);

// @desc    Update reservation
// @route   PUT /api/reservations/:id
// @access  Private (Customer/TravelCompany can update own, Staff can update all)
router.put('/:id', canAccessReservationData, updateReservation);

// @desc    Delete reservation
// @route   DELETE /api/reservations/:id
// @access  Private (Staff only)
router.delete('/:id', isStaff, deleteReservation);

// @desc    Cancel reservation
// @route   POST /api/reservations/:id/cancel
// @access  Private (Customer/TravelCompany can cancel own, Staff can cancel all)
router.post('/:id/cancel', canAccessReservationData, cancelReservation);

// @desc    Check in reservation
// @route   POST /api/reservations/:id/check-in
// @access  Private (Staff only)
router.post('/:id/check-in', isStaff, checkInReservation);

// @desc    Check out reservation
// @route   POST /api/reservations/:id/check-out
// @access  Private (Staff only)
router.post('/:id/check-out', isStaff, checkOutReservation);

// @desc    Modify checkout date
// @route   PUT /api/reservations/:id/modify-checkout
// @access  Private (Staff only)
router.put('/:id/modify-checkout', isStaff, modifyCheckoutDate);

// @desc    Add note to reservation
// @route   POST /api/reservations/:id/notes
// @access  Private (Staff can add notes)
router.post('/:id/notes', isStaff, addNote);

// @desc    Get reservation history
// @route   GET /api/reservations/:id/history
// @access  Private (Staff only)
router.get('/:id/history', isStaff, getReservationHistory);

module.exports = router;