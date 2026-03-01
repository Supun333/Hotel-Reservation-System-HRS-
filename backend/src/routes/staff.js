const express = require('express');
const {
  getAllStaff,
  getStaffById,
  createStaff,
  updateStaff,
  deleteStaff,
  updateStaffStatus,
  getDepartmentStats,
  getStaffPerformance
} = require('../controllers/staff');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Apply authentication middleware
router.use(protect);

// Public staff routes (for any authenticated user)
router.get('/', getAllStaff);
router.get('/departments/stats', getDepartmentStats);
router.get('/:id', getStaffById);
router.get('/:id/performance', getStaffPerformance);

// Manager-only routes
router.post('/', authorize('Manager'), createStaff);
router.put('/:id', authorize('Manager'), updateStaff);
router.delete('/:id', authorize('Manager'), deleteStaff);
router.patch('/:id/status', authorize('Manager'), updateStaffStatus);

module.exports = router;
