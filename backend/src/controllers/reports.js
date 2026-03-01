const asyncHandler = require('../utils/asyncHandler');
const { Reservation, Room, Billing, Customer, Clerk, Report } = require('../models');
const Bill = require('../models/Bill');

// Helper function to map report types to proper enum values
const getReportTypeEnum = (reportType) => {
  const typeMap = {
    'revenue': 'Revenue Report',
    'occupancy': 'Occupancy Report',
    'financial': 'Financial Summary',
    'guest': 'Customer Analytics',
    'customer': 'Customer Analytics',
    'staff': 'Staff Performance',
    'operational': 'Staff Performance',
    'maintenance': 'Maintenance Report'
  };
  return typeMap[reportType.toLowerCase()] || 'Custom Report';
};

// @desc    Get reports data
// @route   GET /api/reports
// @access  Private (Manager only)
const getReportsData = asyncHandler(async (req, res) => {
  // Get available report types and recent reports
  const reportTypes = [
    {
      id: 'revenue',
      name: 'Revenue Report',
      description: 'Comprehensive revenue analysis from bills and payments',
      icon: 'AttachMoney',
      category: 'Financial'
    }
  ];

  // Get recent reports from database
  const recentReports = await Report.find()
    .sort({ createdAt: -1 })
    .limit(10)
    .populate('generatedBy.user', 'name email');

  console.log('=== GET REPORTS DATA ===');
  console.log('Total reports in DB:', await Report.countDocuments());
  console.log('Recent reports count:', recentReports.length);
  console.log('Recent reports:', JSON.stringify(recentReports, null, 2));

  res.status(200).json({
    success: true,
    data: {
      reportTypes,
      recentReports,
      summary: {
        totalReports: await Report.countDocuments(),
        availableTypes: reportTypes.length
      }
    }
  });
});

// @desc    Generate report
// @route   POST /api/reports/generate
// @access  Private (Manager only)
const generateReport = asyncHandler(async (req, res) => {
  // Support both 'type' and 'reportType' for flexibility
  const { reportType, type, dateRange, format = 'pdf', filters = {}, dateFrom, dateTo } = req.body;
  const reportTypeValue = reportType || type;
  
  // Validation
  if (!reportTypeValue) {
    return res.status(400).json({
      success: false,
      message: 'Report type is required'
    });
  }

  // Validation
  if (!reportTypeValue) {
    return res.status(400).json({
      success: false,
      message: 'Report type is required'
    });
  }

  let startDate, endDate;
  
  // Handle different date parameter formats
  if (dateFrom && dateTo) {
    startDate = new Date(dateFrom);
    endDate = new Date(dateTo);
  } else if (filters.startDate && filters.endDate) {
    startDate = new Date(filters.startDate);
    endDate = new Date(filters.endDate);
  } else {
    // Use dateRange parameter
    switch (dateRange) {
      case 'today':
        startDate = new Date();
        startDate.setHours(0, 0, 0, 0);
        endDate = new Date();
        endDate.setHours(23, 59, 59, 999);
        break;
      case 'week':
        endDate = new Date();
        startDate = new Date(endDate - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        endDate = new Date();
        startDate = new Date(endDate.getFullYear(), endDate.getMonth(), 1);
        break;
      case 'quarter':
        endDate = new Date();
        const quarterStart = Math.floor(endDate.getMonth() / 3) * 3;
        startDate = new Date(endDate.getFullYear(), quarterStart, 1);
        break;
      case 'year':
        endDate = new Date();
        startDate = new Date(endDate.getFullYear(), 0, 1);
        break;
      default:
        // Default to last 30 days
        endDate = new Date();
        startDate = new Date(endDate - 30 * 24 * 60 * 60 * 1000);
    }
  }

  let reportData;
  
  // Only support Revenue Report
  if (reportTypeValue !== 'revenue') {
    return res.status(400).json({
      success: false,
      message: 'Only Revenue Report is supported. Please select revenue as the report type.'
    });
  }
  
  // Generate revenue report from bills
  reportData = await generateRevenueReportData(startDate, endDate);

  // Set report type as Revenue Report
  const reportTypeEnum = 'Revenue Report';

  // Save report to database
  const reportRecord = await Report.create({
    title: `${reportTypeEnum} - ${startDate.toLocaleDateString()} to ${endDate.toLocaleDateString()}`,
    type: reportTypeEnum,
    parameters: {
      dateRange: { 
        startDate, 
        endDate,
        period: 'Custom'
      }
    },
    data: reportData,
    generatedBy: {
      user: req.user._id,
      userType: req.user.role || 'Manager',
      userName: req.user.name
    },
    generationDetails: {
      generatedAt: new Date(),
      dataSource: 'Database',
      recordsProcessed: reportData?.summary?.totalRecords || 0
    },
    status: 'Completed'
  });

  console.log('=== REPORT GENERATED ===');
  console.log('Report ID:', reportRecord._id);
  console.log('Report Type:', reportRecord.type);
  console.log('Report Status:', reportRecord.status);
  console.log('Generated By:', reportRecord.generatedBy);

  res.status(200).json({
    success: true,
    message: 'Report generated successfully',
    data: {
      reportId: reportRecord._id,
      reportType: reportTypeValue,
      dateRange: { startDate, endDate },
      format,
      data: reportData,
      generatedAt: new Date(),
      generatedBy: req.user.name
    }
  });
});

const getCustomerReport = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Customer report endpoint', data: {} });
});

const getOperationalReport = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Operational report endpoint', data: {} });
});

const getFinancialReport = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Financial report endpoint', data: {} });
});

const getRoomMaintenanceReport = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Room maintenance report endpoint', data: {} });
});

// Additional functions expected by routes
const generateOccupancyReport = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Generate occupancy report endpoint', data: {} });
});

const generateRevenueReport = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Generate revenue report endpoint', data: {} });
});

const generateCustomReport = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Generate custom report endpoint', data: {} });
});

const getScheduledReports = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Get scheduled reports endpoint', data: [] });
});

const getReportAnalytics = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Get report analytics endpoint', data: {} });
});

const shareReport = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Share report endpoint' });
});

const runScheduledReport = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Run scheduled report endpoint' });
});

// Helper function to generate revenue report data
const generateRevenueReportData = async (startDate, endDate) => {
  // Use Bill model - customerDetails is embedded, not a reference
  const bills = await Bill.find({
    generatedAt: { $gte: startDate, $lte: endDate }
  }).sort({ generatedAt: 1 });

  // Calculate totals
  const summary = {
    totalRecords: bills.length,
    totalRevenue: bills.reduce((sum, bill) => sum + (bill.paymentDetails?.totalAmount || 0), 0),
    totalPaid: bills.reduce((sum, bill) => sum + (bill.paymentDetails?.totalPaid || 0), 0),
    totalBalance: bills.reduce((sum, bill) => sum + (bill.paymentDetails?.balanceAmount || 0), 0),
    avgBillAmount: bills.length > 0 
      ? bills.reduce((sum, bill) => sum + (bill.paymentDetails?.totalAmount || 0), 0) / bills.length
      : 0
  };

  // Group by date for daily breakdown
  const dailyData = bills.reduce((acc, bill) => {
    const date = new Date(bill.generatedAt).toLocaleDateString();
    if (!acc[date]) {
      acc[date] = {
        date,
        totalRevenue: 0,
        totalPaid: 0,
        totalBalance: 0,
        billCount: 0
      };
    }
    acc[date].totalRevenue += bill.paymentDetails?.totalAmount || 0;
    acc[date].totalPaid += bill.paymentDetails?.totalPaid || 0;
    acc[date].totalBalance += bill.paymentDetails?.balanceAmount || 0;
    acc[date].billCount += 1;
    return acc;
  }, {});

  return {
    summary,
    dailyData: Object.values(dailyData),
    bills: bills.map(bill => ({
      billNumber: bill.billNumber,
      customerName: bill.customerDetails?.name || 'N/A',
      roomNumber: bill.roomDetails?.roomNumber || 'N/A',
      date: new Date(bill.generatedAt).toLocaleDateString(),
      totalAmount: bill.paymentDetails?.totalAmount || 0,
      paidAmount: bill.paymentDetails?.totalPaid || 0,
      balance: bill.paymentDetails?.balanceAmount || 0,
      status: bill.paymentDetails?.paymentStatus || 'Unknown'
    })),
    period: { startDate, endDate }
  };
};

// Helper function to generate occupancy report data
const generateOccupancyReportData = async (startDate, endDate) => {
  const totalRooms = await Room.countDocuments();
  
  const occupancyData = await Reservation.aggregate([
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
        occupiedRooms: { $sum: 1 },
        totalGuests: { $sum: '$numberOfGuests' }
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

  return {
    totalRooms,
    dailyOccupancy: occupancyData,
    period: { startDate, endDate }
  };
};

// Helper function to generate guest report data
const generateGuestReport = async (startDate, endDate) => {
  const guestData = await Reservation.aggregate([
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
        _id: null,
        totalGuests: { $sum: '$numberOfGuests' },
        totalReservations: { $sum: 1 },
        avgStayDuration: {
          $avg: {
            $divide: [
              { $subtract: ['$checkOutDate', '$checkInDate'] },
              1000 * 60 * 60 * 24
            ]
          }
        }
      }
    }
  ]);

  return {
    summary: guestData[0] || {},
    period: { startDate, endDate }
  };
};

// Helper function to generate staff report data
const generateStaffReport = async (startDate, endDate) => {
  const staffData = await Clerk.aggregate([
    {
      $match: { isActive: true }
    },
    {
      $lookup: {
        from: 'reservations',
        localField: '_id',
        foreignField: 'assignedClerk',
        as: 'handledReservations'
      }
    },
    {
      $project: {
        name: 1,
        email: 1,
        department: 1,
        totalReservations: { $size: '$handledReservations' },
        recentReservations: {
          $size: {
            $filter: {
              input: '$handledReservations',
              cond: { $gte: ['$$this.createdAt', startDate] }
            }
          }
        }
      }
    }
  ]);

  return {
    staffPerformance: staffData,
    period: { startDate, endDate }
  };
};

// Helper function to generate financial report data
const generateFinancialReport = async (startDate, endDate) => {
  const revenueData = await generateRevenueReportData(startDate, endDate);
  const occupancyData = await generateOccupancyReportData(startDate, endDate);
  
  return {
    revenue: revenueData,
    occupancy: occupancyData,
    period: { startDate, endDate }
  };
};

// Helper function to generate maintenance report data
const generateMaintenanceReport = async (startDate, endDate) => {
  // Get rooms with maintenance status
  const roomsWithIssues = await Room.find({
    status: { $in: ['Maintenance', 'Out of Service'] }
  }).select('roomNumber status floor category');

  // Get recent room status changes within date range
  const maintenanceSummary = await Room.aggregate([
    {
      $match: {
        updatedAt: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  return {
    roomsUnderMaintenance: roomsWithIssues,
    summary: maintenanceSummary,
    totalAffectedRooms: roomsWithIssues.length,
    period: { startDate, endDate }
  };
};

// @desc    Get bill-based revenue reports
// @route   GET /api/reports/bill-revenue
// @access  Private (Manager only)
const getBillRevenueReport = asyncHandler(async (req, res) => {
  const { startDate, endDate, groupBy = 'day' } = req.query;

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
  } else {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    dateFilter.generatedAt = { $gte: thirtyDaysAgo };
  }

  let dateFormat;
  switch (groupBy) {
    case 'month':
      dateFormat = { year: { $year: '$generatedAt' }, month: { $month: '$generatedAt' } };
      break;
    case 'week':
      dateFormat = { year: { $year: '$generatedAt' }, week: { $week: '$generatedAt' } };
      break;
    case 'day':
    default:
      dateFormat = { 
        year: { $year: '$generatedAt' }, 
        month: { $month: '$generatedAt' }, 
        day: { $dayOfMonth: '$generatedAt' } 
      };
  }

  const revenueByPeriod = await Bill.aggregate([
    { $match: dateFilter },
    {
      $group: {
        _id: dateFormat,
        totalRevenue: { $sum: '$paymentDetails.totalAmount' },
        totalPaid: { $sum: '$paymentDetails.totalPaid' },
        totalBalance: { $sum: '$paymentDetails.balanceAmount' },
        billCount: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
  ]);

  const totalSummary = await Bill.aggregate([
    { $match: dateFilter },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$paymentDetails.totalAmount' },
        totalPaid: { $sum: '$paymentDetails.totalPaid' },
        totalBalance: { $sum: '$paymentDetails.balanceAmount' },
        totalBills: { $sum: 1 },
        avgBillAmount: { $avg: '$paymentDetails.totalAmount' }
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: {
      summary: totalSummary[0] || {
        totalRevenue: 0,
        totalPaid: 0,
        totalBalance: 0,
        totalBills: 0,
        avgBillAmount: 0
      },
      revenueByPeriod
    }
  });
});

// @desc    Get payment method breakdown
// @route   GET /api/reports/bill-payment-methods
// @access  Private (Manager only)
const getBillPaymentMethodReport = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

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

  const paymentMethods = await Bill.aggregate([
    { $match: dateFilter },
    { $unwind: { path: '$paymentDetails.payments', preserveNullAndEmptyArrays: true } },
    {
      $group: {
        _id: '$paymentDetails.payments.method',
        totalAmount: { $sum: '$paymentDetails.payments.amount' },
        count: { $sum: 1 }
      }
    },
    { $sort: { totalAmount: -1 } }
  ]);

  const paymentStatus = await Bill.aggregate([
    { $match: dateFilter },
    {
      $group: {
        _id: '$paymentDetails.paymentStatus',
        count: { $sum: 1 },
        totalAmount: { $sum: '$paymentDetails.totalAmount' },
        totalPaid: { $sum: '$paymentDetails.totalPaid' },
        totalBalance: { $sum: '$paymentDetails.balanceAmount' }
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: {
      paymentMethods,
      paymentStatus
    }
  });
});

// @desc    Get top customers report
// @route   GET /api/reports/bill-top-customers
// @access  Private (Manager only)
const getBillTopCustomersReport = asyncHandler(async (req, res) => {
  const { startDate, endDate, limit = 10 } = req.query;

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

  const topCustomers = await Bill.aggregate([
    { $match: dateFilter },
    {
      $group: {
        _id: {
          name: '$customerDetails.name',
          email: '$customerDetails.email',
          phone: '$customerDetails.phone'
        },
        totalSpent: { $sum: '$paymentDetails.totalPaid' },
        totalBills: { $sum: 1 },
        totalBalance: { $sum: '$paymentDetails.balanceAmount' },
        lastVisit: { $max: '$generatedAt' }
      }
    },
    { $sort: { totalSpent: -1 } },
    { $limit: parseInt(limit) }
  ]);

  res.status(200).json({
    success: true,
    data: topCustomers
  });
});

// @desc    Get daily summary report
// @route   GET /api/reports/bill-daily-summary
// @access  Private (Manager only)
const getBillDailySummary = asyncHandler(async (req, res) => {
  const { date } = req.query;

  const targetDate = date ? new Date(date) : new Date();
  targetDate.setHours(0, 0, 0, 0);
  
  const nextDay = new Date(targetDate);
  nextDay.setDate(nextDay.getDate() + 1);

  const dailyBills = await Bill.find({
    generatedAt: {
      $gte: targetDate,
      $lt: nextDay
    }
  }).populate('reservation', 'reservationID status');

  const dailyStats = await Bill.aggregate([
    {
      $match: {
        generatedAt: {
          $gte: targetDate,
          $lt: nextDay
        }
      }
    },
    {
      $group: {
        _id: null,
        totalBills: { $sum: 1 },
        totalRevenue: { $sum: '$paymentDetails.totalAmount' },
        totalPaid: { $sum: '$paymentDetails.totalPaid' },
        totalBalance: { $sum: '$paymentDetails.balanceAmount' },
        avgBillAmount: { $avg: '$paymentDetails.totalAmount' }
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: {
      date: targetDate,
      statistics: dailyStats[0] || {
        totalBills: 0,
        totalRevenue: 0,
        totalPaid: 0,
        totalBalance: 0,
        avgBillAmount: 0
      },
      bills: dailyBills
    }
  });
});

// @desc    Get monthly summary report
// @route   GET /api/reports/bill-monthly-summary
// @access  Private (Manager only)
const getBillMonthlySummary = asyncHandler(async (req, res) => {
  const { year, month } = req.query;

  const targetYear = year ? parseInt(year) : new Date().getFullYear();
  const targetMonth = month ? parseInt(month) - 1 : new Date().getMonth();

  const startDate = new Date(targetYear, targetMonth, 1);
  const endDate = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59, 999);

  const monthlyStats = await Bill.aggregate([
    {
      $match: {
        generatedAt: {
          $gte: startDate,
          $lte: endDate
        }
      }
    },
    {
      $group: {
        _id: null,
        totalBills: { $sum: 1 },
        totalRevenue: { $sum: '$paymentDetails.totalAmount' },
        totalPaid: { $sum: '$paymentDetails.totalPaid' },
        totalBalance: { $sum: '$paymentDetails.balanceAmount' },
        avgBillAmount: { $avg: '$paymentDetails.totalAmount' }
      }
    }
  ]);

  const dailyBreakdown = await Bill.aggregate([
    {
      $match: {
        generatedAt: {
          $gte: startDate,
          $lte: endDate
        }
      }
    },
    {
      $group: {
        _id: { day: { $dayOfMonth: '$generatedAt' } },
        totalRevenue: { $sum: '$paymentDetails.totalAmount' },
        totalPaid: { $sum: '$paymentDetails.totalPaid' },
        billCount: { $sum: 1 }
      }
    },
    { $sort: { '_id.day': 1 } }
  ]);

  const paymentStatusBreakdown = await Bill.aggregate([
    {
      $match: {
        generatedAt: {
          $gte: startDate,
          $lte: endDate
        }
      }
    },
    {
      $group: {
        _id: '$paymentDetails.paymentStatus',
        count: { $sum: 1 },
        totalAmount: { $sum: '$paymentDetails.totalAmount' }
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: {
      month: targetMonth + 1,
      year: targetYear,
      statistics: monthlyStats[0] || {
        totalBills: 0,
        totalRevenue: 0,
        totalPaid: 0,
        totalBalance: 0,
        avgBillAmount: 0
      },
      dailyBreakdown,
      paymentStatusBreakdown
    }
  });
});

// @desc    Get comprehensive dashboard report
// @route   GET /api/reports/bill-dashboard
// @access  Private (Manager only)
const getBillDashboardReport = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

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
  } else {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    dateFilter.generatedAt = { $gte: thirtyDaysAgo };
  }

  const overallStats = await Bill.aggregate([
    { $match: dateFilter },
    {
      $group: {
        _id: null,
        totalBills: { $sum: 1 },
        totalRevenue: { $sum: '$paymentDetails.totalAmount' },
        totalPaid: { $sum: '$paymentDetails.totalPaid' },
        totalBalance: { $sum: '$paymentDetails.balanceAmount' },
        avgBillAmount: { $avg: '$paymentDetails.totalAmount' }
      }
    }
  ]);

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  
  const revenueTrend = await Bill.aggregate([
    {
      $match: {
        generatedAt: { $gte: sevenDaysAgo }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$generatedAt' },
          month: { $month: '$generatedAt' },
          day: { $dayOfMonth: '$generatedAt' }
        },
        revenue: { $sum: '$paymentDetails.totalPaid' },
        billCount: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
  ]);

  const paymentStatusDist = await Bill.aggregate([
    { $match: dateFilter },
    {
      $group: {
        _id: '$paymentDetails.paymentStatus',
        count: { $sum: 1 },
        amount: { $sum: '$paymentDetails.totalAmount' }
      }
    }
  ]);

  const topPaymentMethods = await Bill.aggregate([
    { $match: dateFilter },
    { $unwind: { path: '$paymentDetails.payments', preserveNullAndEmptyArrays: true } },
    {
      $group: {
        _id: '$paymentDetails.payments.method',
        totalAmount: { $sum: '$paymentDetails.payments.amount' },
        count: { $sum: 1 }
      }
    },
    { $sort: { totalAmount: -1 } },
    { $limit: 5 }
  ]);

  res.status(200).json({
    success: true,
    data: {
      statistics: overallStats[0] || {
        totalBills: 0,
        totalRevenue: 0,
        totalPaid: 0,
        totalBalance: 0,
        avgBillAmount: 0
      },
      revenueTrend,
      paymentStatusDistribution: paymentStatusDist,
      topPaymentMethods
    }
  });
});

// @desc    Download report as PDF
// @route   GET /api/reports/:id/download
// @access  Private (Manager only)
const downloadReport = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);

  if (!report) {
    return res.status(404).json({
      success: false,
      message: 'Report not found'
    });
  }

  // Get hotel information
  const { Hotel } = require('../models');
  const hotel = await Hotel.findOne();

  // Get report data based on type
  let reportData = {};
  const startDate = report.parameters?.dateRange?.start ? new Date(report.parameters.dateRange.start) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const endDate = report.parameters?.dateRange?.end ? new Date(report.parameters.dateRange.end) : new Date();

  // Only fetch bills for Revenue Report
  if (report.type.includes('Revenue')) {
    // Get bills for revenue report - customerDetails is embedded, not a reference
    const bills = await Bill.find({
      generatedAt: { $gte: startDate, $lte: endDate }
    }).sort({ generatedAt: -1 })
      .limit(100);

    reportData = {
      bills: bills.map(bill => ({
        billNumber: bill.billNumber,
        customerName: bill.customerDetails?.name || 'N/A',
        roomNumber: bill.roomDetails?.roomNumber || 'N/A',
        date: new Date(bill.generatedAt).toLocaleDateString(),
        totalAmount: bill.paymentDetails?.totalAmount || 0,
        paidAmount: bill.paymentDetails?.totalPaid || 0,
        balance: bill.paymentDetails?.balanceAmount || 0,
        status: bill.paymentDetails?.paymentStatus || 'Unknown'
      })),
      summary: {
        totalBills: bills.length,
        totalRevenue: bills.reduce((sum, bill) => sum + (bill.paymentDetails?.totalAmount || 0), 0),
        totalPaid: bills.reduce((sum, bill) => sum + (bill.paymentDetails?.totalPaid || 0), 0),
        totalBalance: bills.reduce((sum, bill) => sum + (bill.paymentDetails?.balanceAmount || 0), 0)
      }
    };
  } else {
    // Unsupported report type
    return res.status(400).json({
      success: false,
      message: 'Only Revenue Report is supported for PDF generation'
    });
  }

  // Generate PDF
  const PDFDocument = require('pdfkit');
  const doc = new PDFDocument({ margin: 50, size: 'A4' });

  // Set response headers
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${report.reportID}_${report.type.replace(/ /g, '_')}.pdf"`);

  doc.pipe(res);

  // Helper function to draw a line
  const drawLine = (y) => {
    doc.moveTo(50, y).lineTo(545, y).stroke();
  };

  // Header Section
  doc.fontSize(24).fillColor('#1976d2').text(hotel?.name || 'Hotel Management System', { align: 'center' });
  doc.fontSize(10).fillColor('#666666').text(hotel?.brandName || '', { align: 'center' });
  
  if (hotel?.address) {
    doc.fontSize(9).text(
      `${hotel.address.street}, ${hotel.address.city}, ${hotel.address.state}, ${hotel.address.country}`,
      { align: 'center' }
    );
  }
  
  if (hotel?.phone || hotel?.email) {
    doc.text(`Tel: ${hotel?.phone || 'N/A'} | Email: ${hotel?.email || 'N/A'}`, { align: 'center' });
  }
  
  doc.moveDown(0.5);
  drawLine(doc.y);
  doc.moveDown(1);

  // Report Title and Info
  doc.fontSize(18).fillColor('#000000').text(report.type, { align: 'center' });
  doc.fontSize(10).fillColor('#666666').text(`Report ID: ${report.reportID}`, { align: 'center' });
  doc.text(`Generated: ${new Date(report.createdAt).toLocaleString()}`, { align: 'center' });
  doc.text(`Period: ${startDate.toLocaleDateString()} to ${endDate.toLocaleDateString()}`, { align: 'center' });
  doc.moveDown(1);
  drawLine(doc.y);
  doc.moveDown(1);

  // Summary Section
  doc.fontSize(14).fillColor('#1976d2').text('Summary', 50);
  doc.moveDown(0.5);
  
  doc.fontSize(10).fillColor('#000000');
  let yPos = doc.y;

  if (reportData.summary) {
    Object.entries(reportData.summary).forEach(([key, value]) => {
      const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
      const displayValue = typeof value === 'number' && key.toLowerCase().includes('revenue') || key.toLowerCase().includes('amount') || key.toLowerCase().includes('paid') || key.toLowerCase().includes('balance')
        ? `${hotel?.currencySymbol || 'Rs.'} ${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
        : value;
      
      doc.text(`${label}:`, 50, yPos);
      doc.text(displayValue, 250, yPos, { align: 'right', width: 295 });
      yPos += 20;
    });
  }

  doc.moveDown(1);
  drawLine(doc.y);
  doc.moveDown(1);

  // Data Table Section
  doc.fontSize(14).fillColor('#1976d2').text('Detailed Data', 50);
  doc.moveDown(0.5);

  // Revenue Report Table
  if (reportData.bills && reportData.bills.length > 0) {
    const tableTop = doc.y;
    const headers = ['Bill No', 'Customer', 'Room', 'Date', 'Total', 'Paid', 'Balance', 'Status'];
    const columnWidths = [70, 100, 50, 70, 70, 70, 70, 65];
    let xPos = 50;

    // Draw headers
    doc.fontSize(9).fillColor('#FFFFFF');
    doc.rect(50, tableTop, 495, 20).fill('#1976d2');
    
    headers.forEach((header, i) => {
      doc.text(header, xPos + 2, tableTop + 5, { width: columnWidths[i], align: 'left' });
      xPos += columnWidths[i];
    });

    // Draw data rows
    let currentY = tableTop + 25;
    doc.fillColor('#000000');

    reportData.bills.slice(0, 25).forEach((bill, index) => {
      if (currentY > 700) {
        doc.addPage();
        currentY = 50;
      }

      // Alternate row colors
      if (index % 2 === 0) {
        doc.rect(50, currentY - 5, 495, 20).fill('#f5f5f5');
      }

      xPos = 50;
      doc.fontSize(8).fillColor('#000000');
      
      doc.text(bill.billNumber, xPos + 2, currentY, { width: columnWidths[0], align: 'left' });
      xPos += columnWidths[0];
      
      doc.text(bill.customerName, xPos + 2, currentY, { width: columnWidths[1], align: 'left' });
      xPos += columnWidths[1];
      
      doc.text(bill.roomNumber, xPos + 2, currentY, { width: columnWidths[2], align: 'left' });
      xPos += columnWidths[2];
      
      doc.text(bill.date, xPos + 2, currentY, { width: columnWidths[3], align: 'left' });
      xPos += columnWidths[3];
      
      doc.text(`${hotel?.currencySymbol || 'Rs.'} ${bill.totalAmount.toFixed(2)}`, xPos + 2, currentY, { width: columnWidths[4], align: 'right' });
      xPos += columnWidths[4];
      
      doc.text(`${hotel?.currencySymbol || 'Rs.'} ${bill.paidAmount.toFixed(2)}`, xPos + 2, currentY, { width: columnWidths[5], align: 'right' });
      xPos += columnWidths[5];
      
      doc.text(`${hotel?.currencySymbol || 'Rs.'} ${bill.balance.toFixed(2)}`, xPos + 2, currentY, { width: columnWidths[6], align: 'right' });
      xPos += columnWidths[6];
      
      doc.text(bill.status, xPos + 2, currentY, { width: columnWidths[7], align: 'left' });

      currentY += 20;
    });

    // Total Row
    currentY += 10;
    doc.rect(50, currentY - 5, 495, 25).fill('#e3f2fd');
    doc.fontSize(10).fillColor('#000000').font('Helvetica-Bold');
    
    doc.text('TOTAL', 50, currentY, { width: 220, align: 'right' });
    doc.text(`${hotel?.currencySymbol || 'Rs.'} ${reportData.summary.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 270, currentY, { width: 70, align: 'right' });
    doc.text(`${hotel?.currencySymbol || 'Rs.'} ${reportData.summary.totalPaid.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 340, currentY, { width: 70, align: 'right' });
    doc.text(`${hotel?.currencySymbol || 'Rs.'} ${reportData.summary.totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 410, currentY, { width: 70, align: 'right' });
  } else {
    // No data found
    doc.fontSize(12).fillColor('#666666').text('No bill data available for the selected period.', 50, doc.y + 20, { align: 'center' });
  }

  // Footer
  doc.fontSize(8).fillColor('#666666');
  const pageCount = doc.bufferedPageRange().count;
  for (let i = 0; i < pageCount; i++) {
    doc.switchToPage(i);
    doc.text(
      `Page ${i + 1} of ${pageCount} | Generated by ${hotel?.name || 'HMS'} | ${new Date().toLocaleDateString()}`,
      50,
      doc.page.height - 50,
      { align: 'center', width: 495 }
    );
  }

  // Finalize PDF
  doc.end();

  // Update access count
  report.access.viewCount = (report.access.viewCount || 0) + 1;
  report.access.lastViewedAt = new Date();
  await report.save();
});

// @desc    Get single report by ID
// @route   GET /api/reports/:id
// @access  Private (Manager only)
const getReportById = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id)
    .populate('generatedBy.user', 'name email');

  if (!report) {
    return res.status(404).json({
      success: false,
      message: 'Report not found'
    });
  }

  // Update view count
  report.access.viewCount = (report.access.viewCount || 0) + 1;
  report.access.lastViewedAt = new Date();
  await report.save();

  res.status(200).json({
    success: true,
    data: report
  });
});

// @desc    Delete report
// @route   DELETE /api/reports/:id
// @access  Private (Manager only)
const deleteReport = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);

  if (!report) {
    return res.status(404).json({
      success: false,
      message: 'Report not found'
    });
  }

  await report.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Report deleted successfully',
    data: {}
  });
});

// Export all controller methods
module.exports = {
  getReportsData,
  generateReport,
  downloadReport,
  deleteReport,
  getReportById,
  generateOccupancyReport,
  generateRevenueReport,
  generateCustomReport,
  getScheduledReports,
  getReportAnalytics,
  shareReport,
  runScheduledReport,
  getCustomerReport,
  getOperationalReport,
  getFinancialReport,
  getRoomMaintenanceReport,
  getBillRevenueReport,
  getBillPaymentMethodReport,
  getBillTopCustomersReport,
  getBillDailySummary,
  getBillMonthlySummary,
  getBillDashboardReport
};