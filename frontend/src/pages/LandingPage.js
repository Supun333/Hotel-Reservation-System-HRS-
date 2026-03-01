import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Button,
  Box,
  Grid,
  Paper,
  AppBar,
  Toolbar
} from '@mui/material';
import {
  Hotel as HotelIcon,
  Business as BusinessIcon,
  Person as PersonIcon,
  Group as GroupIcon
} from '@mui/icons-material';

const LandingPage = () => {
  const navigate = useNavigate();

  const userTypes = [
    // {
    //   type: 'customer',
    //   title: 'Guest Portal',
    //   description: 'Book rooms, manage reservations, and access your booking history',
    //   icon: <PersonIcon sx={{ fontSize: 60 }} />
    // },
    {
      type: 'travel-company',
      title: 'Travel Company Portal',
      description: 'Manage bulk bookings, track commissions, and handle client reservations',
      icon: <BusinessIcon sx={{ fontSize: 60 }} />
    },
    {
      type: 'clerk',
      title: 'Staff Portal',
      description: 'Handle check-ins, room assignments, and customer service',
      icon: <GroupIcon sx={{ fontSize: 60 }} />
    },
    {
      type: 'manager',
      title: 'Management Portal',
      description: 'Access reports, analytics, and oversee hotel operations',
      icon: <HotelIcon sx={{ fontSize: 60 }} />
    }
  ];

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <HotelIcon sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Hotel Management System
          </Typography>
          <Button color="inherit" component={Link} to="/login">
            Login
          </Button>
          <Button color="inherit" component={Link} to="/register">
            Register
          </Button>
        </Toolbar>
      </AppBar>
      
      <Container maxWidth="lg">
        <Box sx={{ my: 8 }}>
          <Typography variant="h2" component="h1" gutterBottom align="center">
            Welcome to HMS
          </Typography>
          <Typography variant="h5" component="h2" gutterBottom align="center" color="text.secondary">
            Your Complete Hotel Management Solution
          </Typography>
          
          <Box sx={{ mt: 6, mb: 4 }}>
            <Typography variant="h4" component="h3" gutterBottom align="center">
              Choose Your Portal
            </Typography>
          </Box>
          
          <Grid container spacing={4}>
            {userTypes.map((userType) => (
              <Grid item xs={12} sm={6} md={3} key={userType.type}>
                <Paper
                  elevation={3}
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'transform 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      cursor: 'pointer'
                    }
                  }}
                  onClick={() => navigate('/login')}
                >
                  <Box sx={{ mb: 2, color: 'primary.main' }}>
                    {userType.icon}
                  </Box>
                  <Typography variant="h6" component="h4" gutterBottom>
                    {userType.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
                    {userType.description}
                  </Typography>
                  <Button 
                    variant="contained" 
                    sx={{ mt: 2 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate('/login');
                    }}
                  >
                    Access Portal
                  </Button>
                </Paper>
              </Grid>
            ))}
          </Grid>
          
          <Box sx={{ mt: 8, textAlign: 'center' }}>
            <Typography variant="h5" component="h3" gutterBottom>
              Features
            </Typography>
            <Grid container spacing={4} sx={{ mt: 2 }}>
              <Grid item xs={12} md={4}>
                <Typography variant="h6" gutterBottom>
                  Room Management
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Comprehensive room booking, availability tracking, and maintenance management
                </Typography>
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography variant="h6" gutterBottom>
                  Billing & Payments
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Integrated payment processing, invoicing, and financial reporting
                </Typography>
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography variant="h6" gutterBottom>
                  Analytics & Reports
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Real-time analytics, occupancy reports, and business intelligence
                </Typography>
              </Grid>
            </Grid>
          </Box>
        </Box>
      </Container>
    </>
  );
};

export default LandingPage;