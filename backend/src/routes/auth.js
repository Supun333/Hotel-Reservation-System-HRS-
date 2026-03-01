const express = require('express');
const router = express.Router();
const {
  register,
  login,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  updatePassword,
  refreshToken
} = require('../controllers/auth');
const {
  validateCustomerRegistration,
  validateTravelCompanyRegistration,
  validateStaffRegistration,
  validateLogin,
  validatePasswordChange
} = require('../middleware/validation');
const { protect } = require('../middleware/auth');

// @desc    Register user (Customer)
// @route   POST /api/auth/register/customer
// @access  Public
router.post('/register/customer', validateCustomerRegistration, register('Customer'));

// @desc    Register travel company
// @route   POST /api/auth/register/travel-company
// @access  Public
router.post('/register/travel-company', validateTravelCompanyRegistration, register('TravelCompany'));

// @desc    Register staff (Clerk)
// @route   POST /api/auth/register/clerk
// @access  Private (Manager only)
router.post('/register/clerk', protect, validateStaffRegistration, register('Clerk'));

// @desc    Register manager
// @route   POST /api/auth/register/manager
// @access  Private (Manager only)
router.post('/register/manager', protect, validateStaffRegistration, register('Manager'));

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
router.post('/login', validateLogin, login);

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
router.post('/logout', protect, logout);

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
router.get('/me', protect, getMe);

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
router.post('/forgot-password', forgotPassword);

// @desc    Reset password
// @route   PUT /api/auth/reset-password/:resettoken
// @access  Public
router.put('/reset-password/:resettoken', resetPassword);

// @desc    Update password
// @route   PUT /api/auth/update-password
// @access  Private
router.put('/update-password', protect, validatePasswordChange, updatePassword);

// @desc    Refresh token
// @route   POST /api/auth/refresh-token
// @access  Public
router.post('/refresh-token', refreshToken);

// @desc    Refresh token (alternative endpoint)
// @route   POST /api/auth/refresh
// @access  Public
router.post('/refresh', refreshToken);

module.exports = router;