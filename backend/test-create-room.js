const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI;

console.log('Connecting to database...');

mongoose.connect(MONGODB_URI)
.then(async () => {
  console.log('✓ Connected to MongoDB');
  await createTestRooms();
})
.catch(err => {
  console.error('Connection error:', err);
  process.exit(1);
});

const Room = require('./src/models/Room');

async function createTestRooms() {
  try {
    console.log('\nCreating test rooms...');
    
    const testRooms = [
      {
        roomNumber: '101',
        floor: 1,
        roomType: 'Standard',
        status: 'Available',
        dailyRate: 100,
        capacity: {
          maxOccupancy: 2,
          bedType: 'Double',
          bedCount: 1
        }
      },
      {
        roomNumber: '102',
        floor: 1,
        roomType: 'Deluxe',
        status: 'Available',
        dailyRate: 150,
        capacity: {
          maxOccupancy: 3,
          bedType: 'Queen',
          bedCount: 1
        }
      },
      {
        roomNumber: '201',
        floor: 2,
        roomType: 'Suite',
        status: 'Available',
        dailyRate: 250,
        capacity: {
          maxOccupancy: 4,
          bedType: 'King',
          bedCount: 2
        }
      }
    ];

    for (const roomData of testRooms) {
      try {
        const room = await Room.create(roomData);
        console.log(`✓ Created room ${room.roomNumber} (${room.roomType}) - ID: ${room._id}`);
      } catch (error) {
        console.error(`✗ Failed to create room ${roomData.roomNumber}:`, error.message);
      }
    }

    // Verify rooms were created
    const allRooms = await Room.find({});
    console.log(`\n✓ Total rooms in database: ${allRooms.length}`);
    
    const availableRooms = await Room.find({ status: 'Available' });
    console.log(`✓ Available rooms: ${availableRooms.length}`);
    
    console.log('\nRooms:');
    allRooms.forEach(room => {
      console.log(`  - Room ${room.roomNumber}: ${room.roomType}, Status: ${room.status}, Rate: $${room.dailyRate}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('Error creating test rooms:', error);
    process.exit(1);
  }
}
