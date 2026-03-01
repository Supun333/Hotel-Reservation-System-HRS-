const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reportID: {
    type: String,
    unique: true,
    required: true,
    default: function() {
      return 'RPT' + Date.now() + Math.floor(Math.random() * 1000);
    }
  },
  type: {
    type: String,
    required: [true, 'Report type is required'],
    enum: [
      'Occupancy Report',
      'Revenue Report', 
      'Financial Summary',
      'Customer Analytics',
      'Room Performance',
      'Staff Performance',
      'Booking Trends',
      'Payment Analysis',
      'Cancellation Report',
      'Maintenance Report',
      'Guest Satisfaction',
      'Travel Company Report',
      'Daily Operations',
      'Monthly Summary',
      'Yearly Analysis',
      'Custom Report'
    ]
  },
  title: {
    type: String,
    required: [true, 'Report title is required'],
    trim: true,
    maxlength: [200, 'Report title cannot exceed 200 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Report description cannot exceed 500 characters']
  },
  parameters: {
    dateRange: {
      startDate: {
        type: Date,
        required: [true, 'Start date is required']
      },
      endDate: {
        type: Date,
        required: [true, 'End date is required']
      },
      period: {
        type: String,
        enum: ['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Yearly', 'Custom'],
        default: 'Monthly'
      }
    },
    filters: {
      roomTypes: [{
        type: String,
        enum: ['Standard', 'Deluxe', 'Suite', 'Presidential Suite', 'Family Room']
      }],
      customerTypes: [{
        type: String,
        enum: ['Individual', 'Corporate', 'Travel Company', 'Group']
      }],
      paymentMethods: [{
        type: String,
        enum: ['Credit Card', 'Debit Card', 'Cash', 'Bank Transfer', 'Corporate Account']
      }],
      departments: [{
        type: String,
        enum: ['Front Desk', 'Reservations', 'Guest Services', 'Concierge', 'Administration']
      }],
      status: [{
        type: String
      }]
    },
    groupBy: {
      type: String,
      enum: ['Day', 'Week', 'Month', 'Quarter', 'Year', 'Room Type', 'Customer Type', 'Department', 'Staff'],
      default: 'Month'
    },
    includeDetails: {
      type: Boolean,
      default: false
    }
  },
  data: {
    summary: {
      totalRecords: {
        type: Number,
        default: 0
      },
      totalRevenue: {
        type: Number,
        default: 0
      },
      averageValue: {
        type: Number,
        default: 0
      },
      percentageChange: {
        type: Number,
        default: 0
      }
    },
    metrics: [{
      name: {
        type: String,
        required: [true, 'Metric name is required']
      },
      value: {
        type: mongoose.Schema.Types.Mixed,
        required: [true, 'Metric value is required']
      },
      unit: String,
      category: String,
      trend: {
        direction: {
          type: String,
          enum: ['up', 'down', 'stable']
        },
        percentage: Number
      },
      benchmark: {
        target: Number,
        actual: Number,
        variance: Number
      }
    }],
    charts: [{
      type: {
        type: String,
        enum: ['line', 'bar', 'pie', 'doughnut', 'area', 'scatter'],
        required: [true, 'Chart type is required']
      },
      title: String,
      data: {
        labels: [String],
        datasets: [{
          label: String,
          data: [Number],
          backgroundColor: [String],
          borderColor: [String]
        }]
      },
      options: mongoose.Schema.Types.Mixed
    }],
    tables: [{
      title: String,
      headers: [{
        key: String,
        label: String,
        type: {
          type: String,
          enum: ['text', 'number', 'currency', 'percentage', 'date'],
          default: 'text'
        }
      }],
      rows: [mongoose.Schema.Types.Mixed],
      totals: mongoose.Schema.Types.Mixed,
      pagination: {
        currentPage: Number,
        totalPages: Number,
        totalRecords: Number,
        recordsPerPage: Number
      }
    }],
    insights: [{
      type: {
        type: String,
        enum: ['positive', 'negative', 'neutral', 'warning'],
        required: [true, 'Insight type is required']
      },
      title: String,
      description: String,
      recommendation: String,
      priority: {
        type: String,
        enum: ['Low', 'Medium', 'High', 'Critical'],
        default: 'Medium'
      },
      actionRequired: {
        type: Boolean,
        default: false
      }
    }]
  },
  generatedBy: {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'generatedBy.userType'
    },
    userType: {
      type: String,
      enum: ['Manager', 'Clerk', 'System'],
      required: [true, 'User type is required']
    },
    userName: String
  },
  generationDetails: {
    generatedAt: {
      type: Date,
      default: Date.now
    },
    executionTime: {
      type: Number, // in milliseconds
      default: 0
    },
    dataSource: {
      type: String,
      enum: ['Database', 'API', 'File', 'Manual'],
      default: 'Database'
    },
    recordsProcessed: {
      type: Number,
      default: 0
    },
    queryComplexity: {
      type: String,
      enum: ['Simple', 'Medium', 'Complex'],
      default: 'Medium'
    }
  },
  schedule: {
    isScheduled: {
      type: Boolean,
      default: false
    },
    frequency: {
      type: String,
      enum: ['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Yearly'],
      required: function() {
        return this.schedule.isScheduled;
      }
    },
    nextRunDate: Date,
    lastRunDate: Date,
    recipients: [{
      email: String,
      name: String,
      role: String
    }],
    isActive: {
      type: Boolean,
      default: true
    }
  },
  access: {
    visibility: {
      type: String,
      enum: ['Public', 'Department', 'Management', 'Private'],
      default: 'Management'
    },
    sharedWith: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: 'access.sharedWith.userType'
      },
      userType: {
        type: String,
        enum: ['Manager', 'Clerk']
      },
      permissions: {
        view: {
          type: Boolean,
          default: true
        },
        edit: {
          type: Boolean,
          default: false
        },
        share: {
          type: Boolean,
          default: false
        }
      }
    }],
    downloadCount: {
      type: Number,
      default: 0
    },
    viewCount: {
      type: Number,
      default: 0
    }
  },
  export: {
    formats: [{
      type: String,
      enum: ['PDF', 'Excel', 'CSV', 'JSON'],
      url: String,
      generatedAt: Date,
      fileSize: Number
    }],
    autoExport: {
      enabled: {
        type: Boolean,
        default: false
      },
      formats: [String],
      destination: {
        type: String,
        enum: ['Email', 'Cloud Storage', 'Local Server'],
        default: 'Email'
      }
    }
  },
  status: {
    type: String,
    enum: ['Generating', 'Completed', 'Failed', 'Scheduled', 'Cancelled'],
    default: 'Generating'
  },
  error: {
    hasError: {
      type: Boolean,
      default: false
    },
    errorMessage: String,
    errorCode: String,
    errorDetails: mongoose.Schema.Types.Mixed
  },
  tags: [String],
  notes: String,
  version: {
    type: Number,
    default: 1
  },
  history: [{
    version: Number,
    modifiedAt: Date,
    modifiedBy: {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: 'history.modifiedBy.userType'
      },
      userType: String
    },
    changes: String,
    reason: String
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
reportSchema.index({ reportID: 1 });
reportSchema.index({ type: 1 });
reportSchema.index({ 'generatedBy.user': 1 });
reportSchema.index({ 'parameters.dateRange.startDate': 1, 'parameters.dateRange.endDate': 1 });
reportSchema.index({ status: 1 });
reportSchema.index({ 'schedule.isScheduled': 1, 'schedule.nextRunDate': 1 });

// Virtual for report age in days
reportSchema.virtual('ageInDays').get(function() {
  const today = new Date();
  const generated = new Date(this.generationDetails.generatedAt);
  return Math.floor((today - generated) / (1000 * 60 * 60 * 24));
});

// Virtual for data freshness
reportSchema.virtual('dataFreshness').get(function() {
  const ageInDays = this.ageInDays;
  if (ageInDays === 0) return 'Current';
  if (ageInDays <= 1) return 'Recent';
  if (ageInDays <= 7) return 'Week Old';
  if (ageInDays <= 30) return 'Month Old';
  return 'Outdated';
});

// Instance method to generate occupancy report
reportSchema.methods.generateOccupancyReport = async function(dateRange) {
  const { startDate, endDate } = dateRange;
  
  // This would typically query the Reservation and Room collections
  // For now, we'll create a mock structure
  const occupancyData = {
    totalRooms: 100, // This would come from Room.countDocuments()
    occupiedRooms: 85, // This would come from active reservations
    occupancyRate: 85,
    revPAR: 150, // Revenue per available room
    ADR: 175 // Average daily rate
  };
  
  this.data.summary = {
    totalRecords: occupancyData.totalRooms,
    totalRevenue: occupancyData.occupiedRooms * occupancyData.ADR,
    averageValue: occupancyData.occupancyRate,
    percentageChange: 5.2 // Mock percentage change
  };
  
  this.data.metrics = [
    {
      name: 'Occupancy Rate',
      value: occupancyData.occupancyRate,
      unit: '%',
      category: 'Performance',
      trend: { direction: 'up', percentage: 3.5 },
      benchmark: { target: 80, actual: occupancyData.occupancyRate, variance: 5 }
    },
    {
      name: 'Average Daily Rate',
      value: occupancyData.ADR,
      unit: '$',
      category: 'Revenue',
      trend: { direction: 'up', percentage: 2.1 }
    },
    {
      name: 'Revenue Per Available Room',
      value: occupancyData.revPAR,
      unit: '$',
      category: 'Revenue',
      trend: { direction: 'up', percentage: 5.8 }
    }
  ];
  
  this.status = 'Completed';
  this.generationDetails.generatedAt = new Date();
  
  return this.save();
};

// Instance method to generate revenue report
reportSchema.methods.generateRevenueReport = async function(dateRange) {
  const { startDate, endDate } = dateRange;
  
  // This would typically aggregate billing data
  const revenueData = {
    totalRevenue: 125000,
    roomRevenue: 100000,
    additionalServicesRevenue: 25000,
    averageRevenuePerGuest: 250,
    revenueGrowth: 8.5
  };
  
  this.data.summary = {
    totalRecords: 500, // Number of transactions
    totalRevenue: revenueData.totalRevenue,
    averageValue: revenueData.averageRevenuePerGuest,
    percentageChange: revenueData.revenueGrowth
  };
  
  this.data.metrics = [
    {
      name: 'Total Revenue',
      value: revenueData.totalRevenue,
      unit: '$',
      category: 'Revenue',
      trend: { direction: 'up', percentage: revenueData.revenueGrowth }
    },
    {
      name: 'Room Revenue',
      value: revenueData.roomRevenue,
      unit: '$',
      category: 'Revenue'
    },
    {
      name: 'Additional Services Revenue',
      value: revenueData.additionalServicesRevenue,
      unit: '$',
      category: 'Revenue'
    }
  ];
  
  // Add a revenue breakdown chart
  this.data.charts.push({
    type: 'pie',
    title: 'Revenue Breakdown',
    data: {
      labels: ['Room Revenue', 'Additional Services'],
      datasets: [{
        data: [revenueData.roomRevenue, revenueData.additionalServicesRevenue],
        backgroundColor: ['#3498db', '#2ecc71'],
        borderColor: ['#2980b9', '#27ae60']
      }]
    }
  });
  
  this.status = 'Completed';
  this.generationDetails.generatedAt = new Date();
  
  return this.save();
};

// Instance method to add insight
reportSchema.methods.addInsight = function(insightData) {
  this.data.insights.push({
    type: insightData.type,
    title: insightData.title,
    description: insightData.description,
    recommendation: insightData.recommendation,
    priority: insightData.priority || 'Medium',
    actionRequired: insightData.actionRequired || false
  });
  
  return this.save();
};

// Instance method to increment view count
reportSchema.methods.incrementViewCount = function() {
  this.access.viewCount += 1;
  return this.save();
};

// Instance method to increment download count
reportSchema.methods.incrementDownloadCount = function() {
  this.access.downloadCount += 1;
  return this.save();
};

// Instance method to export report
reportSchema.methods.exportReport = function(format) {
  const exportData = {
    type: format,
    url: `/exports/reports/${this.reportID}.${format.toLowerCase()}`,
    generatedAt: new Date(),
    fileSize: Math.floor(Math.random() * 1000000) // Mock file size
  };
  
  this.export.formats.push(exportData);
  this.incrementDownloadCount();
  
  return this.save();
};

// Instance method to share report
reportSchema.methods.shareReport = function(userId, userType, permissions) {
  const shareData = {
    user: userId,
    userType: userType,
    permissions: permissions || { view: true, edit: false, share: false }
  };
  
  // Check if already shared with this user
  const existingShare = this.access.sharedWith.find(
    share => share.user.toString() === userId.toString()
  );
  
  if (existingShare) {
    existingShare.permissions = permissions;
  } else {
    this.access.sharedWith.push(shareData);
  }
  
  return this.save();
};

// Instance method to schedule report
reportSchema.methods.scheduleReport = function(scheduleData) {
  this.schedule = {
    isScheduled: true,
    frequency: scheduleData.frequency,
    nextRunDate: scheduleData.nextRunDate,
    recipients: scheduleData.recipients || [],
    isActive: true
  };
  
  return this.save();
};

// Instance method to update version
reportSchema.methods.createNewVersion = function(changes, reason, modifiedBy) {
  // Add current version to history
  this.history.push({
    version: this.version,
    modifiedAt: new Date(),
    modifiedBy: modifiedBy,
    changes: changes,
    reason: reason
  });
  
  // Increment version
  this.version += 1;
  
  return this.save();
};

// Static method to find scheduled reports due for execution
reportSchema.statics.findScheduledReports = function() {
  const now = new Date();
  return this.find({
    'schedule.isScheduled': true,
    'schedule.isActive': true,
    'schedule.nextRunDate': { $lte: now }
  });
};

// Static method to get report statistics
reportSchema.statics.getReportStatistics = function(dateRange) {
  return this.aggregate([
    {
      $match: {
        'generationDetails.generatedAt': {
          $gte: new Date(dateRange.startDate),
          $lte: new Date(dateRange.endDate)
        }
      }
    },
    {
      $group: {
        _id: '$type',
        count: { $sum: 1 },
        totalViews: { $sum: '$access.viewCount' },
        totalDownloads: { $sum: '$access.downloadCount' },
        avgExecutionTime: { $avg: '$generationDetails.executionTime' }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);
};

// Static method to find popular reports
reportSchema.statics.findPopularReports = function(limit = 10) {
  return this.find({ status: 'Completed' })
    .sort({ 'access.viewCount': -1, 'access.downloadCount': -1 })
    .limit(limit)
    .populate('generatedBy.user', 'name email');
};

// Pre-save middleware to set next run date for scheduled reports
reportSchema.pre('save', function(next) {
  if (this.schedule.isScheduled && this.schedule.frequency && !this.schedule.nextRunDate) {
    const now = new Date();
    const nextRun = new Date(now);
    
    switch (this.schedule.frequency) {
      case 'Daily':
        nextRun.setDate(now.getDate() + 1);
        break;
      case 'Weekly':
        nextRun.setDate(now.getDate() + 7);
        break;
      case 'Monthly':
        nextRun.setMonth(now.getMonth() + 1);
        break;
      case 'Quarterly':
        nextRun.setMonth(now.getMonth() + 3);
        break;
      case 'Yearly':
        nextRun.setFullYear(now.getFullYear() + 1);
        break;
    }
    
    this.schedule.nextRunDate = nextRun;
  }
  
  next();
});

module.exports = mongoose.model('Report', reportSchema);