const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotel-management';

console.log('Connecting to:', MONGODB_URI.replace(/:[^:@]+@/, ':****@')); // Hide password in log

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
.then(async () => {
  console.log('✓ MongoDB connected successfully');
  console.log('Database name:', mongoose.connection.name);
  
  // List all collections
  const collections = await mongoose.connection.db.listCollections().toArray();
  console.log('\nCollections in database:');
  collections.forEach(col => console.log('  -', col.name));
  
  await fixRoomStatuses();
})
.catch(err => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

const Room = require('./src/models/Room');

async function fixRoomStatuses() {
  try {
    const rooms = await Room.find({});
    console.log('\nTotal rooms found:', rooms.length);
    
    if (rooms.length === 0) {
      console.log('\n⚠ No rooms found in database!');
      console.log('The rooms you added may not have been saved.');
      console.log('Please check:');
      console.log('  1. Backend server logs for errors during room creation');
      console.log('  2. Network tab in browser to verify POST request succeeded');
      console.log('  3. Database connection is working properly');
    } else {
      let updated = 0;
      for (const room of rooms) {
        console.log(`Room ${room.roomNumber}: current status = "${room.status}"`);
        
        // If status is null, undefined, lowercase, or not a valid enum value
        if (!room.status || room.status === 'available' || room.status === 'occupied' || room.status === 'maintenance') {
          room.status = 'Available';
          await room.save();
          updated++;
          console.log(`  ✓ Updated room ${room.roomNumber} to Available`);
        }
      }
      
      console.log(`\n✓ Fixed ${updated} out of ${rooms.length} rooms`);
      
      // Verify the fix
      const availableRooms = await Room.find({ status: 'Available' });
      console.log(`✓ Total Available rooms: ${availableRooms.length}`);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error fixing room statuses:', error);
    process.exit(1);
  }
}
