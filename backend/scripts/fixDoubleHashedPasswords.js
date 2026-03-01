const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const readline = require('readline');

// Load environment variables
dotenv.config();

// Import Manager model
const Manager = require('../src/models/Manager');

// Connect to MongoDB
const connectDB = require('../src/utils/database');

// Create readline interface
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Prompt user for input
const getUserInput = (question) => {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
};

/**
 * Fix Double-Hashed Passwords
 * 
 * This script fixes managers that have double-hashed passwords
 * (created through Team Management before the fix)
 * 
 * Usage: node scripts/fixDoubleHashedPasswords.js
 */

const fixDoubleHashedPasswords = async () => {
  try {
    console.log('\n' + '='.repeat(80));
    console.log('🔧 HMS-ESOFT - FIX DOUBLE-HASHED PASSWORDS');
    console.log('='.repeat(80) + '\n');
    
    console.log('⚠️  WARNING: This script will reset passwords for managers');
    console.log('   who cannot login due to double-hashed password issue.\n');
    
    // Connect to database
    console.log('🔌 Connecting to database...');
    await connectDB();
    console.log('✅ Connected successfully!\n');
    
    // Fetch all managers
    console.log('🔍 Fetching manager accounts...\n');
    const managers = await Manager.find({}).select('+password');
    
    if (managers.length === 0) {
      console.log('⚠️  No manager accounts found in the system.\n');
      rl.close();
      process.exit(0);
    }
    
    console.log(`✅ Found ${managers.length} manager account(s)\n`);
    
    // List all managers
    console.log('📋 Available Managers:');
    console.log('─'.repeat(80));
    managers.forEach((manager, index) => {
      console.log(`${index + 1}. ${manager.name} (${manager.email})`);
    });
    console.log('─'.repeat(80) + '\n');
    
    // Ask which manager to fix
    const choice = await getUserInput('Enter manager number to fix password (or "all" for all managers): ');
    
    let managersToFix = [];
    
    if (choice.toLowerCase() === 'all') {
      managersToFix = managers;
    } else {
      const index = parseInt(choice) - 1;
      if (index >= 0 && index < managers.length) {
        managersToFix.push(managers[index]);
      } else {
        console.log('\n❌ Invalid selection.');
        rl.close();
        process.exit(1);
      }
    }
    
    console.log(`\n🔄 Will fix ${managersToFix.length} manager(s)\n`);
    
    // Process each manager
    for (const manager of managersToFix) {
      console.log(`\n📧 Manager: ${manager.name} (${manager.email})`);
      
      // Get new password
      const newPassword = await getUserInput('   Enter new password: ');
      
      if (!newPassword || newPassword.length < 6) {
        console.log('   ❌ Password must be at least 6 characters. Skipping...');
        continue;
      }
      
      // Confirm password
      const confirmPassword = await getUserInput('   Confirm password: ');
      
      if (newPassword !== confirmPassword) {
        console.log('   ❌ Passwords do not match. Skipping...');
        continue;
      }
      
      try {
        // Update password - the pre-save hook will hash it properly
        manager.password = newPassword;
        await manager.save();
        
        console.log('   ✅ Password updated successfully!');
        
        // Test the password
        const testMatch = await bcrypt.compare(newPassword, manager.password);
        if (testMatch) {
          console.log('   ✅ Password verification: PASSED');
        } else {
          console.log('   ⚠️  Password verification: FAILED (This should not happen!)');
        }
      } catch (error) {
        console.log(`   ❌ Error updating password: ${error.message}`);
      }
    }
    
    console.log('\n' + '='.repeat(80));
    console.log('✅ Password fix completed!');
    console.log('='.repeat(80) + '\n');
    
    console.log('💡 You can now login with the updated passwords.\n');
    
    rl.close();
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    console.error('Stack trace:', error.stack);
    rl.close();
    process.exit(1);
  }
};

// Run the script
fixDoubleHashedPasswords();
