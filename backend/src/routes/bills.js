const express = require('express');
const router = express.Router();
const {
  getAllBills,
  getBillById,
  getBillsByCustomer,
  getBillStatistics,
  updateBillPayment,
  cancelBill
} = require('../controllers/bills');
const { protect, authorize } = require('../middleware/auth');

// Protect all routes - Manager only
router.use(protect);
router.use(authorize('Manager'));

// Bill routes
router.get('/', getAllBills);
router.get('/stats', getBillStatistics);
router.get('/customer/:customerId', getBillsByCustomer);
router.get('/:id', getBillById);
router.put('/:id/payment', updateBillPayment);
router.put('/:id/cancel', cancelBill);

module.exports = router;
