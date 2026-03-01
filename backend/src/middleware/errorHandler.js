const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error for debugging
  console.error('Error:', err);

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = {
      message,
      statusCode: 404,
      error: 'Not Found'
    };
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const value = err.keyValue[field];
    const message = `Duplicate field value: ${field} with value '${value}' already exists`;
    error = {
      message,
      statusCode: 400,
      error: 'Bad Request'
    };
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(val => val.message);
    error = {
      message: messages.join(', '),
      statusCode: 400,
      error: 'Validation Error',
      validationErrors: messages
    };
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid token';
    error = {
      message,
      statusCode: 401,
      error: 'Unauthorized'
    };
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expired';
    error = {
      message,
      statusCode: 401,
      error: 'Unauthorized'
    };
  }

  // Stripe errors
  if (err.type && err.type.startsWith('Stripe')) {
    error = {
      message: err.message || 'Payment processing error',
      statusCode: 400,
      error: 'Payment Error',
      stripeError: {
        type: err.type,
        code: err.code,
        decline_code: err.decline_code
      }
    };
  }

  // Multer errors (file upload)
  if (err.code === 'LIMIT_FILE_SIZE') {
    error = {
      message: 'File too large',
      statusCode: 400,
      error: 'Bad Request'
    };
  }

  if (err.code === 'LIMIT_FILE_COUNT') {
    error = {
      message: 'Too many files',
      statusCode: 400,
      error: 'Bad Request'
    };
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    error = {
      message: 'Unexpected file field',
      statusCode: 400,
      error: 'Bad Request'
    };
  }

  // Rate limit errors
  if (err.status === 429) {
    error = {
      message: 'Too many requests, please try again later',
      statusCode: 429,
      error: 'Too Many Requests',
      retryAfter: err.retryAfter
    };
  }

  // Default error response
  const statusCode = error.statusCode || err.statusCode || 500;
  const message = error.message || 'Internal Server Error';
  const errorType = error.error || 'Server Error';

  // Prepare error response
  const errorResponse = {
    success: false,
    error: errorType,
    message: message,
    ...(process.env.NODE_ENV === 'development' && {
      stack: err.stack,
      details: error
    })
  };

  // Add specific error details for validation errors
  if (error.validationErrors) {
    errorResponse.validationErrors = error.validationErrors;
  }

  // Add Stripe error details
  if (error.stripeError) {
    errorResponse.paymentError = error.stripeError;
  }

  // Add retry information for rate limiting
  if (error.retryAfter) {
    errorResponse.retryAfter = error.retryAfter;
    res.set('Retry-After', error.retryAfter);
  }

  // Log error details in production for monitoring
  if (process.env.NODE_ENV === 'production') {
    // In a real application, you would send this to a logging service
    // like Winston, LogRocket, Sentry, etc.
    console.error({
      timestamp: new Date().toISOString(),
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      user: req.user ? req.user._id : 'anonymous',
      error: {
        name: err.name,
        message: err.message,
        statusCode: statusCode,
        stack: err.stack
      },
      body: req.body,
      params: req.params,
      query: req.query
    });
  }

  res.status(statusCode).json(errorResponse);
};

module.exports = errorHandler;