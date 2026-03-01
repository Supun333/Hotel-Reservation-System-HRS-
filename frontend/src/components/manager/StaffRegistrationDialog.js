import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Grid,
  Box
} from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'react-toastify';
import api from '../../utils/api';

const StaffRegistrationDialog = ({ open, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    userType: 'clerk',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    employeeId: '',
    department: '',
    position: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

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

    setLoading(true);

    try {
      // Combine firstName and lastName for backend
      const fullName = `${formData.firstName} ${formData.lastName}`.trim();

      const userData = {
        name: fullName,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        employeeDetails: {
          employeeID: formData.employeeId || 'EMP_' + Date.now(),
          department: formData.department || 'General',
          position: formData.position || (formData.userType === 'manager' ? 'Manager' : 'Clerk'),
          hireDate: new Date()
        }
      };

      if (formData.userType === 'clerk') {
        userData.workSchedule = {
          shift: 'Morning',
          workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          startTime: '09:00',
          endTime: '17:00'
        };
        userData.permissions = ['check-in', 'check-out', 'room-assignment'];
      } else {
        userData.managementLevel = 'Junior';
        userData.permissions = ['financial-reports', 'billing', 'analytics'];
      }

      // Determine the correct endpoint
      const endpoint = formData.userType === 'manager' 
        ? '/api/auth/register/manager' 
        : '/api/auth/register/clerk';

      await api.post(endpoint, userData);
      
      toast.success(`${formData.userType} registered successfully!`);
      onSuccess();
      handleClose();
      
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Registration failed';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      userType: 'clerk',
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      phone: '',
      employeeId: '',
      department: '',
      position: ''
    });
    setError('');
    onClose();
  };

  // Only allow managers to access this component
  if (!user || user.userType !== 'Manager') {
    return null;
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>Register New Staff Member</DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        
        <Box component="form" onSubmit={handleSubmit}>
          <FormControl fullWidth margin="normal">
            <InputLabel>Staff Type</InputLabel>
            <Select
              name="userType"
              value={formData.userType}
              onChange={handleChange}
              label="Staff Type"
            >
              <MenuItem value="clerk">Clerk</MenuItem>
              <MenuItem value="manager">Manager</MenuItem>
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
            required
            fullWidth
            name="phone"
            label="Phone Number"
            value={formData.phone}
            onChange={handleChange}
          />
          
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                margin="normal"
                fullWidth
                name="employeeId"
                label="Employee ID (Optional)"
                value={formData.employeeId}
                onChange={handleChange}
                helperText="Leave blank to auto-generate"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                margin="normal"
                fullWidth
                name="department"
                label="Department"
                value={formData.department}
                onChange={handleChange}
                placeholder="e.g., Front Desk, Operations"
              />
            </Grid>
          </Grid>
          
          <TextField
            margin="normal"
            fullWidth
            name="position"
            label="Position/Title"
            value={formData.position}
            onChange={handleChange}
            placeholder="e.g., Senior Clerk, Assistant Manager"
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained"
          disabled={loading}
        >
          {loading ? <CircularProgress size={24} /> : 'Register Staff'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default StaffRegistrationDialog;