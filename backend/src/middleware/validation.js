const { body, validationResult } = require('express-validator');

// Custom validation middleware to handle validation results
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => ({
      field: error.path,
      message: error.msg,
      value: error.value
    }));

    return res.status(400).json({
      success: false,
      error: 'Validation Error',
      message: 'Invalid input data',
      validationErrors: errorMessages
    });
  }
  next();
};

// Customer registration validation
const validateCustomerRegistration = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Name can only contain letters and spaces'),
  
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  
  body('phone')
    .matches(/^\+?[\d\s-()]+$/)
    .withMessage('Please provide a valid phone number')
    .isLength({ min: 10, max: 15 })
    .withMessage('Phone number must be between 10 and 15 digits'),
  
  body('dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid date of birth')
    .custom((value) => {
      const birthDate = new Date(value);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      if (age < 18) {
        throw new Error('You must be at least 18 years old to register');
      }
      return true;
    }),
  
  handleValidationErrors
];

// Travel Company registration validation
const validateTravelCompanyRegistration = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Company name must be between 2 and 200 characters'),
  
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  
  body('contactPerson.name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Contact person name must be between 2 and 100 characters'),
  
  body('contactPerson.phone')
    .matches(/^\+?[\d\s-()]+$/)
    .withMessage('Please provide a valid contact phone number'),
  
  body('contactPerson.email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid contact email address'),
  
  body('businessDetails.registrationNumber')
    .trim()
    .isLength({ min: 5, max: 50 })
    .withMessage('Business registration number must be between 5 and 50 characters'),
  
  handleValidationErrors
];

// Staff registration validation
const validateStaffRegistration = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  
  body('phone')
    .matches(/^\+?[\d\s-()]+$/)
    .withMessage('Please provide a valid phone number'),
  
  body('employeeDetails.employeeID')
    .trim()
    .isLength({ min: 3, max: 20 })
    .withMessage('Employee ID must be between 3 and 20 characters'),
  
  body('employeeDetails.department')
    .isIn(['Front Desk', 'Reservations', 'Guest Services', 'Concierge', 'Administration', 'Operations', 'Finance', 'Human Resources', 'Marketing', 'General Management', 'Food & Beverage'])
    .withMessage('Please select a valid department'),
  
  body('employeeDetails.position')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Position must be between 2 and 100 characters'),
  
  body('employeeDetails.hireDate')
    .isISO8601()
    .withMessage('Please provide a valid hire date'),
  
  body('employeeDetails.salary')
    .isNumeric()
    .isFloat({ min: 0 })
    .withMessage('Salary must be a positive number'),
  
  handleValidationErrors
];

// Login validation
const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  
  body('userType')
    .isIn(['Customer', 'TravelCompany', 'Clerk', 'Manager'])
    .withMessage('Please select a valid user type'),
  
  handleValidationErrors
];

// Reservation validation
const validateReservation = [
  body('room')
    .isMongoId()
    .withMessage('Please provide a valid room ID'),
  
  body('guestDetails.primaryGuest.name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Primary guest name must be between 2 and 100 characters'),
  
  body('guestDetails.primaryGuest.idType')
    .isIn(['Passport', 'Driver License', 'National ID', 'Other'])
    .withMessage('Please select a valid ID type'),
  
  body('guestDetails.primaryGuest.idNumber')
    .trim()
    .isLength({ min: 5, max: 30 })
    .withMessage('ID number must be between 5 and 30 characters'),
  
  body('guestDetails.totalGuests')
    .isInt({ min: 1, max: 10 })
    .withMessage('Total guests must be between 1 and 10'),
  
  body('dates.checkInDate')
    .isISO8601()
    .withMessage('Please provide a valid check-in date')
    .custom((value) => {
      const checkInDate = new Date(value);
      const today = new Date();
      if (checkInDate < today) {
        throw new Error('Check-in date cannot be in the past');
      }
      return true;
    }),
  
  body('dates.checkOutDate')
    .isISO8601()
    .withMessage('Please provide a valid check-out date')
    .custom((value, { req }) => {
      const checkOutDate = new Date(value);
      const checkInDate = new Date(req.body.dates.checkInDate);
      if (checkOutDate <= checkInDate) {
        throw new Error('Check-out date must be after check-in date');
      }
      return true;
    }),
  
  body('paymentDetails.paymentMethod')
    .isIn(['Credit Card', 'Debit Card', 'Cash', 'Bank Transfer', 'Corporate Account'])
    .withMessage('Please select a valid payment method'),
  
  handleValidationErrors
];

// Room validation
const validateRoom = [
  body('roomNumber')
    .trim()
    .isLength({ min: 1, max: 10 })
    .withMessage('Room number must be between 1 and 10 characters')
    .matches(/^[A-Za-z0-9]+$/)
    .withMessage('Room number can only contain letters and numbers'),
  
  body('floor')
    .isInt({ min: 1, max: 50 })
    .withMessage('Floor must be between 1 and 50'),
  
  body('roomType')
    .isIn(['Standard', 'Deluxe', 'Suite', 'Presidential Suite', 'Family Room'])
    .withMessage('Please select a valid room type'),
  
  body('dailyRate')
    .isNumeric()
    .isFloat({ min: 0 })
    .withMessage('Daily rate must be a positive number'),
  
  body('capacity.maxOccupancy')
    .isInt({ min: 1, max: 20 })
    .withMessage('Max occupancy must be between 1 and 20'),
  
  body('capacity.bedCount')
    .isInt({ min: 1, max: 10 })
    .withMessage('Bed count must be between 1 and 10'),
  
  handleValidationErrors
];

// Billing validation
const validateBilling = [
  body('reservation')
    .isMongoId()
    .withMessage('Please provide a valid reservation ID'),
  
  body('roomCharges.baseAmount')
    .isNumeric()
    .isFloat({ min: 0 })
    .withMessage('Base amount must be a positive number'),
  
  body('roomCharges.numberOfNights')
    .isInt({ min: 1 })
    .withMessage('Number of nights must be at least 1'),
  
  body('roomCharges.roomRate')
    .isNumeric()
    .isFloat({ min: 0 })
    .withMessage('Room rate must be a positive number'),
  
  body('paymentMethod')
    .isIn(['Credit Card', 'Debit Card', 'Cash', 'Bank Transfer', 'Check', 'Corporate Account', 'Digital Wallet'])
    .withMessage('Please select a valid payment method'),
  
  handleValidationErrors
];

// Additional charge validation
const validateAdditionalCharge = [
  body('description')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Description must be between 5 and 200 characters'),
  
  body('amount')
    .isNumeric()
    .isFloat({ min: 0 })
    .withMessage('Amount must be a positive number'),
  
  body('category')
    .optional()
    .isIn([
      'Room Service', 'Restaurant', 'Bar', 'Spa', 'Laundry', 'Telephone',
      'Internet', 'Parking', 'Airport Transfer', 'Minibar', 'Business Center',
      'Fitness Center', 'Pool', 'Late Checkout', 'Early Checkin', 'Damage',
      'Cleaning', 'Pet Fee', 'Resort Fee', 'Service Charge', 'Other'
    ])
    .withMessage('Please select a valid charge category'),
  
  handleValidationErrors
];

// Payment validation
const validatePayment = [
  body('amount')
    .isNumeric()
    .isFloat({ min: 0.01 })
    .withMessage('Payment amount must be at least $0.01'),
  
  body('paymentMethod')
    .isIn(['Credit Card', 'Debit Card', 'Cash', 'Bank Transfer', 'Check', 'Corporate Account', 'Digital Wallet'])
    .withMessage('Please select a valid payment method'),
  
  body('transactionID')
    .optional()
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Transaction ID must be between 5 and 100 characters'),
  
  handleValidationErrors
];

// Report generation validation
const validateReportGeneration = [
  body('type')
    .isIn([
      'Occupancy Report', 'Revenue Report', 'Financial Summary', 'Customer Analytics',
      'Room Performance', 'Staff Performance', 'Booking Trends', 'Payment Analysis',
      'Cancellation Report', 'Maintenance Report', 'Guest Satisfaction',
      'Travel Company Report', 'Daily Operations', 'Monthly Summary',
      'Yearly Analysis', 'Custom Report'
    ])
    .withMessage('Please select a valid report type'),
  
  body('title')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Report title must be between 5 and 200 characters'),
  
  body('parameters.dateRange.startDate')
    .isISO8601()
    .withMessage('Please provide a valid start date'),
  
  body('parameters.dateRange.endDate')
    .isISO8601()
    .withMessage('Please provide a valid end date')
    .custom((value, { req }) => {
      const endDate = new Date(value);
      const startDate = new Date(req.body.parameters.dateRange.startDate);
      if (endDate <= startDate) {
        throw new Error('End date must be after start date');
      }
      return true;
    }),
  
  handleValidationErrors
];

// Password change validation
const validatePasswordChange = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('New password must contain at least one uppercase letter, one lowercase letter, and one number'),
  
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Password confirmation does not match');
      }
      return true;
    }),
  
  handleValidationErrors
];

module.exports = {
  validateCustomerRegistration,
  validateTravelCompanyRegistration,
  validateStaffRegistration,
  validateLogin,
  validateReservation,
  validateRoom,
  validateBilling,
  validateAdditionalCharge,
  validatePayment,
  validateReportGeneration,
  validatePasswordChange,
  handleValidationErrors
};