const express = require('express');
const router = express.Router();
const {
  createReservation,
  getReservations,
  getReservation,
  cancelReservation
} = require('../controllers/reservations');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// @desc    Create new booking (customer-friendly endpoint with simplified validation)
// @route   POST /api/bookings
// @access  Private (Customer)
router.post('/', async (req, res, next) => {
  // Transform simple booking data to reservation format
  try {
    const { room, dates, guestDetails, rateDetails, specialRequests, bookingSource } = req.body;
    
    console.log('Received booking request:', JSON.stringify(req.body, null, 2));
    
    // Validate required fields
    if (!room) {
      return res.status(400).json({
        success: false,
        message: 'Room is required',
      });
    }
    
    if (!dates || !dates.checkInDate || !dates.checkOutDate) {
      return res.status(400).json({
        success: false,
        message: 'Check-in and check-out dates are required',
      });
    }
    
    // Find room by name or ID
    const Room = require('../models/Room');
    let roomDoc;
    
    if (typeof room === 'string' && !room.match(/^[0-9a-fA-F]{24}$/)) {
      // Room is a name, find by roomType
      roomDoc = await Room.findOne({ roomType: room, status: { $in: ['Available', 'Reserved'] } });
      if (!roomDoc) {
        return res.status(404).json({
          success: false,
          message: `Room type "${room}" not found or not available`,
        });
      }
    } else {
      // Room is an ID
      roomDoc = await Room.findById(room);
      if (!roomDoc) {
        return res.status(404).json({
          success: false,
          message: 'Room not found',
        });
      }
    }
    
    // Build reservation data from authenticated user
    const transformedData = {
      room: roomDoc._id,
      dates,
      guestDetails: {
        primaryGuest: {
          name: req.user.name,
          email: req.user.email,
          phone: req.user.phone || '0000000000',
          idType: 'Other',
          idNumber: req.user._id.toString().substring(0, 12),
        },
        totalGuests: guestDetails?.numberOfGuests || 1,
        additionalGuests: [],
      },
      rateDetails: rateDetails || {},
      paymentDetails: {
        paymentMethod: 'Credit Card',
        depositPaid: 0,
        totalPaid: 0,
      },
      // Notes must be an array of note objects
      notes: (specialRequests && typeof specialRequests === 'string' && specialRequests.trim()) 
        ? [{
            note: specialRequests.trim(),
            addedBy: req.user._id,
            addedByType: 'Customer',
            addedDate: new Date(),
            isPrivate: false
          }]
        : [],
      specialRequests: [], // Empty array to avoid validation errors
      bookingSource: bookingSource || 'Web', // Use 'Web' for website bookings
      customer: req.user._id,
    };
    
    console.log('Transformed booking data:', JSON.stringify(transformedData, null, 2));

    // Attach to request and pass to reservation controller
    req.body = transformedData;
    next();
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Invalid booking data',
      error: error.message,
    });
  }
}, createReservation);

// @desc    Get user's bookings
// @route   GET /api/bookings/my-bookings
// @access  Private (Customer)
router.get('/my-bookings', getReservations);

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private (Customer)
router.get('/:id', getReservation);

// @desc    Cancel booking
// @route   DELETE /api/bookings/:id
// @access  Private (Customer)
router.delete('/:id', cancelReservation);

module.exports = router;
