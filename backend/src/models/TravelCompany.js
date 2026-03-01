const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const travelCompanySchema = new mongoose.Schema({
  companyID: {
    type: String,
    unique: true,
    required: true,
    default: function() {
      return 'TC' + Date.now() + Math.floor(Math.random() * 1000);
    }
  },
  name: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
    maxlength: [200, 'Company name cannot exceed 200 characters']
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
  contactPerson: {
    name: {
      type: String,
      required: [true, 'Contact person name is required']
    },
    phone: {
      type: String,
      required: [true, 'Contact phone is required']
    },
    email: {
      type: String,
      required: [true, 'Contact email is required']
    },
    designation: String
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  businessDetails: {
    registrationNumber: {
      type: String,
      required: [true, 'Business registration number is required']
    },
    taxID: String,
    licenseNumber: String,
    establishedYear: Number
  },
  billingRecord: {
    totalBookings: {
      type: Number,
      default: 0
    },
    totalRevenue: {
      type: Number,
      default: 0
    },
    outstandingAmount: {
      type: Number,
      default: 0
    },
    creditLimit: {
      type: Number,
      default: 50000
    },
    paymentTerms: {
      type: String,
      enum: ['Net 15', 'Net 30', 'Net 45', 'Net 60'],
      default: 'Net 30'
    }
  },
  contractDetails: {
    contractStartDate: Date,
    contractEndDate: Date,
    commissionRate: {
      type: Number,
      min: 0,
      max: 100,
      default: 10
    },
    discountRate: {
      type: Number,
      min: 0,
      max: 50,
      default: 5
    }
  },
  preferences: {
    preferredRoomTypes: [{
      type: String,
      enum: ['Standard', 'Deluxe', 'Suite', 'Residential']
    }],
    blockBookingMinimum: {
      type: Number,
      default: 5
    },
    advanceBookingDays: {
      type: Number,
      default: 30
    }
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'Suspended', 'Pending Approval'],
    default: 'Pending Approval'
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  },
  lastLogin: Date,
  reservations: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Reservation'
  }],
  billings: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Billing'
  }],
  blockedRooms: [{
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room'
    },
    startDate: Date,
    endDate: Date,
    purpose: String,
    status: {
      type: String,
      enum: ['Active', 'Expired', 'Cancelled'],
      default: 'Active'
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
travelCompanySchema.index({ email: 1 });
travelCompanySchema.index({ companyID: 1 });
travelCompanySchema.index({ 'businessDetails.registrationNumber': 1 });

// Virtual for active reservations count
travelCompanySchema.virtual('activeReservationsCount').get(function() {
  return this.reservations ? this.reservations.length : 0;
});

// Hash password before saving
travelCompanySchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Instance method to check password
travelCompanySchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Instance method to block rooms
travelCompanySchema.methods.blockRooms = function(roomIds, startDate, endDate, purpose) {
  const blockData = roomIds.map(roomId => ({
    room: roomId,
    startDate: new Date(startDate),
    endDate: new Date(endDate),
    purpose: purpose || 'Group booking',
    status: 'Active'
  }));
  
  this.blockedRooms.push(...blockData);
  return this.save();
};

// Instance method to generate company bill
travelCompanySchema.methods.generateCompanyBill = function(reservations, additionalCharges = []) {
  let totalAmount = 0;
  
  // Calculate total from reservations
  if (reservations && reservations.length > 0) {
    totalAmount = reservations.reduce((sum, reservation) => {
      return sum + (reservation.totalAmount || 0);
    }, 0);
  }
  
  // Add additional charges
  const additionalTotal = additionalCharges.reduce((sum, charge) => {
    return sum + (charge.amount || 0);
  }, 0);
  
  totalAmount += additionalTotal;
  
  // Apply company discount
  const discountAmount = (totalAmount * this.contractDetails.discountRate) / 100;
  const finalAmount = totalAmount - discountAmount;
  
  // Update billing record
  this.billingRecord.totalRevenue += finalAmount;
  this.billingRecord.totalBookings += reservations.length;
  
  return {
    subtotal: totalAmount,
    discount: discountAmount,
    finalAmount: finalAmount,
    additionalCharges: additionalCharges,
    paymentTerms: this.billingRecord.paymentTerms,
    billDate: new Date()
  };
};

// Instance method to check credit limit
travelCompanySchema.methods.checkCreditLimit = function(amount) {
  const availableCredit = this.billingRecord.creditLimit - this.billingRecord.outstandingAmount;
  return availableCredit >= amount;
};

// Instance method to update outstanding amount
travelCompanySchema.methods.updateOutstandingAmount = function(amount, operation = 'add') {
  if (operation === 'add') {
    this.billingRecord.outstandingAmount += amount;
  } else if (operation === 'subtract') {
    this.billingRecord.outstandingAmount = Math.max(0, this.billingRecord.outstandingAmount - amount);
  }
  return this.save();
};

module.exports = mongoose.model('TravelCompany', travelCompanySchema);