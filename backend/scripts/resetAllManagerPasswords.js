const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from parent directory
dotenv.config({ path: path.join(__dirname, '..', '.env') });

// Import models
const Manager = require('../src/models/Manager');

// Connect to MongoDB
const connectDB = require('../src/utils/database');

const resetAllManagerPasswords = async () => {
  try {
    console.log('🔧 Resetting all manager passwords...');
    
    // Connect to database
    await connectDB();
    
    // Find all managers
    const managers = await Manager.find({});
    
    console.log(`Found ${managers.length} managers`);
    
    const newPassword = 'admin123';
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    
    for (const manager of managers) {
      await Manager.findByIdAndUpdate(manager._id, { 
        password: hashedPassword 
      });
      
      console.log(`✅ Password reset for: ${manager.name} (${manager.email})`);
    }
    
    console.log('');
    console.log('🎯 Login Credentials:');
    console.log('📧 Email: david.thompson@hotel.com');
    console.log('📧 Email: emily.rodriguez@hotel.com');
    console.log('🔑 Password: admin123');
    console.log('👤 User Type: Manager');
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error resetting passwords:', error);
    process.exit(1);
  }
};

// Run the reset
resetAllManagerPasswords();