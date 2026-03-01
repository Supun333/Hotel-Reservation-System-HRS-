const jwt = require('jsonwebtoken');
const { verifyToken } = require('../utils/jwt');
const { Customer, TravelCompany, Clerk, Manager } = require('../models');

// Protect routes - require authentication
const protect = async (req, res, next) => {
  let token;

  // Check for token in header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  // Check for token in cookies
  else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  // Make sure token exists
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route - No token provided'
    });
  }

  try {
    // Verify token
    const decoded = verifyToken(token);
    
    // Find user based on userType
    let user;
    switch (decoded.userType) {
      case 'Customer':
        user = await Customer.findById(decoded.id).select('-password');
        break;
      case 'TravelCompany':
        user = await TravelCompany.findById(decoded.id).select('-password');
        break;
      case 'Clerk':
        user = await Clerk.findById(decoded.id).select('-password');
        break;
      case 'Manager':
        user = await Manager.findById(decoded.id).select('-password');
        break;
      default:
        return res.status(401).json({
          success: false,
          message: 'Invalid user type in token'
        });
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route - User not found'
      });
    }

    // Check if user is active
    if (user.isActive === false) {
      return res.status(401).json({
        success: false,
        message: 'Account has been deactivated'
      });
    }

    // Add user to request object
    req.user = user;
    req.userType = decoded.userType;
    
    // Update last login
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route - Invalid token'
    });
  }
};

// Grant access to specific roles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.userType || !roles.includes(req.userType)) {
      return res.status(403).json({
        success: false,
        message: `User role ${req.userType} is not authorized to access this route`
      });
    }
    next();
  };
};

// Check specific permissions for staff members
const checkPermission = (permission) => {
  return (req, res, next) => {
    // Only applicable to Clerk and Manager
    if (!['Clerk', 'Manager'].includes(req.userType)) {
      return next();
    }

    // Check if user has the required permission
    if (!req.user.permissions || !req.user.permissions[permission]) {
      return res.status(403).json({
        success: false,
        message: `You don't have permission to ${permission.replace(/([A-Z])/g, ' $1').toLowerCase()}`
      });
    }

    next();
  };
};

// Check if user is a staff member (Clerk or Manager)
const isStaff = (req, res, next) => {
  if (!['Clerk', 'Manager'].includes(req.userType)) {
    return res.status(403).json({
      success: false,
      message: 'Access restricted to staff members only'
    });
  }
  next();
};

// Check if user is management (Manager only)
const isManagement = (req, res, next) => {
  if (req.userType !== 'Manager') {
    return res.status(403).json({
      success: false,
      message: 'Access restricted to management only'
    });
  }
  next();
};

// Check if user can access customer data
const canAccessCustomerData = async (req, res, next) => {
  const customerId = req.params.customerId || req.params.id;
  
  // Customers can only access their own data
  if (req.userType === 'Customer') {
    if (req.user._id.toString() !== customerId) {
      return res.status(403).json({
        success: false,
        message: 'You can only access your own data'
      });
    }
  }
  
  // Staff members can access any customer data
  // Travel companies can access data for their customers (additional logic needed)
  
  next();
};

// Check if user can access reservation data
const canAccessReservationData = async (req, res, next) => {
  try {
    const reservationId = req.params.reservationId || req.params.id;
    const Reservation = require('../models/Reservation');
    
    const reservation = await Reservation.findById(reservationId);
    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    // Check access based on user type
    switch (req.userType) {
      case 'Customer':
        if (reservation.customer && reservation.customer.toString() !== req.user._id.toString()) {
          return res.status(403).json({
            success: false,
            message: 'You can only access your own reservations'
          });
        }
        break;
      
      case 'TravelCompany':
        if (reservation.travelCompany && reservation.travelCompany.toString() !== req.user._id.toString()) {
          return res.status(403).json({
            success: false,
            message: 'You can only access your company\'s reservations'
          });
        }
        break;
      
      case 'Clerk':
      case 'Manager':
        // Staff can access all reservations
        break;
      
      default:
        return res.status(403).json({
          success: false,
          message: 'Unauthorized access'
        });
    }

    // Add reservation to request for use in controller
    req.reservation = reservation;
    next();
  } catch (error) {
    console.error('Reservation access check error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error checking reservation access'
    });
  }
};

// Check rate limiting for sensitive operations
const rateLimitSensitive = (req, res, next) => {
  // This could be enhanced with Redis for production
  // For now, just add headers for tracking
  req.sensitiveOperation = true;
  next();
};

// Validate API key for external integrations
const validateApiKey = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  
  if (!apiKey) {
    return res.status(401).json({
      success: false,
      message: 'API key required'
    });
  }

  // In production, validate against database
  if (apiKey !== process.env.API_KEY) {
    return res.status(401).json({
      success: false,
      message: 'Invalid API key'
    });
  }

  next();
};

// Check if user account is verified
const requireVerified = (req, res, next) => {
  if (req.user.isVerified === false) {
    return res.status(403).json({
      success: false,
      message: 'Please verify your account to access this feature'
    });
  }
  next();
};

// Check if user has completed profile
const requireCompleteProfile = (req, res, next) => {
  const requiredFields = {
    Customer: ['name', 'email', 'phone'],
    TravelCompany: ['name', 'email', 'contactPerson.name', 'contactPerson.phone'],
    Clerk: ['name', 'email', 'phone', 'employeeDetails.employeeID'],
    Manager: ['name', 'email', 'phone', 'employeeDetails.employeeID']
  };

  const userRequiredFields = requiredFields[req.userType];
  if (!userRequiredFields) {
    return next();
  }

  const missingFields = userRequiredFields.filter(field => {
    const fieldValue = field.split('.').reduce((obj, key) => obj && obj[key], req.user);
    return !fieldValue;
  });

  if (missingFields.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Please complete your profile',
      missingFields
    });
  }

  next();
};

module.exports = {
  protect,
  authorize,
  checkPermission,
  isStaff,
  isManagement,
  canAccessCustomerData,
  canAccessReservationData,
  rateLimitSensitive,
  validateApiKey,
  requireVerified,
  requireCompleteProfile
};