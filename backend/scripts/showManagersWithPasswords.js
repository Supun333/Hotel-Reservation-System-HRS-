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
 * Show Managers with Password Testing
 * 
 * Advanced script that:
 * 1. Shows all managers
 * 2. Tests passwords against common defaults
 * 3. Allows interactive password testing
 * 
 * Usage: node scripts/showManagersWithPasswords.js
 */

const commonPasswords = [
  'admin123',
  'Admin@123',
  'password123',
  'Password@123',
  'manager123',
  'Manager@123'
];

const testPassword = async (manager, password) => {
  try {
    // Check if manager has a password
    if (!manager.password) {
      return false;
    }
    const isMatch = await bcrypt.compare(password, manager.password);
    return isMatch;
  } catch (error) {
    return false;
  }
};

const showManagersWithPasswords = async () => {
  try {
    console.log('\n' + '='.repeat(80));
    console.log('🔐 HMS-ESOFT - MANAGERS & PASSWORD TESTING');
    console.log('='.repeat(80) + '\n');
    
    // Connect to database
    console.log('🔌 Connecting to database...');
    await connectDB();
    console.log('✅ Connected successfully!\n');
    
    // Fetch all managers (including password field which is normally hidden)
    console.log('🔍 Fetching manager accounts...\n');
    const managers = await Manager.find({}).select('+password').sort({ createdAt: -1 });
    
    if (managers.length === 0) {
      console.log('⚠️  No manager accounts found in the system.\n');
      rl.close();
      process.exit(0);
    }
    
    console.log(`✅ Found ${managers.length} manager account(s)\n`);
    console.log('🔍 Testing against common default passwords...\n');
    
    // Test each manager against common passwords
    const results = [];
    
    for (let i = 0; i < managers.length; i++) {
      const manager = managers[i];
      console.log(`Testing: ${manager.email} (${manager.name})...`);
      
      const managerResult = {
        manager: manager,
        matchedPassword: null,
        hasPassword: !!manager.password
      };
      
      // Only test if manager has a password
      if (!manager.password) {
        console.log(`   ⚠️  NO PASSWORD SET - Account needs password reset!`);
      } else {
        for (const password of commonPasswords) {
          const isMatch = await testPassword(manager, password);
          if (isMatch) {
            managerResult.matchedPassword = password;
            console.log(`   ✅ MATCH FOUND: "${password}"`);
            break;
          }
        }
        
        if (!managerResult.matchedPassword) {
          console.log(`   ❌ No common password match`);
        }
      }
      
      results.push(managerResult);
    }
    
    // Display Results
    console.log('\n' + '='.repeat(80));
    console.log('📊 PASSWORD TEST RESULTS');
    console.log('='.repeat(80) + '\n');
    
    results.forEach((result, index) => {
      const manager = result.manager;
      console.log(`\n${index + 1}. ${manager.name}`);
      console.log('─'.repeat(80));
      console.log(`   📧 Email:             ${manager.email}`);
      console.log(`   📞 Phone:             ${manager.phone || 'Not provided'}`);
      console.log(`   💼 Employee ID:       ${manager.employeeDetails?.employeeID || 'N/A'}`);
      console.log(`   🎯 Position:          ${manager.employeeDetails?.position || 'N/A'}`);
      console.log(`   📊 Management Level:  ${manager.managementLevel || 'N/A'}`);
      console.log(`   ✅ Status:            ${manager.isActive ? 'Active' : 'Inactive'}`);
      console.log(`   📅 Created:           ${new Date(manager.createdAt).toLocaleDateString()}`);
      
      if (!result.hasPassword) {
        console.log(`\n   🚨 PASSWORD:          NOT SET!`);
        console.log(`   ❌ Login Status:      CANNOT LOGIN - PASSWORD MISSING`);
        console.log(`   🔧 Action Required:   MUST run: node scripts/resetManagerPassword.js`);
      } else if (result.matchedPassword) {
        console.log(`\n   🔑 PASSWORD FOUND:    "${result.matchedPassword}"`);
        console.log(`   ✅ Login Status:      Ready to login`);
      } else {
        console.log(`\n   ⚠️  PASSWORD:          Unknown (not in common list)`);
        console.log(`   ❌ Login Status:      Password needs to be reset or tested manually`);
      }
    });
    
    // Summary
    console.log('\n' + '='.repeat(80));
    console.log('📈 SUMMARY');
    console.log('='.repeat(80));
    
    const foundPasswords = results.filter(r => r.matchedPassword).length;
    const missingPasswords = results.filter(r => !r.hasPassword).length;
    const unknownPasswords = results.filter(r => r.hasPassword && !r.matchedPassword).length;
    
    console.log(`\n✅ Passwords Found:     ${foundPasswords} out of ${managers.length}`);
    console.log(`🚨 Passwords Missing:   ${missingPasswords} out of ${managers.length}`);
    console.log(`❌ Unknown Passwords:   ${unknownPasswords} out of ${managers.length}`);
    
    if (foundPasswords > 0) {
      console.log('\n🎉 Good news! You can login with these accounts:');
      results.forEach((result) => {
        if (result.matchedPassword) {
          console.log(`   📧 ${result.manager.email} → 🔑 "${result.matchedPassword}"`);
        }
      });
    }
    
    if (missingPasswords > 0) {
      console.log('\n🚨 CRITICAL: These accounts have NO PASSWORD SET:');
      results.forEach((result) => {
        if (!result.hasPassword) {
          console.log(`   📧 ${result.manager.email} (CANNOT LOGIN - MUST RESET PASSWORD)`);
        }
      });
    }
    
    if (unknownPasswords > 0) {
      console.log('\n⚠️  These accounts need password reset or testing:');
      results.forEach((result) => {
        if (result.hasPassword && !result.matchedPassword) {
          console.log(`   📧 ${result.manager.email}`);
        }
      });
    }
    
    // Interactive Testing
    console.log('\n' + '='.repeat(80));
    console.log('🧪 INTERACTIVE PASSWORD TESTING');
    console.log('='.repeat(80) + '\n');
    
    const wantInteractive = await getUserInput('Would you like to test a custom password? (yes/no): ');
    
    if (wantInteractive.toLowerCase() === 'yes' || wantInteractive.toLowerCase() === 'y') {
      console.log('\n📋 Available managers:');
      managers.forEach((manager, index) => {
        console.log(`   ${index + 1}. ${manager.email} (${manager.name})`);
      });
      
      const choice = await getUserInput('\nSelect manager number (or "exit" to quit): ');
      
      if (choice.toLowerCase() !== 'exit') {
        const managerIndex = parseInt(choice) - 1;
        
        if (managerIndex >= 0 && managerIndex < managers.length) {
          const selectedManager = managers[managerIndex];
          console.log(`\n✅ Selected: ${selectedManager.email}`);
          
          let keepTesting = true;
          
          while (keepTesting) {
            const testPass = await getUserInput('\nEnter password to test (or "exit" to quit): ');
            
            if (testPass.toLowerCase() === 'exit') {
              keepTesting = false;
            } else {
              console.log('🔍 Testing password...');
              const isMatch = await testPassword(selectedManager, testPass);
              
              if (isMatch) {
                console.log(`\n✅ SUCCESS! Password is correct: "${testPass}"`);
                console.log(`\n🎉 You can login with:`);
                console.log(`   Email:    ${selectedManager.email}`);
                console.log(`   Password: ${testPass}`);
                keepTesting = false;
              } else {
                console.log('\n❌ Password incorrect. Try again.');
              }
            }
          }
        } else {
          console.log('\n❌ Invalid selection.');
        }
      }
    }
    
    // Login Instructions
    console.log('\n' + '='.repeat(80));
    console.log('🚀 HOW TO LOGIN');
    console.log('='.repeat(80));
    console.log('\n1. Start the backend server (if not running):');
    console.log('   cd backend');
    console.log('   npm start');
    console.log('');
    console.log('2. Start the frontend (if not running):');
    console.log('   cd frontend');
    console.log('   npm start');
    console.log('');
    console.log('3. Go to: http://localhost:3000/login');
    console.log('4. Select "Manager" as user type');
    console.log('5. Use email and password from results above');
    
    // Password Reset Options
    console.log('\n' + '='.repeat(80));
    console.log('🔧 PASSWORD RESET OPTIONS');
    console.log('='.repeat(80));
    console.log('\nIf you need to reset passwords:');
    console.log('');
    console.log('1. Reset specific manager:');
    console.log('   node scripts/resetManagerPassword.js');
    console.log('');
    console.log('2. Reset ALL managers (sets all to admin123):');
    console.log('   node scripts/resetAllManagerPasswords.js');
    console.log('');
    console.log('3. System reset with new admin:');
    console.log('   node scripts/quickResetSystem.js');
    
    // Quick Copy Section
    console.log('\n' + '='.repeat(80));
    console.log('📋 QUICK COPY - LOGIN CREDENTIALS');
    console.log('='.repeat(80) + '\n');
    
    results.forEach((result, index) => {
      if (result.matchedPassword) {
        console.log(`${index + 1}. Email: ${result.manager.email}`);
        console.log(`   Password: ${result.matchedPassword}`);
        console.log('');
      }
    });
    
    if (foundPasswords === 0) {
      console.log('⚠️  No working credentials found. Please reset passwords.\n');
    }
    
    console.log('='.repeat(80));
    console.log('✅ Script completed successfully!');
    console.log('='.repeat(80) + '\n');
    
    rl.close();
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    console.error('Stack trace:', error.stack);
    rl.close();
    process.exit(1);
  }
};

// Handle script termination
process.on('SIGINT', () => {
  console.log('\n\n❌ Script interrupted by user (Ctrl+C)');
  rl.close();
  process.exit(0);
});

// Run the script
showManagersWithPasswords();
