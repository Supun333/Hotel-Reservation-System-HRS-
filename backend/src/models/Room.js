const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomID: {
    type: String,
    unique: true,
    required: true,
    default: function() {
      return 'RM' + Date.now() + Math.floor(Math.random() * 1000);
    }
  },
  roomNumber: {
    type: String,
    required: [true, 'Room number is required'],
    unique: true,
    trim: true
  },
  floor: {
    type: Number,
    required: [true, 'Floor is required'],
    min: 1
  },
  roomType: {
    type: String,
    required: [true, 'Room type is required'],
    enum: ['Standard', 'Deluxe', 'Suite', 'Presidential Suite', 'Family Room']
  },
  status: {
    type: String,
    required: [true, 'Room status is required'],
    enum: ['Available', 'Occupied', 'Maintenance', 'Out of Order', 'Reserved', 'Cleaning'],
    default: 'Available'
  },
  dailyRate: {
    type: Number,
    required: [true, 'Daily rate is required'],
    min: 0
  },
  capacity: {
    maxOccupancy: {
      type: Number,
      required: [true, 'Max occupancy is required'],
      min: 1
    },
    bedType: {
      type: String,
      enum: ['Single', 'Double', 'Queen', 'King', 'Twin Beds', 'Bunk Beds'],
      default: 'Double'
    },
    bedCount: {
      type: Number,
      required: [true, 'Bed count is required'],
      min: 1
    }
  },
  amenities: [{
    type: String,
    enum: [
      'Air Conditioning', 'WiFi', 'TV', 'Mini Bar', 'Safe', 'Balcony', 
      'Ocean View', 'City View', 'Garden View', 'Kitchenette', 'Jacuzzi',
      'Room Service', 'Laundry Service', 'Gym Access', 'Pool Access'
    ]
  }],
  size: {
    area: Number, // in square feet
    unit: {
      type: String,
      enum: ['sq ft', 'sq m'],
      default: 'sq ft'
    }
  },
  features: {
    smokingAllowed: {
      type: Boolean,
      default: false
    },
    petFriendly: {
      type: Boolean,
      default: false
    },
    accessible: {
      type: Boolean,
      default: false
    },
    hasKitchen: {
      type: Boolean,
      default: false
    },
    hasBathroom: {
      type: Boolean,
      default: true
    },
    bathroomCount: {
      type: Number,
      default: 1,
      min: 1
    }
  },
  housekeeping: {
    lastCleaned: Date,
    cleaningStatus: {
      type: String,
      enum: ['Clean', 'Dirty', 'In Progress', 'Inspected'],
      default: 'Clean'
    },
    cleaningNotes: String,
    maintenanceIssues: [{
      issue: String,
      reportedDate: {
        type: Date,
        default: Date.now
      },
      priority: {
        type: String,
        enum: ['Low', 'Medium', 'High', 'Critical'],
        default: 'Medium'
      },
      status: {
        type: String,
        enum: ['Reported', 'In Progress', 'Resolved'],
        default: 'Reported'
      },
      resolvedDate: Date
    }]
  },
  pricing: {
    seasonalRates: [{
      season: {
        type: String,
        enum: ['Peak', 'Off-Peak', 'Shoulder', 'Holiday']
      },
      rate: Number,
      startDate: Date,
      endDate: Date
    }],
    weekendRate: Number,
    longStayDiscount: {
      minDays: Number,
      discountPercent: Number
    }
  },
  images: [{
    url: String,
    caption: String,
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  reservations: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Reservation'
  }],
  currentReservation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Reservation'
  },
  lastOccupiedDate: Date,
  totalBookings: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  discriminatorKey: 'roomCategory'
});

// Indexes for better performance
roomSchema.index({ roomNumber: 1 });
roomSchema.index({ roomID: 1 });
roomSchema.index({ status: 1 });
roomSchema.index({ roomType: 1 });
roomSchema.index({ floor: 1 });

// Virtual for occupancy rate
roomSchema.virtual('occupancyRate').get(function() {
  // This would typically be calculated based on historical data
  const totalDaysInYear = 365;
  const occupiedDays = this.totalBookings || 0;
  return (occupiedDays / totalDaysInYear) * 100;
});

// Virtual for current rate based on season
roomSchema.virtual('currentRate').get(function() {
  const today = new Date();
  
  // Check for seasonal rates
  if (this.pricing && this.pricing.seasonalRates) {
    const currentSeasonRate = this.pricing.seasonalRates.find(rate => {
      return today >= rate.startDate && today <= rate.endDate;
    });
    
    if (currentSeasonRate) {
      return currentSeasonRate.rate;
    }
  }
  
  // Check for weekend rates
  const isWeekend = today.getDay() === 0 || today.getDay() === 6;
  if (isWeekend && this.pricing && this.pricing.weekendRate) {
    return this.pricing.weekendRate;
  }
  
  return this.dailyRate;
});

// Instance method to check availability
roomSchema.methods.checkAvailability = function(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  // Check if room is in maintenance or out of order
  if (this.status === 'Maintenance' || this.status === 'Out of Order') {
    return {
      available: false,
      reason: `Room is currently ${this.status.toLowerCase()}`
    };
  }
  
  // Check for overlapping reservations
  // This would typically involve checking the reservations collection
  // For now, we'll return a basic check
  return {
    available: this.status === 'Available',
    reason: this.status !== 'Available' ? `Room is currently ${this.status.toLowerCase()}` : null
  };
};

// Instance method to assign room
roomSchema.methods.assignRoom = function(reservationId, checkInDate, checkOutDate) {
  const availability = this.checkAvailability(checkInDate, checkOutDate);
  
  if (!availability.available) {
    throw new Error(`Cannot assign room: ${availability.reason}`);
  }
  
  this.status = 'Reserved';
  this.currentReservation = reservationId;
  this.totalBookings += 1;
  
  return this.save();
};

// Instance method to check in
roomSchema.methods.checkIn = function() {
  if (this.status !== 'Reserved') {
    throw new Error('Room must be reserved before check-in');
  }
  
  this.status = 'Occupied';
  return this.save();
};

// Instance method to check out
roomSchema.methods.checkOut = function() {
  if (this.status !== 'Occupied') {
    throw new Error('Room must be occupied before check-out');
  }
  
  this.status = 'Cleaning';
  this.lastOccupiedDate = new Date();
  this.currentReservation = null;
  
  return this.save();
};

// Instance method to mark as clean
roomSchema.methods.markAsClean = function(cleaningNotes = '') {
  this.status = 'Available';
  this.housekeeping.lastCleaned = new Date();
  this.housekeeping.cleaningStatus = 'Clean';
  this.housekeeping.cleaningNotes = cleaningNotes;
  
  return this.save();
};

// Instance method to report maintenance issue
roomSchema.methods.reportMaintenanceIssue = function(issue, priority = 'Medium') {
  this.housekeeping.maintenanceIssues.push({
    issue: issue,
    reportedDate: new Date(),
    priority: priority,
    status: 'Reported'
  });
  
  // If it's a critical issue, mark room as out of order
  if (priority === 'Critical') {
    this.status = 'Out of Order';
  }
  
  return this.save();
};

// Instance method to resolve maintenance issue
roomSchema.methods.resolveMaintenanceIssue = function(issueIndex) {
  if (this.housekeeping.maintenanceIssues[issueIndex]) {
    this.housekeeping.maintenanceIssues[issueIndex].status = 'Resolved';
    this.housekeeping.maintenanceIssues[issueIndex].resolvedDate = new Date();
    
    // Check if all critical issues are resolved
    const criticalIssues = this.housekeeping.maintenanceIssues.filter(
      issue => issue.priority === 'Critical' && issue.status !== 'Resolved'
    );
    
    if (criticalIssues.length === 0 && this.status === 'Out of Order') {
      this.status = 'Available';
    }
    
    return this.save();
  }
  
  throw new Error('Maintenance issue not found');
};

// Instance method to calculate total revenue
roomSchema.methods.calculateRevenue = function(startDate, endDate) {
  // This would typically involve aggregating billing data
  // For now, return a basic calculation
  const days = Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24));
  return days * this.currentRate;
};

module.exports = mongoose.model('Room', roomSchema);