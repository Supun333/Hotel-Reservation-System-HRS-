const express = require('express');
const router = express.Router();
const {
  getBills,
  getBill,
  createBill,
  updateBill,
  deleteBill,
  processPayment,
  addAdditionalCharge,
  applyDiscount,
  processRefund,
  sendBillCommunication,
  getOverdueBills,
  getBillingAnalytics,
  exportBill,
  calculateLateFees,
  getBillingHistory
} = require('../controllers/billing');
const { 
  protect, 
  authorize, 
  isStaff, 
  isManagement,
  checkPermission 
} = require('../middleware/auth');
const { 
  validateBilling, 
  validateAdditionalCharge, 
  validatePayment 
} = require('../middleware/validation');

// All routes require authentication
router.use(protect);

// @desc    Get all bills
// @route   GET /api/billing
// @access  Private (Staff can see all, Customers/TravelCompanies see own)
router.get('/', getBills);

// @desc    Create new bill
// @route   POST /api/billing
// @access  Private (Staff only)
router.post('/', isStaff, validateBilling, createBill);

// @desc    Get overdue bills
// @route   GET /api/billing/overdue
// @access  Private (Staff only)
router.get('/overdue', isStaff, getOverdueBills);

// @desc    Get billing analytics
// @route   GET /api/billing/analytics
// @access  Private (Manager only)
router.get('/analytics', authorize('Manager'), getBillingAnalytics);

// @desc    Get single bill
// @route   GET /api/billing/:id
// @access  Private (Customer/TravelCompany can access own, Staff can access all)
router.get('/:id', getBill);

// @desc    Update bill
// @route   PUT /api/billing/:id
// @access  Private (Staff only)
router.put('/:id', isStaff, updateBill);

// @desc    Delete bill
// @route   DELETE /api/billing/:id
// @access  Private (Manager only)
router.delete('/:id', authorize('Manager'), deleteBill);

// @desc    Process payment
// @route   POST /api/billing/:id/payment
// @access  Private (All authenticated users can pay their bills, Staff can process any payment)
router.post('/:id/payment', validatePayment, processPayment);

// @desc    Add additional charge
// @route   POST /api/billing/:id/additional-charge
// @access  Private (Staff only)
router.post('/:id/additional-charge', isStaff, validateAdditionalCharge, addAdditionalCharge);

// @desc    Apply discount
// @route   POST /api/billing/:id/discount
// @access  Private (Staff only)
router.post('/:id/discount', isStaff, applyDiscount);

// @desc    Process refund
// @route   POST /api/billing/:id/refund
// @access  Private (Manager only)
router.post('/:id/refund', authorize('Manager'), processRefund);

// @desc    Send bill communication
// @route   POST /api/billing/:id/send-communication
// @access  Private (Staff only)
router.post('/:id/send-communication', isStaff, sendBillCommunication);

// @desc    Export bill
// @route   GET /api/billing/:id/export/:format
// @access  Private (Customer/TravelCompany can export own, Staff can export all)
router.get('/:id/export/:format', exportBill);

// @desc    Calculate late fees
// @route   GET /api/billing/:id/late-fees
// @access  Private (Staff only)
router.get('/:id/late-fees', isStaff, calculateLateFees);

// @desc    Get billing history
// @route   GET /api/billing/:id/history
// @access  Private (Staff only)
router.get('/:id/history', isStaff, getBillingHistory);

module.exports = router;