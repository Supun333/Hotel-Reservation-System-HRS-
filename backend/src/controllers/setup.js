const asyncHandler = require('../utils/asyncHandler');
const Hotel = require('../models/Hotel');
const Manager = require('../models/Manager');
const bcrypt = require('bcryptjs');
const { generateToken } = require('../utils/jwt');

// @desc    Check if system is set up
// @route   GET /api/setup/status
// @access  Public
const getSetupStatus = asyncHandler(async (req, res) => {
  const isSetup = await Hotel.isSystemSetup();
  
  if (isSetup) {
    const hotel = await Hotel.getActiveHotel();
    res.status(200).json({
      success: true,
      isSetup: true,
      hotel: {
        name: hotel.name,
        brandName: hotel.brandName,
        logo: hotel.logo
      }
    });
  } else {
    res.status(200).json({
      success: true,
      isSetup: false,
      message: 'System setup required'
    });
  }
});

// @desc    Complete initial setup (Hotel + First Manager)
// @route   POST /api/setup/complete
// @access  Public (only if not already setup)
const completeSetup = asyncHandler(async (req, res) => {
  console.log('=== Setup Request Received ===');
  console.log('Request body:', JSON.stringify(req.body, null, 2));
  
  // Check if system is already set up
  const isSetup = await Hotel.isSystemSetup();
  
  if (isSetup) {
    console.log('Setup already completed');
    return res.status(400).json({
      success: false,
      message: 'System is already set up. Contact administrator for access.'
    });
  }

  const {
    // Hotel information
    hotelName,
    brandName,
    hotelEmail,
    hotelPhone,
    street,
    city,
    state,
    country,
    zipCode,
    website,
    description,
    starRating,
    totalRooms,
    totalFloors,
    amenities,
    checkInTime,
    checkOutTime,
    currency,
    timezone,
    taxRate,
    
    // Manager information
    managerName,
    managerEmail,
    managerPhone,
    managerPassword,
    department,
    accessLevel
  } = req.body;

  console.log('Extracted fields:', {
    hotelName,
    hotelEmail,
    managerName,
    managerEmail,
    street,
    city,
    state,
    country
  });

  // Validation
  if (!hotelName || !hotelEmail || !hotelPhone) {
    console.log('Validation failed: Missing hotel basic info');
    return res.status(400).json({
      success: false,
      message: 'Hotel name, email, and phone are required'
    });
  }

  if (!street || !city || !state || !country || !zipCode) {
    console.log('Validation failed: Missing address info');
    return res.status(400).json({
      success: false,
      message: 'Complete hotel address is required'
    });
  }

  if (!managerName || !managerEmail || !managerPassword) {
    return res.status(400).json({
      success: false,
      message: 'Manager name, email, and password are required'
    });
  }

  // Validate password strength
  if (managerPassword.length < 8) {
    return res.status(400).json({
      success: false,
      message: 'Manager password must be at least 8 characters long'
    });
  }

  // Check if manager email already exists
  const existingManager = await Manager.findOne({ email: managerEmail });
  if (existingManager) {
    return res.status(400).json({
      success: false,
      message: 'Manager email already exists'
    });
  }

  try {
    // Step 1: Create the first manager
    const hashedPassword = await bcrypt.hash(managerPassword, 10);
    
    const manager = await Manager.create({
      name: managerName,
      email: managerEmail,
      password: hashedPassword,
      phone: managerPhone || '',
      employeeDetails: {
        employeeID: 'MGR-ADMIN-001', // Special ID for first manager
        department: department || 'Administration',
        position: 'Administrator',
        hireDate: new Date(),
        salary: 0
      },
      managementLevel: 'Senior',
      permissions: {
        canViewAllReports: true,
        canViewFinancials: true,
        canManageStaff: true,
        canManageRates: true,
        canManageInventory: true,
        canAccessSystemSettings: true
      },
      isActive: true
    });

    // Step 2: Create the hotel
    const hotel = await Hotel.create({
      name: hotelName,
      brandName: brandName || hotelName,
      email: hotelEmail,
      phone: hotelPhone,
      address: {
        street,
        city,
        state,
        country,
        zipCode
      },
      website: website || '',
      description: description || '',
      starRating: starRating || 3,
      totalRooms: totalRooms || 0,
      totalFloors: totalFloors || 1,
      amenities: amenities || [],
      checkInTime: checkInTime || '14:00',
      checkOutTime: checkOutTime || '11:00',
      currency: currency || 'USD',
      timezone: timezone || 'UTC',
      taxRate: taxRate || 10,
      primaryManager: manager._id,
      isSetupCompleted: true,
      setupCompletedAt: new Date()
    });

    // Step 3: Generate token for auto-login
    const token = generateToken(manager._id, 'Manager');

    res.status(201).json({
      success: true,
      message: 'Hotel setup completed successfully!',
      data: {
        hotel: {
          id: hotel._id,
          hotelID: hotel.hotelID,
          name: hotel.name,
          brandName: hotel.brandName,
          email: hotel.email,
          phone: hotel.phone,
          address: hotel.fullAddress,
          totalRooms: hotel.totalRooms
        },
        manager: {
          id: manager._id,
          employeeID: manager.employeeID,
          name: manager.name,
          email: manager.email,
          role: manager.role,
          accessLevel: manager.accessLevel
        },
        token
      }
    });

  } catch (error) {
    // If hotel creation fails, rollback manager creation
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: Object.values(error.errors).map(e => e.message)
      });
    }

    throw error;
  }
});

// @desc    Get hotel information
// @route   GET /api/setup/hotel
// @access  Public
const getHotelInfo = asyncHandler(async (req, res) => {
  const hotel = await Hotel.getActiveHotel();
  
  if (!hotel) {
    return res.status(404).json({
      success: false,
      message: 'No hotel registered. Please complete setup.'
    });
  }

  // Add currency utilities
  const { getCurrencySymbol, getCurrencyName } = require('../utils/currency');

  res.status(200).json({
    success: true,
    data: {
      ...hotel.toObject(),
      currencySymbol: getCurrencySymbol(hotel.currency),
      currencyName: getCurrencyName(hotel.currency)
    }
  });
});

// @desc    Update hotel information
// @route   PUT /api/setup/hotel
// @access  Private (Manager only)
const updateHotelInfo = asyncHandler(async (req, res) => {
  const hotel = await Hotel.getActiveHotel();
  
  if (!hotel) {
    return res.status(404).json({
      success: false,
      message: 'No hotel found'
    });
  }

  // Update allowed fields
  const allowedFields = [
    'name', 'brandName', 'email', 'phone', 'website', 'description',
    'starRating', 'totalRooms', 'totalFloors', 'amenities',
    'checkInTime', 'checkOutTime', 'currency', 'timezone', 'taxRate',
    'cancellationPolicy', 'paymentMethods', 'socialMedia', 'settings', 'logo'
  ];

  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) {
      hotel[field] = req.body[field];
    }
  });

  // Handle address update separately
  if (req.body.address) {
    hotel.address = { ...hotel.address, ...req.body.address };
  }

  await hotel.save();

  res.status(200).json({
    success: true,
    message: 'Hotel information updated successfully',
    data: hotel
  });
});

// @desc    Get all supported currencies
// @route   GET /api/setup/currencies
// @access  Public
const getSupportedCurrencies = asyncHandler(async (req, res) => {
  const { getAllCurrencies } = require('../utils/currency');
  
  res.status(200).json({
    success: true,
    data: getAllCurrencies()
  });
});

module.exports = {
  getSetupStatus,
  completeSetup,
  getHotelInfo,
  updateHotelInfo,
  getSupportedCurrencies
};
