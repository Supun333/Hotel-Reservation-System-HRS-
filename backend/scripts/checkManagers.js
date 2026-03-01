const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import models
const Manager = require('../src/models/Manager');

// Connect to MongoDB
const connectDB = require('../src/utils/database');

const checkManagerAccounts = async () => {
  try {
    console.log('🔍 Checking manager accounts...');
    
    // Connect to database
    await connectDB();
    
    // Get all managers
    const managers = await Manager.find({}).select('name email phone employeeDetails.employeeID');
    
    console.log(`📊 Found ${managers.length} manager(s):`);
    managers.forEach((manager, index) => {
      console.log(`${index + 1}. Name: ${manager.name}`);
      console.log(`   Email: ${manager.email}`);
      console.log(`   Phone: ${manager.phone}`);
      console.log(`   Employee ID: ${manager.employeeDetails?.employeeID}`);
      console.log('');
    });
    
    if (managers.length === 0) {
      console.log('❌ No managers found. Need to create one.');
    } else {
      console.log('💡 Try logging in with these emails:');
      managers.forEach((manager) => {
        console.log(`📧 ${manager.email} - Password: password123`);
      });
    }
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error checking managers:', error);
    process.exit(1);
  }
};

// Run the check
checkManagerAccounts();