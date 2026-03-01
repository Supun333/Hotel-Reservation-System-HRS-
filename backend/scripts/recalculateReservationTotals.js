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

const recalculateReservationTotals = async () => {
  try {
    await connectDB();

    console.log('📊 Recalculating reservation totals...\n');

    // Find all reservations with totalAmount = 0 or missing
    const reservations = await Reservation.find({
      $or: [
        { 'rateDetails.totalAmount': 0 },
        { 'rateDetails.totalAmount': { $exists: false } }
      ]
    }).populate('room', 'roomNumber dailyRate');

    if (reservations.length === 0) {
      console.log('✅ All reservations already have calculated totals!');
      process.exit(0);
    }

    console.log(`Found ${reservations.length} reservations with missing or zero totals\n`);

    let updatedCount = 0;

    for (const reservation of reservations) {
      try {
        console.log(`\n📝 Processing Reservation ID: ${reservation._id}`);
        console.log(`   Room: ${reservation.room?.roomNumber || 'Unknown'}`);
        console.log(`   Current Total: $${reservation.rateDetails?.totalAmount || 0}`);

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

        // Calculate fees
        const cleaningFee = reservation.rateDetails?.fees?.cleaningFee || 25;
        const serviceFee = reservation.rateDetails?.fees?.serviceFee || 15;
        const resortFee = reservation.rateDetails?.fees?.resortFee || 0;
        const parkingFee = reservation.rateDetails?.fees?.parkingFee || 0;
        const petFee = reservation.rateDetails?.fees?.petFee || 0;

        const totalFees = cleaningFee + serviceFee + resortFee + parkingFee + petFee;
        const totalTaxes = salesTaxAmount + occupancyTaxAmount + cityTaxAmount;
        const totalAmount = baseAmount + totalTaxes + totalFees;

        // Calculate balance
        const totalPaid = reservation.paymentDetails?.totalPaid || reservation.paymentDetails?.depositPaid || 0;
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

        // Save the reservation
        await reservation.save();

        console.log(`   ✅ Updated Successfully:`);
        console.log(`      Nights: ${nights}`);
        console.log(`      Room Rate: $${roomRate}/night`);
        console.log(`      Base Amount: $${baseAmount.toFixed(2)}`);
        console.log(`      Taxes: $${totalTaxes.toFixed(2)}`);
        console.log(`      Fees: $${totalFees.toFixed(2)}`);
        console.log(`      Total Amount: $${totalAmount.toFixed(2)}`);
        console.log(`      Total Paid: $${totalPaid.toFixed(2)}`);
        console.log(`      Balance: $${balanceAmount.toFixed(2)}`);

        updatedCount++;

      } catch (error) {
        console.log(`   ❌ Error updating reservation: ${error.message}`);
      }
    }

    console.log(`\n\n✅ Recalculation Complete!`);
    console.log(`   Total Reservations Processed: ${reservations.length}`);
    console.log(`   Successfully Updated: ${updatedCount}`);
    console.log(`   Failed: ${reservations.length - updatedCount}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error recalculating totals:', error);
    process.exit(1);
  }
};

recalculateReservationTotals();
