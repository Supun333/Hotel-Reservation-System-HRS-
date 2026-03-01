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

const resetManagerPassword = async () => {
  try {
    console.log('🔧 Resetting manager password...');
    
    // Connect to database
    await connectDB();
    
    // Find the manager by email
    const manager = await Manager.findOne({ email: 'david.thompson@hotel.com' });
    
    if (!manager) {
      console.log('❌ Manager not found');
      process.exit(1);
    }
    
    console.log(` Found manager: ${manager.name} (${manager.email})`);
    
    // Set new password
    const newPassword = 'admin123';
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    
    // Update the managers password directly
    await Manager.findByIdAndUpdate(manager._id, { 
      password: hashedPassword 
    });
    
    console.log('✅ Password reset successfully!');
    console.log('📧 Email: david.thompson@hotel.com');
    console.log('🔑 Password: admin123');
    console.log('👤 User Type: Manager');
    
    // Test the password
    const updatedManager = await Manager.findById(manager._id).select('+password');
    const isMatch = await updatedManager.comparePassword(newPassword);
    
    console.log(`🧪 Password test: ${isMatch ? '✅ PASS' : '❌ FAIL'}`);
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error resetting password:', error);
    process.exit(1);
  }
};

// Run the reset
resetManagerPassword();