const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const managerSchema = new mongoose.Schema({
  managerID: {
    type: String,
    unique: true,
    required: true,
    default: function() {
      return 'MGR' + Date.now() + Math.floor(Math.random() * 1000);
    }
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please enter a valid email'
    ]
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  phone: {
    type: String,
    required: false, // Made optional for initial setup
    match: [/^\+?[\d\s-()]+$/, 'Please enter a valid phone number']
  },
  employeeDetails: {
    employeeID: {
      type: String,
      required: false, // Made optional for initial setup
      unique: true,
      sparse: true // Allows multiple null values
    },
    department: {
      type: String,
      required: false, // Made optional for initial setup
      enum: ['Operations', 'Finance', 'Human Resources', 'Marketing', 'General Management', 'Food & Beverage', 'Administration']
    },
    position: {
      type: String,
      required: false, // Made optional for initial setup
      enum: ['General Manager', 'Operations Manager', 'Finance Manager', 'HR Manager', 'Marketing Manager', 'Assistant Manager', 'Administrator']
    },
    hireDate: {
      type: Date,
      required: false, // Made optional for initial setup
      default: Date.now
    },
    salary: {
      type: Number,
      required: false, // Made optional for initial setup
      min: 0,
      default: 0
    },
    reportingTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Manager'
    }
  },
  managementLevel: {
    type: String,
    enum: ['Senior', 'Mid-Level', 'Junior'],
    default: 'Mid-Level'
  },
  permissions: {
    canViewAllReports: {
      type: Boolean,
      default: true
    },
    canViewFinancials: {
      type: Boolean,
      default: true
    },
    canManageStaff: {
      type: Boolean,
      default: true
    },
    canManageRates: {
      type: Boolean,
      default: false
    },
    canManageInventory: {
      type: Boolean,
      default: false
    },
    canAccessSystemSettings: {
      type: Boolean,
      default: false
    }
  },
  responsibilities: [{
    area: {
      type: String,
      enum: ['Operations', 'Finance', 'Staff Management', 'Customer Service', 'Marketing', 'Maintenance']
    },
    description: String,
    priority: {
      type: String,
      enum: ['High', 'Medium', 'Low'],
      default: 'Medium'
    }
  }],
  teamMembers: [{
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'teamMembers.employeeType'
    },
    employeeType: {
      type: String,
      enum: ['Clerk', 'Manager']
    },
    assignedDate: {
      type: Date,
      default: Date.now
    }
  }],
  performanceMetrics: {
    targetRevenue: {
      type: Number,
      default: 0
    },
    actualRevenue: {
      type: Number,
      default: 0
    },
    occupancyTargetPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 80
    },
    customerSatisfactionRating: {
      type: Number,
      min: 1,
      max: 5,
      default: 4
    },
    lastPerformanceReview: Date,
    goals: [{
      description: String,
      targetDate: Date,
      status: {
        type: String,
        enum: ['Not Started', 'In Progress', 'Completed', 'Overdue'],
        default: 'Not Started'
      }
    }]
  },
  lastLogin: Date,
  isActive: {
    type: Boolean,
    default: true
  },
  notifications: [{
    message: String,
    type: {
      type: String,
      enum: ['Info', 'Warning', 'Alert', 'Success'],
      default: 'Info'
    },
    isRead: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
managerSchema.index({ email: 1 });
managerSchema.index({ managerID: 1 });
managerSchema.index({ 'employeeDetails.employeeID': 1 });

// Virtual for years of service
managerSchema.virtual('yearsOfService').get(function() {
  if (this.employeeDetails.hireDate) {
    const today = new Date();
    const hireDate = new Date(this.employeeDetails.hireDate);
    return Math.floor((today - hireDate) / (365.25 * 24 * 60 * 60 * 1000));
  }
  return 0;
});

// Virtual for team size
managerSchema.virtual('teamSize').get(function() {
  return this.teamMembers ? this.teamMembers.length : 0;
});

// Hash password before saving
managerSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Instance method to check password
managerSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Instance method to view reports
managerSchema.methods.viewReports = async function(reportType, dateRange) {
  if (!this.permissions.canViewAllReports) {
    throw new Error('Manager does not have permission to view reports');
  }
  
  return {
    success: true,
    message: 'Reports accessed successfully',
    reportType: reportType,
    dateRange: dateRange,
    accessedBy: this.managerID,
    accessedAt: new Date()
  };
};

// Instance method to view financials
managerSchema.methods.viewFinancials = async function(period) {
  if (!this.permissions.canViewFinancials) {
    throw new Error('Manager does not have permission to view financials');
  }
  
  return {
    success: true,
    message: 'Financial data accessed successfully',
    period: period,
    accessedBy: this.managerID,
    accessedAt: new Date()
  };
};

// Instance method to add team member
managerSchema.methods.addTeamMember = function(employeeId, employeeType) {
  if (!this.permissions.canManageStaff) {
    throw new Error('Manager does not have permission to manage staff');
  }
  
  this.teamMembers.push({
    employee: employeeId,
    employeeType: employeeType,
    assignedDate: new Date()
  });
  
  return this.save();
};

// Instance method to remove team member
managerSchema.methods.removeTeamMember = function(employeeId) {
  if (!this.permissions.canManageStaff) {
    throw new Error('Manager does not have permission to manage staff');
  }
  
  this.teamMembers = this.teamMembers.filter(
    member => member.employee.toString() !== employeeId.toString()
  );
  
  return this.save();
};

// Instance method to add goal
managerSchema.methods.addGoal = function(description, targetDate) {
  this.performanceMetrics.goals.push({
    description: description,
    targetDate: new Date(targetDate),
    status: 'Not Started'
  });
  
  return this.save();
};

// Instance method to update goal status
managerSchema.methods.updateGoalStatus = function(goalIndex, status) {
  if (this.performanceMetrics.goals[goalIndex]) {
    this.performanceMetrics.goals[goalIndex].status = status;
    return this.save();
  }
  throw new Error('Goal not found');
};

// Instance method to add notification
managerSchema.methods.addNotification = function(message, type = 'Info') {
  this.notifications.push({
    message: message,
    type: type,
    isRead: false,
    createdAt: new Date()
  });
  
  return this.save();
};

// Instance method to mark notification as read
managerSchema.methods.markNotificationAsRead = function(notificationId) {
  const notification = this.notifications.id(notificationId);
  if (notification) {
    notification.isRead = true;
    return this.save();
  }
  throw new Error('Notification not found');
};

// Instance method to calculate performance score
managerSchema.methods.calculatePerformanceScore = function() {
  const metrics = this.performanceMetrics;
  let score = 0;
  let factors = 0;
  
  // Revenue achievement (40% weight)
  if (metrics.targetRevenue > 0) {
    const revenueAchievement = Math.min(metrics.actualRevenue / metrics.targetRevenue, 1.5);
    score += revenueAchievement * 40;
    factors += 40;
  }
  
  // Customer satisfaction (30% weight)
  if (metrics.customerSatisfactionRating) {
    score += (metrics.customerSatisfactionRating / 5) * 30;
    factors += 30;
  }
  
  // Goal completion (30% weight)
  if (metrics.goals && metrics.goals.length > 0) {
    const completedGoals = metrics.goals.filter(goal => goal.status === 'Completed').length;
    const goalCompletion = completedGoals / metrics.goals.length;
    score += goalCompletion * 30;
    factors += 30;
  }
  
  return factors > 0 ? (score / factors) * 100 : 0;
};

module.exports = mongoose.model('Manager', managerSchema);