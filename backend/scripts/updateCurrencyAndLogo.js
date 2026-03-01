/**
 * Update Hotel Currency and Logo Script
 * Updates all existing hotel records to use USD currency and new logo
 */

const mongoose = require('mongoose');
require('dotenv').config();

// Import Hotel model
const Hotel = require('../src/models/Hotel');

// MongoDB connection string
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotel-management';

// New logo URL
const NEW_LOGO_URL = 'https://graphicsprings.com/wp-content/uploads/2024/09/hotel-logo-design-with-a-modern-high-rise-building-silhouette.webp';

/**
 * Connect to MongoDB
 */
const connectDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB connected successfully');
    console.log(`📊 Database: ${mongoose.connection.name}`);
    return true;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    return false;
  }
};

/**
 * Update hotel currency and logo
 */
const updateHotelCurrencyAndLogo = async () => {
  try {
    console.log('\n🔄 Updating hotel currency and logo...\n');

    // Find all hotels
    const hotels = await Hotel.find({});
    
    if (hotels.length === 0) {
      console.log('ℹ️  No hotels found in the database.');
      return;
    }

    console.log(`📋 Found ${hotels.length} hotel(s) to update\n`);

    let updateCount = 0;

    for (const hotel of hotels) {
      console.log(`\n🏨 Updating hotel: ${hotel.name}`);
      console.log(`   Current Currency: ${hotel.currency} (${hotel.currencySymbol})`);
      console.log(`   Current Logo: ${hotel.logo || 'Not set'}`);

      // Update currency to USD
      hotel.currency = 'USD';
      hotel.currencySymbol = '$';
      
      // Update logo URL
      hotel.logo = NEW_LOGO_URL;

      await hotel.save();
      updateCount++;

      console.log(`   ✅ Updated Currency: USD ($)`);
      console.log(`   ✅ Updated Logo: ${NEW_LOGO_URL}`);
    }

    console.log(`\n✅ Successfully updated ${updateCount} hotel(s)`);
    
  } catch (error) {
    console.error('\n❌ Error updating hotels:', error);
    throw error;
  }
};

/**
 * Display updated hotel information
 */
const displayUpdatedHotels = async () => {
  try {
    console.log('\n📊 Updated Hotel Information:\n');
    console.log('='.repeat(80));

    const hotels = await Hotel.find({});

    for (const hotel of hotels) {
      console.log(`\n🏨 Hotel: ${hotel.name}`);
      console.log(`   Hotel ID: ${hotel.hotelID}`);
      console.log(`   Email: ${hotel.email}`);
      console.log(`   Currency: ${hotel.currency} (${hotel.currencySymbol})`);
      console.log(`   Logo: ${hotel.logo}`);
      console.log(`   Setup Completed: ${hotel.isSetupCompleted ? '✅ Yes' : '❌ No'}`);
      console.log(`   Active: ${hotel.isActive ? '✅ Yes' : '❌ No'}`);
      console.log('-'.repeat(80));
    }

  } catch (error) {
    console.error('\n❌ Error displaying hotels:', error);
  }
};

/**
 * Main execution
 */
const main = async () => {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║      Update Hotel Currency and Logo Script                    ║');
  console.log('║      Changes: RS → USD ($) + New Logo                         ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  // Connect to database
  const connected = await connectDB();
  if (!connected) {
    console.log('❌ Failed to connect to database. Exiting...');
    process.exit(1);
  }

  try {
    // Update hotels
    await updateHotelCurrencyAndLogo();
    
    // Display updated information
    await displayUpdatedHotels();

    console.log('\n✅ All operations completed successfully!\n');
    
  } catch (error) {
    console.error('\n❌ Script execution failed:', error);
    process.exit(1);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log('🔌 Database connection closed.');
    process.exit(0);
  }
};

// Execute main function
main();
