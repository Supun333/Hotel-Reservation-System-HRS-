const mongoose = require('mongoose');
const Room = require('./Room');

// ResidentialSuite inherits from Room using discriminator
const residentialSuiteSchema = new mongoose.Schema({
  suiteID: {
    type: String,
    unique: true,
    required: true,
    default: function() {
      return 'STE' + Date.now() + Math.floor(Math.random() * 1000);
    }
  },
  suiteType: {
    type: String,
    required: [true, 'Suite type is required'],
    enum: ['Studio', 'One Bedroom', 'Two Bedroom', 'Three Bedroom', 'Penthouse']
  },
  monthlyRate: {
    type: Number,
    required: [true, 'Monthly rate is required'],
    min: 0
  },
  residentialFeatures: {
    hasFullKitchen: {
      type: Boolean,
      default: true
    },
    hasLivingRoom: {
      type: Boolean,
      default: true
    },
    hasDiningArea: {
      type: Boolean,
      default: true
    },
    hasWasherDryer: {
      type: Boolean,
      default: true
    },
    hasPatio: {
      type: Boolean,
      default: false
    },
    hasGarage: {
      type: Boolean,
      default: false
    },
    petPolicy: {
      allowed: {
        type: Boolean,
        default: true
      },
      deposit: Number,
      monthlyFee: Number,
      restrictions: [String]
    }
  },
  leaseTerms: {
    minimumStayMonths: {
      type: Number,
      default: 1,
      min: 1
    },
    maximumStayMonths: {
      type: Number,
      default: 12
    },
    securityDeposit: {
      type: Number,
      default: function() {
        return this.monthlyRate || 0;
      }
    },
    utilitiesIncluded: [{
      type: String,
      enum: ['Electricity', 'Water', 'Gas', 'Internet', 'Cable TV', 'Trash', 'Parking']
    }],
    additionalFees: [{
      name: String,
      amount: Number,
      frequency: {
        type: String,
        enum: ['One-time', 'Monthly', 'Quarterly', 'Annually']
      }
    }]
  },
  furnishing: {
    level: {
      type: String,
      enum: ['Unfurnished', 'Partially Furnished', 'Fully Furnished'],
      default: 'Fully Furnished'
    },
    items: [{
      category: {
        type: String,
        enum: ['Bedroom', 'Living Room', 'Kitchen', 'Dining', 'Office', 'Other']
      },
      item: String,
      condition: {
        type: String,
        enum: ['Excellent', 'Good', 'Fair', 'Needs Replacement'],
        default: 'Good'
      }
    }]
  },
  currentTenant: {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer'
    },
    leaseStart: Date,
    leaseEnd: Date,
    monthlyRent: Number,
    depositPaid: Number,
    emergencyContact: {
      name: String,
      phone: String,
      relationship: String
    }
  },
  rentalHistory: [{
    tenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer'
    },
    leaseStart: Date,
    leaseEnd: Date,
    monthlyRent: Number,
    reasonForLeaving: String,
    damagesDeducted: Number,
    rating: {
      type: Number,
      min: 1,
      max: 5
    }
  }],
  inspections: [{
    date: {
      type: Date,
      default: Date.now
    },
    type: {
      type: String,
      enum: ['Move-in', 'Move-out', 'Routine', 'Maintenance'],
      required: true
    },
    inspector: String,
    findings: [String],
    photosUrls: [String],
    actionItems: [{
      item: String,
      priority: {
        type: String,
        enum: ['Low', 'Medium', 'High'],
        default: 'Medium'
      },
      status: {
        type: String,
        enum: ['Pending', 'In Progress', 'Completed'],
        default: 'Pending'
      }
    }]
  }],
  financials: {
    totalRevenueGenerated: {
      type: Number,
      default: 0
    },
    averageOccupancyRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    maintenanceCosts: {
      type: Number,
      default: 0
    },
    profitMargin: {
      type: Number,
      default: 0
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for weekly rate
residentialSuiteSchema.virtual('weeklyRate').get(function() {
  return this.monthlyRate / 4.33; // Average weeks per month
});

// Virtual for current occupancy status
residentialSuiteSchema.virtual('isOccupied').get(function() {
  return this.currentTenant && this.currentTenant.customer && 
         this.currentTenant.leaseEnd > new Date();
});

// Virtual for lease expiration warning
residentialSuiteSchema.virtual('leaseExpiringWarning').get(function() {
  if (this.currentTenant && this.currentTenant.leaseEnd) {
    const today = new Date();
    const leaseEnd = new Date(this.currentTenant.leaseEnd);
    const daysUntilExpiry = Math.ceil((leaseEnd - today) / (1000 * 60 * 60 * 24));
    
    if (daysUntilExpiry <= 30 && daysUntilExpiry > 0) {
      return {
        warning: true,
        daysRemaining: daysUntilExpiry,
        message: `Lease expires in ${daysUntilExpiry} days`
      };
    }
  }
  return { warning: false };
});

// Override the calculateRate method from Room
residentialSuiteSchema.methods.calculateRate = function(stayDuration, stayType = 'daily') {
  let rate = 0;
  
  switch (stayType.toLowerCase()) {
    case 'monthly':
      rate = this.monthlyRate;
      break;
    case 'weekly':
      rate = this.weeklyRate;
      break;
    case 'daily':
    default:
      // For residential suites, daily rate is usually higher than monthly rate divided by days
      // Apply a premium for short-term stays
      const baseDailyRate = this.monthlyRate / 30;
      if (stayDuration < 7) {
        rate = baseDailyRate * 1.5; // 50% premium for less than a week
      } else if (stayDuration < 30) {
        rate = baseDailyRate * 1.2; // 20% premium for less than a month
      } else {
        rate = baseDailyRate;
      }
      break;
  }
  
  return rate;
};

// Method to start lease
residentialSuiteSchema.methods.startLease = function(customerId, leaseMonths, monthlyRent) {
  if (this.isOccupied) {
    throw new Error('Suite is currently occupied');
  }
  
  const leaseStart = new Date();
  const leaseEnd = new Date();
  leaseEnd.setMonth(leaseEnd.getMonth() + leaseMonths);
  
  this.currentTenant = {
    customer: customerId,
    leaseStart: leaseStart,
    leaseEnd: leaseEnd,
    monthlyRent: monthlyRent || this.monthlyRate,
    depositPaid: this.leaseTerms.securityDeposit
  };
  
  this.status = 'Occupied';
  return this.save();
};

// Method to end lease
residentialSuiteSchema.methods.endLease = function(reasonForLeaving, damagesDeducted = 0, rating = 3) {
  if (!this.isOccupied) {
    throw new Error('Suite is not currently occupied');
  }
  
  // Move current tenant to rental history
  this.rentalHistory.push({
    tenant: this.currentTenant.customer,
    leaseStart: this.currentTenant.leaseStart,
    leaseEnd: new Date(),
    monthlyRent: this.currentTenant.monthlyRent,
    reasonForLeaving: reasonForLeaving,
    damagesDeducted: damagesDeducted,
    rating: rating
  });
  
  // Calculate revenue generated from this lease
  const leaseMonths = Math.ceil(
    (new Date() - this.currentTenant.leaseStart) / (1000 * 60 * 60 * 24 * 30)
  );
  const revenueGenerated = leaseMonths * this.currentTenant.monthlyRent;
  this.financials.totalRevenueGenerated += revenueGenerated;
  
  // Clear current tenant
  this.currentTenant = {};
  this.status = 'Cleaning';
  
  return this.save();
};

// Method to schedule inspection
residentialSuiteSchema.methods.scheduleInspection = function(type, inspector, date = new Date()) {
  this.inspections.push({
    date: date,
    type: type,
    inspector: inspector,
    findings: [],
    photosUrls: [],
    actionItems: []
  });
  
  return this.save();
};

// Method to complete inspection
residentialSuiteSchema.methods.completeInspection = function(inspectionIndex, findings, actionItems = []) {
  if (this.inspections[inspectionIndex]) {
    this.inspections[inspectionIndex].findings = findings;
    this.inspections[inspectionIndex].actionItems = actionItems;
    return this.save();
  }
  
  throw new Error('Inspection not found');
};

// Method to calculate profitability
residentialSuiteSchema.methods.calculateProfitability = function() {
  const totalRevenue = this.financials.totalRevenueGenerated;
  const totalCosts = this.financials.maintenanceCosts;
  const profit = totalRevenue - totalCosts;
  const profitMargin = totalRevenue > 0 ? (profit / totalRevenue) * 100 : 0;
  
  this.financials.profitMargin = profitMargin;
  
  return {
    totalRevenue,
    totalCosts,
    profit,
    profitMargin
  };
};

// Method to update occupancy rate
residentialSuiteSchema.methods.updateOccupancyRate = function() {
  const totalDays = this.rentalHistory.reduce((total, lease) => {
    const leaseStart = new Date(lease.leaseStart);
    const leaseEnd = new Date(lease.leaseEnd);
    const leaseDays = Math.ceil((leaseEnd - leaseStart) / (1000 * 60 * 60 * 24));
    return total + leaseDays;
  }, 0);
  
  // Add current lease days if occupied
  if (this.isOccupied) {
    const currentLeaseDays = Math.ceil(
      (new Date() - this.currentTenant.leaseStart) / (1000 * 60 * 60 * 24)
    );
    totalDays += currentLeaseDays;
  }
  
  // Calculate since the suite was created
  const daysSinceCreated = Math.ceil(
    (new Date() - this.createdAt) / (1000 * 60 * 60 * 24)
  );
  
  this.financials.averageOccupancyRate = daysSinceCreated > 0 ? 
    (totalDays / daysSinceCreated) * 100 : 0;
  
  return this.save();
};

// Create the ResidentialSuite model as a discriminator of Room
const ResidentialSuite = Room.discriminator('ResidentialSuite', residentialSuiteSchema);

module.exports = ResidentialSuite;