const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

// Load environment variables
dotenv.config();

// Import Manager model
const Manager = require('../src/models/Manager');

// Connect to MongoDB
const connectDB = require('../src/utils/database');

/**
 * Show Current Managers Script
 * 
 * Displays all manager accounts in the system with their details.
 * For security reasons, passwords are shown as hashes, not plain text.
 * 
 * Usage: node scripts/showManagers.js
 */

const showManagers = async () => {
  try {
    console.log('\n' + '='.repeat(80));
    console.log('👥 HMS-ESOFT - CURRENT MANAGERS LIST');
    console.log('='.repeat(80) + '\n');
    
    // Connect to database
    console.log('🔌 Connecting to database...');
    await connectDB();
    console.log('✅ Connected successfully!\n');
    
    // Fetch all managers (including password field which is normally hidden)
    console.log('🔍 Fetching manager accounts...\n');
    const managers = await Manager.find({}).select('+password').sort({ createdAt: -1 });
    
    if (managers.length === 0) {
      console.log('⚠️  No manager accounts found in the system.');
      console.log('\n💡 To create an initial manager, run:');
      console.log('   npm run create-admin');
      console.log('   or');
      console.log('   node scripts/createInitialManager.js\n');
      process.exit(0);
    }
    
    console.log(`✅ Found ${managers.length} manager account(s)\n`);
    console.log('='.repeat(80));
    
    // Display each manager
    managers.forEach((manager, index) => {
      console.log(`\n📋 MANAGER ${index + 1}`);
      console.log('─'.repeat(80));
      
      // Basic Information
      console.log(`👤 Name:              ${manager.name}`);
      console.log(`📧 Email:             ${manager.email}`);
      console.log(`📞 Phone:             ${manager.phone || 'Not provided'}`);
      
      // Employee Details
      if (manager.employeeDetails) {
        console.log(`\n💼 Employee Information:`);
        console.log(`   Employee ID:      ${manager.employeeDetails.employeeID || 'N/A'}`);
        console.log(`   Department:       ${manager.employeeDetails.department || 'N/A'}`);
        console.log(`   Position:         ${manager.employeeDetails.position || 'N/A'}`);
        console.log(`   Hire Date:        ${manager.employeeDetails.hireDate ? new Date(manager.employeeDetails.hireDate).toLocaleDateString() : 'N/A'}`);
        console.log(`   Salary:           ${manager.employeeDetails.salary ? '$' + manager.employeeDetails.salary.toLocaleString() : 'N/A'}`);
      }
      
      // Management Details
      console.log(`\n🎯 Management Details:`);
      console.log(`   Management Level: ${manager.managementLevel || 'N/A'}`);
      console.log(`   Permissions:      ${manager.permissions && manager.permissions.length > 0 ? manager.permissions.join(', ') : 'None'}`);
      console.log(`   Status:           ${manager.isActive ? '✅ Active' : '❌ Inactive'}`);
      
      // Account Information
      console.log(`\n🔐 Account Information:`);
      console.log(`   Database ID:      ${manager._id}`);
      
      if (manager.password) {
        console.log(`   Password Hash:    ${manager.password.substring(0, 30)}...`);
        console.log(`   Password Length:  ${manager.password.length} characters`);
        console.log(`   Hash Type:        bcrypt`);
      } else {
        console.log(`   Password Hash:    ⚠️  NOT SET (Account may be unusable)`);
        console.log(`   Password Length:  0 characters`);
        console.log(`   Status:           ❌ PASSWORD MISSING - NEEDS RESET!`);
      }
      
      // Timestamps
      console.log(`\n📅 Timestamps:`);
      console.log(`   Created:          ${new Date(manager.createdAt).toLocaleString()}`);
      console.log(`   Last Updated:     ${new Date(manager.updatedAt).toLocaleString()}`);
      
      console.log('\n' + '─'.repeat(80));
    });
    
    console.log('\n' + '='.repeat(80));
    console.log('📊 SUMMARY');
    console.log('='.repeat(80));
    
    // Statistics
    const activeManagers = managers.filter(m => m.isActive).length;
    const inactiveManagers = managers.filter(m => !m.isActive).length;
    const seniorManagers = managers.filter(m => m.managementLevel === 'Senior').length;
    const juniorManagers = managers.filter(m => m.managementLevel === 'Junior').length;
    
    console.log(`\n📈 Statistics:`);
    console.log(`   Total Managers:        ${managers.length}`);
    console.log(`   Active:                ${activeManagers}`);
    console.log(`   Inactive:              ${inactiveManagers}`);
    console.log(`   Senior Management:     ${seniorManagers}`);
    console.log(`   Junior Management:     ${juniorManagers}`);
    
    // Security Notes
    console.log('\n' + '='.repeat(80));
    console.log('🔒 SECURITY INFORMATION');
    console.log('='.repeat(80));
    console.log('\n⚠️  Password Security:');
    console.log('   • Passwords are hashed using bcrypt with 12 salt rounds');
    console.log('   • Plain text passwords are NEVER stored in the database');
    console.log('   • Password hashes shown above cannot be reversed to plain text');
    console.log('   • This is industry-standard security practice');
    
    console.log('\n💡 Important Notes:');
    console.log('   • If you forgot a password, you must reset it');
    console.log('   • There is NO way to retrieve the original password');
    console.log('   • Password hashes are one-way encrypted');
    
    // Available Actions
    console.log('\n' + '='.repeat(80));
    console.log('🛠️  AVAILABLE ACTIONS');
    console.log('='.repeat(80));
    console.log('\n📝 What you can do:');
    console.log('\n1. Reset a specific manager password:');
    console.log('   → node scripts/resetManagerPassword.js');
    console.log('   → You will be prompted for email and new password');
    
    console.log('\n2. Reset ALL manager passwords (CAUTION!):');
    console.log('   → node scripts/resetAllManagerPasswords.js');
    console.log('   → All passwords will be reset to: admin123');
    
    console.log('\n3. Create a new manager:');
    console.log('   → Use the Manager Portal → Team Management');
    console.log('   → Or use the system reset scripts');
    
    console.log('\n4. Deactivate a manager:');
    console.log('   → Update manager status through Manager Portal');
    console.log('   → Or update directly in MongoDB');
    
    console.log('\n5. Test login with a manager account:');
    console.log('   → Go to: http://localhost:3000/login');
    console.log('   → Select "Manager" user type');
    console.log('   → Enter email and password');
    
    // Common Passwords Info
    console.log('\n' + '='.repeat(80));
    console.log('🔑 COMMON DEFAULT PASSWORDS');
    console.log('='.repeat(80));
    console.log('\nIf you used default scripts, common passwords are:');
    console.log('   • admin123           (createInitialManager.js)');
    console.log('   • Admin@123          (quickResetSystem.js)');
    console.log('   • password123        (seedDatabase.js)');
    console.log('   • [Custom]           (resetSystem.js - interactive)');
    
    console.log('\n⚠️  If none of these work, you need to reset the password!');
    
    // Login Instructions
    console.log('\n' + '='.repeat(80));
    console.log('🚀 HOW TO LOGIN');
    console.log('='.repeat(80));
    console.log('\n1. Go to login page: http://localhost:3000/login');
    console.log('2. Select user type: Manager');
    console.log('3. Enter email from the list above');
    console.log('4. Try common passwords listed above');
    console.log('5. If login fails, reset the password using scripts above');
    
    // Manager List for Easy Copy
    console.log('\n' + '='.repeat(80));
    console.log('📋 MANAGER EMAILS (For Quick Copy)');
    console.log('='.repeat(80));
    console.log('');
    managers.forEach((manager, index) => {
      console.log(`${index + 1}. ${manager.email}`);
    });
    
    console.log('\n' + '='.repeat(80));
    console.log('✅ Manager information displayed successfully!');
    console.log('='.repeat(80) + '\n');
    
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    console.error('Stack trace:', error.stack);
    process.exit(1);
  }
};

// Handle script termination
process.on('SIGINT', () => {
  console.log('\n\n❌ Script interrupted by user (Ctrl+C)');
  process.exit(0);
});

// Run the script
showManagers();
