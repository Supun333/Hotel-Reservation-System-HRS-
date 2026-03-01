const asyncHandler = require('../utils/asyncHandler');
const { Reservation, Customer, Room } = require('../models');

// Placeholder controller functions for reservations
const getReservations = asyncHandler(async (req, res) => {
  // Filter reservations by the logged-in user
  const userId = req.user._id;
  
  console.log('Fetching reservations for user:', userId);
  
  const reservations = await Reservation.find({ customer: userId })
    .populate('room', 'roomNumber roomType dailyRate status images image')
    .populate('customer', 'name email phone')
    .sort({ createdAt: -1 });
    
  console.log(`Found ${reservations.length} reservations for user ${userId}`);
  
  res.status(200).json({ success: true, count: reservations.length, data: reservations });
});

// @desc    Get all reservations (for staff/admin)
// @access  Private (Staff only)
const getAllReservations = asyncHandler(async (req, res) => {
  console.log('Fetching all reservations for staff user:', req.user._id);
  
  // Build query filters
  const query = {};
  
  // Filter by status if provided
  if (req.query.status && req.query.status !== 'All') {
    query.status = req.query.status;
  }
  
  // Filter by customer if provided
  if (req.query.customer) {
    query.customer = req.query.customer;
  }
  
  // Filter by date range
  if (req.query.startDate || req.query.endDate) {
    query['dates.checkInDate'] = {};
    if (req.query.startDate) {
      query['dates.checkInDate'].$gte = new Date(req.query.startDate);
    }
    if (req.query.endDate) {
      query['dates.checkInDate'].$lte = new Date(req.query.endDate);
    }
  }
  
  const reservations = await Reservation.find(query)
    .populate('room', 'roomNumber roomType dailyRate status images image')
    .populate('customer', 'name email phone customerID')
    .sort({ createdAt: -1 });
    
  console.log(`Found ${reservations.length} total reservations`);
  
  res.status(200).json({ 
    success: true, 
    count: reservations.length, 
    data: reservations 
  });
});

const getReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) {
    return res.status(404).json({ success: false, message: 'Reservation not found' });
  }
  res.status(200).json({ success: true, data: reservation });
});

const createReservation = asyncHandler(async (req, res) => {
  console.log('Creating reservation with data:', JSON.stringify(req.body, null, 2));
  
  // Check room availability first
  const roomId = req.body.room;
  const checkInDate = new Date(req.body.dates.checkInDate);
  const checkOutDate = new Date(req.body.dates.checkOutDate);
  
  // Get room details for rate calculation
  const room = await Room.findById(roomId);
  if (!room) {
    return res.status(404).json({ success: false, message: 'Room not found' });
  }
  
  // Find overlapping reservations for the same room
  const overlappingReservations = await Reservation.find({
    room: roomId,
    status: { $in: ['Pending', 'Confirmed', 'Checked In'] }, // Only active reservations
    $or: [
      {
        // New reservation starts during existing reservation
        'dates.checkInDate': { $lte: checkInDate },
        'dates.checkOutDate': { $gt: checkInDate }
      },
      {
        // New reservation ends during existing reservation
        'dates.checkInDate': { $lt: checkOutDate },
        'dates.checkOutDate': { $gte: checkOutDate }
      },
      {
        // New reservation completely contains existing reservation
        'dates.checkInDate': { $gte: checkInDate },
        'dates.checkOutDate': { $lte: checkOutDate }
      }
    ]
  });
  
  if (overlappingReservations.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Room is not available for the selected dates',
      error: 'Room Already Booked',
      conflictingReservations: overlappingReservations.map(r => ({
        reservationId: r.reservationID,
        checkIn: r.dates.checkInDate,
        checkOut: r.dates.checkOutDate
      }))
    });
  }
  
  let customerId = req.body.customer;
  
  // Calculate number of nights
  const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
  
  // Auto-calculate rate details if not provided or incomplete
  const needsCalculation = !req.body.rateDetails || 
                          !req.body.rateDetails.totalAmount || 
                          req.body.rateDetails.totalAmount === 0 ||
                          !req.body.rateDetails.baseAmount ||
                          !req.body.rateDetails.numberOfNights;
  
  if (needsCalculation) {
    console.log('Auto-calculating billing details...');
    const roomRate = req.body.rateDetails?.roomRate || room.dailyRate;
    const baseAmount = req.body.rateDetails?.baseAmount || (roomRate * nights);
    const numberOfNights = req.body.rateDetails?.numberOfNights || nights;
    
    // Calculate taxes
    const salesTaxRate = req.body.rateDetails?.taxes?.salesTax?.rate || 8;
    const occupancyTaxRate = req.body.rateDetails?.taxes?.occupancyTax?.rate || 5;
    const cityTaxRate = req.body.rateDetails?.taxes?.cityTax?.rate || 2;
    
    const salesTaxAmount = (baseAmount * salesTaxRate) / 100;
    const occupancyTaxAmount = (baseAmount * occupancyTaxRate) / 100;
    const cityTaxAmount = (baseAmount * cityTaxRate) / 100;
    
    // Calculate fees
    const cleaningFee = req.body.rateDetails?.fees?.cleaningFee || 25;
    const serviceFee = req.body.rateDetails?.fees?.serviceFee || 15;
    const resortFee = req.body.rateDetails?.fees?.resortFee || 0;
    const parkingFee = req.body.rateDetails?.fees?.parkingFee || 0;
    const petFee = req.body.rateDetails?.fees?.petFee || 0;
    
    const totalFees = cleaningFee + serviceFee + resortFee + parkingFee + petFee;
    const totalTaxes = salesTaxAmount + occupancyTaxAmount + cityTaxAmount;
    const totalAmount = baseAmount + totalTaxes + totalFees;
    
    // Override rate details with calculated values
    req.body.rateDetails = {
      roomRate,
      numberOfNights,
      baseAmount,
      totalAmount,
      taxes: {
        salesTax: { rate: salesTaxRate, amount: salesTaxAmount },
        occupancyTax: { rate: occupancyTaxRate, amount: occupancyTaxAmount },
        cityTax: { rate: cityTaxRate, amount: cityTaxAmount }
      },
      fees: {
        cleaningFee,
        serviceFee,
        resortFee,
        parkingFee,
        petFee
      },
      discounts: req.body.rateDetails?.discounts || []
    };
    
    // Update payment details
    const depositPaid = req.body.paymentDetails?.depositPaid || 0;
    const totalPaid = req.body.paymentDetails?.totalPaid || depositPaid;
    req.body.paymentDetails = {
      paymentMethod: req.body.paymentDetails?.paymentMethod || 'Credit Card',
      depositPaid,
      totalPaid,
      balanceAmount: totalAmount - totalPaid
    };
    
    console.log('✅ Auto-calculated billing:', {
      nights: numberOfNights,
      roomRate,
      baseAmount,
      totalTaxes: totalTaxes.toFixed(2),
      totalFees,
      totalAmount: totalAmount.toFixed(2),
      balanceAmount: (totalAmount - totalPaid).toFixed(2)
    });
  } else {
    // If not auto-calculating, ensure payment details are set properly
    console.log('Using provided billing details...');
    const totalAmount = req.body.rateDetails.totalAmount;
    const depositPaid = req.body.paymentDetails?.depositPaid || 0;
    const totalPaid = req.body.paymentDetails?.totalPaid || depositPaid;
    
    if (!req.body.paymentDetails || req.body.paymentDetails.balanceAmount === undefined) {
      req.body.paymentDetails = {
        paymentMethod: req.body.paymentDetails?.paymentMethod || 'Credit Card',
        depositPaid,
        totalPaid,
        balanceAmount: totalAmount - totalPaid
      };
    }
  }
  
  // If no customer or travelCompany is provided, create a walk-in customer
  if (!req.body.customer && !req.body.travelCompany && req.body.guestDetails?.primaryGuest) {
    const guestInfo = req.body.guestDetails.primaryGuest;
    
    // Check if customer with this email already exists
    let customer;
    if (guestInfo.email && guestInfo.email !== 'guest@hotel.com') {
      customer = await Customer.findOne({ email: guestInfo.email });
    }
    
    // Create new customer if doesn't exist
    if (!customer) {
      customer = await Customer.create({
        name: guestInfo.name || 'Guest Customer',
        email: guestInfo.email || `guest${Date.now()}@hotel.com`,
        phone: guestInfo.phone || '0000000000',
        password: 'TempPassword123!', // Temporary password
        address: {
          street: '',
          city: '',
          state: '',
          country: '',
          zipCode: ''
        },
        preferences: {
          roomType: 'Standard',
          smokingPreference: 'Non-smoking'
        }
      });
      console.log('Created new customer:', customer._id);
    }
    
    customerId = customer._id;
  }
  
  // Create reservation data with customer ID
  const reservationData = {
    ...req.body,
    customer: customerId,
    travelCompany: req.body.travelCompany || undefined  // Remove if not provided
  };
  
  // Remove undefined travelCompany to avoid validation error
  if (!reservationData.travelCompany) {
    delete reservationData.travelCompany;
  }
  
  console.log('Creating reservation with customer:', customerId);
  const reservation = await Reservation.create(reservationData);
  console.log('Reservation created successfully:', reservation._id);
  
  // Update room status to Reserved
  const updatedRoom = await Room.findByIdAndUpdate(
    roomId, 
    { status: 'Reserved' },
    { new: true }
  );
  console.log('Updated room status:', updatedRoom?.roomNumber, 'to', updatedRoom?.status);
  
  // Create initial bill (Pending status)
  const Bill = require('../models/Bill');
  
  // Get customer details for bill
  const customer = await Customer.findById(customerId);
  
  const billData = {
    reservation: reservation._id,
    reservationID: reservation.reservationID,
    customerDetails: {
      name: customer?.name || reservation.guestDetails?.primaryGuest?.name || 'Guest',
      email: customer?.email || reservation.guestDetails?.primaryGuest?.email || 'N/A',
      phone: customer?.phone || reservation.guestDetails?.primaryGuest?.phone || 'N/A',
      address: customer?.address ? 
        `${customer.address.street}, ${customer.address.city}, ${customer.address.state} ${customer.address.zipCode}`.trim() : ''
    },
    roomDetails: {
      roomNumber: room.roomNumber,
      roomType: room.roomType,
      roomRate: reservation.rateDetails.roomRate
    },
    stayDetails: {
      checkInDate: reservation.dates.checkInDate,
      checkOutDate: reservation.dates.checkOutDate,
      actualCheckInDate: null,
      actualCheckOutDate: null,
      numberOfNights: reservation.rateDetails.numberOfNights
    },
    charges: {
      roomCharges: reservation.rateDetails.baseAmount,
      taxes: {
        salesTax: {
          rate: reservation.rateDetails.taxes?.salesTax?.rate || 0,
          amount: reservation.rateDetails.taxes?.salesTax?.amount || 0
        },
        occupancyTax: {
          rate: reservation.rateDetails.taxes?.occupancyTax?.rate || 0,
          amount: reservation.rateDetails.taxes?.occupancyTax?.amount || 0
        },
        cityTax: {
          rate: reservation.rateDetails.taxes?.cityTax?.rate || 0,
          amount: reservation.rateDetails.taxes?.cityTax?.amount || 0
        }
      },
      fees: {
        cleaningFee: reservation.rateDetails.fees?.cleaningFee || 0,
        serviceFee: reservation.rateDetails.fees?.serviceFee || 0,
        resortFee: reservation.rateDetails.fees?.resortFee || 0,
        parkingFee: reservation.rateDetails.fees?.parkingFee || 0,
        petFee: reservation.rateDetails.fees?.petFee || 0
      },
      lateCheckoutCharges: 0,
      additionalCharges: []
    },
    paymentDetails: {
      totalAmount: reservation.rateDetails.totalAmount,
      totalPaid: reservation.paymentDetails?.totalPaid || reservation.paymentDetails?.depositPaid || 0,
      balanceAmount: reservation.paymentDetails?.balanceAmount || reservation.rateDetails.totalAmount,
      paymentStatus: (reservation.paymentDetails?.totalPaid || 0) > 0 ? 'Partial' : 'Unpaid',
      payments: (reservation.paymentDetails?.depositPaid || 0) > 0 ? [{
        amount: reservation.paymentDetails.depositPaid,
        method: reservation.paymentDetails.paymentMethod || 'Credit Card',
        paidAt: new Date(),
        paidBy: req.user?._id,
        notes: 'Initial deposit'
      }] : []
    },
    notes: `Bill created automatically for reservation ${reservation.reservationID}`,
    createdBy: req.user?._id || customerId,
    status: 'Pending',
    generatedAt: new Date()
  };
  
  try {
    console.log('Attempting to create bill with data:', JSON.stringify(billData, null, 2));
    const bill = await Bill.create(billData);
    console.log('Bill created successfully:', bill.billNumber, 'ID:', bill._id);
    
    res.status(201).json({ 
      success: true, 
      message: 'Reservation created successfully', 
      data: reservation,
      bill: bill
    });
  } catch (billError) {
    console.error('Error creating bill:', billError.message);
    console.error('Bill error details:', billError);
    // Still return success for reservation, but log bill error
    res.status(201).json({ 
      success: true, 
      message: 'Reservation created successfully (Bill pending)', 
      data: reservation,
      billError: billError.message
    });
  }
});

const updateReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!reservation) {
    return res.status(404).json({ success: false, message: 'Reservation not found' });
  }
  res.status(200).json({ success: true, message: 'Reservation updated successfully', data: reservation });
});

const deleteReservation = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Delete reservation endpoint' });
});

const cancelReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);
  
  if (!reservation) {
    return res.status(404).json({ success: false, message: 'Reservation not found' });
  }
  
  // Check if reservation can be cancelled
  if (reservation.status === 'Cancelled') {
    return res.status(400).json({ success: false, message: 'Reservation is already cancelled' });
  }
  
  if (reservation.status === 'Checked Out') {
    return res.status(400).json({ success: false, message: 'Cannot cancel a completed reservation' });
  }
  
  // Update reservation status to Cancelled
  reservation.status = 'Cancelled';
  await reservation.save();
  
  // Update room status back to Available if it was Reserved
  if (reservation.room) {
    const room = await Room.findById(reservation.room);
    if (room && room.status === 'Reserved') {
      room.status = 'Available';
      await room.save();
    }
  }
  
  res.status(200).json({ 
    success: true, 
    message: 'Reservation cancelled successfully',
    data: reservation 
  });
});

const checkInReservation = asyncHandler(async (req, res) => {
  const { notes } = req.body;
  
  const reservation = await Reservation.findById(req.params.id)
    .populate('room', 'roomNumber roomType status')
    .populate('customer', 'name email phone');
  
  if (!reservation) {
    return res.status(404).json({ success: false, message: 'Reservation not found' });
  }
  
  // Validate reservation can be checked in
  if (reservation.status === 'Cancelled') {
    return res.status(400).json({ success: false, message: 'Cannot check in a cancelled reservation' });
  }
  
  if (reservation.status === 'Checked In') {
    return res.status(400).json({ success: false, message: 'Guest is already checked in' });
  }
  
  if (reservation.status === 'Checked Out') {
    return res.status(400).json({ success: false, message: 'This reservation has already been checked out' });
  }
  
  // Check if check-in date is valid (not too early)
  const today = new Date();
  const checkInDate = new Date(reservation.dates.checkInDate);
  const daysDifference = Math.ceil((checkInDate - today) / (1000 * 60 * 60 * 24));
  
  if (daysDifference > 1) {
    return res.status(400).json({ 
      success: false, 
      message: 'Check-in date is too far in the future. Early check-in requires manager approval.' 
    });
  }
  
  // Update reservation
  reservation.status = 'Checked In';
  reservation.dates.actualCheckInDate = new Date();
  
  // Add check-in note if provided
  if (notes) {
    reservation.notes.push({
      note: notes,
      addedByType: 'Clerk',
      addedDate: new Date(),
      isPrivate: false
    });
  }
  
  await reservation.save();
  
  // Update room status
  if (reservation.room) {
    await Room.findByIdAndUpdate(reservation.room._id, { 
      status: 'Occupied',
      currentReservation: reservation._id 
    });
  }
  
  res.status(200).json({ 
    success: true, 
    message: 'Guest checked in successfully',
    data: reservation 
  });
});

const checkOutReservation = asyncHandler(async (req, res) => {
  const { paymentAmount, paymentMethod, notes } = req.body;
  
  const reservation = await Reservation.findById(req.params.id)
    .populate('room', 'roomNumber roomType status dailyRate')
    .populate('customer', 'name email phone');
  
  if (!reservation) {
    return res.status(404).json({ success: false, message: 'Reservation not found' });
  }
  
  // Validate reservation can be checked out
  if (reservation.status === 'Cancelled') {
    return res.status(400).json({ success: false, message: 'Cannot check out a cancelled reservation' });
  }
  
  if (reservation.status === 'Checked Out') {
    return res.status(400).json({ success: false, message: 'Guest is already checked out' });
  }
  
  if (reservation.status !== 'Checked In') {
    return res.status(400).json({ success: false, message: 'Guest must be checked in before check out' });
  }
  
  // Calculate any additional charges (late checkout, etc.)
  const today = new Date();
  const expectedCheckOut = new Date(reservation.dates.checkOutDate);
  const isLateCheckout = today > expectedCheckOut;
  
  let lateCharges = 0;
  let lateDays = 0;
  if (isLateCheckout) {
    lateDays = Math.ceil((today - expectedCheckOut) / (1000 * 60 * 60 * 24));
    lateCharges = lateDays * reservation.rateDetails.roomRate;
    reservation.rateDetails.totalAmount += lateCharges;
  }
  
  // Process payment if provided
  let totalPaid = reservation.paymentDetails.totalPaid || reservation.paymentDetails.depositPaid || 0;
  const currentPayment = paymentAmount && paymentAmount > 0 ? parseFloat(paymentAmount) : 0;
  
  if (currentPayment > 0) {
    totalPaid += currentPayment;
    
    // Update payment method if provided
    if (paymentMethod) {
      reservation.paymentDetails.paymentMethod = paymentMethod;
    }
    
    // Add payment to communication log if user is authenticated
    if (req.user) {
      reservation.communicationLog.push({
        date: new Date(),
        method: 'System',
        direction: 'Inbound',
        subject: 'Checkout Payment',
        message: `Payment of $${paymentAmount} received via ${paymentMethod || reservation.paymentDetails.paymentMethod} during checkout.${notes ? ' Notes: ' + notes : ''}`,
        staff: req.user._id,
        staffType: req.user.role === 'Manager' ? 'Manager' : 'Clerk'
      });
    }
  }
  
  // Calculate final balance
  const finalBalance = reservation.rateDetails.totalAmount - totalPaid;
  
  // Update payment details
  reservation.paymentDetails.totalPaid = totalPaid;
  reservation.paymentDetails.balanceAmount = finalBalance;
  
  // Update payment status
  if (finalBalance <= 0) {
    reservation.paymentDetails.paymentStatus = 'Paid';
  } else if (totalPaid > 0) {
    reservation.paymentDetails.paymentStatus = 'Partial';
  }
  
  // Find and update existing bill (created during reservation)
  const Bill = require('../models/Bill');
  
  let bill = await Bill.findOne({ reservation: reservation._id });
  
  if (bill) {
    // Update existing bill with checkout information
    bill.stayDetails.actualCheckInDate = reservation.dates.actualCheckInDate;
    bill.stayDetails.actualCheckOutDate = new Date();
    bill.charges.lateCheckoutCharges = lateCharges;
    bill.paymentDetails.totalAmount = reservation.rateDetails.totalAmount;
    bill.paymentDetails.totalPaid = totalPaid;
    bill.paymentDetails.balanceAmount = finalBalance;
    bill.paymentDetails.paymentStatus = reservation.paymentDetails.paymentStatus;
    
    // Add checkout payment to payments array if payment was made
    if (currentPayment > 0) {
      bill.paymentDetails.payments.push({
        amount: currentPayment,
        method: paymentMethod || reservation.paymentDetails.paymentMethod || 'Cash',
        paidAt: new Date(),
        paidBy: req.user?._id,
        notes: notes || 'Checkout payment'
      });
    }
    
    // Update bill status
    if (finalBalance <= 0) {
      bill.status = 'Paid';
      bill.paidAt = new Date();
    } else {
      bill.status = 'Active';
    }
    
    // Add notes if provided
    if (notes) {
      bill.notes = bill.notes ? `${bill.notes}\nCheckout: ${notes}` : `Checkout: ${notes}`;
    }
    
    await bill.save();
    console.log('Bill updated successfully:', bill.billNumber);
  } else {
    // Bill doesn't exist, create new one (fallback for old reservations)
    console.log('No existing bill found, creating new one...');
    
    const billData = {
      reservation: reservation._id,
      reservationID: reservation.reservationID,
      customerDetails: {
        name: reservation.customer?.name || reservation.guestDetails?.primaryGuest?.name || 'Guest',
        email: reservation.customer?.email || reservation.guestDetails?.primaryGuest?.email || 'N/A',
        phone: reservation.customer?.phone || reservation.guestDetails?.primaryGuest?.phone || 'N/A',
        address: reservation.customer?.address || ''
      },
      roomDetails: {
        roomNumber: reservation.room?.roomNumber || 'N/A',
        roomType: reservation.room?.roomType || 'N/A',
        roomRate: reservation.rateDetails?.roomRate || 0
      },
      stayDetails: {
        checkInDate: reservation.dates.checkInDate,
        checkOutDate: reservation.dates.checkOutDate,
        actualCheckInDate: reservation.dates.actualCheckInDate,
        actualCheckOutDate: new Date(),
        numberOfNights: reservation.rateDetails?.numberOfNights || 0
      },
      charges: {
        roomCharges: reservation.rateDetails?.baseAmount || 0,
        taxes: {
          salesTax: {
            rate: reservation.rateDetails.taxes?.salesTax?.rate || 0,
            amount: reservation.rateDetails.taxes?.salesTax?.amount || 0
          },
          occupancyTax: {
            rate: reservation.rateDetails.taxes?.occupancyTax?.rate || 0,
            amount: reservation.rateDetails.taxes?.occupancyTax?.amount || 0
          },
          cityTax: {
            rate: reservation.rateDetails.taxes?.cityTax?.rate || 0,
            amount: reservation.rateDetails.taxes?.cityTax?.amount || 0
          }
        },
        fees: {
          cleaningFee: reservation.rateDetails.fees?.cleaningFee || 0,
          serviceFee: reservation.rateDetails.fees?.serviceFee || 0,
          resortFee: reservation.rateDetails.fees?.resortFee || 0,
          parkingFee: reservation.rateDetails.fees?.parkingFee || 0,
          petFee: reservation.rateDetails.fees?.petFee || 0
        },
        lateCheckoutCharges: lateCharges,
        additionalCharges: []
      },
      paymentDetails: {
        totalAmount: reservation.rateDetails.totalAmount,
        totalPaid: totalPaid,
        balanceAmount: finalBalance,
        paymentStatus: reservation.paymentDetails.paymentStatus,
        payments: currentPayment > 0 ? [{
          amount: currentPayment,
          method: paymentMethod || reservation.paymentDetails.paymentMethod || 'Cash',
          paidAt: new Date(),
          paidBy: req.user?._id,
          notes: notes || 'Checkout payment'
        }] : []
      },
      notes: notes || '',
      createdBy: req.user?._id || reservation.assignedClerk || reservation.customer,
      status: finalBalance <= 0 ? 'Paid' : 'Active',
      generatedAt: new Date(),
      paidAt: finalBalance <= 0 ? new Date() : null
    };
    
    bill = await Bill.create(billData);
    console.log('New bill created:', bill.billNumber);
  }
  
  // Update reservation status
  reservation.status = 'Checked Out';
  reservation.dates.actualCheckOutDate = new Date();
  
  // Add checkout note if provided
  if (notes) {
    reservation.notes.push({
      note: notes,
      addedByType: 'Clerk',
      addedDate: new Date(),
      isPrivate: false
    });
  }
  
  await reservation.save();
  
  // Update room status to Available (released and ready for new guests)
  if (reservation.room) {
    await Room.findByIdAndUpdate(reservation.room._id, { 
      status: 'Available',
      currentReservation: null,
      lastOccupiedDate: new Date()
    });
  }
  
  // Return success response with bill details
  res.status(200).json({ 
    success: true, 
    message: 'Guest checked out successfully',
    data: reservation,
    bill: bill,
    lateCharges: lateCharges || 0,
    lateDays: lateDays || 0,
    paymentReceived: currentPayment || 0,
    totalPaid: totalPaid || 0,
    finalBalance: finalBalance || 0,
    paymentStatus: reservation.paymentDetails.paymentStatus
  });
});

const modifyCheckoutDate = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Modify checkout date endpoint' });
});

const addNote = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Add note endpoint' });
});

const getReservationHistory = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Reservation history endpoint', data: [] });
});

const checkRoomAvailability = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Check room availability endpoint', available: true });
});

const getReservationAnalytics = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Reservation analytics endpoint', data: {} });
});

// @desc    Get today's check-ins
// @route   GET /api/reservations/checkins/today
// @access  Private (Staff only)
const getTodaysCheckIns = asyncHandler(async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  const checkIns = await Reservation.find({
    'dates.checkInDate': {
      $gte: today,
      $lt: tomorrow
    },
    status: { $in: ['Pending', 'Confirmed'] }
  })
    .populate('room', 'roomNumber roomType dailyRate status')
    .populate('customer', 'name email phone')
    .sort({ 'dates.checkInDate': 1 });
  
  res.status(200).json({ 
    success: true, 
    count: checkIns.length, 
    data: checkIns 
  });
});

// @desc    Get today's check-outs
// @route   GET /api/reservations/checkouts/today
// @access  Private (Staff only)
const getTodaysCheckOuts = asyncHandler(async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  const checkOuts = await Reservation.find({
    'dates.checkOutDate': {
      $gte: today,
      $lt: tomorrow
    },
    status: 'Checked In'
  })
    .populate('room', 'roomNumber roomType dailyRate status')
    .populate('customer', 'name email phone')
    .sort({ 'dates.checkOutDate': 1 });
  
  res.status(200).json({ 
    success: true, 
    count: checkOuts.length, 
    data: checkOuts 
  });
});

module.exports = {
  getReservations,
  getAllReservations,
  getReservation,
  createReservation,
  updateReservation,
  deleteReservation,
  cancelReservation,
  checkInReservation,
  checkOutReservation,
  modifyCheckoutDate,
  addNote,
  getReservationHistory,
  checkRoomAvailability,
  getReservationAnalytics,
  getTodaysCheckIns,
  getTodaysCheckOuts
};