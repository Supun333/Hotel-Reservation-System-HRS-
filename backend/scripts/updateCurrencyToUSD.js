const mongoose = require('mongoose');
require('dotenv').config();

const updateCurrencyToUSD = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Update the hotel configuration
    const db = mongoose.connection.db;
    const hotelCollection = db.collection('hotels');

    // Check if hotel exists
    const hotelExists = await hotelCollection.findOne({});
    
    if (hotelExists) {
      const result = await hotelCollection.updateMany(
        {},
        {
          $set: {
            currency: 'USD',
            currencySymbol: '$'
          }
        }
      );
      console.log(`✅ Updated ${result.modifiedCount} hotel record(s) to USD`);
    } else {
      // Create a default hotel configuration
      const newHotel = {
        name: 'Hotel Management System',
        currency: 'USD',
        currencySymbol: '$',
        logo: '',
        createdAt: new Date(),
        updatedAt: new Date()
      };
      await hotelCollection.insertOne(newHotel);
      console.log('✅ Created new hotel record with USD currency');
    }

    // Verify the update
    const hotel = await hotelCollection.findOne({});
    if (hotel) {
      console.log('\nHotel Currency Settings:');
      console.log(`Currency: ${hotel.currency}`);
      console.log(`Symbol: ${hotel.currencySymbol}`);
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  }
};

updateCurrencyToUSD();
