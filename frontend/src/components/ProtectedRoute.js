import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { CircularProgress, Box, Typography } from '@mui/material';
import { hasPortalAccess, getDefaultPortal, isManager } from '../utils/roleManager';

const ProtectedRoute = ({ children, allowedRoles = [], portal = null }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <Box 
        display="flex" 
        flexDirection="column"
        justifyContent="center" 
        alignItems="center" 
        minHeight="100vh"
        gap={2}
      >
        <CircularProgress size={40} />
        <Typography variant="body2" color="textSecondary">
          Authenticating...
        </Typography>
      </Box>
    );
  }

  if (!isAuthenticated) {
    console.log('User not authenticated, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  // Managers have access to everything - bypass all checks
  if (isManager(user?.userType)) {
    console.log('Manager access granted to:', user?.name);
    return children;
  }

  // Check portal-based access if portal is specified
  if (portal && !hasPortalAccess(user?.userType, portal)) {
    console.log('Portal access denied for user type:', user?.userType, 'Portal:', portal);
    // Redirect to user's default portal instead of unauthorized page
    const defaultPortal = getDefaultPortal(user?.userType);
    return <Navigate to={`/${defaultPortal}`} replace />;
  }

  // Check role-based access if allowedRoles is specified
  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.userType)) {
    console.log('Role access denied for user type:', user?.userType, 'Required:', allowedRoles);
    // Redirect to user's default portal instead of unauthorized page
    const defaultPortal = getDefaultPortal(user?.userType);
    return <Navigate to={`/${defaultPortal}`} replace />;
  }

  console.log('Access granted for user:', user?.name, 'Type:', user?.userType);
  return children;
};

export default ProtectedRoute;