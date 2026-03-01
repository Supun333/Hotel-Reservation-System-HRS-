/**
 * Currency Utility Module
 * Provides currency formatting and configuration for the HMS system
 */

// Supported currencies with their symbols and formatting rules
const SUPPORTED_CURRENCIES = {
  USD: {
    code: 'USD',
    symbol: '$',
    name: 'US Dollar',
    position: 'before', // before or after the amount
    decimal: '.',
    thousand: ',',
    precision: 2
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    name: 'Euro',
    position: 'before',
    decimal: ',',
    thousand: '.',
    precision: 2
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    name: 'British Pound',
    position: 'before',
    decimal: '.',
    thousand: ',',
    precision: 2
  },
  LKR: {
    code: 'LKR',
    symbol: 'Rs.',
    name: 'Sri Lankan Rupee',
    position: 'before',
    decimal: '.',
    thousand: ',',
    precision: 2
  },
  INR: {
    code: 'INR',
    symbol: '₹',
    name: 'Indian Rupee',
    position: 'before',
    decimal: '.',
    thousand: ',',
    precision: 2
  },
  AUD: {
    code: 'AUD',
    symbol: 'A$',
    name: 'Australian Dollar',
    position: 'before',
    decimal: '.',
    thousand: ',',
    precision: 2
  },
  CAD: {
    code: 'CAD',
    symbol: 'C$',
    name: 'Canadian Dollar',
    position: 'before',
    decimal: '.',
    thousand: ',',
    precision: 2
  },
  JPY: {
    code: 'JPY',
    symbol: '¥',
    name: 'Japanese Yen',
    position: 'before',
    decimal: '',
    thousand: ',',
    precision: 0
  },
  CNY: {
    code: 'CNY',
    symbol: '¥',
    name: 'Chinese Yuan',
    position: 'before',
    decimal: '.',
    thousand: ',',
    precision: 2
  },
  AED: {
    code: 'AED',
    symbol: 'د.إ',
    name: 'UAE Dirham',
    position: 'before',
    decimal: '.',
    thousand: ',',
    precision: 2
  },
  SGD: {
    code: 'SGD',
    symbol: 'S$',
    name: 'Singapore Dollar',
    position: 'before',
    decimal: '.',
    thousand: ',',
    precision: 2
  },
  MYR: {
    code: 'MYR',
    symbol: 'RM',
    name: 'Malaysian Ringgit',
    position: 'before',
    decimal: '.',
    thousand: ',',
    precision: 2
  },
  THB: {
    code: 'THB',
    symbol: '฿',
    name: 'Thai Baht',
    position: 'before',
    decimal: '.',
    thousand: ',',
    precision: 2
  },
  ZAR: {
    code: 'ZAR',
    symbol: 'R',
    name: 'South African Rand',
    position: 'before',
    decimal: '.',
    thousand: ',',
    precision: 2
  },
  CHF: {
    code: 'CHF',
    symbol: 'CHF',
    name: 'Swiss Franc',
    position: 'before',
    decimal: '.',
    thousand: ',',
    precision: 2
  }
};

/**
 * Format a number as currency
 * @param {number} amount - The amount to format
 * @param {string} currencyCode - Currency code (e.g., 'USD', 'EUR', 'LKR')
 * @param {boolean} includeSymbol - Whether to include currency symbol
 * @returns {string} Formatted currency string
 */
const formatCurrency = (amount, currencyCode = 'USD', includeSymbol = true) => {
  // Validate amount
  if (amount === null || amount === undefined || isNaN(amount)) {
    amount = 0;
  }

  // Get currency config
  const currency = SUPPORTED_CURRENCIES[currencyCode] || SUPPORTED_CURRENCIES.USD;

  // Format number with precision
  const fixedAmount = Number(amount).toFixed(currency.precision);
  
  // Split into integer and decimal parts
  const [integer, decimal] = fixedAmount.split('.');
  
  // Add thousand separators
  const formattedInteger = integer.replace(/\B(?=(\d{3})+(?!\d))/g, currency.thousand);
  
  // Combine parts
  let formattedAmount = currency.precision > 0 && decimal
    ? `${formattedInteger}${currency.decimal}${decimal}`
    : formattedInteger;

  // Add currency symbol if requested
  if (includeSymbol) {
    formattedAmount = currency.position === 'before'
      ? `${currency.symbol}${formattedAmount}`
      : `${formattedAmount} ${currency.symbol}`;
  }

  return formattedAmount;
};

/**
 * Get currency symbol
 * @param {string} currencyCode - Currency code
 * @returns {string} Currency symbol
 */
const getCurrencySymbol = (currencyCode = 'USD') => {
  const currency = SUPPORTED_CURRENCIES[currencyCode] || SUPPORTED_CURRENCIES.USD;
  return currency.symbol;
};

/**
 * Get currency name
 * @param {string} currencyCode - Currency code
 * @returns {string} Currency name
 */
const getCurrencyName = (currencyCode = 'USD') => {
  const currency = SUPPORTED_CURRENCIES[currencyCode] || SUPPORTED_CURRENCIES.USD;
  return currency.name;
};

/**
 * Get all supported currencies
 * @returns {Array} Array of currency objects
 */
const getAllCurrencies = () => {
  return Object.values(SUPPORTED_CURRENCIES);
};

/**
 * Get currency configuration
 * @param {string} currencyCode - Currency code
 * @returns {Object} Currency configuration
 */
const getCurrencyConfig = (currencyCode = 'USD') => {
  return SUPPORTED_CURRENCIES[currencyCode] || SUPPORTED_CURRENCIES.USD;
};

/**
 * Validate currency code
 * @param {string} currencyCode - Currency code to validate
 * @returns {boolean} True if valid
 */
const isValidCurrency = (currencyCode) => {
  return SUPPORTED_CURRENCIES.hasOwnProperty(currencyCode);
};

/**
 * Parse currency string to number
 * @param {string} currencyString - Currency string to parse
 * @param {string} currencyCode - Currency code for parsing rules
 * @returns {number} Parsed number
 */
const parseCurrency = (currencyString, currencyCode = 'USD') => {
  if (typeof currencyString === 'number') return currencyString;
  if (!currencyString) return 0;

  const currency = SUPPORTED_CURRENCIES[currencyCode] || SUPPORTED_CURRENCIES.USD;
  
  // Remove currency symbol
  let cleaned = currencyString.replace(currency.symbol, '');
  
  // Remove thousand separators
  cleaned = cleaned.replace(new RegExp(`\\${currency.thousand}`, 'g'), '');
  
  // Replace decimal separator with dot
  if (currency.decimal !== '.') {
    cleaned = cleaned.replace(currency.decimal, '.');
  }
  
  // Parse to float
  const parsed = parseFloat(cleaned.trim());
  
  return isNaN(parsed) ? 0 : parsed;
};

/**
 * Format currency for API response
 * @param {Object} data - Data object with currency fields
 * @param {Array} fields - Array of field names to format
 * @param {string} currencyCode - Currency code
 * @returns {Object} Formatted data object
 */
const formatCurrencyFields = (data, fields, currencyCode = 'USD') => {
  if (!data) return data;
  
  const formatted = { ...data };
  
  fields.forEach(field => {
    // Handle nested fields (e.g., 'rateDetails.totalAmount')
    const fieldParts = field.split('.');
    let value = formatted;
    
    for (let i = 0; i < fieldParts.length - 1; i++) {
      if (value[fieldParts[i]]) {
        value = value[fieldParts[i]];
      } else {
        return; // Field doesn't exist
      }
    }
    
    const lastPart = fieldParts[fieldParts.length - 1];
    if (value[lastPart] !== undefined) {
      value[`${lastPart}Formatted`] = formatCurrency(value[lastPart], currencyCode);
    }
  });
  
  return formatted;
};

/**
 * Middleware to add currency formatting to response
 * Usage: Add hotel currency to req.currency in previous middleware
 */
const currencyMiddleware = (req, res, next) => {
  // Store original json method
  const originalJson = res.json;
  
  // Override json method
  res.json = function(data) {
    // Get currency from request (should be set by auth middleware or hotel context)
    const currency = req.currency || req.hotel?.currency || 'USD';
    
    // Add currency info to response
    if (data && typeof data === 'object') {
      data.currency = currency;
      data.currencySymbol = getCurrencySymbol(currency);
    }
    
    // Call original json method
    return originalJson.call(this, data);
  };
  
  next();
};

module.exports = {
  SUPPORTED_CURRENCIES,
  formatCurrency,
  getCurrencySymbol,
  getCurrencyName,
  getAllCurrencies,
  getCurrencyConfig,
  isValidCurrency,
  parseCurrency,
  formatCurrencyFields,
  currencyMiddleware
};
