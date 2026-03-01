const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  reservationID: {
    type: String,
    unique: true,
    required: true,
    default: function() {
      return 'RES' + Date.now() + Math.floor(Math.random() * 1000);
    }
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer'
  },
  travelCompany: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TravelCompany'
  },
  room: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: [true, 'Room is required']
  },
  guestDetails: {
    primaryGuest: {
      name: {
        type: String,
        required: [true, 'Primary guest name is required']
      },
      email: String,
      phone: String,
      idType: {
        type: String,
        enum: ['Passport', 'Driver License', 'National ID', 'Other'],
        required: [true, 'ID type is required']
      },
      idNumber: {
        type: String,
        required: [true, 'ID number is required']
      }
    },
    additionalGuests: [{
      name: String,
      age: Number,
      relationship: {
        type: String,
        enum: ['Spouse', 'Child', 'Parent', 'Sibling', 'Friend', 'Colleague', 'Other']
      }
    }],
    totalGuests: {
      type: Number,
      required: [true, 'Total guests count is required'],
      min: 1
    },
    childrenCount: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  dates: {
    checkInDate: {
      type: Date,
      required: [true, 'Check-in date is required']
    },
    checkOutDate: {
      type: Date,
      required: [true, 'Check-out date is required']
    },
    actualCheckInDate: Date,
    actualCheckOutDate: Date,
    earlyCheckInRequested: {
      type: Boolean,
      default: false
    },
    lateCheckOutRequested: {
      type: Boolean,
      default: false
    }
  },
  status: {
    type: String,
    required: [true, 'Reservation status is required'],
    enum: [
      'Pending', 'Confirmed', 'Checked In', 'Checked Out', 
      'Cancelled', 'No Show', 'Modified', 'Waitlisted'
    ],
    default: 'Pending'
  },
  bookingSource: {
    type: String,
    enum: ['Direct', 'Online', 'Phone', 'Walk-in', 'Travel Agent', 'Corporate', 'Third Party', 'Web'],
    default: 'Direct'
  },
  rateDetails: {
    roomRate: {
      type: Number,
      required: [true, 'Room rate is required'],
      min: 0
    },
    numberOfNights: {
      type: Number,
      required: [true, 'Number of nights is required'],
      min: 1
    },
    baseAmount: {
      type: Number,
      required: [true, 'Base amount is required']
    },
    taxes: {
      salesTax: {
        rate: {
          type: Number,
          default: 8.25
        },
        amount: Number
      },
      occupancyTax: {
        rate: {
          type: Number,
          default: 2
        },
        amount: Number
      },
      cityTax: {
        rate: {
          type: Number,
          default: 1.5
        },
        amount: Number
      }
    },
    fees: {
      serviceFee: {
        type: Number,
        default: 0
      },
      resortFee: {
        type: Number,
        default: 0
      },
      parkingFee: {
        type: Number,
        default: 0
      },
      petFee: {
        type: Number,
        default: 0
      }
    },
    discounts: [{
      type: {
        type: String,
        enum: ['Loyalty', 'Senior', 'Military', 'Corporate', 'Seasonal', 'Promotional']
      },
      amount: Number,
      percentage: Number,
      description: String
    }],
    totalAmount: {
      type: Number,
      required: [true, 'Total amount is required']
    }
  },
  specialRequests: [{
    type: String,
    enum: [
      'High Floor', 'Low Floor', 'Adjoining Rooms', 'Accessible Room',
      'Extra Bed', 'Crib', 'Late Checkout', 'Early Checkin',
      'Flowers', 'Champagne', 'Fruit Basket', 'Special Occasion',
      'Quiet Room', 'Room Service', 'Airport Transfer'
    ]
  }],
  preferences: {
    bedType: {
      type: String,
      enum: ['Single', 'Double', 'Queen', 'King', 'Twin Beds']
    },
    smokingPreference: {
      type: String,
      enum: ['Non-smoking', 'Smoking'],
      default: 'Non-smoking'
    },
    roomLocation: {
      type: String,
      enum: ['Any', 'Ocean View', 'City View', 'Garden View', 'Pool View']
    },
    floorPreference: {
      type: String,
      enum: ['Any', 'High Floor', 'Low Floor', 'Middle Floor']
    }
  },
  paymentDetails: {
    paymentMethod: {
      type: String,
      enum: ['Credit Card', 'Debit Card', 'Cash', 'Bank Transfer', 'Corporate Account'],
      required: [true, 'Payment method is required']
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Partial', 'Paid', 'Refunded', 'Failed'],
      default: 'Pending'
    },
    depositRequired: {
      type: Number,
      default: 0
    },
    depositPaid: {
      type: Number,
      default: 0
    },
    totalPaid: {
      type: Number,
      default: 0
    },
    balanceAmount: {
      type: Number,
      default: function() {
        return this.rateDetails.totalAmount - this.depositPaid;
      }
    }
  },
  cancellationPolicy: {
    type: {
      type: String,
      enum: ['Flexible', 'Moderate', 'Strict', 'Non-refundable'],
      default: 'Moderate'
    },
    cancellationDeadline: Date,
    cancellationFee: Number,
    refundAmount: Number
  },
  modifications: [{
    modifiedDate: {
      type: Date,
      default: Date.now
    },
    modifiedBy: {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: 'modifications.modifiedBy.userType'
      },
      userType: {
        type: String,
        enum: ['Customer', 'Clerk', 'Manager']
      }
    },
    changeType: {
      type: String,
      enum: ['Date Change', 'Room Change', 'Guest Count Change', 'Special Request', 'Rate Change']
    },
    oldValue: String,
    newValue: String,
    reason: String
  }],
  communicationLog: [{
    date: {
      type: Date,
      default: Date.now
    },
    method: {
      type: String,
      enum: ['Email', 'Phone', 'SMS', 'In-Person', 'System']
    },
    direction: {
      type: String,
      enum: ['Inbound', 'Outbound']
    },
    subject: String,
    message: String,
    staff: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'communicationLog.staffType'
    },
    staffType: {
      type: String,
      enum: ['Clerk', 'Manager']
    }
  }],
  billing: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Billing'
  },
  confirmationNumber: {
    type: String,
    unique: true,
    default: function() {
      return 'CNF' + Date.now().toString().slice(-8) + Math.floor(Math.random() * 100);
    }
  },
  notes: [{
    note: String,
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'notes.addedByType'
    },
    addedByType: {
      type: String,
      enum: ['Customer', 'Clerk', 'Manager']
    },
    addedDate: {
      type: Date,
      default: Date.now
    },
    isPrivate: {
      type: Boolean,
      default: false
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
reservationSchema.index({ reservationID: 1 });
reservationSchema.index({ confirmationNumber: 1 });
reservationSchema.index({ 'dates.checkInDate': 1, 'dates.checkOutDate': 1 });
reservationSchema.index({ status: 1 });
reservationSchema.index({ customer: 1 });
reservationSchema.index({ travelCompany: 1 });
reservationSchema.index({ room: 1 });

// Virtual for length of stay
reservationSchema.virtual('lengthOfStay').get(function() {
  if (this.dates.checkInDate && this.dates.checkOutDate) {
    const checkIn = new Date(this.dates.checkInDate);
    const checkOut = new Date(this.dates.checkOutDate);
    return Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
  }
  return 0;
});

// Virtual for days until check-in
reservationSchema.virtual('daysUntilCheckIn').get(function() {
  if (this.dates.checkInDate) {
    const today = new Date();
    const checkIn = new Date(this.dates.checkInDate);
    return Math.ceil((checkIn - today) / (1000 * 60 * 60 * 24));
  }
  return null;
});

// Virtual for guest type (individual or group)
reservationSchema.virtual('guestType').get(function() {
  return this.customer ? 'Individual' : 'Group';
});

// Pre-save middleware to calculate totals
reservationSchema.pre('save', function(next) {
  // Calculate number of nights
  if (this.dates.checkInDate && this.dates.checkOutDate) {
    const checkIn = new Date(this.dates.checkInDate);
    const checkOut = new Date(this.dates.checkOutDate);
    this.rateDetails.numberOfNights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
  }
  
  // Calculate base amount
  if (this.rateDetails.roomRate && this.rateDetails.numberOfNights) {
    this.rateDetails.baseAmount = this.rateDetails.roomRate * this.rateDetails.numberOfNights;
  }
  
  // Calculate taxes
  const baseAmount = this.rateDetails.baseAmount || 0;
  this.rateDetails.taxes.salesTax.amount = (baseAmount * this.rateDetails.taxes.salesTax.rate) / 100;
  this.rateDetails.taxes.occupancyTax.amount = (baseAmount * this.rateDetails.taxes.occupancyTax.rate) / 100;
  this.rateDetails.taxes.cityTax.amount = (baseAmount * this.rateDetails.taxes.cityTax.rate) / 100;
  
  // Calculate total tax amount
  const totalTaxes = this.rateDetails.taxes.salesTax.amount + 
                     this.rateDetails.taxes.occupancyTax.amount + 
                     this.rateDetails.taxes.cityTax.amount;
  
  // Calculate total fees
  const totalFees = Object.values(this.rateDetails.fees).reduce((sum, fee) => sum + (fee || 0), 0);
  
  // Calculate total discounts
  const totalDiscounts = this.rateDetails.discounts.reduce((sum, discount) => {
    return sum + (discount.amount || 0);
  }, 0);
  
  // Calculate final total amount
  this.rateDetails.totalAmount = baseAmount + totalTaxes + totalFees - totalDiscounts;
  
  // Update balance amount
  this.paymentDetails.balanceAmount = this.rateDetails.totalAmount - (this.paymentDetails.depositPaid || 0);
  
  next();
});

// Custom validation: ensure either customer or travelCompany exists
reservationSchema.pre('validate', function(next) {
  if (!this.customer && !this.travelCompany) {
    this.invalidate('customer', 'Either customer or travelCompany is required');
  }
  next();
});

// Instance method to create reservation
reservationSchema.methods.createReservation = function() {
  this.status = 'Confirmed';
  return this.save();
};

// Instance method to cancel reservation
reservationSchema.methods.cancelReservation = function(reason, cancelledBy) {
  const today = new Date();
  const checkInDate = new Date(this.dates.checkInDate);
  const daysUntilCheckIn = Math.ceil((checkInDate - today) / (1000 * 60 * 60 * 24));
  
  // Calculate cancellation fee based on policy and timing
  let cancellationFee = 0;
  let refundAmount = this.paymentDetails.depositPaid || 0;
  
  switch (this.cancellationPolicy.type) {
    case 'Flexible':
      cancellationFee = daysUntilCheckIn < 1 ? this.rateDetails.totalAmount * 0.1 : 0;
      break;
    case 'Moderate':
      cancellationFee = daysUntilCheckIn < 3 ? this.rateDetails.totalAmount * 0.25 : 0;
      break;
    case 'Strict':
      cancellationFee = daysUntilCheckIn < 7 ? this.rateDetails.totalAmount * 0.5 : this.rateDetails.totalAmount * 0.1;
      break;
    case 'Non-refundable':
      cancellationFee = this.rateDetails.totalAmount;
      refundAmount = 0;
      break;
  }
  
  this.cancellationPolicy.cancellationFee = cancellationFee;
  this.cancellationPolicy.refundAmount = Math.max(0, refundAmount - cancellationFee);
  this.status = 'Cancelled';
  
  // Add modification log
  this.modifications.push({
    modifiedBy: {
      user: cancelledBy.id,
      userType: cancelledBy.type
    },
    changeType: 'Cancellation',
    reason: reason,
    oldValue: 'Confirmed',
    newValue: 'Cancelled'
  });
  
  return this.save();
};

// Instance method to modify reservation
reservationSchema.methods.modifyReservation = function(updateData, modifiedBy, reason) {
  const originalData = {
    checkInDate: this.dates.checkInDate,
    checkOutDate: this.dates.checkOutDate,
    room: this.room,
    totalGuests: this.guestDetails.totalGuests
  };
  
  // Apply updates
  Object.assign(this, updateData);
  
  // Log modifications
  Object.keys(updateData).forEach(key => {
    if (originalData[key] && originalData[key] !== updateData[key]) {
      this.modifications.push({
        modifiedBy: {
          user: modifiedBy.id,
          userType: modifiedBy.type
        },
        changeType: this.getChangeType(key),
        oldValue: originalData[key].toString(),
        newValue: updateData[key].toString(),
        reason: reason
      });
    }
  });
  
  return this.save();
};

// Helper method to get change type
reservationSchema.methods.getChangeType = function(fieldName) {
  const fieldMappings = {
    'dates.checkInDate': 'Date Change',
    'dates.checkOutDate': 'Date Change',
    'room': 'Room Change',
    'guestDetails.totalGuests': 'Guest Count Change',
    'specialRequests': 'Special Request',
    'rateDetails': 'Rate Change'
  };
  
  return fieldMappings[fieldName] || 'Other';
};

// Instance method to check in
reservationSchema.methods.checkIn = function(clerkId, actualCheckInTime = new Date()) {
  if (this.status !== 'Confirmed') {
    throw new Error('Reservation must be confirmed before check-in');
  }
  
  this.status = 'Checked In';
  this.dates.actualCheckInDate = actualCheckInTime;
  
  // Add communication log
  this.communicationLog.push({
    method: 'System',
    direction: 'Outbound',
    subject: 'Check-in Completed',
    message: `Guest checked in at ${actualCheckInTime}`,
    staff: clerkId,
    staffType: 'Clerk'
  });
  
  return this.save();
};

// Instance method to check out
reservationSchema.methods.checkOut = function(clerkId, actualCheckOutTime = new Date()) {
  if (this.status !== 'Checked In') {
    throw new Error('Guest must be checked in before check-out');
  }
  
  this.status = 'Checked Out';
  this.dates.actualCheckOutDate = actualCheckOutTime;
  
  // Add communication log
  this.communicationLog.push({
    method: 'System',
    direction: 'Outbound',
    subject: 'Check-out Completed',
    message: `Guest checked out at ${actualCheckOutTime}`,
    staff: clerkId,
    staffType: 'Clerk'
  });
  
  return this.save();
};

// Instance method to add note
reservationSchema.methods.addNote = function(noteText, addedBy, isPrivate = false) {
  this.notes.push({
    note: noteText,
    addedBy: addedBy.id,
    addedByType: addedBy.type,
    isPrivate: isPrivate
  });
  
  return this.save();
};

// Instance method to send communication
reservationSchema.methods.addCommunication = function(method, direction, subject, message, staffId, staffType) {
  this.communicationLog.push({
    method: method,
    direction: direction,
    subject: subject,
    message: message,
    staff: staffId,
    staffType: staffType
  });
  
  return this.save();
};

// Static method to find overlapping reservations
reservationSchema.statics.findOverlappingReservations = function(roomId, checkInDate, checkOutDate, excludeReservationId = null) {
  const query = {
    room: roomId,
    status: { $in: ['Confirmed', 'Checked In'] },
    $or: [
      {
        'dates.checkInDate': { $lt: new Date(checkOutDate) },
        'dates.checkOutDate': { $gt: new Date(checkInDate) }
      }
    ]
  };
  
  if (excludeReservationId) {
    query._id = { $ne: excludeReservationId };
  }
  
  return this.find(query);
};

module.exports = mongoose.model('Reservation', reservationSchema);