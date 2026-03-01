import React, { useState } from 'react';
import {
  Box,
  Container,
  Paper,
  Stepper,
  Step,
  StepLabel,
  Typography,
  TextField,
  Button,
  Grid,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Chip,
  InputAdornment,
  IconButton,
  Alert,
  LinearProgress,
  Card,
  CardContent,
  Divider
} from '@mui/material';
import {
  Business,
  Person,
  LocationOn,
  Settings,
  Visibility,
  VisibilityOff,
  CheckCircle,
  ArrowBack,
  ArrowForward
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import api from '../utils/api';

const steps = ['Hotel Information', 'Address & Contact', 'First Manager', 'Settings'];

const currencies = [
  { value: 'USD', label: 'US Dollar ($)' },
  { value: 'EUR', label: 'Euro (€)' },
  { value: 'GBP', label: 'British Pound (£)' },
  { value: 'LKR', label: 'Sri Lankan Rupee (Rs.)' },
  { value: 'INR', label: 'Indian Rupee (₹)' },
  { value: 'AUD', label: 'Australian Dollar (A$)' },
  { value: 'CAD', label: 'Canadian Dollar (C$)' },
  { value: 'JPY', label: 'Japanese Yen (¥)' },
  { value: 'CNY', label: 'Chinese Yuan (¥)' },
  { value: 'AED', label: 'UAE Dirham (د.إ)' },
  { value: 'SGD', label: 'Singapore Dollar (S$)' },
  { value: 'MYR', label: 'Malaysian Ringgit (RM)' },
  { value: 'THB', label: 'Thai Baht (฿)' },
  { value: 'ZAR', label: 'South African Rand (R)' },
  { value: 'CHF', label: 'Swiss Franc (CHF)' }
];

const amenitiesList = [
  'WiFi', 'Parking', 'Pool', 'Gym', 'Spa', 'Restaurant', 'Bar',
  'Room Service', 'Laundry', 'Conference Room', 'Business Center',
  'Airport Shuttle', '24/7 Reception', 'Concierge', 'Pet Friendly'
];

const InitialSetup = ({ onSetupComplete }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    // Hotel Information
    hotelName: '',
    brandName: '',
    hotelEmail: '',
    hotelPhone: '',
    website: '',
    description: '',
    starRating: 3,
    totalRooms: '',
    totalFloors: '',
    
    // Address
    street: '',
    city: '',
    state: '',
    country: '',
    zipCode: '',
    
    // Manager
    managerName: '',
    managerEmail: '',
    managerPhone: '',
    managerPassword: '',
    confirmPassword: '',
    department: 'Administration',
    accessLevel: 'Admin',
    
    // Settings
    amenities: [],
    checkInTime: '14:00',
    checkOutTime: '11:00',
    currency: 'USD',
    timezone: 'UTC',
    taxRate: 10
  });

  const handleChange = (field) => (event) => {
    setFormData({
      ...formData,
      [field]: event.target.value
    });
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  const handleAmenitiesChange = (event) => {
    setFormData({
      ...formData,
      amenities: event.target.value
    });
  };

  const validateStep = (step) => {
    const newErrors = {};

    if (step === 0) {
      if (!formData.hotelName.trim()) newErrors.hotelName = 'Hotel name is required';
      if (!formData.hotelEmail.trim()) newErrors.hotelEmail = 'Hotel email is required';
      if (!formData.hotelPhone.trim()) newErrors.hotelPhone = 'Hotel phone is required';
      if (formData.hotelEmail && !/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(formData.hotelEmail)) {
        newErrors.hotelEmail = 'Invalid email format';
      }
    }

    if (step === 1) {
      if (!formData.street.trim()) newErrors.street = 'Street address is required';
      if (!formData.city.trim()) newErrors.city = 'City is required';
      if (!formData.state.trim()) newErrors.state = 'State/Province is required';
      if (!formData.country.trim()) newErrors.country = 'Country is required';
      if (!formData.zipCode.trim()) newErrors.zipCode = 'Zip/Postal code is required';
    }

    if (step === 2) {
      if (!formData.managerName.trim()) newErrors.managerName = 'Manager name is required';
      if (!formData.managerEmail.trim()) newErrors.managerEmail = 'Manager email is required';
      if (!formData.managerPassword) newErrors.managerPassword = 'Password is required';
      if (formData.managerPassword.length < 8) {
        newErrors.managerPassword = 'Password must be at least 8 characters';
      }
      if (formData.managerPassword !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
      if (formData.managerEmail && !/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(formData.managerEmail)) {
        newErrors.managerEmail = 'Invalid email format';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep((prevActiveStep) => prevActiveStep + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep(2)) return;

    setLoading(true);
    try {
      console.log('Submitting setup data:', formData);
      const response = await api.post('/api/setup/complete', formData);
      
      toast.success('Hotel setup completed successfully!');
      
      // Store token
      if (response.data.data.token) {
        localStorage.setItem('token', response.data.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.data.manager));
        localStorage.setItem('userType', 'Manager');
      }
      
      // Call the callback to redirect to main app
      if (onSetupComplete) {
        onSetupComplete(response.data.data);
      }
      
    } catch (error) {
      console.error('Setup error:', error);
      console.error('Error response:', error.response?.data);
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.errors?.join(', ') ||
                          'Failed to complete setup';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Business color="primary" /> Hotel Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Hotel Name"
                required
                value={formData.hotelName}
                onChange={handleChange('hotelName')}
                error={!!errors.hotelName}
                helperText={errors.hotelName}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Brand Name (Optional)"
                value={formData.brandName}
                onChange={handleChange('brandName')}
                helperText="Leave blank if same as hotel name"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Hotel Email"
                required
                type="email"
                value={formData.hotelEmail}
                onChange={handleChange('hotelEmail')}
                error={!!errors.hotelEmail}
                helperText={errors.hotelEmail}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Hotel Phone"
                required
                value={formData.hotelPhone}
                onChange={handleChange('hotelPhone')}
                error={!!errors.hotelPhone}
                helperText={errors.hotelPhone}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Website (Optional)"
                value={formData.website}
                onChange={handleChange('website')}
                placeholder="https://yourhotel.com"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Star Rating</InputLabel>
                <Select
                  value={formData.starRating}
                  onChange={handleChange('starRating')}
                  label="Star Rating"
                >
                  {[1, 2, 3, 4, 5].map(rating => (
                    <MenuItem key={rating} value={rating}>
                      {'⭐'.repeat(rating)} ({rating} Star)
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Total Rooms"
                type="number"
                value={formData.totalRooms}
                onChange={handleChange('totalRooms')}
                inputProps={{ min: 0 }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Total Floors"
                type="number"
                value={formData.totalFloors}
                onChange={handleChange('totalFloors')}
                inputProps={{ min: 1 }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description (Optional)"
                multiline
                rows={3}
                value={formData.description}
                onChange={handleChange('description')}
                placeholder="Brief description of your hotel..."
              />
            </Grid>
          </Grid>
        );

      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LocationOn color="primary" /> Address & Contact
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Street Address"
                required
                value={formData.street}
                onChange={handleChange('street')}
                error={!!errors.street}
                helperText={errors.street}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="City"
                required
                value={formData.city}
                onChange={handleChange('city')}
                error={!!errors.city}
                helperText={errors.city}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="State/Province"
                required
                value={formData.state}
                onChange={handleChange('state')}
                error={!!errors.state}
                helperText={errors.state}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Country"
                required
                value={formData.country}
                onChange={handleChange('country')}
                error={!!errors.country}
                helperText={errors.country}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Zip/Postal Code"
                required
                value={formData.zipCode}
                onChange={handleChange('zipCode')}
                error={!!errors.zipCode}
                helperText={errors.zipCode}
              />
            </Grid>
          </Grid>
        );

      case 2:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Person color="primary" /> First Manager Account
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Alert severity="info" sx={{ mb: 2 }}>
                This will be your primary administrator account with full access to all features.
              </Alert>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Manager Name"
                required
                value={formData.managerName}
                onChange={handleChange('managerName')}
                error={!!errors.managerName}
                helperText={errors.managerName}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Manager Phone"
                value={formData.managerPhone}
                onChange={handleChange('managerPhone')}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Manager Email"
                required
                type="email"
                value={formData.managerEmail}
                onChange={handleChange('managerEmail')}
                error={!!errors.managerEmail}
                helperText={errors.managerEmail || 'This will be used for login'}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Password"
                required
                type={showPassword ? 'text' : 'password'}
                value={formData.managerPassword}
                onChange={handleChange('managerPassword')}
                error={!!errors.managerPassword}
                helperText={errors.managerPassword || 'Minimum 8 characters'}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Confirm Password"
                required
                type={showPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={handleChange('confirmPassword')}
                error={!!errors.confirmPassword}
                helperText={errors.confirmPassword}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Department"
                value={formData.department}
                onChange={handleChange('department')}
                disabled
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Access Level"
                value={formData.accessLevel}
                onChange={handleChange('accessLevel')}
                disabled
              />
            </Grid>
          </Grid>
        );

      case 3:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Settings color="primary" /> Hotel Settings
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>
            
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Amenities</InputLabel>
                <Select
                  multiple
                  value={formData.amenities}
                  onChange={handleAmenitiesChange}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => (
                        <Chip key={value} label={value} size="small" />
                      ))}
                    </Box>
                  )}
                >
                  {amenitiesList.map((amenity) => (
                    <MenuItem key={amenity} value={amenity}>
                      {amenity}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Check-in Time"
                type="time"
                value={formData.checkInTime}
                onChange={handleChange('checkInTime')}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Check-out Time"
                type="time"
                value={formData.checkOutTime}
                onChange={handleChange('checkOutTime')}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Currency</InputLabel>
                <Select
                  value={formData.currency}
                  onChange={handleChange('currency')}
                  label="Currency"
                >
                  {currencies.map((currency) => (
                    <MenuItem key={currency.value} value={currency.value}>
                      {currency.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Timezone"
                value={formData.timezone}
                onChange={handleChange('timezone')}
                placeholder="e.g., Asia/Colombo, America/New_York"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Tax Rate (%)"
                type="number"
                value={formData.taxRate}
                onChange={handleChange('taxRate')}
                inputProps={{ min: 0, max: 100, step: 0.1 }}
              />
            </Grid>

            <Grid item xs={12}>
              <Card sx={{ bgcolor: 'success.light', color: 'success.dark' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <CheckCircle /> Ready to Complete Setup
                  </Typography>
                  <Typography variant="body2">
                    Review your information and click "Complete Setup" to create your hotel profile and administrator account.
                    You'll be automatically logged in after setup is complete.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        );

      default:
        return 'Unknown step';
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: 4
      }}
    >
      <Container maxWidth="md">
        <Paper elevation={10} sx={{ p: 4 }}>
          {/* Header */}
          <Box textAlign="center" mb={4}>
            <Typography variant="h3" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
              🏨 Hotel Setup Wizard
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Welcome! Let's set up your hotel management system
            </Typography>
          </Box>

          {/* Stepper */}
          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {loading && <LinearProgress sx={{ mb: 2 }} />}

          {/* Step Content */}
          <Box sx={{ mb: 4 }}>
            {renderStepContent(activeStep)}
          </Box>

          {/* Navigation Buttons */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              disabled={activeStep === 0 || loading}
              onClick={handleBack}
              startIcon={<ArrowBack />}
            >
              Back
            </Button>
            
            <Box sx={{ display: 'flex', gap: 2 }}>
              {activeStep === steps.length - 1 ? (
                <Button
                  variant="contained"
                  color="success"
                  size="large"
                  onClick={handleSubmit}
                  disabled={loading}
                  startIcon={<CheckCircle />}
                >
                  {loading ? 'Setting Up...' : 'Complete Setup'}
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={handleNext}
                  endIcon={<ArrowForward />}
                >
                  Next
                </Button>
              )}
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default InitialSetup;
