const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Build MongoDB URI with optional database name override
    let mongoUri = process.env.MONGODB_URI;
    
    // If MONGO_COLLECTION is specified, use it as the database name
    if (process.env.MONGO_COLLECTION) {
      // Extract base URI without database name
      const baseUri = mongoUri.split('?')[0]; // Remove query parameters
      const queryParams = mongoUri.includes('?') ? '?' + mongoUri.split('?')[1] : '';
      
      // Replace database name in URI
      const uriParts = baseUri.split('/');
      if (uriParts.length > 3) {
        uriParts[uriParts.length - 1] = process.env.MONGO_COLLECTION;
        mongoUri = uriParts.join('/') + queryParams;
      }
    }

    const conn = await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 10, // Maintain up to 10 socket connections
      serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
      bufferCommands: false, // Disable mongoose buffering
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📊 Database: ${conn.connection.name}`);
    
    // Handle connection events
    mongoose.connection.on('connected', () => {
      console.log('📡 Mongoose connected to MongoDB');
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ Mongoose connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('📴 Mongoose disconnected from MongoDB');
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      try {
        await mongoose.connection.close();
        console.log('🔚 Mongoose connection closed through app termination');
        process.exit(0);
      } catch (error) {
        console.error('❌ Error during graceful shutdown:', error);
        process.exit(1);
      }
    });

  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;