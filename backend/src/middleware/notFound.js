const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  
  // Log the 404 for debugging
  console.log(`404 Error: ${req.method} ${req.originalUrl} - IP: ${req.ip}`);
  
  res.status(404).json({
    success: false,
    error: 'Not Found',
    message: `Route ${req.originalUrl} not found`,
    availableRoutes: [
      'GET /api/health - Health check',
      'POST /api/auth/login - User login',
      'POST /api/auth/register - User registration',
      'GET /api/customers - Get customers',
      'GET /api/rooms - Get rooms',
      'GET /api/reservations - Get reservations',
      'GET /api/billing - Get billing records',
      'GET /api/reports - Get reports'
    ],
    timestamp: new Date().toISOString(),
    requestInfo: {
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    }
  });
};

module.exports = notFound;