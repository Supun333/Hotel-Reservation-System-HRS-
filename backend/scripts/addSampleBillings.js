const mongoose = require('mongoose');
const { Billing, Reservation, Room } = require('../src/models');
require('dotenv').config();

const createSampleBillings = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Get all confirmed reservations
    const reservations = await Reservation.find({ status: { $ne: 'cancelled' } }).populate('room');
    
    if (reservations.length === 0) {
      console.log('No reservations found. Please create reservations first.');
      process.exit(1);
    }

    console.log(`Found ${reservations.length} reservations`);

    // Create billings for each reservation
    const billings = [];
    for (const reservation of reservations) {
      if (!reservation.room) {
        console.log(`Skipping reservation ${reservation._id} - no room assigned`);
        continue;
      }

      const checkIn = new Date(reservation.dates?.checkInDate || reservation.checkInDate);
      const checkOut = new Date(reservation.dates?.checkOutDate || reservation.checkOutDate);
      const numberOfNights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));

      if (numberOfNights < 1 || isNaN(numberOfNights)) {
        console.log(`Skipping reservation ${reservation._id} - invalid dates`);
        continue;
      }

      const roomRate = reservation.room.price || 5000;
      const baseAmount = roomRate * numberOfNights;
      const taxAmount = baseAmount * 0.12; // 12% tax
      const serviceCharge = baseAmount * 0.10; // 10% service charge
      const grandTotal = baseAmount + taxAmount + serviceCharge;

      const billing = {
        customer: reservation.customer || null,
        travelCompany: reservation.travelCompany || null,
        reservation: reservation._id,
        roomCharges: {
          baseAmount: baseAmount,
          numberOfNights: numberOfNights,
          roomRate: roomRate,
          roomType: reservation.room.type,
          checkInDate: checkIn,
          checkOutDate: checkOut
        },
        additionalCharges: [],
        totals: {
          subtotal: baseAmount,
          taxAmount: taxAmount,
          serviceCharge: serviceCharge,
          discountAmount: 0,
          grandTotal: grandTotal
        },
        paymentMethod: ['Credit Card', 'Cash', 'Debit Card'][Math.floor(Math.random() * 3)],
        paymentStatus: 'Paid',
        status: 'Paid'
      };

      billings.push(billing);
    }

    // Clear existing billings
    await Billing.deleteMany({});
    console.log('Cleared existing billings');

    // Insert new billings
    const result = await Billing.insertMany(billings);
    console.log(`✅ Created ${result.length} sample billings successfully!`);

    // Show summary
    const totalRevenue = result.reduce((sum, b) => sum + b.totals.grandTotal, 0);
    console.log(`\nSummary:`);
    console.log(`Total Billings: ${result.length}`);
    console.log(`Total Revenue: $ ${totalRevenue.toFixed(2)}`);
    console.log(`Average Bill: $ ${(totalRevenue / result.length).toFixed(2)}`);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  }
};

createSampleBillings();
