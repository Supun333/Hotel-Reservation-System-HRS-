const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import Hotel model
const Hotel = require('../src/models/Hotel');

// Connect to MongoDB
const connectDB = require('../src/utils/database');

/**
 * Show Hotel Information
 * 
 * Displays the current hotel setup information
 * 
 * Usage: node scripts/showHotelInfo.js
 */

const showHotelInfo = async () => {
  try {
    console.log('\n' + '='.repeat(80));
    console.log('🏨 HMS-ESOFT - HOTEL INFORMATION');
    console.log('='.repeat(80) + '\n');
    
    // Connect to database
    console.log('🔌 Connecting to database...');
    await connectDB();
    console.log('✅ Connected successfully!\n');
    
    // Fetch hotel information
    console.log('🔍 Fetching hotel information...\n');
    const hotel = await Hotel.findOne({ isSetupCompleted: true, isActive: true })
      .populate('primaryManager', 'name email phone');
    
    if (!hotel) {
      console.log('⚠️  No hotel found in the system.');
      console.log('\n💡 To setup the hotel, run:');
      console.log('   node scripts/resetSystem.js');
      console.log('   or');
      console.log('   node scripts/quickResetSystem.js\n');
      process.exit(0);
    }
    
    console.log('✅ Hotel Found!\n');
    console.log('='.repeat(80));
    
    // Basic Information
    console.log(`\n🏨 Hotel Information:`);
    console.log(`   Hotel ID:         ${hotel.hotelID}`);
    console.log(`   Name:             ${hotel.name}`);
    console.log(`   Brand Name:       ${hotel.brandName || 'N/A'}`);
    console.log(`   Star Rating:      ${'⭐'.repeat(hotel.starRating || 3)}`);
    
    // Contact Information
    console.log(`\n📞 Contact Information:`);
    console.log(`   Email:            ${hotel.email}`);
    console.log(`   Phone:            ${hotel.phone}`);
    console.log(`   Website:          ${hotel.website || 'N/A'}`);
    
    // Address
    console.log(`\n📍 Address:`);
    console.log(`   Street:           ${hotel.address?.street || 'N/A'}`);
    console.log(`   City:             ${hotel.address?.city || 'N/A'}`);
    console.log(`   State:            ${hotel.address?.state || 'N/A'}`);
    console.log(`   Country:          ${hotel.address?.country || 'N/A'}`);
    console.log(`   Zip Code:         ${hotel.address?.zipCode || 'N/A'}`);
    console.log(`   Full Address:     ${hotel.fullAddress || 'N/A'}`);
    
    // Property Details
    console.log(`\n🏢 Property Details:`);
    console.log(`   Total Rooms:      ${hotel.totalRooms || 0}`);
    console.log(`   Total Floors:     ${hotel.totalFloors || 0}`);
    console.log(`   Check-in Time:    ${hotel.checkInTime || 'N/A'}`);
    console.log(`   Check-out Time:   ${hotel.checkOutTime || 'N/A'}`);
    
    // Financial Settings
    console.log(`\n💰 Financial Settings:`);
    console.log(`   Currency:         ${hotel.currency || 'USD'} (${hotel.currencySymbol || '$'})`);
    console.log(`   Tax Rate:         ${hotel.taxRate || 0}%`);
    console.log(`   Timezone:         ${hotel.timezone || 'UTC'}`);
    
    // Amenities
    if (hotel.amenities && hotel.amenities.length > 0) {
      console.log(`\n✨ Amenities:`);
      hotel.amenities.forEach((amenity, index) => {
        console.log(`   ${index + 1}. ${amenity}`);
      });
    } else {
      console.log(`\n✨ Amenities:        None configured`);
    }
    
    // Primary Manager
    if (hotel.primaryManager) {
      console.log(`\n👤 Primary Manager:`);
      console.log(`   Name:             ${hotel.primaryManager.name || 'N/A'}`);
      console.log(`   Email:            ${hotel.primaryManager.email || 'N/A'}`);
      console.log(`   Phone:            ${hotel.primaryManager.phone || 'N/A'}`);
    }
    
    // System Settings
    console.log(`\n⚙️  System Settings:`);
    console.log(`   Online Booking:   ${hotel.settings?.allowOnlineBooking ? '✅ Enabled' : '❌ Disabled'}`);
    console.log(`   Require Approval: ${hotel.settings?.requireApproval ? '✅ Yes' : '❌ No'}`);
    console.log(`   Email Notify:     ${hotel.settings?.sendEmailNotifications ? '✅ Enabled' : '❌ Disabled'}`);
    console.log(`   SMS Notify:       ${hotel.settings?.sendSMSNotifications ? '✅ Enabled' : '❌ Disabled'}`);
    
    // Status
    console.log(`\n📊 Status:`);
    console.log(`   Setup Completed:  ${hotel.isSetupCompleted ? '✅ Yes' : '❌ No'}`);
    console.log(`   Active:           ${hotel.isActive ? '✅ Yes' : '❌ No'}`);
    console.log(`   Setup Date:       ${hotel.setupCompletedAt ? new Date(hotel.setupCompletedAt).toLocaleString() : 'N/A'}`);
    console.log(`   Registration:     ${hotel.registrationDate ? new Date(hotel.registrationDate).toLocaleString() : 'N/A'}`);
    
    // Description
    if (hotel.description) {
      console.log(`\n📝 Description:`);
      console.log(`   ${hotel.description}`);
    }
    
    console.log('\n' + '='.repeat(80));
    console.log('✅ Script completed successfully!');
    console.log('='.repeat(80) + '\n');
    
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    console.error('Stack trace:', error.stack);
    process.exit(1);
  }
};

// Run the script
showHotelInfo();
