const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const customerSchema = new mongoose.Schema({
  customerID: {
    type: String,
    unique: true,
    required: true,
    default: function() {
      return 'CUST' + Date.now() + Math.floor(Math.random() * 1000);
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
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  creditCard: {
    number: {
      type: String,
      select: false // Sensitive data
    },
    expiryDate: {
      type: String,
      select: false
    },
    cvv: {
      type: String,
      select: false
    },
    holderName: String
  },
  dateOfBirth: Date,
  preferences: {
    roomType: {
      type: String,
      enum: ['Standard', 'Deluxe', 'Suite', 'Residential'],
      default: 'Standard'
    },
    smokingPreference: {
      type: String,
      enum: ['Non-smoking', 'Smoking'],
      default: 'Non-smoking'
    },
    bedType: {
      type: String,
      enum: ['Single', 'Double', 'Queen', 'King'],
      default: 'Double'
    }
  },
  loyaltyPoints: {
    type: Number,
    default: 0
  },
  membershipTier: {
    type: String,
    enum: ['Bronze', 'Silver', 'Gold', 'Platinum'],
    default: 'Bronze'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: Date,
  reservations: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Reservation'
  }],
  billings: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Billing'
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
customerSchema.index({ email: 1 });
customerSchema.index({ customerID: 1 });
customerSchema.index({ phone: 1 });

// Virtual for customer's age
customerSchema.virtual('age').get(function() {
  if (this.dateOfBirth) {
    const today = new Date();
    const birthDate = new Date(this.dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }
});

// Hash password before saving
customerSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Instance method to check password
customerSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Instance method to make reservation
customerSchema.methods.makeReservation = function(reservationData) {
  // This will be implemented in the reservation service
  return {
    success: true,
    message: 'Reservation method called',
    data: reservationData
  };
};

// Instance method to update details
customerSchema.methods.updateDetails = function(updateData) {
  Object.assign(this, updateData);
  return this.save();
};

// Instance method to pay bill
customerSchema.methods.payBill = function(billingId, paymentData) {
  // This will be implemented in the billing service
  return {
    success: true,
    message: 'Payment method called',
    billingId,
    paymentData
  };
};

// Instance method to add loyalty points
customerSchema.methods.addLoyaltyPoints = function(points) {
  this.loyaltyPoints += points;
  
  // Update membership tier based on points
  if (this.loyaltyPoints >= 10000) {
    this.membershipTier = 'Platinum';
  } else if (this.loyaltyPoints >= 5000) {
    this.membershipTier = 'Gold';
  } else if (this.loyaltyPoints >= 2000) {
    this.membershipTier = 'Silver';
  }
  
  return this.save();
};

module.exports = mongoose.model('Customer', customerSchema);