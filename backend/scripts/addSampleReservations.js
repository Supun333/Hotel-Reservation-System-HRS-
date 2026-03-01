const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from backend directory
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Room = require('../src/models/Room');
const Customer = require('../src/models/Customer');
const Reservation = require('../src/models/Reservation');

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    if (!mongoUri) {
      console.error('❌ MONGODB_URI not found in environment variables');
      console.log('Looking for .env at:', path.join(__dirname, '..', '.env'));
      process.exit(1);
    }
    await mongoose.connect(mongoUri);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error);
    process.exit(1);
  }
};

const addSampleReservations = async () => {
  try {
    await connectDB();

    console.log('\n📊 Adding sample reservation data...\n');

    // Get all rooms
    let rooms = await Room.find().sort({ roomNumber: 1 });
    if (rooms.length === 0) {
      console.log('❌ No rooms found. Please add rooms first.');
      process.exit(1);
    }

    // Ensure we have at least 5 rooms for all scenarios
    if (rooms.length < 5) {
      console.log(`⚠️  Only ${rooms.length} rooms found. Creating additional rooms for test scenarios...\n`);
      
      const additionalRoomsNeeded = 5 - rooms.length;
      const roomTypes = ['Standard', 'Deluxe', 'Suite'];
      const floors = [2, 3, 4];
      
      for (let i = 0; i < additionalRoomsNeeded; i++) {
        const roomNumber = 200 + rooms.length + i + 1;
        const roomType = roomTypes[i % roomTypes.length];
        const dailyRate = roomType === 'Standard' ? 150 : roomType === 'Deluxe' ? 200 : 250;
        
        const newRoom = await Room.create({
          roomNumber: roomNumber.toString(),
          roomType,
          floor: floors[i % floors.length],
          capacity: {
            maxOccupancy: roomType === 'Suite' ? 4 : 2,
            bedCount: roomType === 'Suite' ? 2 : 1
          },
          dailyRate,
          status: 'Available',
          amenities: ['WiFi', 'TV', 'Air Conditioning'],
          bedType: roomType === 'Suite' ? 'King' : 'Queen'
        });
        
        console.log(`✅ Created Room ${newRoom.roomNumber} (${newRoom.roomType})`);
        rooms.push(newRoom);
      }
      
      console.log('');
    }

    console.log(`📌 Using ${rooms.length} rooms for sample data\n`);

    // Create sample customers
    const customers = [];
    const customerData = [
      {
        name: 'John Smith',
        email: 'john.smith@email.com',
        phone: '+1-555-0101',
        password: 'Password123!',
        address: {
          street: '123 Main St',
          city: 'New York',
          state: 'NY',
          country: 'USA',
          zipCode: '10001'
        },
        preferences: {
          roomType: 'Deluxe',
          smokingPreference: 'Non-smoking'
        }
      },
      {
        name: 'Sarah Johnson',
        email: 'sarah.johnson@email.com',
        phone: '+1-555-0102',
        password: 'Password123!',
        address: {
          street: '456 Oak Ave',
          city: 'Los Angeles',
          state: 'CA',
          country: 'USA',
          zipCode: '90001'
        },
        preferences: {
          roomType: 'Suite',
          smokingPreference: 'Non-smoking'
        }
      },
      {
        name: 'Michael Brown',
        email: 'michael.brown@email.com',
        phone: '+1-555-0103',
        password: 'Password123!',
        address: {
          street: '789 Pine Rd',
          city: 'Chicago',
          state: 'IL',
          country: 'USA',
          zipCode: '60601'
        },
        preferences: {
          roomType: 'Standard',
          smokingPreference: 'Non-smoking'
        }
      },
      {
        name: 'Emily Davis',
        email: 'emily.davis@email.com',
        phone: '+1-555-0104',
        password: 'Password123!',
        address: {
          street: '321 Elm St',
          city: 'Houston',
          state: 'TX',
          country: 'USA',
          zipCode: '77001'
        },
        preferences: {
          roomType: 'Deluxe',
          smokingPreference: 'Non-smoking'
        }
      },
      {
        name: 'David Wilson',
        email: 'david.wilson@email.com',
        phone: '+1-555-0105',
        password: 'Password123!',
        address: {
          street: '654 Maple Dr',
          city: 'Phoenix',
          state: 'AZ',
          country: 'USA',
          zipCode: '85001'
        },
        preferences: {
          roomType: 'Suite',
          smokingPreference: 'Non-smoking'
        }
      }
    ];

    for (const data of customerData) {
      // Check if customer already exists
      let customer = await Customer.findOne({ email: data.email });
      if (!customer) {
        customer = await Customer.create(data);
        console.log(`✅ Created customer: ${customer.name}`);
      } else {
        console.log(`ℹ️  Customer already exists: ${customer.name}`);
      }
      customers.push(customer);
    }

    // Get today's date at midnight
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Sample reservation scenarios
    const reservationScenarios = [
      // Scenario 1: Check-in today (Pending/Confirmed status)
      {
        customer: customers[0]._id,
        room: rooms[0]?._id,
        roomIndex: 0,
        checkInDate: new Date(today),
        checkOutDate: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000), // 3 days
        status: 'Confirmed',
        roomRate: 150,
        nights: 3,
        description: 'Check-in today - Ready for check-in'
      },
      // Scenario 2: Another check-in today
      {
        customer: customers[1]._id,
        room: rooms[1]?._id,
        roomIndex: 1,
        checkInDate: new Date(today),
        checkOutDate: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000), // 2 days
        status: 'Pending',
        roomRate: 200,
        nights: 2,
        description: 'Check-in today - Pending confirmation'
      },
      // Scenario 3: Already checked in - Check-out today (on-time)
      {
        customer: customers[2]._id,
        room: rooms[2]?._id,
        roomIndex: 2,
        checkInDate: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        checkOutDate: new Date(today),
        actualCheckInDate: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        status: 'Checked In',
        roomRate: 175,
        nights: 2,
        depositPaid: 100,
        description: 'Check-out today (on-time) - Test normal checkout'
      },
      // Scenario 4: Already checked in - Check-out today (late checkout scenario)
      {
        customer: customers[3]._id,
        room: rooms[3]?._id,
        roomIndex: 3,
        checkInDate: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        checkOutDate: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000), // Yesterday (late!)
        actualCheckInDate: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
        status: 'Checked In',
        roomRate: 180,
        nights: 3,
        depositPaid: 200,
        description: 'Late checkout (1 day overdue) - Test late fee calculation'
      },
      // Scenario 5: Future reservation
      {
        customer: customers[4]._id,
        room: rooms[4]?._id,
        roomIndex: 4,
        checkInDate: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
        checkOutDate: new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
        status: 'Confirmed',
        roomRate: 220,
        nights: 3,
        depositPaid: 150,
        description: 'Future reservation - Not ready for check-in yet'
      }
    ];

    let createdCount = 0;

    for (const scenario of reservationScenarios) {
      // Skip if room doesn't exist
      if (!scenario.room) {
        console.log(`⚠️  Skipping scenario - Room ${scenario.roomIndex} not found (need at least ${scenario.roomIndex + 1} rooms)`);
        continue;
      }
      // Check if reservation already exists for this room and dates
      const existingReservation = await Reservation.findOne({
        room: scenario.room,
        'dates.checkInDate': scenario.checkInDate,
        'dates.checkOutDate': scenario.checkOutDate
      });

      if (existingReservation) {
        console.log(`ℹ️  Reservation already exists for room ${rooms.find(r => r._id.equals(scenario.room))?.roomNumber}`);
        continue;
      }

      const reservation = await Reservation.create({
        room: scenario.room,
        customer: scenario.customer,
        dates: {
          checkInDate: scenario.checkInDate,
          checkOutDate: scenario.checkOutDate,
          actualCheckInDate: scenario.actualCheckInDate || null
        },
        guestDetails: {
          primaryGuest: {
            name: customers.find(c => c._id.equals(scenario.customer))?.name,
            email: customers.find(c => c._id.equals(scenario.customer))?.email,
            phone: customers.find(c => c._id.equals(scenario.customer))?.phone,
            idType: 'Passport',
            idNumber: `P${Math.random().toString(36).substring(2, 10).toUpperCase()}`
          },
          totalGuests: Math.floor(Math.random() * 3) + 1,
          specialRequests: scenario.description
        },
        status: scenario.status,
        bookingSource: 'Direct',
        rateDetails: {
          roomRate: scenario.roomRate,
          numberOfNights: scenario.nights,
          baseAmount: scenario.roomRate * scenario.nights,
          taxes: {
            salesTax: { rate: 8, amount: 0 },
            occupancyTax: { rate: 5, amount: 0 },
            cityTax: { rate: 2, amount: 0 }
          },
          fees: {
            cleaningFee: 25,
            serviceFee: 15
          },
          discounts: [],
          totalAmount: 0 // Will be calculated by pre-save hook
        },
        paymentDetails: {
          paymentMethod: 'Credit Card',
          depositPaid: scenario.depositPaid || 0,
          balanceAmount: 0, // Will be calculated by pre-save hook
          totalPaid: scenario.depositPaid || 0
        }
      });

      // Update room status based on reservation status
      let roomStatus = 'Available';
      if (scenario.status === 'Confirmed' || scenario.status === 'Pending') {
        roomStatus = 'Reserved';
      } else if (scenario.status === 'Checked In') {
        roomStatus = 'Occupied';
      }

      await Room.findByIdAndUpdate(scenario.room, { status: roomStatus });

      const room = rooms.find(r => r._id.equals(scenario.room));
      console.log(`✅ Created reservation: Room ${room?.roomNumber} - ${scenario.description}`);
      console.log(`   Customer: ${customers.find(c => c._id.equals(scenario.customer))?.name}`);
      console.log(`   Check-in: ${scenario.checkInDate.toLocaleDateString()}`);
      console.log(`   Check-out: ${scenario.checkOutDate.toLocaleDateString()}`);
      console.log(`   Status: ${scenario.status}`);
      console.log(`   Room Status: ${roomStatus}`);
      console.log(`   Total Amount: $${reservation.rateDetails.totalAmount.toFixed(2)}`);
      console.log(`   Balance: $${reservation.paymentDetails.balanceAmount.toFixed(2)}`);
      console.log('');

      createdCount++;
    }

    console.log(`\n✅ Sample data creation complete!`);
    console.log(`   Customers: ${customers.length}`);
    console.log(`   New Reservations: ${createdCount}`);
    console.log('\n📋 Test Scenarios Available:');
    console.log('   1. Check-in today (2 reservations)');
    console.log('   2. Check-out today - On-time (1 reservation)');
    console.log('   3. Check-out today - Late checkout (1 reservation - test late fees)');
    console.log('   4. Future reservation (1 reservation)');
    console.log('\n💡 You can now test:');
    console.log('   - Check-in process');
    console.log('   - Check-out process with normal billing');
    console.log('   - Check-out process with late fees');
    console.log('   - Reservation cancellation and room status updates');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error adding sample data:', error);
    process.exit(1);
  }
};

addSampleReservations();
