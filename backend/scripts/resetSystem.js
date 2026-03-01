const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const readline = require('readline');

// Load environment variables
dotenv.config();

// Import all models
const Customer = require('../src/models/Customer');
const TravelCompany = require('../src/models/TravelCompany');
const Clerk = require('../src/models/Clerk');
const Manager = require('../src/models/Manager');
const Room = require('../src/models/Room');
const Reservation = require('../src/models/Reservation');
const Billing = require('../src/models/Billing');
const Report = require('../src/models/Report');
const Hotel = require('../src/models/Hotel');

// Connect to MongoDB
const connectDB = require('../src/utils/database');

// Currency configuration helper
const getCurrencySymbol = (currencyCode) => {
  const currencyMap = {
    USD: '$', EUR: '€', GBP: '£', LKR: 'Rs.', INR: '₹',
    AUD: 'A$', CAD: 'C$', JPY: '¥', CNY: '¥', AED: 'د.إ',
    SGD: 'S$', MYR: 'RM', THB: '฿', ZAR: 'R', CHF: 'Fr.'
  };
  return currencyMap[currencyCode] || '$';
};

// Create readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Prompt user for confirmation
const confirmAction = (question) => {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.toLowerCase() === 'yes' || answer.toLowerCase() === 'y');
    });
  });
};

// Get user input
const getUserInput = (question) => {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
};

const resetSystem = async () => {
  try {
    console.log('\n' + '='.repeat(70));
    console.log('🔄 HOTEL MANAGEMENT SYSTEM - COMPLETE SYSTEM RESET');
    console.log('='.repeat(70) + '\n');
    
    console.log('⚠️  WARNING: This script will perform the following actions:');
    console.log('   1. Delete ALL existing data (customers, reservations, rooms, staff)');
    console.log('   2. Reset hotel configuration to initial state');
    console.log('   3. Create a new system administrator account');
    console.log('   4. Set up initial hotel configuration with your preferences');
    console.log('\n⚠️  THIS ACTION CANNOT BE UNDONE!\n');
    
    const confirmed = await confirmAction('Are you sure you want to continue? (yes/no): ');
    
    if (!confirmed) {
      console.log('\n❌ System reset cancelled by user.');
      rl.close();
      process.exit(0);
    }
    
    // Connect to database
    console.log('\n🔌 Connecting to database...');
    await connectDB();
    console.log('✅ Database connected successfully!');
    
    // Backup confirmation
    console.log('\n📋 IMPORTANT: Have you backed up your database?');
    const backedUp = await confirmAction('Type "yes" to confirm you have a backup: ');
    
    if (!backedUp) {
      console.log('\n⚠️  Please backup your database before proceeding.');
      console.log('   Run: mongodump --uri="your_mongodb_uri" --out="backup_folder"');
      rl.close();
      process.exit(0);
    }
    
    // Step 1: Clear ALL existing data
    console.log('\n' + '='.repeat(70));
    console.log('🧹 STEP 1: Clearing existing data...');
    console.log('='.repeat(70));
    
    const collections = [
      { model: Customer, name: 'Customers' },
      { model: TravelCompany, name: 'Travel Companies' },
      { model: Clerk, name: 'Clerks' },
      { model: Manager, name: 'Managers' },
      { model: Room, name: 'Rooms' },
      { model: Reservation, name: 'Reservations' },
      { model: Billing, name: 'Billing Records' },
      { model: Report, name: 'Reports' },
      { model: Hotel, name: 'Hotel Configuration' }
    ];
    
    for (const { model, name } of collections) {
      try {
        const count = await model.countDocuments();
        if (count > 0) {
          await model.deleteMany({});
          console.log(`✅ Deleted ${count} ${name}`);
        } else {
          console.log(`ℹ️  No ${name} found (already empty)`);
        }
      } catch (error) {
        console.log(`⚠️  ${name}: ${error.message}`);
      }
    }
    
    console.log('\n✅ All existing data cleared successfully!');
    
    // Step 2: Collect hotel configuration
    console.log('\n' + '='.repeat(70));
    console.log('🏨 STEP 2: Hotel Initial Setup Configuration');
    console.log('='.repeat(70));
    
    console.log('\nPlease provide the following information:\n');
    
    const hotelName = await getUserInput('Hotel Name: ');
    const brandName = await getUserInput('Brand Name (optional, press Enter to skip): ');
    const hotelEmail = await getUserInput('Hotel Email: ');
    const hotelPhone = await getUserInput('Hotel Phone: ');
    
    console.log('\n📍 Hotel Address:');
    const street = await getUserInput('  Street Address: ');
    const city = await getUserInput('  City: ');
    const state = await getUserInput('  State/Province: ');
    const country = await getUserInput('  Country: ');
    const zipCode = await getUserInput('  Zip/Postal Code: ');
    
    console.log('\n⭐ Hotel Details:');
    const starRating = await getUserInput('  Star Rating (1-5, default 3): ') || '3';
    const totalRooms = await getUserInput('  Total Number of Rooms (default 50): ') || '50';
    const totalFloors = await getUserInput('  Total Number of Floors (default 5): ') || '5';
    
    console.log('\n💰 Financial Settings:');
    console.log('  Available currencies:');
    console.log('  1. USD ($)  2. EUR (€)  3. GBP (£)  4. LKR (Rs.)  5. INR (₹)');
    console.log('  6. AUD (A$) 7. CAD (C$) 8. JPY (¥)  9. CNY (¥)    10. AED (د.إ)');
    console.log('  11. SGD (S$) 12. MYR (RM) 13. THB (฿) 14. ZAR (R) 15. CHF (Fr.)');
    
    const currencyChoice = await getUserInput('  Select Currency Number (default 1-USD): ') || '1';
    const currencies = ['USD', 'EUR', 'GBP', 'LKR', 'INR', 'AUD', 'CAD', 'JPY', 'CNY', 'AED', 'SGD', 'MYR', 'THB', 'ZAR', 'CHF'];
    const currency = currencies[parseInt(currencyChoice) - 1] || 'USD';
    const currencySymbol = getCurrencySymbol(currency);
    
    const taxRate = await getUserInput(`  Tax Rate % (default 10): `) || '10';
    
    console.log('\n🕐 Operating Hours:');
    const checkInTime = await getUserInput('  Check-in Time (HH:MM format, default 14:00): ') || '14:00';
    const checkOutTime = await getUserInput('  Check-out Time (HH:MM format, default 11:00): ') || '11:00';
    
    // Step 3: Create System Administrator
    console.log('\n' + '='.repeat(70));
    console.log('👤 STEP 3: Create System Administrator Account');
    console.log('='.repeat(70));
    
    console.log('\nPlease provide administrator details:\n');
    
    const adminName = await getUserInput('Administrator Full Name: ');
    const adminEmail = await getUserInput('Administrator Email: ');
    const adminPhone = await getUserInput('Administrator Phone: ');
    
    console.log('\n🔐 Password Requirements:');
    console.log('   - Minimum 8 characters');
    console.log('   - At least one uppercase letter');
    console.log('   - At least one lowercase letter');
    console.log('   - At least one number');
    
    let adminPassword, confirmPassword;
    let passwordValid = false;
    
    while (!passwordValid) {
      adminPassword = await getUserInput('\nAdministrator Password: ');
      confirmPassword = await getUserInput('Confirm Password: ');
      
      if (adminPassword !== confirmPassword) {
        console.log('❌ Passwords do not match. Please try again.');
        continue;
      }
      
      if (adminPassword.length < 8) {
        console.log('❌ Password must be at least 8 characters long.');
        continue;
      }
      
      if (!/[A-Z]/.test(adminPassword) || !/[a-z]/.test(adminPassword) || !/[0-9]/.test(adminPassword)) {
        console.log('❌ Password must contain uppercase, lowercase, and numbers.');
        continue;
      }
      
      passwordValid = true;
    }
    
    // Step 4: Create Hotel Configuration and Administrator
    console.log('\n' + '='.repeat(70));
    console.log('💾 STEP 4: Creating Initial Configuration...');
    console.log('='.repeat(70));
    
    // Hash admin password
    console.log('\n🔐 Securing administrator password...');
    const hashedPassword = await bcrypt.hash(adminPassword, 12);
    
    // Create System Administrator
    console.log('👤 Creating administrator account...');
    const systemAdmin = await Manager.create({
      name: adminName,
      email: adminEmail,
      password: hashedPassword,
      phone: adminPhone,
      employeeDetails: {
        employeeID: 'ADMIN001',
        department: 'Administration',
        position: 'System Administrator',
        hireDate: new Date(),
        salary: 0 // Set by hotel
      },
      managementLevel: 'Senior',
      permissions: ['all'],
      subordinates: [],
      isActive: true
    });
    console.log('✅ Administrator account created!');
    
    // Create Hotel Configuration
    console.log('🏨 Creating hotel configuration...');
    const hotel = await Hotel.create({
      name: hotelName,
      brandName: brandName || undefined,
      email: hotelEmail,
      phone: hotelPhone,
      address: {
        street,
        city,
        state,
        country,
        zipCode
      },
      starRating: parseInt(starRating),
      totalRooms: parseInt(totalRooms),
      totalFloors: parseInt(totalFloors),
      currency,
      currencySymbol,
      taxRate: parseFloat(taxRate),
      checkInTime,
      checkOutTime,
      amenities: [
        'WiFi',
        '24/7 Reception',
        'Room Service',
        'Parking'
      ],
      cancellationPolicy: 'Free cancellation up to 24 hours before check-in. After that, first night is charged.',
      paymentMethods: ['Cash', 'Credit Card', 'Debit Card', 'Bank Transfer'],
      settings: {
        allowOnlineBooking: true,
        requireApproval: false,
        sendEmailNotifications: true,
        sendSMSNotifications: false,
        autoCheckout: false,
        loyaltyProgram: false
      },
      primaryManager: systemAdmin._id,
      isSetupCompleted: true,
      setupCompletedAt: new Date(),
      isActive: true,
      registrationDate: new Date()
    });
    console.log('✅ Hotel configuration created!');
    
    // Step 5: Create Sample Rooms (Optional)
    console.log('\n' + '='.repeat(70));
    console.log('🏠 STEP 5: Sample Rooms');
    console.log('='.repeat(70));
    
    const createSampleRooms = await confirmAction('\nWould you like to create sample rooms? (yes/no): ');
    
    if (createSampleRooms) {
      console.log('\n🏠 Creating sample rooms...');
      
      const sampleRooms = [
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
          },
          amenities: ['Air Conditioning', 'WiFi', 'TV', 'Room Service'],
          size: { area: 250, unit: 'sq ft' },
          features: {
            smokingAllowed: false,
            petFriendly: false,
            accessible: false,
            hasKitchen: false,
            hasBathroom: true,
            bathroomCount: 1
          }
        },
        {
          roomNumber: '102',
          floor: 1,
          roomType: 'Standard',
          status: 'Available',
          dailyRate: 100,
          capacity: {
            maxOccupancy: 2,
            bedType: 'Queen',
            bedCount: 1
          },
          amenities: ['Air Conditioning', 'WiFi', 'TV', 'Room Service'],
          size: { area: 250, unit: 'sq ft' },
          features: {
            smokingAllowed: false,
            petFriendly: false,
            accessible: false,
            hasKitchen: false,
            hasBathroom: true,
            bathroomCount: 1
          }
        },
        {
          roomNumber: '201',
          floor: 2,
          roomType: 'Deluxe',
          status: 'Available',
          dailyRate: 150,
          capacity: {
            maxOccupancy: 3,
            bedType: 'Queen',
            bedCount: 1
          },
          amenities: ['Air Conditioning', 'WiFi', 'TV', 'Mini Bar', 'Balcony', 'Room Service'],
          size: { area: 350, unit: 'sq ft' },
          features: {
            smokingAllowed: false,
            petFriendly: false,
            accessible: false,
            hasKitchen: false,
            hasBathroom: true,
            bathroomCount: 1
          }
        },
        {
          roomNumber: '202',
          floor: 2,
          roomType: 'Deluxe',
          status: 'Available',
          dailyRate: 150,
          capacity: {
            maxOccupancy: 3,
            bedType: 'King',
            bedCount: 1
          },
          amenities: ['Air Conditioning', 'WiFi', 'TV', 'Mini Bar', 'Balcony', 'Room Service'],
          size: { area: 350, unit: 'sq ft' },
          features: {
            smokingAllowed: false,
            petFriendly: false,
            accessible: false,
            hasKitchen: false,
            hasBathroom: true,
            bathroomCount: 1
          }
        },
        {
          roomNumber: '301',
          floor: 3,
          roomType: 'Suite',
          status: 'Available',
          dailyRate: 250,
          capacity: {
            maxOccupancy: 4,
            bedType: 'King',
            bedCount: 1
          },
          amenities: ['Air Conditioning', 'WiFi', 'TV', 'Mini Bar', 'Balcony', 'Kitchenette', 'Living Room', 'Room Service'],
          size: { area: 600, unit: 'sq ft' },
          features: {
            smokingAllowed: false,
            petFriendly: true,
            accessible: false,
            hasKitchen: true,
            hasBathroom: true,
            bathroomCount: 2
          }
        },
        {
          roomNumber: '302',
          floor: 3,
          roomType: 'Suite',
          status: 'Available',
          dailyRate: 250,
          capacity: {
            maxOccupancy: 4,
            bedType: 'King',
            bedCount: 1
          },
          amenities: ['Air Conditioning', 'WiFi', 'TV', 'Mini Bar', 'Balcony', 'Kitchenette', 'Living Room', 'Room Service'],
          size: { area: 600, unit: 'sq ft' },
          features: {
            smokingAllowed: false,
            petFriendly: true,
            accessible: false,
            hasKitchen: true,
            hasBathroom: true,
            bathroomCount: 2
          }
        }
      ];
      
      const createdRooms = await Room.insertMany(sampleRooms);
      console.log(`✅ Created ${createdRooms.length} sample rooms`);
    } else {
      console.log('ℹ️  Skipped sample room creation');
    }
    
    // Final Summary
    console.log('\n' + '='.repeat(70));
    console.log('✅ SYSTEM RESET COMPLETED SUCCESSFULLY!');
    console.log('='.repeat(70));
    
    console.log('\n📋 CONFIGURATION SUMMARY:');
    console.log('─'.repeat(70));
    console.log(`🏨 Hotel Name:          ${hotel.name}`);
    if (hotel.brandName) console.log(`   Brand Name:         ${hotel.brandName}`);
    console.log(`📧 Hotel Email:         ${hotel.email}`);
    console.log(`📞 Hotel Phone:         ${hotel.phone}`);
    console.log(`📍 Location:            ${hotel.fullAddress}`);
    console.log(`⭐ Star Rating:         ${hotel.starRating} stars`);
    console.log(`🏠 Total Rooms:         ${hotel.totalRooms}`);
    console.log(`🏢 Total Floors:        ${hotel.totalFloors}`);
    console.log(`💰 Currency:            ${hotel.currency} (${hotel.currencySymbol})`);
    console.log(`💵 Tax Rate:            ${hotel.taxRate}%`);
    console.log(`🕐 Check-in Time:       ${hotel.checkInTime}`);
    console.log(`🕐 Check-out Time:      ${hotel.checkOutTime}`);
    
    console.log('\n👤 ADMINISTRATOR ACCOUNT:');
    console.log('─'.repeat(70));
    console.log(`   Name:               ${systemAdmin.name}`);
    console.log(`   Email:              ${systemAdmin.email}`);
    console.log(`   Phone:              ${systemAdmin.phone}`);
    console.log(`   Employee ID:        ${systemAdmin.employeeDetails.employeeID}`);
    console.log(`   Position:           ${systemAdmin.employeeDetails.position}`);
    console.log(`   Management Level:   ${systemAdmin.managementLevel}`);
    console.log(`   Permissions:        Full Access (all)`);
    
    console.log('\n🔐 LOGIN CREDENTIALS:');
    console.log('─'.repeat(70));
    console.log(`   Email:              ${systemAdmin.email}`);
    console.log(`   Password:           [Your chosen password]`);
    
    console.log('\n🎯 NEXT STEPS:');
    console.log('─'.repeat(70));
    console.log('   1. Start the backend server:');
    console.log('      → cd backend');
    console.log('      → npm start');
    console.log('');
    console.log('   2. Start the frontend application:');
    console.log('      → cd frontend');
    console.log('      → npm start');
    console.log('');
    console.log('   3. Login to Manager Dashboard:');
    console.log(`      → Email: ${systemAdmin.email}`);
    console.log('      → Password: [Your chosen password]');
    console.log('');
    console.log('   4. Complete Hotel Setup:');
    console.log('      → Add more rooms');
    console.log('      → Register staff members (clerks, managers)');
    console.log('      → Configure additional settings');
    console.log('      → Set up travel company partnerships');
    console.log('');
    console.log('   5. Launch Hotel Website:');
    console.log('      → cd hotelWebSite');
    console.log('      → npm run dev');
    console.log('');
    
    console.log('\n📚 IMPORTANT NOTES:');
    console.log('─'.repeat(70));
    console.log('   ⚠️  Store your admin credentials securely');
    console.log('   ⚠️  Change default settings as needed');
    console.log('   ⚠️  Configure email settings for notifications');
    console.log('   ⚠️  Set up payment gateway for online bookings');
    console.log('   ⚠️  Backup database regularly');
    console.log('');
    
    console.log('='.repeat(70));
    console.log('🎉 Your Hotel Management System is ready to use!');
    console.log('='.repeat(70) + '\n');
    
    rl.close();
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ ERROR during system reset:', error.message);
    console.error('Stack trace:', error.stack);
    rl.close();
    process.exit(1);
  }
};

// Handle script termination
process.on('SIGINT', () => {
  console.log('\n\n❌ System reset cancelled by user (Ctrl+C)');
  rl.close();
  process.exit(0);
});

// Run the reset
resetSystem();
