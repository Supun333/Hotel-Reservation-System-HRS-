const mongoose = require('mongoose');

const billingSchema = new mongoose.Schema({
  billingID: {
    type: String,
    unique: true,
    required: true,
    default: function() {
      return 'BILL' + Date.now() + Math.floor(Math.random() * 1000);
    }
  },
  invoice: {
    invoiceNumber: {
      type: String,
      unique: true,
      default: function() {
        return 'INV' + Date.now().toString().slice(-8);
      }
    },
    issueDate: {
      type: Date,
      default: Date.now
    },
    dueDate: {
      type: Date,
      default: function() {
        const date = new Date();
        date.setDate(date.getDate() + 30); // 30 days from issue
        return date;
      }
    }
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: function() {
      return !this.travelCompany;
    }
  },
  travelCompany: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TravelCompany',
    required: function() {
      return !this.customer;
    }
  },
  reservation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Reservation',
    required: [true, 'Reservation reference is required']
  },
  billingAddress: {
    name: String,
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
    phone: String,
    email: String
  },
  roomCharges: {
    baseAmount: {
      type: Number,
      required: [true, 'Base amount is required'],
      min: 0
    },
    numberOfNights: {
      type: Number,
      required: [true, 'Number of nights is required'],
      min: 1
    },
    roomRate: {
      type: Number,
      required: [true, 'Room rate is required'],
      min: 0
    },
    roomType: String,
    checkInDate: Date,
    checkOutDate: Date
  },
  additionalCharges: [{
    description: {
      type: String,
      required: [true, 'Charge description is required']
    },
    category: {
      type: String,
      enum: [
        'Room Service', 'Restaurant', 'Bar', 'Spa', 'Laundry', 'Telephone',
        'Internet', 'Parking', 'Airport Transfer', 'Minibar', 'Business Center',
        'Fitness Center', 'Pool', 'Late Checkout', 'Early Checkin', 'Damage',
        'Cleaning', 'Pet Fee', 'Resort Fee', 'Service Charge', 'Other'
      ],
      default: 'Other'
    },
    amount: {
      type: Number,
      required: [true, 'Charge amount is required'],
      min: 0
    },
    quantity: {
      type: Number,
      default: 1,
      min: 1
    },
    unitPrice: {
      type: Number,
      min: 0
    },
    date: {
      type: Date,
      default: Date.now
    },
    addedBy: {
      staff: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: 'additionalCharges.addedBy.staffType'
      },
      staffType: {
        type: String,
        enum: ['Clerk', 'Manager']
      }
    },
    isTaxable: {
      type: Boolean,
      default: true
    },
    notes: String
  }],
  taxes: {
    salesTax: {
      rate: {
        type: Number,
        default: 8.25,
        min: 0,
        max: 100
      },
      amount: {
        type: Number,
        default: 0,
        min: 0
      },
      taxableAmount: {
        type: Number,
        default: 0,
        min: 0
      }
    },
    occupancyTax: {
      rate: {
        type: Number,
        default: 2,
        min: 0,
        max: 100
      },
      amount: {
        type: Number,
        default: 0,
        min: 0
      },
      taxableAmount: {
        type: Number,
        default: 0,
        min: 0
      }
    },
    cityTax: {
      rate: {
        type: Number,
        default: 1.5,
        min: 0,
        max: 100
      },
      amount: {
        type: Number,
        default: 0,
        min: 0
      },
      taxableAmount: {
        type: Number,
        default: 0,
        min: 0
      }
    },
    serviceTax: {
      rate: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
      },
      amount: {
        type: Number,
        default: 0,
        min: 0
      },
      taxableAmount: {
        type: Number,
        default: 0,
        min: 0
      }
    }
  },
  discounts: [{
    type: {
      type: String,
      enum: ['Loyalty', 'Senior', 'Military', 'Corporate', 'Seasonal', 'Promotional', 'Group', 'Extended Stay'],
      required: [true, 'Discount type is required']
    },
    description: String,
    amount: {
      type: Number,
      min: 0
    },
    percentage: {
      type: Number,
      min: 0,
      max: 100
    },
    appliedTo: {
      type: String,
      enum: ['Room Charges', 'Additional Charges', 'Total Bill'],
      default: 'Room Charges'
    },
    appliedBy: {
      staff: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: 'discounts.appliedBy.staffType'
      },
      staffType: {
        type: String,
        enum: ['Clerk', 'Manager']
      }
    },
    reason: String,
    approvalRequired: {
      type: Boolean,
      default: false
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Manager'
    }
  }],
  totals: {
    subtotal: {
      type: Number,
      default: 0,
      min: 0
    },
    totalTaxes: {
      type: Number,
      default: 0,
      min: 0
    },
    totalDiscounts: {
      type: Number,
      default: 0,
      min: 0
    },
    totalAdditionalCharges: {
      type: Number,
      default: 0,
      min: 0
    },
    grandTotal: {
      type: Number,
      required: [true, 'Grand total is required'],
      min: 0
    },
    amountPaid: {
      type: Number,
      default: 0,
      min: 0
    },
    balanceAmount: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  paymentMethod: {
    type: String,
    enum: ['Credit Card', 'Debit Card', 'Cash', 'Bank Transfer', 'Check', 'Corporate Account', 'Digital Wallet'],
    required: [true, 'Payment method is required']
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Partial', 'Paid', 'Overdue', 'Refunded', 'Cancelled', 'Failed'],
    default: 'Pending'
  },
  paymentHistory: [{
    transactionID: {
      type: String,
      required: [true, 'Transaction ID is required']
    },
    amount: {
      type: Number,
      required: [true, 'Payment amount is required'],
      min: 0
    },
    paymentMethod: {
      type: String,
      enum: ['Credit Card', 'Debit Card', 'Cash', 'Bank Transfer', 'Check', 'Corporate Account', 'Digital Wallet'],
      required: [true, 'Payment method is required']
    },
    paymentDate: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['Pending', 'Completed', 'Failed', 'Refunded'],
      default: 'Pending'
    },
    reference: String,
    processedBy: {
      staff: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: 'paymentHistory.processedBy.staffType'
      },
      staffType: {
        type: String,
        enum: ['Clerk', 'Manager']
      }
    },
    gatewayResponse: {
      responseCode: String,
      responseMessage: String,
      authorizationCode: String
    },
    refunds: [{
      refundAmount: Number,
      refundDate: Date,
      reason: String,
      refundMethod: String,
      refundReference: String
    }]
  }],
  specialInstructions: {
    paymentTerms: {
      type: String,
      enum: ['Due on Receipt', 'Net 15', 'Net 30', 'Net 45', 'Net 60'],
      default: 'Due on Receipt'
    },
    lateFeePolicy: {
      enabled: {
        type: Boolean,
        default: true
      },
      percentage: {
        type: Number,
        default: 5,
        min: 0,
        max: 25
      },
      flatFee: {
        type: Number,
        default: 25,
        min: 0
      }
    },
    notes: String,
    internalNotes: String
  },
  generatedBy: {
    staff: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'generatedBy.staffType'
    },
    staffType: {
      type: String,
      enum: ['Clerk', 'Manager', 'System'],
      default: 'System'
    },
    generatedDate: {
      type: Date,
      default: Date.now
    }
  },
  communications: [{
    type: {
      type: String,
      enum: ['Bill Sent', 'Payment Reminder', 'Overdue Notice', 'Payment Confirmation', 'Refund Notice'],
      required: [true, 'Communication type is required']
    },
    method: {
      type: String,
      enum: ['Email', 'SMS', 'Mail', 'Phone', 'In-Person'],
      required: [true, 'Communication method is required']
    },
    date: {
      type: Date,
      default: Date.now
    },
    recipient: String,
    subject: String,
    message: String,
    deliveryStatus: {
      type: String,
      enum: ['Sent', 'Delivered', 'Failed', 'Bounced'],
      default: 'Sent'
    }
  }],
  auditTrail: [{
    action: {
      type: String,
      enum: ['Created', 'Modified', 'Payment Added', 'Refund Processed', 'Discount Applied', 'Charge Added'],
      required: [true, 'Audit action is required']
    },
    performedBy: {
      staff: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: 'auditTrail.performedBy.staffType'
      },
      staffType: {
        type: String,
        enum: ['Customer', 'Clerk', 'Manager', 'System']
      }
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    details: String,
    oldValue: mongoose.Schema.Types.Mixed,
    newValue: mongoose.Schema.Types.Mixed
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
billingSchema.index({ billingID: 1 });
billingSchema.index({ 'invoice.invoiceNumber': 1 });
billingSchema.index({ customer: 1 });
billingSchema.index({ travelCompany: 1 });
billingSchema.index({ reservation: 1 });
billingSchema.index({ paymentStatus: 1 });
billingSchema.index({ 'invoice.dueDate': 1 });

// Virtual for days overdue
billingSchema.virtual('daysOverdue').get(function() {
  if (this.paymentStatus !== 'Paid' && this.invoice.dueDate) {
    const today = new Date();
    const dueDate = new Date(this.invoice.dueDate);
    const diffTime = today - dueDate;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  }
  return 0;
});

// Virtual for payment completion percentage
billingSchema.virtual('paymentCompletionPercentage').get(function() {
  if (this.totals.grandTotal > 0) {
    return (this.totals.amountPaid / this.totals.grandTotal) * 100;
  }
  return 0;
});

// Virtual for outstanding amount
billingSchema.virtual('outstandingAmount').get(function() {
  return Math.max(0, this.totals.grandTotal - this.totals.amountPaid);
});

// Pre-save middleware to calculate totals
billingSchema.pre('save', function(next) {
  // Calculate subtotal (room charges + additional charges)
  const roomChargesTotal = this.roomCharges.baseAmount || 0;
  const additionalChargesTotal = this.additionalCharges.reduce((sum, charge) => {
    return sum + (charge.amount || 0);
  }, 0);
  
  this.totals.subtotal = roomChargesTotal + additionalChargesTotal;
  this.totals.totalAdditionalCharges = additionalChargesTotal;
  
  // Calculate taxable amounts and taxes
  const taxableRoomCharges = roomChargesTotal;
  const taxableAdditionalCharges = this.additionalCharges
    .filter(charge => charge.isTaxable)
    .reduce((sum, charge) => sum + charge.amount, 0);
  
  const totalTaxableAmount = taxableRoomCharges + taxableAdditionalCharges;
  
  // Calculate individual taxes
  this.taxes.salesTax.taxableAmount = totalTaxableAmount;
  this.taxes.salesTax.amount = (totalTaxableAmount * this.taxes.salesTax.rate) / 100;
  
  this.taxes.occupancyTax.taxableAmount = taxableRoomCharges; // Usually only on room charges
  this.taxes.occupancyTax.amount = (taxableRoomCharges * this.taxes.occupancyTax.rate) / 100;
  
  this.taxes.cityTax.taxableAmount = totalTaxableAmount;
  this.taxes.cityTax.amount = (totalTaxableAmount * this.taxes.cityTax.rate) / 100;
  
  this.taxes.serviceTax.taxableAmount = totalTaxableAmount;
  this.taxes.serviceTax.amount = (totalTaxableAmount * this.taxes.serviceTax.rate) / 100;
  
  // Calculate total taxes
  this.totals.totalTaxes = this.taxes.salesTax.amount + 
                           this.taxes.occupancyTax.amount + 
                           this.taxes.cityTax.amount + 
                           this.taxes.serviceTax.amount;
  
  // Calculate total discounts
  this.totals.totalDiscounts = this.discounts.reduce((sum, discount) => {
    if (discount.amount) {
      return sum + discount.amount;
    } else if (discount.percentage) {
      let discountBase = 0;
      switch (discount.appliedTo) {
        case 'Room Charges':
          discountBase = roomChargesTotal;
          break;
        case 'Additional Charges':
          discountBase = additionalChargesTotal;
          break;
        case 'Total Bill':
          discountBase = this.totals.subtotal;
          break;
      }
      return sum + (discountBase * discount.percentage) / 100;
    }
    return sum;
  }, 0);
  
  // Calculate grand total
  this.totals.grandTotal = this.totals.subtotal + this.totals.totalTaxes - this.totals.totalDiscounts;
  
  // Calculate balance amount
  this.totals.balanceAmount = Math.max(0, this.totals.grandTotal - this.totals.amountPaid);
  
  // Update payment status based on amount paid
  if (this.totals.amountPaid >= this.totals.grandTotal) {
    this.paymentStatus = 'Paid';
  } else if (this.totals.amountPaid > 0) {
    this.paymentStatus = 'Partial';
  } else if (this.daysOverdue > 0) {
    this.paymentStatus = 'Overdue';
  }
  
  next();
});

// Instance method to generate bill
billingSchema.methods.generateBill = function() {
  this.invoice.issueDate = new Date();
  
  // Add audit trail
  this.auditTrail.push({
    action: 'Created',
    performedBy: {
      staff: this.generatedBy.staff,
      staffType: this.generatedBy.staffType
    },
    details: 'Bill generated'
  });
  
  return this.save();
};

// Instance method to process payment
billingSchema.methods.processPayment = function(paymentData, processedBy) {
  const payment = {
    transactionID: paymentData.transactionID || 'TXN' + Date.now(),
    amount: paymentData.amount,
    paymentMethod: paymentData.paymentMethod,
    paymentDate: paymentData.paymentDate || new Date(),
    status: paymentData.status || 'Completed',
    reference: paymentData.reference,
    processedBy: {
      staff: processedBy.id,
      staffType: processedBy.type
    },
    gatewayResponse: paymentData.gatewayResponse
  };
  
  this.paymentHistory.push(payment);
  this.totals.amountPaid += paymentData.amount;
  
  // Add audit trail
  this.auditTrail.push({
    action: 'Payment Added',
    performedBy: {
      staff: processedBy.id,
      staffType: processedBy.type
    },
    details: `Payment of ${paymentData.amount} processed via ${paymentData.paymentMethod}`,
    newValue: paymentData.amount
  });
  
  return this.save();
};

// Instance method to add optional charge
billingSchema.methods.addOptionalCharge = function(chargeData, addedBy) {
  const charge = {
    description: chargeData.description,
    category: chargeData.category || 'Other',
    amount: chargeData.amount,
    quantity: chargeData.quantity || 1,
    unitPrice: chargeData.unitPrice || chargeData.amount,
    date: chargeData.date || new Date(),
    addedBy: {
      staff: addedBy.id,
      staffType: addedBy.type
    },
    isTaxable: chargeData.isTaxable !== false, // Default to true
    notes: chargeData.notes
  };
  
  this.additionalCharges.push(charge);
  
  // Add audit trail
  this.auditTrail.push({
    action: 'Charge Added',
    performedBy: {
      staff: addedBy.id,
      staffType: addedBy.type
    },
    details: `Added charge: ${chargeData.description} - $${chargeData.amount}`,
    newValue: chargeData
  });
  
  return this.save();
};

// Instance method to apply discount
billingSchema.methods.applyDiscount = function(discountData, appliedBy) {
  const discount = {
    type: discountData.type,
    description: discountData.description,
    amount: discountData.amount,
    percentage: discountData.percentage,
    appliedTo: discountData.appliedTo || 'Room Charges',
    appliedBy: {
      staff: appliedBy.id,
      staffType: appliedBy.type
    },
    reason: discountData.reason,
    approvalRequired: discountData.approvalRequired || false,
    approvedBy: discountData.approvedBy
  };
  
  this.discounts.push(discount);
  
  // Add audit trail
  this.auditTrail.push({
    action: 'Discount Applied',
    performedBy: {
      staff: appliedBy.id,
      staffType: appliedBy.type
    },
    details: `Applied ${discountData.type} discount: ${discountData.description}`,
    newValue: discountData
  });
  
  return this.save();
};

// Instance method to process refund
billingSchema.methods.processRefund = function(refundData, processedBy) {
  const paymentIndex = this.paymentHistory.findIndex(
    payment => payment.transactionID === refundData.originalTransactionID
  );
  
  if (paymentIndex === -1) {
    throw new Error('Original payment transaction not found');
  }
  
  const refund = {
    refundAmount: refundData.amount,
    refundDate: new Date(),
    reason: refundData.reason,
    refundMethod: refundData.refundMethod,
    refundReference: refundData.refundReference
  };
  
  this.paymentHistory[paymentIndex].refunds.push(refund);
  this.totals.amountPaid -= refundData.amount;
  
  // Add audit trail
  this.auditTrail.push({
    action: 'Refund Processed',
    performedBy: {
      staff: processedBy.id,
      staffType: processedBy.type
    },
    details: `Refund of ${refundData.amount} processed. Reason: ${refundData.reason}`,
    newValue: refundData
  });
  
  return this.save();
};

// Instance method to send communication
billingSchema.methods.sendCommunication = function(commData) {
  const communication = {
    type: commData.type,
    method: commData.method,
    recipient: commData.recipient,
    subject: commData.subject,
    message: commData.message,
    deliveryStatus: commData.deliveryStatus || 'Sent'
  };
  
  this.communications.push(communication);
  return this.save();
};

// Instance method to calculate late fees
billingSchema.methods.calculateLateFees = function() {
  if (this.daysOverdue > 0 && this.specialInstructions.lateFeePolicy.enabled) {
    const policy = this.specialInstructions.lateFeePolicy;
    let lateFee = 0;
    
    if (policy.percentage > 0) {
      lateFee += (this.totals.grandTotal * policy.percentage) / 100;
    }
    
    if (policy.flatFee > 0) {
      lateFee += policy.flatFee;
    }
    
    return lateFee;
  }
  
  return 0;
};

// Static method to find overdue bills
billingSchema.statics.findOverdueBills = function(daysOverdue = 0) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysOverdue);
  
  return this.find({
    paymentStatus: { $in: ['Pending', 'Partial', 'Overdue'] },
    'invoice.dueDate': { $lt: cutoffDate }
  });
};

// Static method to generate revenue report
billingSchema.statics.generateRevenueReport = function(startDate, endDate) {
  return this.aggregate([
    {
      $match: {
        'invoice.issueDate': {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        },
        paymentStatus: { $ne: 'Cancelled' }
      }
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$totals.grandTotal' },
        totalPaid: { $sum: '$totals.amountPaid' },
        totalOutstanding: { $sum: '$totals.balanceAmount' },
        billCount: { $sum: 1 },
        averageBillAmount: { $avg: '$totals.grandTotal' }
      }
    }
  ]);
};

module.exports = mongoose.model('Billing', billingSchema);