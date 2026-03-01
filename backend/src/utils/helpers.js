const crypto = require('crypto');

// Generate random string
const generateRandomString = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

// Generate confirmation number
const generateConfirmationNumber = (prefix = 'CNF') => {
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${prefix}${timestamp}${random}`;
};

// Generate unique ID with prefix
const generateUniqueId = (prefix = 'ID') => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `${prefix}${timestamp}${random}`;
};

// Hash password utility (alternative to bcrypt for simple cases)
const hashPassword = (password, salt = null) => {
  if (!salt) {
    salt = crypto.randomBytes(16).toString('hex');
  }
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
  return { hash, salt };
};

// Verify password
const verifyPassword = (password, hash, salt) => {
  const verifyHash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
  return hash === verifyHash;
};

// Generate OTP
const generateOTP = (length = 6) => {
  const digits = '0123456789';
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * 10)];
  }
  return otp;
};

// Mask sensitive data
const maskEmail = (email) => {
  if (!email || !email.includes('@')) return email;
  
  const [localPart, domain] = email.split('@');
  const maskedLocal = localPart.length > 2 
    ? localPart.charAt(0) + '*'.repeat(localPart.length - 2) + localPart.charAt(localPart.length - 1)
    : localPart;
  
  return `${maskedLocal}@${domain}`;
};

// Mask phone number
const maskPhone = (phone) => {
  if (!phone) return phone;
  
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length < 4) return phone;
  
  const lastFour = cleaned.slice(-4);
  const masked = '*'.repeat(cleaned.length - 4) + lastFour;
  
  return masked;
};

// Mask credit card number
const maskCreditCard = (cardNumber) => {
  if (!cardNumber) return cardNumber;
  
  const cleaned = cardNumber.replace(/\D/g, '');
  if (cleaned.length < 8) return cardNumber;
  
  const lastFour = cleaned.slice(-4);
  const masked = '*'.repeat(cleaned.length - 4) + lastFour;
  
  // Add spacing for readability
  return masked.replace(/(.{4})/g, '$1 ').trim();
};

// Generate secure token for password reset
const generateSecureToken = (payload = {}) => {
  const data = {
    ...payload,
    timestamp: Date.now(),
    random: crypto.randomBytes(16).toString('hex')
  };
  
  return Buffer.from(JSON.stringify(data)).toString('base64url');
};

// Verify secure token
const verifySecureToken = (token, maxAge = 600000) => { // 10 minutes default
  try {
    const data = JSON.parse(Buffer.from(token, 'base64url').toString());
    const age = Date.now() - data.timestamp;
    
    if (age > maxAge) {
      throw new Error('Token expired');
    }
    
    return data;
  } catch (error) {
    throw new Error('Invalid token');
  }
};

// Calculate password strength
const calculatePasswordStrength = (password) => {
  let score = 0;
  const checks = {
    length: password.length >= 8,
    lowercase: /[a-z]/.test(password),
    uppercase: /[A-Z]/.test(password),
    numbers: /\d/.test(password),
    symbols: /[^A-Za-z0-9]/.test(password),
    noCommon: !['password', '123456', 'qwerty', 'abc123'].includes(password.toLowerCase())
  };
  
  Object.values(checks).forEach(check => {
    if (check) score++;
  });
  
  let strength = 'Very Weak';
  if (score >= 5) strength = 'Strong';
  else if (score >= 4) strength = 'Moderate';
  else if (score >= 3) strength = 'Weak';
  
  return {
    score,
    strength,
    checks
  };
};

// Sanitize input data
const sanitizeInput = (input) => {
  if (typeof input === 'string') {
    return input
      .replace(/[<>\"']/g, '') // Remove potential XSS characters
      .trim();
  }
  return input;
};

// Format currency
const formatCurrency = (amount, currency = 'USD', locale = 'en-US') => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};

// Format date
const formatDate = (date, locale = 'en-US', options = {}) => {
  const defaultOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  };
  
  return new Intl.DateTimeFormat(locale, { ...defaultOptions, ...options }).format(new Date(date));
};

// Calculate date difference
const getDateDifference = (startDate, endDate, unit = 'days') => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end - start);
  
  switch (unit) {
    case 'milliseconds':
      return diffTime;
    case 'seconds':
      return Math.ceil(diffTime / 1000);
    case 'minutes':
      return Math.ceil(diffTime / (1000 * 60));
    case 'hours':
      return Math.ceil(diffTime / (1000 * 60 * 60));
    case 'days':
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    case 'weeks':
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 7));
    case 'months':
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 30));
    case 'years':
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 365));
    default:
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
};

// Validate email format
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate phone number
const isValidPhone = (phone) => {
  const phoneRegex = /^\+?[\d\s-()]+$/;
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
};

module.exports = {
  generateRandomString,
  generateConfirmationNumber,
  generateUniqueId,
  hashPassword,
  verifyPassword,
  generateOTP,
  maskEmail,
  maskPhone,
  maskCreditCard,
  generateSecureToken,
  verifySecureToken,
  calculatePasswordStrength,
  sanitizeInput,
  formatCurrency,
  formatDate,
  getDateDifference,
  isValidEmail,
  isValidPhone
};