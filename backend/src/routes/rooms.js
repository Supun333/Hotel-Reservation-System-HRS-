const express = require('express');
const router = express.Router();
const {
  getRooms,
  getRoom,
  createRoom,
  updateRoom,
  deleteRoom,
  getAvailableRooms,
  checkRoomAvailability,
  assignRoom,
  checkInRoom,
  checkOutRoom,
  markRoomAsClean,
  reportMaintenanceIssue,
  resolveMaintenanceIssue,
  getRoomHistory,
  getRoomAnalytics,
  getRoomStatus,
  updateRoomStatus,
  addRoomImages,
  removeRoomImage,
  updateRoomPricing,
  fixRoomStatuses
} = require('../controllers/rooms');
const { 
  protect, 
  authorize, 
  isStaff, 
  isManagement,
  checkPermission 
} = require('../middleware/auth');
const { validateRoom } = require('../middleware/validation');

// Logging middleware for all routes
router.use((req, res, next) => {
  console.log(`🌐 Rooms API Request: ${req.method} ${req.originalUrl}`);
  next();
});

// Public routes (no authentication required for browsing)
// @desc    Get all rooms
// @route   GET /api/rooms
// @access  Public (Anyone can browse rooms)
router.get('/', getRooms);

// @desc    Get available rooms
// @route   GET /api/rooms/available
// @access  Public (Anyone can check available rooms)
router.get('/available', getAvailableRooms);

// @desc    Check specific room availability for date range
// @route   GET /api/rooms/:id/availability
// @access  Public (Anyone can check room availability)
router.get('/:id/availability', checkRoomAvailability);

// @desc    Get single room
// @route   GET /api/rooms/:id
// @access  Public (Anyone can view room details)
router.get('/:id', getRoom);

// All routes below require authentication
router.use(protect);

// All routes below require authentication
router.use(protect);

// @desc    Create new room
// @route   POST /api/rooms
// @access  Private (Manager only)
router.post('/', authorize('Manager'), validateRoom, createRoom);

// @desc    Get room analytics
// @route   GET /api/rooms/analytics
// @access  Private (Manager only)
router.get('/analytics', authorize('Manager'), getRoomAnalytics);

// @desc    Get room status summary
// @route   GET /api/rooms/status
// @access  Private (Staff only)
router.get('/status', isStaff, getRoomStatus);

// @desc    Get available rooms
// @route   GET /api/rooms/available
// @access  Public (Already defined above, this is a duplicate - removing)

// @desc    Fix room statuses (utility endpoint)
// @route   POST /api/rooms/fix-statuses
// @access  Private (Manager only)
router.post('/fix-statuses', authorize('Manager'), fixRoomStatuses);

// @desc    Update room
// @route   PUT /api/rooms/:id
// @access  Private (Manager only)
router.put('/:id', authorize('Manager'), updateRoom);

// @desc    Delete room
// @route   DELETE /api/rooms/:id
// @access  Private (Manager only)
router.delete('/:id', authorize('Manager'), deleteRoom);

// @desc    Assign room to reservation
// @route   POST /api/rooms/:id/assign
// @access  Private (Staff only)
router.post('/:id/assign', isStaff, assignRoom);

// @desc    Check in room
// @route   POST /api/rooms/:id/check-in
// @access  Private (Clerk with check-in permission)
router.post('/:id/check-in', authorize('Clerk'), checkPermission('canCheckIn'), checkInRoom);

// @desc    Check out room
// @route   POST /api/rooms/:id/check-out
// @access  Private (Clerk with check-out permission)
router.post('/:id/check-out', authorize('Clerk'), checkPermission('canCheckOut'), checkOutRoom);

// @desc    Mark room as clean
// @route   POST /api/rooms/:id/mark-clean
// @access  Private (Staff only)
router.post('/:id/mark-clean', isStaff, markRoomAsClean);

// @desc    Update room status
// @route   PUT /api/rooms/:id/status
// @access  Private (Staff only)
router.put('/:id/status', isStaff, updateRoomStatus);

// @desc    Report maintenance issue
// @route   POST /api/rooms/:id/maintenance-issue
// @access  Private (Staff only)
router.post('/:id/maintenance-issue', isStaff, reportMaintenanceIssue);

// @desc    Resolve maintenance issue
// @route   PUT /api/rooms/:id/maintenance-issue/:issueIndex
// @access  Private (Staff only)
router.put('/:id/maintenance-issue/:issueIndex', isStaff, resolveMaintenanceIssue);

// @desc    Get room history
// @route   GET /api/rooms/:id/history
// @access  Private (Staff only)
router.get('/:id/history', isStaff, getRoomHistory);

// @desc    Add room images
// @route   POST /api/rooms/:id/images
// @access  Private (Manager only)
router.post('/:id/images', authorize('Manager'), addRoomImages);

// @desc    Remove room image
// @route   DELETE /api/rooms/:id/images/:imageIndex
// @access  Private (Manager only)
router.delete('/:id/images/:imageIndex', authorize('Manager'), removeRoomImage);

// @desc    Update room pricing
// @route   PUT /api/rooms/:id/pricing
// @access  Private (Manager only)
router.put('/:id/pricing', authorize('Manager'), updateRoomPricing);

module.exports = router;