const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const connectDB = require('./src/utils/database');
const errorHandler = require('./src/middleware/errorHandler');
const notFound = require('./src/middleware/notFound');

// Load environment variables
dotenv.config();

const app = express();

// Disable ETags to prevent 304 Not Modified responses from caching
app.set('etag', false);

// CORS configuration - MUST be before other middleware for preflight requests
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://yourdomain.com'] 
    : ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5173', 'http://localhost:5174'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  preflightContinue: false,
  optionsSuccessStatus: 204
}));

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});
app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Hotel Management System API is running',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/setup', require('./src/routes/setup')); // Setup route (must be first)
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/customers', require('./src/routes/customers'));
app.use('/api/travel-companies', require('./src/routes/travelCompanies'));
app.use('/api/clerks', require('./src/routes/clerks'));
app.use('/api/managers', require('./src/routes/managers'));
app.use('/api/manager', require('./src/routes/manager'));
app.use('/api/staff', require('./src/routes/staff'));
app.use('/api/analytics', require('./src/routes/analytics'));
app.use('/api/reservations', require('./src/routes/reservations'));
app.use('/api/bookings', require('./src/routes/bookings')); // Customer-friendly booking endpoint
app.use('/api/rooms', require('./src/routes/rooms'));
app.use('/api/bills', require('./src/routes/bills'));
app.use('/api/billing', require('./src/routes/billing'));
app.use('/api/reports', require('./src/routes/reports'));
app.use('/api/payments', require('./src/routes/payments'));

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Start server only after DB connection
const startServer = async () => {
  try {
    // Connect to MongoDB first
    await connectDB();
    
    // Then start the server
    const server = app.listen(PORT, () => {
      console.log(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (err, promise) => {
      console.log(`Error: ${err.message}`);
      // Close server & exit process
      server.close(() => {
        process.exit(1);
      });
    });

    // Handle uncaught exceptions
    process.on('uncaughtException', (err) => {
      console.log(`Error: ${err.message}`);
      console.log('Shutting down the server due to uncaught exception');
      process.exit(1);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;