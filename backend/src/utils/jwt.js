const jwt = require('jsonwebtoken');

// Generate JWT Token
const generateToken = (id, userType) => {
  return jwt.sign(
    { id, userType },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRE || '30d',
    }
  );
};

// Verify JWT Token
const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new Error('Invalid token');
  }
};

// Generate Refresh Token
const generateRefreshToken = (id, userType) => {
  return jwt.sign(
    { id, userType },
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET + '_refresh',
    {
      expiresIn: '7d', // Refresh token lasts 7 days
    }
  );
};

// Verify Refresh Token
const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET + '_refresh');
  } catch (error) {
    throw new Error('Invalid refresh token');
  }
};

// Generate Password Reset Token
const generatePasswordResetToken = (id, userType) => {
  return jwt.sign(
    { id, userType, purpose: 'password_reset' },
    process.env.JWT_SECRET,
    {
      expiresIn: '10m', // Password reset token expires in 10 minutes
    }
  );
};

// Generate Email Verification Token
const generateEmailVerificationToken = (id, userType, email) => {
  return jwt.sign(
    { id, userType, email, purpose: 'email_verification' },
    process.env.JWT_SECRET,
    {
      expiresIn: '24h', // Email verification token expires in 24 hours
    }
  );
};

// Decode Token without verification (for getting user info from expired tokens)
const decodeToken = (token) => {
  try {
    return jwt.decode(token, { complete: true });
  } catch (error) {
    return null;
  }
};

// Check if token is expired
const isTokenExpired = (token) => {
  try {
    const decoded = jwt.decode(token);
    if (!decoded || !decoded.exp) return true;
    
    const currentTime = Date.now() / 1000;
    return decoded.exp < currentTime;
  } catch (error) {
    return true;
  }
};

// Get token expiration time
const getTokenExpiration = (token) => {
  try {
    const decoded = jwt.decode(token);
    if (decoded && decoded.exp) {
      return new Date(decoded.exp * 1000);
    }
    return null;
  } catch (error) {
    return null;
  }
};

// Get remaining token time in minutes
const getRemainingTokenTime = (token) => {
  try {
    const decoded = jwt.decode(token);
    if (!decoded || !decoded.exp) return 0;
    
    const currentTime = Date.now() / 1000;
    const remainingTime = decoded.exp - currentTime;
    
    return Math.max(0, Math.floor(remainingTime / 60)); // Return in minutes
  } catch (error) {
    return 0;
  }
};

module.exports = {
  generateToken,
  verifyToken,
  generateRefreshToken,
  verifyRefreshToken,
  generatePasswordResetToken,
  generateEmailVerificationToken,
  decodeToken,
  isTokenExpired,
  getTokenExpiration,
  getRemainingTokenTime
};