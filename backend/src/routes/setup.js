const express = require('express');
const router = express.Router();
const {
  getSetupStatus,
  completeSetup,
  getHotelInfo,
  updateHotelInfo,
  getSupportedCurrencies
} = require('../controllers/setup');
const { protect, authorize } = require('../middleware/auth');

// @desc    Check if system is set up
// @route   GET /api/setup/status
// @access  Public
router.get('/status', getSetupStatus);

// @desc    Complete initial setup (Hotel + First Manager)
// @route   POST /api/setup/complete
// @access  Public (only if not already setup)
router.post('/complete', completeSetup);

// @desc    Get hotel information
// @route   GET /api/setup/hotel
// @access  Public
router.get('/hotel', getHotelInfo);

// @desc    Update hotel information
// @route   PUT /api/setup/hotel
// @access  Private (Manager only)
router.put('/hotel', protect, authorize('Manager'), updateHotelInfo);

// @desc    Get all supported currencies
// @route   GET /api/setup/currencies
// @access  Public
router.get('/currencies', getSupportedCurrencies);

module.exports = router;
