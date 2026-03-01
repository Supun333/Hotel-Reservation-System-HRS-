const asyncHandler = require('../utils/asyncHandler');
const { Customer, Reservation, Room, Billing } = require('../models');
const mongoose = require('mongoose');

// @desc    Get analytics data
// @route   GET /api/analytics
// @access  Private (Manager only)
const getAnalytics = asyncHandler(async (req, res) => {
  const { range = '30days' } = req.query;
  
  let startDate;
  const endDate = new Date();
  
  switch (range) {
    case '7days':
      startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      break;
    case '30days':
      startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      break;
    case '90days':
      startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
      break;
    case '1year':
      startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
      break;
    default:
      startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  }

  // Revenue analytics
  const revenueAnalytics = await Billing.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate, $lte: endDate },
        status: 'Paid'
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          day: { $dayOfMonth: '$createdAt' }
        },
        revenue: { $sum: '$totalAmount' },
        transactions: { $sum: 1 },
        avgTransaction: { $avg: '$totalAmount' }
      }
    },
    {
      $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
    }
  ]);

  // Guest analytics
  const guestAnalytics = await Reservation.aggregate([
    {
      $match: {
        checkInDate: { $gte: startDate, $lte: endDate },
        status: { $ne: 'cancelled' }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$checkInDate' },
          month: { $month: '$checkInDate' },
          day: { $dayOfMonth: '$checkInDate' }
        },
        guests: { $sum: '$numberOfGuests' },
        reservations: { $sum: 1 }
      }
    },
    {
      $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
    }
  ]);

  // Occupancy analytics
  const totalRooms = await Room.countDocuments();
  const occupancyAnalytics = await Reservation.aggregate([
    {
      $match: {
        checkInDate: { $gte: startDate, $lte: endDate },
        status: { $ne: 'cancelled' }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$checkInDate' },
          month: { $month: '$checkInDate' },
          day: { $dayOfMonth: '$checkInDate' }
        },
        occupiedRooms: { $sum: 1 }
      }
    },
    {
      $addFields: {
        occupancyRate: {
          $multiply: [
            { $divide: ['$occupiedRooms', totalRooms] },
            100
          ]
        }
      }
    },
    {
      $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
    }
  ]);

  // Room type performance
  const roomTypePerformance = await Reservation.aggregate([
    {
      $match: {
        checkInDate: { $gte: startDate, $lte: endDate },
        status: { $ne: 'cancelled' }
      }
    },
    {
      $lookup: {
        from: 'rooms',
        localField: 'room',
        foreignField: '_id',
        as: 'roomDetails'
      }
    },
    {
      $unwind: '$roomDetails'
    },
    {
      $group: {
        _id: '$roomDetails.type',
        bookings: { $sum: 1 },
        revenue: { $sum: '$totalAmount' },
        avgRate: { $avg: '$totalAmount' }
      }
    }
  ]);

  // Customer source analytics
  const customerSources = await Reservation.aggregate([
    {
      $match: {
        checkInDate: { $gte: startDate, $lte: endDate },
        status: { $ne: 'cancelled' }
      }
    },
    {
      $lookup: {
        from: 'customers',
        localField: 'customer',
        foreignField: '_id',
        as: 'customerDetails'
      }
    },
    {
      $unwind: '$customerDetails'
    },
    {
      $group: {
        _id: '$customerDetails.source',
        count: { $sum: 1 },
        revenue: { $sum: '$totalAmount' }
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: {
      revenue: revenueAnalytics,
      guests: guestAnalytics,
      occupancy: occupancyAnalytics,
      roomTypes: roomTypePerformance,
      customerSources,
      period: {
        range,
        startDate,
        endDate
      },
      summary: {
        totalRevenue: revenueAnalytics.reduce((sum, day) => sum + day.revenue, 0),
        totalGuests: guestAnalytics.reduce((sum, day) => sum + day.guests, 0),
        totalReservations: guestAnalytics.reduce((sum, day) => sum + day.reservations, 0),
        avgOccupancy: occupancyAnalytics.length > 0 
          ? (occupancyAnalytics.reduce((sum, day) => sum + day.occupancyRate, 0) / occupancyAnalytics.length).toFixed(1)
          : 0
      }
    }
  });
});

// @desc    Get financial analytics
// @route   GET /api/financial
// @access  Private (Manager only)
const getFinancialAnalytics = asyncHandler(async (req, res) => {
  const { period = 'monthly', year = new Date().getFullYear() } = req.query;

  // Revenue breakdown
  const revenueBreakdown = await Billing.aggregate([
    {
      $match: {
        createdAt: {
          $gte: new Date(`${year}-01-01`),
          $lt: new Date(`${parseInt(year) + 1}-01-01`)
        },
        status: 'Paid'
      }
    },
    {
      $group: {
        _id: null,
        roomCharges: { $sum: '$roomCharges' },
        taxes: { $sum: '$taxes' },
        additionalCharges: { $sum: '$additionalCharges' },
        totalRevenue: { $sum: '$totalAmount' }
      }
    }
  ]);

  // Monthly revenue trend
  const monthlyRevenue = await Billing.aggregate([
    {
      $match: {
        createdAt: {
          $gte: new Date(`${year}-01-01`),
          $lt: new Date(`${parseInt(year) + 1}-01-01`)
        },
        status: 'Paid'
      }
    },
    {
      $group: {
        _id: { $month: '$createdAt' },
        revenue: { $sum: '$totalAmount' },
        transactions: { $sum: 1 }
      }
    },
    {
      $sort: { _id: 1 }
    }
  ]);

  // Payment method analytics
  const paymentMethods = await Billing.aggregate([
    {
      $match: {
        createdAt: {
          $gte: new Date(`${year}-01-01`),
          $lt: new Date(`${parseInt(year) + 1}-01-01`)
        },
        status: 'Paid'
      }
    },
    {
      $group: {
        _id: '$paymentMethod',
        count: { $sum: 1 },
        amount: { $sum: '$totalAmount' }
      }
    }
  ]);

  // Format monthly data
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyData = months.map((month, index) => {
    const monthData = monthlyRevenue.find(item => item._id === index + 1);
    return {
      month,
      revenue: monthData?.revenue || 0,
      transactions: monthData?.transactions || 0
    };
  });

  res.status(200).json({
    success: true,
    data: {
      breakdown: revenueBreakdown[0] || {
        roomCharges: 0,
        taxes: 0,
        additionalCharges: 0,
        totalRevenue: 0
      },
      monthlyTrend: monthlyData,
      paymentMethods,
      year: parseInt(year),
      period
    }
  });
});

// @desc    Get dashboard analytics for clerk
// @route   GET /api/analytics/dashboard
// @access  Private (Clerk/Manager)
const getDashboardAnalytics = asyncHandler(async (req, res) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const startOfDay = new Date(now.setHours(0, 0, 0, 0));
  const endOfDay = new Date(now.setHours(23, 59, 59, 999));
  
  // Get total rooms count
  const totalRooms = await Room.countDocuments();
  
  // Get room status breakdown from database
  const roomsByStatus = await Room.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);
  
  // Convert to object for easy access
  const roomStatusMap = {};
  roomsByStatus.forEach(item => {
    roomStatusMap[item._id] = item.count;
  });
  
  const availableRooms = roomStatusMap['Available'] || 0;
  const occupiedRooms = roomStatusMap['Occupied'] || 0;
  const dirtyRooms = roomStatusMap['Dirty'] || 0;
  const maintenanceRooms = roomStatusMap['Maintenance'] || 0;
  const outOfOrderRooms = roomStatusMap['Out of Order'] || 0;
  
  // Get current occupancy from checked-in reservations
  const checkedInReservations = await Reservation.countDocuments({
    status: 'Checked In',
    'dates.checkInDate': { $lte: now },
    'dates.checkOutDate': { $gte: now }
  });
  
  const occupancyRate = totalRooms > 0 ? ((occupiedRooms / totalRooms) * 100).toFixed(1) : 0;
  
  // Get today's check-ins count
  const todaysCheckIns = await Reservation.countDocuments({
    'dates.actualCheckInDate': {
      $gte: startOfDay,
      $lte: endOfDay
    },
    status: 'Checked In'
  });
  
  // Get today's check-outs count
  const todaysCheckOuts = await Reservation.countDocuments({
    'dates.actualCheckOutDate': {
      $gte: startOfDay,
      $lte: endOfDay
    },
    status: 'Checked Out'
  });
  
  // Get pending check-ins for today
  const pendingCheckIns = await Reservation.countDocuments({
    'dates.checkInDate': {
      $gte: startOfDay,
      $lte: endOfDay
    },
    status: { $in: ['Confirmed', 'Pending'] }
  });
  
  // Get expected check-outs for today
  const expectedCheckOuts = await Reservation.countDocuments({
    'dates.checkOutDate': {
      $gte: startOfDay,
      $lte: endOfDay
    },
    status: 'Checked In'
  });
  
  // Get monthly revenue (from reservations with payment)
  const monthlyRevenueData = await Reservation.aggregate([
    {
      $match: {
        'dates.checkInDate': { $gte: startOfMonth, $lte: endOfMonth },
        status: { $in: ['Checked In', 'Checked Out', 'Confirmed'] }
      }
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$paymentDetails.totalPaid' },
        totalExpectedRevenue: { $sum: '$rateDetails.totalAmount' },
        reservationCount: { $sum: 1 }
      }
    }
  ]);
  
  const monthlyRevenue = monthlyRevenueData.length > 0 ? monthlyRevenueData[0].totalRevenue || 0 : 0;
  const expectedRevenue = monthlyRevenueData.length > 0 ? monthlyRevenueData[0].totalExpectedRevenue || 0 : 0;
  const reservationCount = monthlyRevenueData.length > 0 ? monthlyRevenueData[0].reservationCount : 0;
  
  // Calculate average room rate for this month
  const averageRoomRate = reservationCount > 0 ? (expectedRevenue / reservationCount).toFixed(2) : 0;
  
  // Get revenue by month for the last 6 months
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const revenueByMonth = await Reservation.aggregate([
    {
      $match: {
        'dates.checkInDate': { $gte: sixMonthsAgo },
        status: { $in: ['Checked In', 'Checked Out', 'Confirmed'] }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$dates.checkInDate' },
          month: { $month: '$dates.checkInDate' }
        },
        revenue: { $sum: '$paymentDetails.totalPaid' },
        expectedRevenue: { $sum: '$rateDetails.totalAmount' },
        reservations: { $sum: 1 }
      }
    },
    {
      $sort: { '_id.year': 1, '_id.month': 1 }
    }
  ]);
  
  // Format monthly data
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const chartData = revenueByMonth.map(item => ({
    month: `${months[item._id.month - 1]} ${item._id.year}`,
    revenue: item.revenue || 0,
    expectedRevenue: item.expectedRevenue || 0,
    reservations: item.reservations
  }));
  
  // Get room type distribution
  const roomTypeDistribution = await Reservation.aggregate([
    {
      $match: {
        'dates.checkInDate': { $gte: startOfMonth, $lte: endOfMonth },
        status: { $in: ['Checked In', 'Checked Out', 'Confirmed'] }
      }
    },
    {
      $lookup: {
        from: 'rooms',
        localField: 'room',
        foreignField: '_id',
        as: 'roomDetails'
      }
    },
    {
      $unwind: '$roomDetails'
    },
    {
      $group: {
        _id: '$roomDetails.roomType',
        count: { $sum: 1 },
        revenue: { $sum: '$paymentDetails.totalPaid' }
      }
    }
  ]);
  
  // Get payment status breakdown
  const paymentStatusBreakdown = await Reservation.aggregate([
    {
      $match: {
        'dates.checkInDate': { $gte: startOfMonth, $lte: endOfMonth },
        status: { $in: ['Checked In', 'Checked Out', 'Confirmed'] }
      }
    },
    {
      $group: {
        _id: '$paymentDetails.paymentStatus',
        count: { $sum: 1 },
        amount: { $sum: '$paymentDetails.totalPaid' }
      }
    }
  ]);
  
  // Get reservation status breakdown
  const reservationStatusBreakdown = await Reservation.aggregate([
    {
      $match: {
        'dates.checkInDate': { $gte: startOfMonth, $lte: endOfMonth }
      }
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);
  
  res.status(200).json({
    success: true,
    data: {
      kpis: {
        // Occupancy metrics
        occupancyRate: parseFloat(occupancyRate),
        occupiedRooms,
        totalRooms,
        availableRooms,
        
        // Financial metrics
        averageRoomRate: parseFloat(averageRoomRate),
        monthlyRevenue,
        expectedRevenue,
        reservationCount,
        
        // Daily operations
        todaysCheckIns,
        todaysCheckOuts,
        pendingCheckIns,
        expectedCheckOuts,
        
        // Room status details
        dirtyRooms,
        maintenanceRooms,
        outOfOrderRooms
      },
      charts: {
        revenueByMonth: chartData,
        roomTypeDistribution,
        paymentStatus: paymentStatusBreakdown,
        reservationStatus: reservationStatusBreakdown,
        roomStatus: roomsByStatus
      },
      period: {
        current: {
          month: months[new Date().getMonth()],
          year: new Date().getFullYear()
        }
      }
    }
  });
});

module.exports = {
  getAnalytics,
  getFinancialAnalytics,
  getDashboardAnalytics
};