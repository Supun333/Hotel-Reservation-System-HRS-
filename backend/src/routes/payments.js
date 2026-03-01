const express = require('express');
const router = express.Router();
const {
  processStripePayment,
  createPaymentIntent,
  confirmPayment,
  processRefund,
  getPaymentMethods,
  savePaymentMethod,
  deletePaymentMethod,
  getPaymentHistory,
  webhookHandler,
  validatePayment,
  getPaymentAnalytics
} = require('../controllers/payments');
const { 
  protect, 
  authorize, 
  isStaff,
  validateApiKey 
} = require('../middleware/auth');
const { validatePayment: validatePaymentData } = require('../middleware/validation');

// Webhook route (no auth required)
// @desc    Stripe webhook handler
// @route   POST /api/payments/webhook
// @access  Public (Stripe webhook)
router.post('/webhook', express.raw({type: 'application/json'}), webhookHandler);

// All other routes require authentication
router.use(protect);

// @desc    Process Stripe payment
// @route   POST /api/payments/stripe/process
// @access  Private (All authenticated users)
router.post('/stripe/process', validatePaymentData, processStripePayment);

// @desc    Create payment intent
// @route   POST /api/payments/stripe/create-intent
// @access  Private (All authenticated users)
router.post('/stripe/create-intent', createPaymentIntent);

// @desc    Confirm payment
// @route   POST /api/payments/stripe/confirm
// @access  Private (All authenticated users)
router.post('/stripe/confirm', confirmPayment);

// @desc    Process refund
// @route   POST /api/payments/refund
// @access  Private (Manager only)
router.post('/refund', authorize('Manager'), processRefund);

// @desc    Get payment methods for user
// @route   GET /api/payments/methods
// @access  Private (All authenticated users)
router.get('/methods', getPaymentMethods);

// @desc    Save payment method
// @route   POST /api/payments/methods
// @access  Private (All authenticated users)
router.post('/methods', savePaymentMethod);

// @desc    Delete payment method
// @route   DELETE /api/payments/methods/:methodId
// @access  Private (All authenticated users - own methods only)
router.delete('/methods/:methodId', deletePaymentMethod);

// @desc    Get payment history
// @route   GET /api/payments/history
// @access  Private (All authenticated users see own, Staff see all)
router.get('/history', getPaymentHistory);

// @desc    Validate payment data
// @route   POST /api/payments/validate
// @access  Private (All authenticated users)
router.post('/validate', validatePayment);

// @desc    Get payment analytics
// @route   GET /api/payments/analytics
// @access  Private (Manager only)
router.get('/analytics', authorize('Manager'), getPaymentAnalytics);

module.exports = router;