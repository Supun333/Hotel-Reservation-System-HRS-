const mongoose = require('mongoose');

const hotelSchema = new mongoose.Schema({
  hotelID: {
    type: String,
    unique: true,
    required: true,
    default: function() {
      return 'HTL' + Date.now() + Math.floor(Math.random() * 1000);
    }
  },
  name: {
    type: String,
    required: [true, 'Hotel name is required'],
    trim: true,
    maxlength: [200, 'Hotel name cannot exceed 200 characters']
  },
  brandName: {
    type: String,
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Hotel email is required'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phone: {
    type: String,
    required: [true, 'Hotel phone is required']
  },
  address: {
    street: {
      type: String,
      required: [true, 'Street address is required']
    },
    city: {
      type: String,
      required: [true, 'City is required']
    },
    state: {
      type: String,
      required: [true, 'State/Province is required']
    },
    country: {
      type: String,
      required: [true, 'Country is required']
    },
    zipCode: {
      type: String,
      required: [true, 'Zip/Postal code is required']
    }
  },
  website: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  logo: {
    type: String // URL to logo image
  },
  starRating: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  },
  totalRooms: {
    type: Number,
    default: 0
  },
  totalFloors: {
    type: Number,
    default: 1
  },
  amenities: [{
    type: String,
    enum: [
      'WiFi',
      'Parking',
      'Pool',
      'Gym',
      'Spa',
      'Restaurant',
      'Bar',
      'Room Service',
      'Laundry',
      'Conference Room',
      'Business Center',
      'Airport Shuttle',
      '24/7 Reception',
      'Concierge',
      'Pet Friendly'
    ]
  }],
  checkInTime: {
    type: String,
    default: '14:00'
  },
  checkOutTime: {
    type: String,
    default: '11:00'
  },
  currency: {
    type: String,
    default: 'USD',
    enum: ['USD', 'EUR', 'GBP', 'LKR', 'INR', 'AUD', 'CAD', 'JPY', 'CNY', 'AED', 'SGD', 'MYR', 'THB', 'ZAR', 'CHF']
  },
  currencySymbol: {
    type: String,
    default: '$'
  },
  timezone: {
    type: String,
    default: 'UTC'
  },
  taxRate: {
    type: Number,
    default: 10,
    min: 0,
    max: 100
  },
  cancellationPolicy: {
    type: String,
    default: 'Free cancellation up to 24 hours before check-in'
  },
  paymentMethods: [{
    type: String,
    enum: ['Cash', 'Credit Card', 'Debit Card', 'Bank Transfer', 'Corporate Account', 'Online Payment'],
    default: ['Cash', 'Credit Card']
  }],
  socialMedia: {
    facebook: String,
    twitter: String,
    instagram: String,
    linkedin: String
  },
  settings: {
    allowOnlineBooking: {
      type: Boolean,
      default: true
    },
    requireApproval: {
      type: Boolean,
      default: false
    },
    sendEmailNotifications: {
      type: Boolean,
      default: true
    },
    sendSMSNotifications: {
      type: Boolean,
      default: false
    },
    autoCheckout: {
      type: Boolean,
      default: false
    },
    loyaltyProgram: {
      type: Boolean,
      default: false
    }
  },
  primaryManager: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Manager',
    required: [true, 'Primary manager is required']
  },
  isSetupCompleted: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  setupCompletedAt: {
    type: Date
  },
  registrationDate: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
hotelSchema.index({ hotelID: 1 });
hotelSchema.index({ email: 1 });
hotelSchema.index({ isSetupCompleted: 1 });
hotelSchema.index({ isActive: 1 });

// Virtual for full address
hotelSchema.virtual('fullAddress').get(function() {
  if (!this.address) return '';
  const { street, city, state, country, zipCode } = this.address;
  return `${street}, ${city}, ${state} ${zipCode}, ${country}`;
});

// Virtual for formatted check-in/out time
hotelSchema.virtual('businessHours').get(function() {
  return `Check-in: ${this.checkInTime} | Check-out: ${this.checkOutTime}`;
});

// Instance method to complete setup
hotelSchema.methods.completeSetup = function() {
  this.isSetupCompleted = true;
  this.setupCompletedAt = new Date();
  return this.save();
};

// Static method to check if any hotel is registered
hotelSchema.statics.isSystemSetup = async function() {
  const count = await this.countDocuments({ isSetupCompleted: true });
  return count > 0;
};

// Static method to get active hotel
hotelSchema.statics.getActiveHotel = async function() {
  return this.findOne({ isSetupCompleted: true, isActive: true })
    .populate('primaryManager', 'name email phone');
};

// Pre-save middleware
hotelSchema.pre('save', function(next) {
  // Auto-set currency symbol based on currency code
  if (this.currency && this.isModified('currency')) {
    const { getCurrencySymbol } = require('../utils/currency');
    this.currencySymbol = getCurrencySymbol(this.currency);
  }
  
  // Auto-complete setup if primary manager is set
  if (this.primaryManager && !this.isSetupCompleted) {
    this.isSetupCompleted = true;
    this.setupCompletedAt = new Date();
  }
  next();
});

module.exports = mongoose.model('Hotel', hotelSchema);
