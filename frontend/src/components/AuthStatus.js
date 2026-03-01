import React from 'react';
import { Box, Typography, Card, CardContent, Chip, Button, Divider } from '@mui/material';
import { AdminPanelSettings, AccessTime, Person, CheckCircle } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';

const AuthStatus = () => {
  const { user, isAuthenticated, isManager, token, logout } = useAuth();

  if (!isAuthenticated) {
    return (
      <Card sx={{ maxWidth: 400, margin: 'auto', mt: 2 }}>
        <CardContent>
          <Typography variant="h6" color="error">
            Not Authenticated
          </Typography>
        </CardContent>
      </Card>
    );
  }

  const loginTime = localStorage.getItem('loginTime');
  const formattedLoginTime = loginTime ? format(new Date(loginTime), 'PPpp') : 'Unknown';

  return (
    <Card sx={{ maxWidth: 500, margin: 'auto', mt: 2 }}>
      <CardContent>
        <Box display="flex" alignItems="center" gap={1} mb={2}>
          <CheckCircle color="success" />
          <Typography variant="h6" color="success.main">
            Authentication Status
          </Typography>
        </Box>
        
        <Box display="flex" alignItems="center" gap={1} mb={1}>
          <Person />
          <Typography variant="body1">
            <strong>Name:</strong> {user?.name || 'Unknown'}
          </Typography>
        </Box>
        
        <Box display="flex" alignItems="center" gap={1} mb={1}>
          <Typography variant="body1">
            <strong>Email:</strong> {user?.email || 'Unknown'}
          </Typography>
        </Box>
        
        <Box display="flex" alignItems="center" gap={1} mb={1}>
          <AdminPanelSettings />
          <Typography variant="body1">
            <strong>Role:</strong> {user?.userType || 'Unknown'}
          </Typography>
          {isManager && (
            <Chip 
              label="Manager Access" 
              color="primary" 
              size="small" 
              icon={<AdminPanelSettings />}
            />
          )}
        </Box>
        
        <Box display="flex" alignItems="center" gap={1} mb={2}>
          <AccessTime />
          <Typography variant="body2" color="text.secondary">
            <strong>Login Time:</strong> {formattedLoginTime}
          </Typography>
        </Box>
        
        <Divider sx={{ my: 2 }} />
        
        <Typography variant="body2" color="text.secondary" mb={1}>
          <strong>Token Status:</strong> {token ? 'Valid' : 'Invalid'}
        </Typography>
        
        {isManager && (
          <Typography variant="body2" color="primary.main" mb={2}>
            ✅ You have unrestricted access to all system features
          </Typography>
        )}
        
        <Button 
          variant="outlined" 
          color="secondary" 
          onClick={logout}
          fullWidth
        >
          Logout
        </Button>
      </CardContent>
    </Card>
  );
};

export default AuthStatus;