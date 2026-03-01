const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import Manager model
const Manager = require('../src/models/Manager');

// Connect to MongoDB
const connectDB = require('../src/utils/database');

const createInitialManager = async () => {
  try {
    console.log('🔧 Creating initial manager account...');
    
    // Connect to database
    await connectDB();
    
    // Check if any manager already exists
    const existingManager = await Manager.findOne();
    if (existingManager) {
      console.log('✅ Manager account already exists:', existingManager.email);
      console.log('📧 Email:', existingManager.email);
      console.log('🔑 Use password: admin123');
      process.exit(0);
    }
    
    // Hash password for the initial manager
    const hashedPassword = await bcrypt.hash('admin123', 12);
    
    // Create initial manager
    const initialManager = await Manager.create({
      name: 'System Administrator',
      email: 'admin@hotel.com',
      password: hashedPassword,
      phone: '+1234567890',
      employeeDetails: {
        employeeID: 'ADMIN001',
        department: 'Administration',
        position: 'System Administrator',
        hireDate: new Date(),
        salary: 100000
      },
      managementLevel: 'Senior',
      permissions: ['all'],
      subordinates: []
    });
    
    console.log('✅ Initial manager account created successfully!');
    console.log('📧 Email: admin@hotel.com');
    console.log('🔑 Password: admin123');
    console.log('');
    console.log('🎯 You can now:');
    console.log('   1. Login with these credentials');
    console.log('   2. Use the Manager dashboard');
    console.log('   3. Register additional staff using StaffRegistrationDialog');
    console.log('');
    console.log('⚠️  IMPORTANT: Change this password after first login!');
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error creating initial manager:', error);
    process.exit(1);
  }
};

// Run the script
createInitialManager();