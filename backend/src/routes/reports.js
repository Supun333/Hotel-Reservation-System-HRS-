const express = require('express');
const router = express.Router();
const {
  getReportsData,
  generateReport,
  generateOccupancyReport,
  generateRevenueReport,
  downloadReport,
  deleteReport,
  getReportById,
  // New bill-based reports
  getBillRevenueReport,
  getBillPaymentMethodReport,
  getBillTopCustomersReport,
  getBillDailySummary,
  getBillMonthlySummary,
  getBillDashboardReport
} = require('../controllers/reports');
const { 
  protect, 
  authorize
} = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// @desc    Get reports data
// @route   GET /api/reports
// @access  Private (Manager only)
router.get('/', authorize('Manager'), getReportsData);

// @desc    Generate report
// @route   POST /api/reports/generate
// @access  Private (Manager only)
router.post('/generate', authorize('Manager'), generateReport);

// @desc    Generate occupancy report
// @route   GET /api/reports/occupancy
// @access  Private (Manager only)
router.get('/occupancy', authorize('Manager'), generateOccupancyReport);

// @desc    Generate revenue report
// @route   GET /api/reports/revenue
// @access  Private (Manager only)
router.get('/revenue', authorize('Manager'), generateRevenueReport);

// New bill-based report routes
router.get('/bill-revenue', authorize('Manager'), getBillRevenueReport);
router.get('/bill-payment-methods', authorize('Manager'), getBillPaymentMethodReport);
router.get('/bill-top-customers', authorize('Manager'), getBillTopCustomersReport);
router.get('/bill-daily-summary', authorize('Manager'), getBillDailySummary);
router.get('/bill-monthly-summary', authorize('Manager'), getBillMonthlySummary);
router.get('/bill-dashboard', authorize('Manager'), getBillDashboardReport);

// @desc    Download report as PDF
// @route   GET /api/reports/:id/download
// @access  Private (Manager only)
router.get('/:id/download', authorize('Manager'), downloadReport);

// @desc    Get single report by ID
// @route   GET /api/reports/:id
// @access  Private (Manager only)
router.get('/:id', authorize('Manager'), getReportById);

// @desc    Delete report
// @route   DELETE /api/reports/:id
// @access  Private (Manager only)
router.delete('/:id', authorize('Manager'), deleteReport);

module.exports = router;