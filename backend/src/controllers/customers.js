const asyncHandler = require('../utils/asyncHandler');
const { Customer } = require('../models');

// @desc    Get all customers
// @route   GET /api/customers
// @access  Private (Staff only)
const getCustomers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 25;
  const startIndex = (page - 1) * limit;

  // Build query
  let query = Customer.find();

  // Add search functionality
  if (req.query.search) {
    query = query.find({
      $or: [
        { name: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } },
        { customerID: { $regex: req.query.search, $options: 'i' } }
      ]
    });
  }

  // Add filtering
  if (req.query.membershipTier) {
    query = query.find({ membershipTier: req.query.membershipTier });
  }

  if (req.query.isActive !== undefined) {
    query = query.find({ isActive: req.query.isActive === 'true' });
  }

  // Execute query
  const customers = await query
    .limit(limit * 1)
    .skip(startIndex)
    .populate('reservations', 'reservationID status dates.checkInDate dates.checkOutDate')
    .sort({ createdAt: -1 });

  // Get total count
  const total = await Customer.countDocuments(query.getFilter());

  res.status(200).json({
    success: true,
    count: customers.length,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    },
    data: customers
  });
});

// @desc    Get single customer
// @route   GET /api/customers/:id
// @access  Private
const getCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id)
    .populate('reservations')
    .populate('billings');

  if (!customer) {
    return res.status(404).json({
      success: false,
      message: 'Customer not found'
    });
  }

  res.status(200).json({
    success: true,
    data: customer
  });
});

// @desc    Create new customer
// @route   POST /api/customers
// @access  Private (Staff only)
const createCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.create(req.body);

  res.status(201).json({
    success: true,
    message: 'Customer created successfully',
    data: customer
  });
});

// @desc    Update customer
// @route   PUT /api/customers/:id
// @access  Private
const updateCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true
    }
  );

  if (!customer) {
    return res.status(404).json({
      success: false,
      message: 'Customer not found'
    });
  }

  res.status(200).json({
    success: true,
    message: 'Customer updated successfully',
    data: customer
  });
});

// @desc    Delete customer
// @route   DELETE /api/customers/:id
// @access  Private (Manager only)
const deleteCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id);

  if (!customer) {
    return res.status(404).json({
      success: false,
      message: 'Customer not found'
    });
  }

  // Check if customer has active reservations
  const { Reservation } = require('../models');
  const activeReservations = await Reservation.find({
    customer: req.params.id,
    status: { $in: ['Confirmed', 'Checked In'] }
  });

  if (activeReservations.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Cannot delete customer with active reservations'
    });
  }

  await customer.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Customer deleted successfully'
  });
});

// @desc    Get customer reservations
// @route   GET /api/customers/:id/reservations
// @access  Private
const getCustomerReservations = asyncHandler(async (req, res) => {
  const { Reservation } = require('../models');
  
  const reservations = await Reservation.find({ customer: req.params.id })
    .populate('room', 'roomNumber roomType dailyRate')
    .sort({ 'dates.checkInDate': -1 });

  res.status(200).json({
    success: true,
    count: reservations.length,
    data: reservations
  });
});

// @desc    Get customer recent reservations (last 5)
// @route   GET /api/customers/:id/recent-reservations
// @access  Private
const getCustomerRecentReservations = asyncHandler(async (req, res) => {
  const { Reservation } = require('../models');
  
  const reservations = await Reservation.find({ customer: req.params.id })
    .populate('room', 'roomNumber roomType dailyRate')
    .sort({ 'dates.checkInDate': -1 })
    .limit(5);

  res.status(200).json({
    success: true,
    count: reservations.length,
    data: reservations
  });
});

// @desc    Get customer billing
// @route   GET /api/customers/:id/billing
// @access  Private
const getCustomerBilling = asyncHandler(async (req, res) => {
  const { Billing } = require('../models');
  
  const bills = await Billing.find({ customer: req.params.id })
    .populate('reservation', 'reservationID dates.checkInDate dates.checkOutDate')
    .sort({ 'invoice.issueDate': -1 });

  res.status(200).json({
    success: true,
    count: bills.length,
    data: bills
  });
});

// @desc    Get customer billing history
// @route   GET /api/customers/:id/billing-history
// @access  Private
const getCustomerBillingHistory = asyncHandler(async (req, res) => {
  const { Billing } = require('../models');
  
  const bills = await Billing.find({ customer: req.params.id })
    .populate('reservation', 'reservationID dates.checkInDate dates.checkOutDate')
    .populate('customer', 'name email')
    .sort({ 'invoice.issueDate': -1 });

  // Add calculated fields for better frontend display
  const enhancedBills = bills.map(bill => ({
    ...bill.toObject(),
    totalAmount: bill.amount?.total || 0,
    paymentStatus: bill.payment?.status || 'Pending',
    issueDate: bill.invoice?.issueDate || bill.createdAt,
    dueDate: bill.invoice?.dueDate
  }));

  res.status(200).json({
    success: true,
    count: enhancedBills.length,
    data: enhancedBills
  });
});

// @desc    Update customer preferences
// @route   PUT /api/customers/:id/preferences
// @access  Private
const updateCustomerPreferences = asyncHandler(async (req, res) => {
  const customer = await Customer.findByIdAndUpdate(
    req.params.id,
    { preferences: req.body },
    {
      new: true,
      runValidators: true
    }
  );

  if (!customer) {
    return res.status(404).json({
      success: false,
      message: 'Customer not found'
    });
  }

  res.status(200).json({
    success: true,
    message: 'Customer preferences updated successfully',
    data: customer.preferences
  });
});

// @desc    Add loyalty points
// @route   POST /api/customers/:id/loyalty-points
// @access  Private (Staff only)
const addLoyaltyPoints = asyncHandler(async (req, res) => {
  const { points, reason } = req.body;
  
  const customer = await Customer.findById(req.params.id);

  if (!customer) {
    return res.status(404).json({
      success: false,
      message: 'Customer not found'
    });
  }

  await customer.addLoyaltyPoints(points);

  res.status(200).json({
    success: true,
    message: `${points} loyalty points added successfully`,
    data: {
      customerId: customer._id,
      totalPoints: customer.loyaltyPoints,
      membershipTier: customer.membershipTier,
      pointsAdded: points,
      reason
    }
  });
});

// @desc    Get customer analytics
// @route   GET /api/customers/analytics
// @access  Private (Manager only)
const getCustomerAnalytics = asyncHandler(async (req, res) => {
  // This is a placeholder for customer analytics
  const totalCustomers = await Customer.countDocuments();
  const activeCustomers = await Customer.countDocuments({ isActive: true });
  const membershipTierBreakdown = await Customer.aggregate([
    {
      $group: {
        _id: '$membershipTier',
        count: { $sum: 1 }
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalCustomers,
      activeCustomers,
      membershipTierBreakdown,
      message: 'Customer analytics data retrieved successfully'
    }
  });
});

// @desc    Get customer stats
// @route   GET /api/customers/:id/stats
// @access  Private
const getCustomerStats = asyncHandler(async (req, res) => {
  const customerId = req.params.id;
  
  // Get customer basic info
  const customer = await Customer.findById(customerId);
  if (!customer) {
    return res.status(404).json({
      success: false,
      message: 'Customer not found'
    });
  }

  // Get customer's reservations stats
  const { Reservation } = require('../models');
  const reservations = await Reservation.find({ customer: customerId });
  
  // Get customer's billing stats
  const { Billing } = require('../models');
  const bills = await Billing.find({ customer: customerId });

  // Calculate stats
  const totalReservations = reservations.length;
  const completedStays = reservations.filter(r => r.status === 'Checked Out').length;
  const upcomingReservations = reservations.filter(r => 
    r.status === 'Confirmed' && new Date(r.dates?.checkInDate) > new Date()
  ).length;
  
  const totalSpent = bills.reduce((sum, bill) => {
    return sum + (bill.amount?.total || 0);
  }, 0);
  
  const averageStayValue = totalReservations > 0 ? totalSpent / totalReservations : 0;
  
  // Get last reservation
  const lastReservation = reservations
    .sort((a, b) => new Date(b.dates?.checkInDate) - new Date(a.dates?.checkInDate))[0];

  // Calculate membership benefits
  const loyaltyPoints = customer.loyaltyPoints || 0;
  const membershipTier = customer.membershipTier || 'Bronze';

  res.status(200).json({
    success: true,
    data: {
      customerId: customer._id,
      customerName: customer.name,
      membershipTier,
      loyaltyPoints,
      totalReservations,
      completedStays,
      upcomingReservations,
      totalSpent,
      averageStayValue: Math.round(averageStayValue * 100) / 100,
      lastStayDate: lastReservation?.dates?.checkOutDate || null,
      joinDate: customer.createdAt,
      isActive: customer.isActive
    }
  });
});

module.exports = {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  getCustomerReservations,
  getCustomerRecentReservations,
  getCustomerBilling,
  getCustomerBillingHistory,
  updateCustomerPreferences,
  addLoyaltyPoints,
  getCustomerAnalytics,
  getCustomerStats
};