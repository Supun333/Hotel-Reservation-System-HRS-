const express = require('express');
const router = express.Router();
const {
  getClerks,
  getClerk,
  createClerk,
  updateClerk,
  deleteClerk,
  checkInCustomer,
  checkOutCustomer,
  modifyReservation,
  startShift,
  endShift,
  getClerkPerformance,
  assignTask,
  updateTaskStatus
} = require('../controllers/clerks');
const { protect, authorize, isManagement, checkPermission } = require('../middleware/auth');
const { validateStaffRegistration } = require('../middleware/validation');

// All routes require authentication
router.use(protect);

// @desc    Get all clerks
// @route   GET /api/clerks
// @access  Private (Manager only)
router.get('/', authorize('Manager'), getClerks);

// @desc    Create new clerk
// @route   POST /api/clerks
// @access  Private (Manager only)
router.post('/', authorize('Manager'), validateStaffRegistration, createClerk);

// @desc    Get single clerk
// @route   GET /api/clerks/:id
// @access  Private (Clerk can access own data, Manager can access all)
router.get('/:id', getClerk);

// @desc    Update clerk
// @route   PUT /api/clerks/:id
// @access  Private (Manager only)
router.put('/:id', authorize('Manager'), updateClerk);

// @desc    Delete clerk
// @route   DELETE /api/clerks/:id
// @access  Private (Manager only)
router.delete('/:id', authorize('Manager'), deleteClerk);

// @desc    Check in customer
// @route   POST /api/clerks/:id/check-in/:reservationId
// @access  Private (Clerk with check-in permission)
router.post('/:id/check-in/:reservationId', authorize('Clerk'), checkPermission('canCheckIn'), checkInCustomer);

// @desc    Check out customer
// @route   POST /api/clerks/:id/check-out/:reservationId
// @access  Private (Clerk with check-out permission)
router.post('/:id/check-out/:reservationId', authorize('Clerk'), checkPermission('canCheckOut'), checkOutCustomer);

// @desc    Modify reservation
// @route   PUT /api/clerks/:id/modify-reservation/:reservationId
// @access  Private (Clerk with modification permission)
router.put('/:id/modify-reservation/:reservationId', authorize('Clerk'), checkPermission('canModifyReservations'), modifyReservation);

// @desc    Start shift
// @route   POST /api/clerks/:id/start-shift
// @access  Private (Clerk only - own shift)
router.post('/:id/start-shift', authorize('Clerk'), startShift);

// @desc    End shift
// @route   POST /api/clerks/:id/end-shift
// @access  Private (Clerk only - own shift)
router.post('/:id/end-shift', authorize('Clerk'), endShift);

// @desc    Get clerk performance
// @route   GET /api/clerks/:id/performance
// @access  Private (Manager only)
router.get('/:id/performance', authorize('Manager'), getClerkPerformance);

// @desc    Assign task to clerk
// @route   POST /api/clerks/:id/assign-task
// @access  Private (Manager only)
router.post('/:id/assign-task', authorize('Manager'), assignTask);

// @desc    Update task status
// @route   PUT /api/clerks/:id/update-task/:taskIndex
// @access  Private (Clerk only - own tasks)
router.put('/:id/update-task/:taskIndex', authorize('Clerk'), updateTaskStatus);

module.exports = router;