import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  CircularProgress,
  Chip,
  Divider
} from '@mui/material';
import { 
  AdminPanelSettings, 
  Business, 
  Person, 
  Work 
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'react-toastify';
import { getDefaultPortal, PORTAL_CONFIG } from '../../utils/roleManager';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    userType: 'manager' // Default to manager for easier access
  });
  const [localError, setLocalError] = useState('');
  const { login, loading, error, clearError, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Clear errors when component mounts
  useEffect(() => {
    if (clearError) {
      clearError();
    }
  }, []); // Remove clearError from dependencies to prevent infinite loop

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/manager'); // Default to manager dashboard
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setLocalError('');
    if (clearError) clearError();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      setLocalError('Please fill in all fields');
      return;
    }

    console.log('Attempting login with:', { email: formData.email, userType: formData.userType });
    
    const result = await login(formData.email, formData.password, formData.userType);
    
    if (result.success) {
      const user = result.user;
      toast.success(`Welcome back, ${user.name}!`);
      
      // Enhanced navigation logic with manager priority
      if (user.isManager || user.userType === 'manager') {
        console.log('Manager login successful, redirecting to manager dashboard');
        navigate('/manager');
      } else {
        // Use role manager to get default portal
        const defaultPortal = getDefaultPortal(user.userType);
        const portalRoute = PORTAL_CONFIG[defaultPortal]?.route || '/customer';
        console.log(`Redirecting ${user.userType} to ${portalRoute}`);
        navigate(portalRoute);
      }
    } else {
      console.error('Login failed:', result.message);
      setLocalError(result.message);
      toast.error(result.message);
    }
  };

  const getUserTypeIcon = (type) => {
    switch (type) {
      case 'manager': return <AdminPanelSettings />;
      case 'clerk': return <Work />;
      case 'travel-company': return <Business />;
      case 'customer': return <Person />;
      default: return <Person />;
    }
  };

  const displayError = localError || error;

  return (
    <Container component="main" maxWidth="sm">
      <Box
        sx={{
          marginTop: 4,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper elevation={6} sx={{ padding: 4, width: '100%', borderRadius: 2 }}>
          <Box textAlign="center" mb={3}>
            <Typography component="h1" variant="h4" gutterBottom color="primary.main">
              Hotel Management System
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              Secure Login Portal
            </Typography>
          </Box>
          
          {displayError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {displayError}
            </Alert>
          )}
          
          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
            <FormControl fullWidth margin="normal">
              <InputLabel>User Type</InputLabel>
              <Select
                name="userType"
                value={formData.userType}
                onChange={handleChange}
                label="User Type"
                startAdornment={getUserTypeIcon(formData.userType)}
              >
                <MenuItem value="manager">
                  <Box display="flex" alignItems="center" gap={1}>
                    <AdminPanelSettings />
                    Manager
                    <Chip label="Full Access" color="primary" size="small" />
                  </Box>
                </MenuItem>
                <MenuItem value="clerk">
                  <Box display="flex" alignItems="center" gap={1}>
                    <Work />
                    Clerk
                  </Box>
                </MenuItem>
              </Select>
            </FormControl>
            
            <TextField
              margin="normal"
              required
              fullWidth
              name="email"
              label="Email Address"
              type="email"
              autoComplete="email"
              value={formData.email}
              onChange={handleChange}
              variant="outlined"
            />
            
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type="password"
              autoComplete="current-password"
              value={formData.password}
              onChange={handleChange}
              variant="outlined"
            />
            
            {formData.userType === 'manager' && (
              <Alert severity="info" sx={{ mt: 2 }}>
                Manager accounts have unrestricted access to all system features and data.
              </Alert>
            )}
            
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              sx={{ mt: 3, mb: 2, py: 1.5 }}
              disabled={loading}
            >
              {loading ? (
                <Box display="flex" alignItems="center" gap={1}>
                  <CircularProgress size={20} color="inherit" />
                  Signing In...
                </Box>
              ) : (
                'Sign In'
              )}
            </Button>
            
            <Divider sx={{ my: 2 }} />
            
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Link to="/register" style={{ textDecoration: 'none' }}>
                <Typography variant="body2" color="primary.main">
                  Create Account
                </Typography>
              </Link>
              <Link to="/" style={{ textDecoration: 'none' }}>
                <Typography variant="body2" color="text.secondary">
                  ← Back to Home
                </Typography>
              </Link>
            </Box>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default Login;