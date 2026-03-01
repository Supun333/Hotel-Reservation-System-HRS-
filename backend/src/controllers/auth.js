const asyncHandler = require('../utils/asyncHandler');
const { Customer, TravelCompany, Clerk, Manager } = require('../models');
const { generateToken, generateRefreshToken, verifyRefreshToken, verifyToken, decodeToken } = require('../utils/jwt');
const { generateSecureToken, verifySecureToken } = require('../utils/helpers');

// Helper function to get model based on user type
const getModelByUserType = (userType) => {
  const models = {
    Customer,
    TravelCompany,
    Clerk,
    Manager
  };
  return models[userType];
};

// @desc    Register user
// @route   POST /api/auth/register/:userType
// @access  Public (except for staff registration which requires manager auth)
const register = (userType) => asyncHandler(async (req, res) => {
  const Model = getModelByUserType(userType);
  
  if (!Model) {
    return res.status(400).json({
      success: false,
      message: 'Invalid user type'
    });
  }

  // Check if user already exists
  const existingUser = await Model.findOne({ email: req.body.email });
  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: 'User with this email already exists'
    });
  }

  // For staff registration, check if requester is a manager
  if (['Clerk', 'Manager'].includes(userType)) {
    if (!req.user || req.userType !== 'Manager') {
      return res.status(403).json({
        success: false,
        message: 'Only managers can register staff members'
      });
    }
  }

  // Create user
  const user = await Model.create(req.body);

  // Generate token
  const token = generateToken(user._id, userType);
  const refreshToken = generateRefreshToken(user._id, userType);

  // Remove password from response
  user.password = undefined;

  res.status(201).json({
    success: true,
    message: `${userType} registered successfully`,
    data: {
      user,
      token,
      refreshToken,
      userType
    }
  });
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password, userType } = req.body;

  const Model = getModelByUserType(userType);
  
  if (!Model) {
    return res.status(400).json({
      success: false,
      message: 'Invalid user type'
    });
  }

  // Check for user and include password
  const user = await Model.findOne({ email }).select('+password');
  
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    });
  }

  // Check if password matches
  const isMatch = await user.comparePassword(password);
  
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    });
  }

  // Check if user is active
  if (user.isActive === false) {
    return res.status(401).json({
      success: false,
      message: 'Account has been deactivated. Please contact support.'
    });
  }

  // For travel companies, check approval status
  if (userType === 'TravelCompany' && user.status === 'Pending Approval') {
    return res.status(401).json({
      success: false,
      message: 'Your account is pending approval. Please wait for admin approval.'
    });
  }

  // Generate tokens
  const token = generateToken(user._id, userType);
  const refreshToken = generateRefreshToken(user._id, userType);

  // Update last login
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  // Remove password from response
  user.password = undefined;

  // Set cookie options
  const cookieOptions = {
    expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  };

  res
    .status(200)
    .cookie('token', token, cookieOptions)
    .cookie('refreshToken', refreshToken, cookieOptions)
    .json({
      success: true,
      message: 'Login successful',
      data: {
        user,
        token,
        refreshToken,
        userType
      }
    });
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = asyncHandler(async (req, res) => {
  // Clear cookies
  res
    .status(200)
    .cookie('token', 'none', {
      expires: new Date(Date.now() + 10 * 1000),
      httpOnly: true
    })
    .cookie('refreshToken', 'none', {
      expires: new Date(Date.now() + 10 * 1000),
      httpOnly: true
    })
    .json({
      success: true,
      message: 'Logged out successfully'
    });
});

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user,
      userType: req.userType
    }
  });
});

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = asyncHandler(async (req, res) => {
  const { email, userType } = req.body;

  const Model = getModelByUserType(userType);
  
  if (!Model) {
    return res.status(400).json({
      success: false,
      message: 'Invalid user type'
    });
  }

  const user = await Model.findOne({ email });

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'No user found with that email'
    });
  }

  // Generate reset token
  const resetToken = generateSecureToken({ 
    userId: user._id, 
    userType: userType,
    purpose: 'password_reset'
  });

  // In a real application, you would send this via email
  // For demo purposes, we'll return it in the response
  res.status(200).json({
    success: true,
    message: 'Password reset token generated',
    resetToken, // Don't do this in production!
    instructions: 'In production, this token would be sent via email'
  });
});

// @desc    Reset password
// @route   PUT /api/auth/reset-password/:resettoken
// @access  Public
const resetPassword = asyncHandler(async (req, res) => {
  const { resettoken } = req.params;
  const { password } = req.body;

  try {
    // Verify reset token
    const decoded = verifySecureToken(resettoken, 600000); // 10 minutes
    
    if (decoded.purpose !== 'password_reset') {
      return res.status(400).json({
        success: false,
        message: 'Invalid reset token'
      });
    }

    const Model = getModelByUserType(decoded.userType);
    const user = await Model.findById(decoded.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Set new password
    user.password = password;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successful'
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: 'Invalid or expired reset token'
    });
  }
});

// @desc    Update password
// @route   PUT /api/auth/update-password
// @access  Private
const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  // Get user with password
  const Model = getModelByUserType(req.userType);
  const user = await Model.findById(req.user._id).select('+password');

  // Check current password
  const isMatch = await user.comparePassword(currentPassword);
  
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: 'Current password is incorrect'
    });
  }

  // Update password
  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password updated successfully'
  });
});

// @desc    Refresh token
// @route   POST /api/auth/refresh-token
// @access  Public
const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken: refreshTokenFromBody, token } = req.body;
  const tokenToUse = refreshTokenFromBody || token;

  if (!tokenToUse) {
    return res.status(401).json({
      success: false,
      message: 'Refresh token is required'
    });
  }

  try {
    // Try to verify as refresh token first, then as access token
    let decoded;
    let isAccessToken = false;
    
    try {
      decoded = verifyRefreshToken(tokenToUse);
    } catch (refreshError) {
      try {
        // If refresh token verification fails, try as access token
        decoded = verifyToken(tokenToUse);
        isAccessToken = true;
      } catch (accessError) {
        // If both fail, try to decode without verification (for expired tokens)
        decoded = decodeToken(tokenToUse);
        if (!decoded || !decoded.payload) {
          return res.status(401).json({
            success: false,
            message: 'Invalid token'
          });
        }
        decoded = decoded.payload;
        isAccessToken = true;
      }
    }
    
    // Check if user still exists
    const Model = getModelByUserType(decoded.userType);
    const user = await Model.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.isActive === false) {
      return res.status(401).json({
        success: false,
        message: 'Account has been deactivated'
      });
    }

    // Generate new tokens
    const newToken = generateToken(user._id, decoded.userType);
    const newRefreshToken = generateRefreshToken(user._id, decoded.userType);

    res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      data: {
        token: newToken,
        refreshToken: newRefreshToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email || user.contactInfo?.email,
          userType: decoded.userType
        },
        userType: decoded.userType
      }
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid refresh token'
    });
  }
});

module.exports = {
  register,
  login,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  updatePassword,
  refreshToken
};