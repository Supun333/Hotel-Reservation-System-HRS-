const asyncHandler = require('../utils/asyncHandler');
const { Customer, TravelCompany, Clerk, Manager, Reservation, Room, Billing } = require('../models');
const mongoose = require('mongoose');

// @desc    Get manager dashboard data
// @route   GET /api/manager/dashboard
// @access  Private (Manager only)
const getDashboardData = asyncHandler(async (req, res) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(startOfToday);
  endOfToday.setDate(endOfToday.getDate() + 1);

  // Get total revenue for current month
  const monthlyRevenue = await Billing.aggregate([
    {
      $match: {
        createdAt: { $gte: startOfMonth },
        status: 'Paid'
      }
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$totalAmount' },
        count: { $sum: 1 }
      }
    }
  ]);

  // Get previous month revenue for comparison
  const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
  
  const prevMonthRevenue = await Billing.aggregate([
    {
      $match: {
        createdAt: { $gte: prevMonthStart, $lte: prevMonthEnd },
        status: 'Paid'
      }
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$totalAmount' }
      }
    }
  ]);

  // Calculate revenue growth
  const currentRevenue = monthlyRevenue[0]?.totalRevenue || 0;
  const previousRevenue = prevMonthRevenue[0]?.totalRevenue || 0;
  const revenueGrowth = previousRevenue > 0 
    ? ((currentRevenue - previousRevenue) / previousRevenue * 100).toFixed(1)
    : 0;

  // Get occupancy data
  const totalRooms = await Room.countDocuments();
  const occupiedToday = await Reservation.countDocuments({
    checkInDate: { $lte: now },
    checkOutDate: { $gte: now },
    status: { $in: ['confirmed', 'checked-in'] }
  });
  
  const occupancyRate = totalRooms > 0 ? ((occupiedToday / totalRooms) * 100).toFixed(1) : 0;

  // Get average room rate
  const avgRoomRate = await Billing.aggregate([
    {
      $match: {
        createdAt: { $gte: startOfMonth },
        status: 'Paid'
      }
    },
    {
      $group: {
        _id: null,
        avgRate: { $avg: '$roomCharges' }
      }
    }
  ]);

  // Get guest count for current month
  const guestCount = await Reservation.countDocuments({
    checkInDate: { $gte: startOfMonth },
    status: { $ne: 'cancelled' }
  });

  // Get staff count
  const staffCount = await Clerk.countDocuments({ isActive: true });

  // Get pending tasks (maintenance issues)
  const pendingTasks = await Room.countDocuments({ 
    status: { $in: ['maintenance', 'out-of-order'] }
  });

  // Get today's check-ins and check-outs
  const todaysCheckins = await Reservation.countDocuments({
    checkInDate: {
      $gte: startOfToday,
      $lt: endOfToday
    },
    status: 'confirmed'
  });

  const todaysCheckouts = await Reservation.countDocuments({
    checkOutDate: {
      $gte: startOfToday,
      $lt: endOfToday
    },
    status: 'checked-in'
  });

  res.status(200).json({
    success: true,
    data: {
      revenue: {
        total: currentRevenue,
        growth: parseFloat(revenueGrowth),
        isPositive: revenueGrowth >= 0
      },
      occupancy: {
        rate: parseFloat(occupancyRate),
        occupied: occupiedToday,
        total: totalRooms
      },
      averageRoomRate: avgRoomRate[0]?.avgRate || 0,
      guests: {
        total: guestCount,
        todayCheckins: todaysCheckins,
        todayCheckouts: todaysCheckouts
      },
      staff: {
        active: staffCount,
        pendingTasks
      },
      summary: {
        totalRevenue: currentRevenue,
        revenueGrowth: parseFloat(revenueGrowth),
        occupancyRate: parseFloat(occupancyRate),
        averageRoomRate: avgRoomRate[0]?.avgRate || 0,
        totalGuests: guestCount,
        staffCount,
        pendingTasks,
        maintenanceIssues: pendingTasks
      }
    }
  });
});

// @desc    Get revenue analytics
// @route   GET /api/manager/revenue
// @access  Private (Manager only)
const getRevenueAnalytics = asyncHandler(async (req, res) => {
  const { period = 'monthly', year = new Date().getFullYear() } = req.query;
  
  let groupBy, dateFormat;
  if (period === 'daily') {
    groupBy = { $dayOfMonth: '$createdAt' };
    dateFormat = 'day';
  } else if (period === 'weekly') {
    groupBy = { $week: '$createdAt' };
    dateFormat = 'week';
  } else {
    groupBy = { $month: '$createdAt' };
    dateFormat = 'month';
  }

  const revenueData = await Billing.aggregate([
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
        _id: groupBy,
        revenue: { $sum: '$totalAmount' },
        count: { $sum: 1 }
      }
    },
    {
      $sort: { _id: 1 }
    }
  ]);

  // Get occupancy data for the same period
  const occupancyData = await Reservation.aggregate([
    {
      $match: {
        checkInDate: {
          $gte: new Date(`${year}-01-01`),
          $lt: new Date(`${parseInt(year) + 1}-01-01`)
        },
        status: { $ne: 'cancelled' }
      }
    },
    {
      $group: {
        _id: { $month: '$checkInDate' },
        reservations: { $sum: 1 }
      }
    },
    {
      $sort: { _id: 1 }
    }
  ]);

  // Format data for charts
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const chartData = months.map((month, index) => {
    const monthData = revenueData.find(item => item._id === index + 1);
    const occupancyMonth = occupancyData.find(item => item._id === index + 1);
    
    return {
      month,
      revenue: monthData?.revenue || 0,
      occupancy: occupancyMonth?.reservations || 0,
      transactions: monthData?.count || 0
    };
  });

  res.status(200).json({
    success: true,
    data: {
      chartData,
      totalRevenue: revenueData.reduce((sum, item) => sum + item.revenue, 0),
      totalTransactions: revenueData.reduce((sum, item) => sum + item.count, 0),
      period,
      year
    }
  });
});

// @desc    Get occupancy analytics
// @route   GET /api/manager/occupancy
// @access  Private (Manager only)
const getOccupancyAnalytics = asyncHandler(async (req, res) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  // Get room type distribution
  const roomTypeDistribution = await Room.aggregate([
    {
      $group: {
        _id: '$type',
        count: { $sum: 1 },
        occupied: {
          $sum: {
            $cond: [
              { $eq: ['$status', 'occupied'] },
              1,
              0
            ]
          }
        }
      }
    }
  ]);

  // Get daily occupancy for current month
  const dailyOccupancy = await Reservation.aggregate([
    {
      $match: {
        checkInDate: { $gte: startOfMonth },
        status: { $ne: 'cancelled' }
      }
    },
    {
      $group: {
        _id: { $dayOfMonth: '$checkInDate' },
        bookings: { $sum: 1 }
      }
    },
    {
      $sort: { _id: 1 }
    }
  ]);

  // Calculate occupancy trends
  const totalRooms = await Room.countDocuments();
  const occupancyTrend = dailyOccupancy.map(day => ({
    day: day._id,
    occupancyRate: totalRooms > 0 ? (day.bookings / totalRooms * 100).toFixed(1) : 0,
    bookings: day.bookings
  }));

  res.status(200).json({
    success: true,
    data: {
      roomTypeDistribution: roomTypeDistribution.map(room => ({
        name: room._id,
        value: room.count,
        occupied: room.occupied,
        occupancyRate: room.count > 0 ? (room.occupied / room.count * 100).toFixed(1) : 0
      })),
      dailyOccupancy: occupancyTrend,
      totalRooms,
      currentOccupancy: await Reservation.countDocuments({
        checkInDate: { $lte: now },
        checkOutDate: { $gte: now },
        status: { $in: ['confirmed', 'checked-in'] }
      })
    }
  });
});

// @desc    Get team data
// @route   GET /api/manager/team
// @access  Private (Manager only)
const getTeamData = asyncHandler(async (req, res) => {
  // Get all clerks with their performance data
  const clerks = await Clerk.find({ isActive: true }).select('-password');
  
  // Get managers
  const managers = await Manager.find({ isActive: true }).select('-password');

  // Calculate performance metrics for clerks
  const clerkPerformance = await Promise.all(
    clerks.map(async (clerk) => {
      const reservationsHandled = await Reservation.countDocuments({
        assignedClerk: clerk._id,
        createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } // Last 30 days
      });

      return {
        ...clerk.toObject(),
        performance: {
          reservationsHandled,
          rating: 4.2 + Math.random() * 0.8, // Mock rating for now
          efficiency: Math.floor(85 + Math.random() * 15) // Mock efficiency
        }
      };
    })
  );

  res.status(200).json({
    success: true,
    data: {
      clerks: clerkPerformance,
      managers,
      totalStaff: clerks.length + managers.length,
      activeStaff: clerks.filter(c => c.isActive).length + managers.filter(m => m.isActive).length
    }
  });
});

// @desc    Get team performance data
// @route   GET /api/manager/team/performance
// @access  Private (Manager only)
const getTeamPerformance = asyncHandler(async (req, res) => {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  // Get clerk performance metrics
  const clerkMetrics = await Clerk.aggregate([
    {
      $match: { isActive: true }
    },
    {
      $lookup: {
        from: 'reservations',
        localField: '_id',
        foreignField: 'assignedClerk',
        as: 'reservations'
      }
    },
    {
      $project: {
        name: 1,
        email: 1,
        department: 1,
        reservationsCount: {
          $size: {
            $filter: {
              input: '$reservations',
              cond: { $gte: ['$$this.createdAt', thirtyDaysAgo] }
            }
          }
        },
        totalReservations: { $size: '$reservations' }
      }
    }
  ]);

  // Mock performance data for demonstration
  const performanceData = clerkMetrics.map(clerk => ({
    id: clerk._id,
    name: clerk.name,
    department: clerk.department || 'Front Desk',
    reservationsHandled: clerk.reservationsCount,
    efficiency: Math.floor(80 + Math.random() * 20),
    customerRating: (4.0 + Math.random() * 1.0).toFixed(1),
    punctuality: Math.floor(90 + Math.random() * 10)
  }));

  res.status(200).json({
    success: true,
    data: performanceData
  });
});

module.exports = {
  getDashboardData,
  getRevenueAnalytics,
  getOccupancyAnalytics,
  getTeamData,
  getTeamPerformance
};