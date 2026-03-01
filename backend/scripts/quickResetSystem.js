const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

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

/**
 * Quick System Reset Script
 * - Deletes all data
 * - Creates default hotel configuration
 * - Creates default admin account
 * - Creates sample rooms
 * 
 * Use this for quick testing/demo purposes
 */
const quickResetSystem = async () => {
  try {
    console.log('\n' + '='.repeat(70));
    console.log('⚡ QUICK SYSTEM RESET - Demo/Testing Mode');
    console.log('='.repeat(70) + '\n');
    
    // Connect to database
    console.log('🔌 Connecting to database...');
    await connectDB();
    console.log('✅ Database connected!\n');
    
    // Step 1: Clear all existing data
    console.log('🧹 Clearing all existing data...');
    
    await Customer.deleteMany({});
    console.log('   ✅ Customers cleared');
    
    await TravelCompany.deleteMany({});
    console.log('   ✅ Travel Companies cleared');
    
    await Clerk.deleteMany({});
    console.log('   ✅ Clerks cleared');
    
    await Manager.deleteMany({});
    console.log('   ✅ Managers cleared');
    
    await Room.deleteMany({});
    console.log('   ✅ Rooms cleared');
    
    await Reservation.deleteMany({});
    console.log('   ✅ Reservations cleared');
    
    await Billing.deleteMany({});
    console.log('   ✅ Billing records cleared');
    
    await Report.deleteMany({});
    console.log('   ✅ Reports cleared');
    
    await Hotel.deleteMany({});
    console.log('   ✅ Hotel configuration cleared');
    
    console.log('\n✅ All data cleared successfully!\n');
    
    // Step 2: Create default admin
    console.log('👤 Creating default administrator account...');
    const hashedPassword = await bcrypt.hash('Admin@123', 12);
    
    const admin = await Manager.create({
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
      subordinates: [],
      isActive: true
    });
    console.log('   ✅ Admin created: admin@hotel.com / Admin@123');
    
    // Step 3: Create default hotel configuration
    console.log('\n🏨 Creating default hotel configuration...');
    
    const hotel = await Hotel.create({
      name: 'Grand Plaza Hotel',
      brandName: 'Grand Plaza',
      email: 'info@grandplaza.com',
      phone: '+1-800-HOTEL-01',
      address: {
        street: '123 Main Street',
        city: 'New York',
        state: 'NY',
        country: 'United States',
        zipCode: '10001'
      },
      website: 'https://grandplaza.com',
      description: 'A luxury hotel in the heart of the city, offering world-class amenities and exceptional service.',
      starRating: 4,
      totalRooms: 100,
      totalFloors: 10,
      currency: 'USD',
      currencySymbol: '$',
      taxRate: 10,
      checkInTime: '14:00',
      checkOutTime: '11:00',
      amenities: [
        'WiFi',
        'Parking',
        'Pool',
        'Gym',
        'Restaurant',
        'Bar',
        'Room Service',
        '24/7 Reception',
        'Concierge'
      ],
      cancellationPolicy: 'Free cancellation up to 24 hours before check-in. After that, first night is charged.',
      paymentMethods: ['Cash', 'Credit Card', 'Debit Card', 'Bank Transfer', 'Online Payment'],
      settings: {
        allowOnlineBooking: true,
        requireApproval: false,
        sendEmailNotifications: true,
        sendSMSNotifications: false,
        autoCheckout: false,
        loyaltyProgram: false
      },
      primaryManager: admin._id,
      isSetupCompleted: true,
      setupCompletedAt: new Date(),
      isActive: true
    });
    console.log('   ✅ Hotel configured: Grand Plaza Hotel');
    
    // Step 4: Create sample rooms
    console.log('\n🏠 Creating sample rooms...');
    
    const sampleRooms = [];
    
    // Standard Rooms (Floor 1-2)
    for (let floor = 1; floor <= 2; floor++) {
      for (let room = 1; room <= 5; room++) {
        sampleRooms.push({
          roomNumber: `${floor}0${room}`,
          floor: floor,
          roomType: 'Standard',
          status: 'Available',
          dailyRate: 100,
          capacity: {
            maxOccupancy: 2,
            bedType: room % 2 === 0 ? 'Queen' : 'Double',
            bedCount: 1
          },
          amenities: ['Air Conditioning', 'WiFi', 'TV', 'Room Service'],
          size: { area: 250, unit: 'sq ft' },
          features: {
            smokingAllowed: false,
            petFriendly: false,
            accessible: room === 1,
            hasKitchen: false,
            hasBathroom: true,
            bathroomCount: 1
          },
          images: [
            { url: `/images/rooms/standard_${room}.jpg`, caption: 'Standard Room', isPrimary: true }
          ]
        });
      }
    }
    
    // Deluxe Rooms (Floor 3-5)
    for (let floor = 3; floor <= 5; floor++) {
      for (let room = 1; room <= 4; room++) {
        sampleRooms.push({
          roomNumber: `${floor}0${room}`,
          floor: floor,
          roomType: 'Deluxe',
          status: 'Available',
          dailyRate: 150,
          capacity: {
            maxOccupancy: 3,
            bedType: 'Queen',
            bedCount: 1
          },
          amenities: ['Air Conditioning', 'WiFi', 'TV', 'Mini Bar', 'Balcony', 'Room Service', 'City View'],
          size: { area: 350, unit: 'sq ft' },
          features: {
            smokingAllowed: false,
            petFriendly: false,
            accessible: room === 1,
            hasKitchen: false,
            hasBathroom: true,
            bathroomCount: 1
          },
          images: [
            { url: `/images/rooms/deluxe_${room}.jpg`, caption: 'Deluxe Room with City View', isPrimary: true }
          ]
        });
      }
    }
    
    // Suite Rooms (Floor 6-8)
    for (let floor = 6; floor <= 8; floor++) {
      for (let room = 1; room <= 3; room++) {
        sampleRooms.push({
          roomNumber: `${floor}0${room}`,
          floor: floor,
          roomType: 'Suite',
          status: 'Available',
          dailyRate: 250,
          capacity: {
            maxOccupancy: 4,
            bedType: 'King',
            bedCount: 1
          },
          amenities: [
            'Air Conditioning',
            'WiFi',
            'TV',
            'Mini Bar',
            'Balcony',
            'Kitchenette',
            'Living Room',
            'Room Service',
            'Ocean View',
            'Jacuzzi'
          ],
          size: { area: 600, unit: 'sq ft' },
          features: {
            smokingAllowed: false,
            petFriendly: true,
            accessible: room === 1,
            hasKitchen: true,
            hasBathroom: true,
            bathroomCount: 2
          },
          images: [
            { url: `/images/rooms/suite_${room}.jpg`, caption: 'Luxury Suite', isPrimary: true }
          ]
        });
      }
    }
    
    // Presidential Suites (Floor 9-10)
    for (let floor = 9; floor <= 10; floor++) {
      sampleRooms.push({
        roomNumber: `${floor}01`,
        floor: floor,
        roomType: 'Presidential Suite',
        status: 'Available',
        dailyRate: 500,
        capacity: {
          maxOccupancy: 6,
          bedType: 'King',
          bedCount: 2
        },
        amenities: [
          'Air Conditioning',
          'WiFi',
          'TV',
          'Mini Bar',
          'Balcony',
          'Full Kitchen',
          'Living Room',
          'Dining Room',
          'Room Service',
          'Panoramic View',
          'Jacuzzi',
          'Private Elevator'
        ],
        size: { area: 1200, unit: 'sq ft' },
        features: {
          smokingAllowed: false,
          petFriendly: true,
          accessible: true,
          hasKitchen: true,
          hasBathroom: true,
          bathroomCount: 3
        },
        images: [
          { url: `/images/rooms/presidential_${floor}.jpg`, caption: 'Presidential Suite', isPrimary: true }
        ]
      });
    }
    
    const createdRooms = await Room.insertMany(sampleRooms);
    console.log(`   ✅ Created ${createdRooms.length} sample rooms`);
    
    // Summary
    console.log('\n' + '='.repeat(70));
    console.log('✅ QUICK RESET COMPLETED SUCCESSFULLY!');
    console.log('='.repeat(70));
    
    console.log('\n📋 DEFAULT CONFIGURATION:');
    console.log('─'.repeat(70));
    console.log('🏨 Hotel:');
    console.log(`   Name:               ${hotel.name}`);
    console.log(`   Email:              ${hotel.email}`);
    console.log(`   Currency:           ${hotel.currency} (${hotel.currencySymbol})`);
    console.log(`   Tax Rate:           ${hotel.taxRate}%`);
    console.log(`   Check-in:           ${hotel.checkInTime}`);
    console.log(`   Check-out:          ${hotel.checkOutTime}`);
    
    console.log('\n👤 Administrator:');
    console.log(`   Email:              ${admin.email}`);
    console.log(`   Password:           Admin@123`);
    console.log(`   Employee ID:        ${admin.employeeDetails.employeeID}`);
    
    console.log('\n🏠 Rooms Created:');
    console.log(`   Standard Rooms:     ${sampleRooms.filter(r => r.roomType === 'Standard').length}`);
    console.log(`   Deluxe Rooms:       ${sampleRooms.filter(r => r.roomType === 'Deluxe').length}`);
    console.log(`   Suites:             ${sampleRooms.filter(r => r.roomType === 'Suite').length}`);
    console.log(`   Presidential:       ${sampleRooms.filter(r => r.roomType === 'Presidential Suite').length}`);
    console.log(`   Total:              ${sampleRooms.length}`);
    
    console.log('\n🔐 LOGIN CREDENTIALS:');
    console.log('─'.repeat(70));
    console.log('   Email:              admin@hotel.com');
    console.log('   Password:           Admin@123');
    
    console.log('\n🎯 NEXT STEPS:');
    console.log('─'.repeat(70));
    console.log('   1. Login to the management dashboard');
    console.log('   2. Change the default admin password');
    console.log('   3. Customize hotel settings');
    console.log('   4. Add staff members');
    console.log('   5. Start accepting bookings!');
    
    console.log('\n⚠️  IMPORTANT NOTES:');
    console.log('─'.repeat(70));
    console.log('   • This is a demo configuration for testing');
    console.log('   • Change default credentials immediately');
    console.log('   • For production, use the interactive resetSystem.js script');
    console.log('   • All room images are placeholder paths');
    
    console.log('\n' + '='.repeat(70));
    console.log('🎉 System is ready to use!');
    console.log('='.repeat(70) + '\n');
    
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ ERROR during quick reset:', error.message);
    console.error('Stack trace:', error.stack);
    process.exit(1);
  }
};

// Run the quick reset
quickResetSystem();
