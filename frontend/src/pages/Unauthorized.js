import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Button,
  Box,
  Paper
} from '@mui/material';
import { Block as BlockIcon } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

const Unauthorized = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleGoBack = () => {
    if (user) {
      // Redirect to appropriate dashboard based on user type
      switch (user.userType) {
        case 'customer':
          navigate('/customer');
          break;
        case 'clerk':
          navigate('/clerk');
          break;
        case 'manager':
          navigate('/manager');
          break;
        case 'travel-company':
          navigate('/travel-company');
          break;
        default:
          navigate('/');
      }
    } else {
      navigate('/');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Container component="main" maxWidth="sm">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper elevation={3} sx={{ padding: 4, width: '100%', textAlign: 'center' }}>
          <BlockIcon 
            sx={{ 
              fontSize: 80, 
              color: 'error.main', 
              mb: 2 
            }} 
          />
          
          <Typography component="h1" variant="h4" gutterBottom>
            Access Denied
          </Typography>
          
          <Typography variant="body1" color="text.secondary" paragraph>
            You don't have permission to access this page. 
            {user && (
              <>
                <br />
                Current user type: <strong>{user.userType}</strong>
              </>
            )}
          </Typography>
          
          <Box sx={{ mt: 4 }}>
            <Button
              variant="contained"
              onClick={handleGoBack}
              sx={{ mr: 2 }}
            >
              {user ? 'Go to Dashboard' : 'Go Home'}
            </Button>
            
            {user && (
              <Button
                variant="outlined"
                onClick={handleLogout}
              >
                Logout
              </Button>
            )}
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default Unauthorized;