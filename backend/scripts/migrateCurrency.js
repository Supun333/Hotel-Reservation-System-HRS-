/**
 * Migration Script: Add Currency to Existing Hotels
 * 
 * This script updates existing hotel records to include currency information
 * Run this if you have an existing HMS installation
 * 
 * Usage: node backend/scripts/migrateCurrency.js
 */

const mongoose = require('mongoose');
const Hotel = require('../src/models/Hotel');
const { getCurrencySymbol } = require('../src/utils/currency');

// Load environment variables
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hms-esoft';

// Default currency to set (change this as needed)
const DEFAULT_CURRENCY = 'USD';

async function migrateCurrency() {
  try {
    console.log('🚀 Starting currency migration...');
    console.log(`📊 Connecting to database: ${MONGODB_URI}`);

    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log('✅ Connected to database');

    // Find all hotels without currency set
    const hotelsToUpdate = await Hotel.find({
      $or: [
        { currency: { $exists: false } },
        { currencySymbol: { $exists: false } }
      ]
    });

    console.log(`📋 Found ${hotelsToUpdate.length} hotel(s) to update`);

    if (hotelsToUpdate.length === 0) {
      console.log('✨ All hotels already have currency configured');
      await mongoose.connection.close();
      return;
    }

    // Update each hotel
    for (const hotel of hotelsToUpdate) {
      const currency = hotel.currency || DEFAULT_CURRENCY;
      const currencySymbol = getCurrencySymbol(currency);

      console.log(`\n📝 Updating hotel: ${hotel.name}`);
      console.log(`   - Currency: ${currency}`);
      console.log(`   - Symbol: ${currencySymbol}`);

      hotel.currency = currency;
      hotel.currencySymbol = currencySymbol;

      await hotel.save();
      console.log('   ✅ Updated successfully');
    }

    console.log('\n\n🎉 Migration completed successfully!');
    console.log('📊 Summary:');
    console.log(`   - Hotels updated: ${hotelsToUpdate.length}`);
    console.log(`   - Default currency applied: ${DEFAULT_CURRENCY}`);
    console.log('\n💡 Next steps:');
    console.log('   1. Verify currency in database');
    console.log('   2. Update currency if needed via API: PUT /api/setup/hotel');
    console.log('   3. Integrate CurrencyProvider in frontend apps');
    console.log('   4. Update components to use useCurrency() hook');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log('\n📴 Database connection closed');
  }
}

// Run migration
migrateCurrency();
