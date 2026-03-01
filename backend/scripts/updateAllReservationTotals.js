const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Room = require('../src/models/Room');
const Reservation = require('../src/models/Reservation');

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    if (!mongoUri) {
      console.error('❌ MONGODB_URI not found in environment variables');
      process.exit(1);
    }
    await mongoose.connect(mongoUri);
    console.log('✅ MongoDB Connected\n');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error);
    process.exit(1);
  }
};

const updateAllReservations = async () => {
  try {
    await connectDB();

    console.log('📊 Updating ALL reservation totals (force recalculation)...\n');

    // Find all reservations
    const reservations = await Reservation.find({}).populate('room', 'roomNumber dailyRate');

    if (reservations.length === 0) {
      console.log('ℹ️  No reservations found in database');
      process.exit(0);
    }

    console.log(`Found ${reservations.length} reservations to update\n`);

    let updatedCount = 0;

    for (const reservation of reservations) {
      try {
        const oldTotal = reservation.rateDetails?.totalAmount || 0;
        
        console.log(`\n📝 Reservation ID: ${reservation._id}`);
        console.log(`   Room: ${reservation.room?.roomNumber || 'Unknown'}`);
        console.log(`   Old Total: $${oldTotal.toFixed(2)}`);

        // Get room for rate
        const room = reservation.room;
        if (!room) {
          console.log('   ⚠️  Skipping - Room not found');
          continue;
        }

        // Calculate number of nights
        const checkIn = new Date(reservation.dates.checkInDate);
        const checkOut = new Date(reservation.dates.checkOutDate);
        const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));

        // Get room rate
        const roomRate = reservation.rateDetails?.roomRate || room.dailyRate;
        const baseAmount = roomRate * nights;

        // Calculate taxes
        const salesTaxRate = reservation.rateDetails?.taxes?.salesTax?.rate || 8;
        const occupancyTaxRate = reservation.rateDetails?.taxes?.occupancyTax?.rate || 5;
        const cityTaxRate = reservation.rateDetails?.taxes?.cityTax?.rate || 2;

        const salesTaxAmount = (baseAmount * salesTaxRate) / 100;
        const occupancyTaxAmount = (baseAmount * occupancyTaxRate) / 100;
        const cityTaxAmount = (baseAmount * cityTaxRate) / 100;

        // Calculate fees (preserve existing fees if they exist)
        const cleaningFee = reservation.rateDetails?.fees?.cleaningFee || 25;
        const serviceFee = reservation.rateDetails?.fees?.serviceFee || 15;
        const resortFee = reservation.rateDetails?.fees?.resortFee || 0;
        const parkingFee = reservation.rateDetails?.fees?.parkingFee || 0;
        const petFee = reservation.rateDetails?.fees?.petFee || 0;

        const totalFees = cleaningFee + serviceFee + resortFee + parkingFee + petFee;
        const totalTaxes = salesTaxAmount + occupancyTaxAmount + cityTaxAmount;
        const totalAmount = baseAmount + totalTaxes + totalFees;

        // Calculate balance
        const depositPaid = reservation.paymentDetails?.depositPaid || 0;
        const totalPaid = reservation.paymentDetails?.totalPaid || depositPaid;
        const balanceAmount = totalAmount - totalPaid;

        // Update reservation
        reservation.rateDetails.roomRate = roomRate;
        reservation.rateDetails.numberOfNights = nights;
        reservation.rateDetails.baseAmount = baseAmount;
        reservation.rateDetails.totalAmount = totalAmount;

        reservation.rateDetails.taxes = {
          salesTax: { rate: salesTaxRate, amount: salesTaxAmount },
          occupancyTax: { rate: occupancyTaxRate, amount: occupancyTaxAmount },
          cityTax: { rate: cityTaxRate, amount: cityTaxAmount }
        };

        reservation.rateDetails.fees = {
          cleaningFee,
          serviceFee,
          resortFee,
          parkingFee,
          petFee
        };

        if (!reservation.paymentDetails) {
          reservation.paymentDetails = {};
        }
        reservation.paymentDetails.balanceAmount = balanceAmount;
        if (!reservation.paymentDetails.totalPaid) {
          reservation.paymentDetails.totalPaid = depositPaid;
        }

        // Save the reservation (this will trigger pre-save hooks)
        await reservation.save();

        console.log(`   ✅ New Total: $${totalAmount.toFixed(2)} (Balance: $${balanceAmount.toFixed(2)})`);

        updatedCount++;

      } catch (error) {
        console.log(`   ❌ Error: ${error.message}`);
      }
    }

    console.log(`\n\n✅ Update Complete!`);
    console.log(`   Total Reservations: ${reservations.length}`);
    console.log(`   Successfully Updated: ${updatedCount}`);
    console.log(`   Failed: ${reservations.length - updatedCount}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error updating reservations:', error);
    process.exit(1);
  }
};

updateAllReservations();
