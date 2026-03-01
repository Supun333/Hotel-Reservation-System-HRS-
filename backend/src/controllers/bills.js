const asyncHandler = require('../utils/asyncHandler');
const Bill = require('../models/Bill');
// Note: User model doesn't exist - using Customer, Clerk, Manager models instead
const Customer = require('../models/Customer');
const Clerk = require('../models/Clerk');
const Manager = require('../models/Manager');

// @desc    Get all bills with filters
// @route   GET /api/bills
// @access  Private (Manager only)
const getAllBills = asyncHandler(async (req, res) => {
  const { 
    page = 1, 
    limit = 10, 
    search = '', 
    status,
    paymentStatus,
    startDate,
    endDate,
    sortBy = 'generatedAt',
    sortOrder = 'desc'
  } = req.query;

  // Build query
  const query = {};

  // Search by customer name, email, phone, or bill number
  if (search) {
    query.$or = [
      { 'customerDetails.name': { $regex: search, $options: 'i' } },
      { 'customerDetails.email': { $regex: search, $options: 'i' } },
      { 'customerDetails.phone': { $regex: search, $options: 'i' } },
      { billNumber: { $regex: search, $options: 'i' } },
      { reservationID: { $regex: search, $options: 'i' } }
    ];
  }

  // Filter by bill status
  if (status) {
    query.status = status;
  }

  // Filter by payment status
  if (paymentStatus) {
    query['paymentDetails.paymentStatus'] = paymentStatus;
  }

  // Filter by date range
  if (startDate || endDate) {
    query.generatedAt = {};
    if (startDate) {
      query.generatedAt.$gte = new Date(startDate);
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      query.generatedAt.$lte = end;
    }
  }

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);
  
  // Sort options
  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

  // Execute query with pagination
  const bills = await Bill.find(query)
    .populate({
      path: 'reservation',
      select: 'reservationID status bookingSource',
      options: { strictPopulate: false }
    })
    .sort(sortOptions)
    .skip(skip)
    .limit(parseInt(limit))
    .lean();

  // Get total count for pagination
  const total = await Bill.countDocuments(query);

  res.status(200).json({
    success: true,
    data: bills,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit))
    }
  });
});

// @desc    Get bill by ID
// @route   GET /api/bills/:id
// @access  Private (Manager only)
const getBillById = asyncHandler(async (req, res) => {
  const bill = await Bill.findById(req.params.id)
    .populate({
      path: 'reservation',
      options: { strictPopulate: false }
    })
    .lean();

  if (!bill) {
    return res.status(404).json({
      success: false,
      message: 'Bill not found'
    });
  }

  res.status(200).json({
    success: true,
    data: bill
  });
});

// @desc    Get bills by customer
// @route   GET /api/bills/customer/:customerId
// @access  Private (Manager only)
const getBillsByCustomer = asyncHandler(async (req, res) => {
  const { customerId } = req.params;
  const { page = 1, limit = 10 } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const bills = await Bill.find({
    $or: [
      { 'customerDetails.email': customerId },
      { 'customerDetails.phone': customerId },
      { 'customerDetails.name': { $regex: customerId, $options: 'i' } }
    ]
  })
    .sort({ generatedAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Bill.countDocuments({
    $or: [
      { 'customerDetails.email': customerId },
      { 'customerDetails.phone': customerId },
      { 'customerDetails.name': { $regex: customerId, $options: 'i' } }
    ]
  });

  res.status(200).json({
    success: true,
    data: bills,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit))
    }
  });
});

// @desc    Get bill statistics
// @route   GET /api/bills/stats
// @access  Private (Manager only)
const getBillStatistics = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  // Build date filter
  const dateFilter = {};
  if (startDate || endDate) {
    dateFilter.generatedAt = {};
    if (startDate) {
      dateFilter.generatedAt.$gte = new Date(startDate);
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      dateFilter.generatedAt.$lte = end;
    }
  }

  // Total bills count
  const totalBills = await Bill.countDocuments(dateFilter);

  // Bills by status
  const billsByStatus = await Bill.aggregate([
    { $match: dateFilter },
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);

  // Bills by payment status
  const billsByPaymentStatus = await Bill.aggregate([
    { $match: dateFilter },
    { $group: { _id: '$paymentDetails.paymentStatus', count: { $sum: 1 } } }
  ]);

  // Total revenue
  const revenueStats = await Bill.aggregate([
    { $match: dateFilter },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$paymentDetails.totalAmount' },
        totalPaid: { $sum: '$paymentDetails.totalPaid' },
        totalBalance: { $sum: '$paymentDetails.balanceAmount' }
      }
    }
  ]);

  // Average bill amount
  const avgBillAmount = await Bill.aggregate([
    { $match: dateFilter },
    {
      $group: {
        _id: null,
        avgAmount: { $avg: '$paymentDetails.totalAmount' }
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalBills,
      billsByStatus,
      billsByPaymentStatus,
      revenue: revenueStats[0] || { totalRevenue: 0, totalPaid: 0, totalBalance: 0 },
      averageBillAmount: avgBillAmount[0]?.avgAmount || 0
    }
  });
});

// @desc    Update bill payment
// @route   PUT /api/bills/:id/payment
// @access  Private (Manager only)
const updateBillPayment = asyncHandler(async (req, res) => {
  const { amount, method, notes } = req.body;

  const bill = await Bill.findById(req.params.id);

  if (!bill) {
    return res.status(404).json({
      success: false,
      message: 'Bill not found'
    });
  }

  if (bill.status === 'Cancelled' || bill.status === 'Refunded') {
    return res.status(400).json({
      success: false,
      message: 'Cannot update payment for cancelled or refunded bill'
    });
  }

  // Add new payment
  const newPayment = {
    amount: parseFloat(amount),
    method: method || 'Cash',
    paidAt: new Date(),
    paidBy: req.user._id,
    notes: notes || ''
  };

  bill.paymentDetails.payments.push(newPayment);

  // Update totals
  bill.paymentDetails.totalPaid += parseFloat(amount);
  bill.paymentDetails.balanceAmount = bill.paymentDetails.totalAmount - bill.paymentDetails.totalPaid;

  // Update payment status
  if (bill.paymentDetails.balanceAmount <= 0) {
    bill.paymentDetails.paymentStatus = 'Paid';
    bill.status = 'Paid';
    bill.paidAt = new Date();
  } else if (bill.paymentDetails.totalPaid > 0) {
    bill.paymentDetails.paymentStatus = 'Partial';
  }

  await bill.save();

  res.status(200).json({
    success: true,
    message: 'Payment updated successfully',
    data: bill
  });
});

// @desc    Cancel bill
// @route   PUT /api/bills/:id/cancel
// @access  Private (Manager only)
const cancelBill = asyncHandler(async (req, res) => {
  const bill = await Bill.findById(req.params.id);

  if (!bill) {
    return res.status(404).json({
      success: false,
      message: 'Bill not found'
    });
  }

  if (bill.status === 'Paid') {
    return res.status(400).json({
      success: false,
      message: 'Cannot cancel a paid bill. Consider creating a refund instead.'
    });
  }

  bill.status = 'Cancelled';
  bill.cancelledAt = new Date();

  await bill.save();

  res.status(200).json({
    success: true,
    message: 'Bill cancelled successfully',
    data: bill
  });
});

module.exports = {
  getAllBills,
  getBillById,
  getBillsByCustomer,
  getBillStatistics,
  updateBillPayment,
  cancelBill
};
