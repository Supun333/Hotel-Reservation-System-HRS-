import React, { useState } from 'react';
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
  Grid
} from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'react-toastify';

const Register = () => {
  const [formData, setFormData] = useState({
    userType: 'customer',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
    // Customer specific
    dateOfBirth: '',
    // Travel Company specific
    companyName: '',
    licenseNumber: '',
    // Staff specific
    employeeId: '',
    department: ''
  });
  const [error, setError] = useState('');
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const validateForm = () => {
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.password) {
      setError('Please fill in all required fields');
      return false;
    }
    
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Check if trying to register staff without being authenticated
    if (['clerk', 'manager'].includes(formData.userType)) {
      setError('Staff registration requires manager authentication. Please login as a manager first.');
      toast.error('Staff registration requires manager authentication');
      return;
    }

    // Combine firstName and lastName for backend
    const fullName = `${formData.firstName} ${formData.lastName}`.trim();

    const userData = {
      userType: formData.userType,
      name: fullName, // Use combined name instead of separate fields
      email: formData.email,
      password: formData.password,
      phone: formData.phone,
      address: formData.address
    };

    // Add specific fields based on user type
    if (formData.userType === 'customer') {
      if (formData.dateOfBirth) {
        userData.dateOfBirth = formData.dateOfBirth;
      }
    } else if (formData.userType === 'travel-company') {
      userData.name = formData.companyName; // Override with company name for travel companies
      if (formData.licenseNumber) {
        userData.businessDetails = {
          registrationNumber: formData.licenseNumber || 'TEMP_REG_' + Date.now(),
          licenseNumber: formData.licenseNumber
        };
      }
      // Add required contact person info
      userData.contactPerson = {
        name: fullName,
        phone: formData.phone,
        email: formData.email,
        designation: 'Primary Contact'
      };
    }

    const result = await register(userData);
    
    if (result.success) {
      toast.success('Registration successful!');
      // Redirect based on user type
      switch (formData.userType) {
        case 'customer':
          navigate('/customer');
          break;
        case 'travel-company':
          navigate('/travel-company');
          break;
        default:
          navigate('/');
      }
    } else {
      setError(result.message);
      toast.error(result.message);
    }
  };

  const renderUserTypeFields = () => {
    switch (formData.userType) {
      case 'customer':
        return (
          <TextField
            margin="normal"
            fullWidth
            name="dateOfBirth"
            label="Date of Birth"
            type="date"
            InputLabelProps={{ shrink: true }}
            value={formData.dateOfBirth}
            onChange={handleChange}
          />
        );
      case 'travel-company':
        return (
          <>
            <TextField
              margin="normal"
              required
              fullWidth
              name="companyName"
              label="Company Name"
              value={formData.companyName}
              onChange={handleChange}
            />
            <TextField
              margin="normal"
              fullWidth
              name="licenseNumber"
              label="License Number"
              value={formData.licenseNumber}
              onChange={handleChange}
            />
          </>
        );
      case 'clerk':
      case 'manager':
        return (
          <>
            <TextField
              margin="normal"
              required
              fullWidth
              name="employeeId"
              label="Employee ID"
              value={formData.employeeId}
              onChange={handleChange}
            />
            <TextField
              margin="normal"
              fullWidth
              name="department"
              label="Department"
              value={formData.department}
              onChange={handleChange}
            />
          </>
        );
      default:
        return null;
    }
  };

  return (
    <Container component="main" maxWidth="md">
      <Box
        sx={{
          marginTop: 4,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper elevation={3} sx={{ padding: 4, width: '100%' }}>
          <Typography component="h1" variant="h4" align="center" gutterBottom>
            HMS Registration
          </Typography>
          
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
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
              >
                <MenuItem value="customer">Customer</MenuItem>
                <MenuItem value="travel-company">Travel Company</MenuItem>
                <MenuItem value="clerk" disabled>
                  Clerk (Manager Authentication Required)
                </MenuItem>
                <MenuItem value="manager" disabled>
                  Manager (Manager Authentication Required)
                </MenuItem>
              </Select>
            </FormControl>
            
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  name="firstName"
                  label="First Name"
                  value={formData.firstName}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  name="lastName"
                  label="Last Name"
                  value={formData.lastName}
                  onChange={handleChange}
                />
              </Grid>
            </Grid>
            
            <TextField
              margin="normal"
              required
              fullWidth
              name="email"
              label="Email Address"
              type="email"
              value={formData.email}
              onChange={handleChange}
            />
            
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  name="password"
                  label="Password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  name="confirmPassword"
                  label="Confirm Password"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
              </Grid>
            </Grid>
            
            <TextField
              margin="normal"
              fullWidth
              name="phone"
              label="Phone Number"
              value={formData.phone}
              onChange={handleChange}
            />
            
            <TextField
              margin="normal"
              fullWidth
              name="address"
              label="Address"
              multiline
              rows={2}
              value={formData.address}
              onChange={handleChange}
            />
            
            {renderUserTypeFields()}
            
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : 'Sign Up'}
            </Button>
            
            <Box textAlign="center">
              <Link to="/login">
                Already have an account? Sign In
              </Link>
            </Box>
            
            <Box textAlign="center" mt={2}>
              <Link to="/">
                Back to Home
              </Link>
            </Box>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default Register;