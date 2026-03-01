const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const clerkSchema = new mongoose.Schema({
  clerkID: {
    type: String,
    unique: true,
    required: true,
    default: function() {
      return 'CLK' + Date.now() + Math.floor(Math.random() * 1000);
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
    required: [true, 'Phone number is required'],
    match: [/^\+?[\d\s-()]+$/, 'Please enter a valid phone number']
  },
  employeeDetails: {
    employeeID: {
      type: String,
      required: [true, 'Employee ID is required'],
      unique: true
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      enum: ['Front Desk', 'Reservations', 'Guest Services', 'Concierge', 'Administration']
    },
    position: {
      type: String,
      required: [true, 'Position is required']
    },
    hireDate: {
      type: Date,
      required: [true, 'Hire date is required']
    },
    salary: {
      type: Number,
      required: [true, 'Salary is required'],
      min: 0
    },
    supervisor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Manager'
    }
  },
  workSchedule: {
    shift: {
      type: String,
      enum: ['Morning', 'Evening', 'Night', 'Rotating'],
      default: 'Morning'
    },
    workDays: [{
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    }],
    startTime: String,
    endTime: String
  },
  permissions: {
    canCheckIn: {
      type: Boolean,
      default: true
    },
    canCheckOut: {
      type: Boolean,
      default: true
    },
    canModifyReservations: {
      type: Boolean,
      default: true
    },
    canProcessPayments: {
      type: Boolean,
      default: true
    },
    canViewReports: {
      type: Boolean,
      default: false
    },
    canManageRooms: {
      type: Boolean,
      default: false
    }
  },
  performance: {
    totalCheckIns: {
      type: Number,
      default: 0
    },
    totalCheckOuts: {
      type: Number,
      default: 0
    },
    totalReservationsHandled: {
      type: Number,
      default: 0
    },
    customerRating: {
      type: Number,
      min: 1,
      max: 5,
      default: 4
    },
    lastPerformanceReview: Date
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: Date,
  currentShift: {
    isOnDuty: {
      type: Boolean,
      default: false
    },
    shiftStart: Date,
    shiftEnd: Date,
    tasksAssigned: [{
      task: String,
      status: {
        type: String,
        enum: ['Pending', 'In Progress', 'Completed'],
        default: 'Pending'
      },
      assignedAt: {
        type: Date,
        default: Date.now
      }
    }]
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
clerkSchema.index({ email: 1 });
clerkSchema.index({ clerkID: 1 });
clerkSchema.index({ 'employeeDetails.employeeID': 1 });

// Virtual for years of service
clerkSchema.virtual('yearsOfService').get(function() {
  if (this.employeeDetails.hireDate) {
    const today = new Date();
    const hireDate = new Date(this.employeeDetails.hireDate);
    return Math.floor((today - hireDate) / (365.25 * 24 * 60 * 60 * 1000));
  }
  return 0;
});

// Hash password before saving
clerkSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Instance method to check password
clerkSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Instance method to check in customer
clerkSchema.methods.checkInCustomer = async function(reservationId, checkInData) {
  if (!this.permissions.canCheckIn) {
    throw new Error('Clerk does not have permission to check in customers');
  }
  
  this.performance.totalCheckIns += 1;
  await this.save();
  
  return {
    success: true,
    message: 'Customer checked in successfully',
    reservationId: reservationId,
    checkInTime: new Date(),
    clerkId: this.clerkID,
    checkInData: checkInData
  };
};

// Instance method to check out customer
clerkSchema.methods.checkOutCustomer = async function(reservationId, checkOutData) {
  if (!this.permissions.canCheckOut) {
    throw new Error('Clerk does not have permission to check out customers');
  }
  
  this.performance.totalCheckOuts += 1;
  await this.save();
  
  return {
    success: true,
    message: 'Customer checked out successfully',
    reservationId: reservationId,
    checkOutTime: new Date(),
    clerkId: this.clerkID,
    checkOutData: checkOutData
  };
};

// Instance method to modify checkout date
clerkSchema.methods.modifyCheckoutDate = async function(reservationId, newCheckoutDate, reason) {
  if (!this.permissions.canModifyReservations) {
    throw new Error('Clerk does not have permission to modify reservations');
  }
  
  return {
    success: true,
    message: 'Checkout date modified successfully',
    reservationId: reservationId,
    newCheckoutDate: new Date(newCheckoutDate),
    reason: reason,
    modifiedBy: this.clerkID,
    modifiedAt: new Date()
  };
};

// Instance method to start shift
clerkSchema.methods.startShift = function() {
  this.currentShift.isOnDuty = true;
  this.currentShift.shiftStart = new Date();
  this.currentShift.shiftEnd = null;
  return this.save();
};

// Instance method to end shift
clerkSchema.methods.endShift = function() {
  this.currentShift.isOnDuty = false;
  this.currentShift.shiftEnd = new Date();
  return this.save();
};

// Instance method to assign task
clerkSchema.methods.assignTask = function(taskDescription) {
  this.currentShift.tasksAssigned.push({
    task: taskDescription,
    status: 'Pending',
    assignedAt: new Date()
  });
  return this.save();
};

// Instance method to update task status
clerkSchema.methods.updateTaskStatus = function(taskIndex, status) {
  if (this.currentShift.tasksAssigned[taskIndex]) {
    this.currentShift.tasksAssigned[taskIndex].status = status;
    return this.save();
  }
  throw new Error('Task not found');
};

module.exports = mongoose.model('Clerk', clerkSchema);