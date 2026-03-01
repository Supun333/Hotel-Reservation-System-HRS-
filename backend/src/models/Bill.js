const mongoose = require('mongoose');

const billSchema = new mongoose.Schema({
  billNumber: {
    type: String,
    unique: true
  },
  
  reservation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Reservation',
    required: true
  },
  
  reservationID: {
    type: String,
    required: true
  },
  
  customerDetails: {
    name: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    address: String
  },
  
  roomDetails: {
    roomNumber: {
      type: String,
      required: true
    },
    roomType: {
      type: String,
      required: true
    },
    roomRate: {
      type: Number,
      required: true
    }
  },
  
  stayDetails: {
    checkInDate: {
      type: Date,
      required: true
    },
    checkOutDate: {
      type: Date,
      required: true
    },
    actualCheckInDate: Date,
    actualCheckOutDate: Date,
    numberOfNights: {
      type: Number,
      required: true
    }
  },
  
  charges: {
    roomCharges: {
      type: Number,
      default: 0
    },
    taxes: {
      salesTax: {
        rate: Number,
        amount: { type: Number, default: 0 }
      },
      occupancyTax: {
        rate: Number,
        amount: { type: Number, default: 0 }
      },
      cityTax: {
        rate: Number,
        amount: { type: Number, default: 0 }
      }
    },
    fees: {
      cleaningFee: { type: Number, default: 0 },
      serviceFee: { type: Number, default: 0 },
      resortFee: { type: Number, default: 0 },
      parkingFee: { type: Number, default: 0 },
      petFee: { type: Number, default: 0 }
    },
    lateCheckoutCharges: {
      type: Number,
      default: 0
    },
    additionalCharges: [{
      description: String,
      amount: Number
    }]
  },
  
  paymentDetails: {
    totalAmount: {
      type: Number,
      required: true
    },
    totalPaid: {
      type: Number,
      default: 0
    },
    balanceAmount: {
      type: Number,
      default: 0
    },
    paymentStatus: {
      type: String,
      enum: ['Paid', 'Partial', 'Pending', 'Refunded'],
      default: 'Pending'
    },
    payments: [{
      amount: Number,
      method: {
        type: String,
        enum: ['Cash', 'Credit Card', 'Debit Card', 'Bank Transfer', 'Corporate Account', 'Other']
      },
      transactionId: String,
      paidAt: {
        type: Date,
        default: Date.now
      },
      paidBy: {
        type: mongoose.Schema.Types.ObjectId
        // Note: Can reference Customer, Clerk, or Manager models
      },
      notes: String
    }]
  },
  
  notes: {
    type: String
  },
  
  createdBy: {
    type: mongoose.Schema.Types.ObjectId
    // Note: Can reference Customer, Clerk, or Manager models
  },
  
  status: {
    type: String,
    enum: ['Pending', 'Active', 'Paid', 'Cancelled', 'Refunded'],
    default: 'Pending'
  },
  
  generatedAt: {
    type: Date,
    default: Date.now
  },
  
  paidAt: Date,
  
  cancelledAt: Date,
  
  refundedAt: Date

}, {
  timestamps: true
});

// Generate bill number before saving
billSchema.pre('save', async function(next) {
  if (!this.billNumber) {
    const count = await mongoose.model('Bill').countDocuments();
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    this.billNumber = `BILL-${year}${month}-${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

// Index for faster queries
billSchema.index({ billNumber: 1 });
billSchema.index({ 'customerDetails.name': 1 });
billSchema.index({ 'customerDetails.email': 1 });
billSchema.index({ generatedAt: -1 });
billSchema.index({ 'paymentDetails.paymentStatus': 1 });
billSchema.index({ reservationID: 1 });

module.exports = mongoose.model('Bill', billSchema);
