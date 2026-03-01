import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline, Box, CircularProgress } from '@mui/material';
import { ToastContainer } from 'react-toastify';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './contexts/AuthContext';
import { CurrencyProvider } from './contexts/CurrencyContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import CustomerDashboard from './pages/customer/CustomerDashboard';
import ClerkDashboard from './pages/clerk/ClerkDashboard';
import ManagerDashboard from './pages/manager/ManagerDashboard';
import TravelCompanyDashboard from './pages/travelcompany/TravelCompanyDashboardImproved';
import LandingPage from './pages/LandingPage';
import Unauthorized from './pages/Unauthorized';
import InitialSetup from './pages/InitialSetup';
import api from './utils/api';
import './utils/axios';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
  typography: {
    fontFamily: 'Roboto, Arial, sans-serif',
  },
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  const [isSetupComplete, setIsSetupComplete] = useState(null); // null = checking, true = setup done, false = setup needed
  const [hotelInfo, setHotelInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkSetupStatus();
  }, []);

  const checkSetupStatus = async () => {
    try {
      const response = await api.get('/api/setup/status');
      setIsSetupComplete(response.data.isSetup);
      if (response.data.isSetup) {
        setHotelInfo(response.data.hotel);
        // Store hotel info in localStorage for app-wide access
        localStorage.setItem('hotelInfo', JSON.stringify(response.data.hotel));
      }
    } catch (error) {
      console.error('Error checking setup status:', error);
      // If error, assume setup is needed
      setIsSetupComplete(false);
    } finally {
      setLoading(false);
    }
  };

  const handleSetupComplete = (data) => {
    setIsSetupComplete(true);
    setHotelInfo({
      name: data.hotel.name,
      brandName: data.hotel.brandName,
      logo: data.hotel.logo
    });
    localStorage.setItem('hotelInfo', JSON.stringify({
      name: data.hotel.name,
      brandName: data.hotel.brandName,
      logo: data.hotel.logo
    }));
    // Reload to initialize the app properly
    window.location.href = '/manager';
  };

  // Show loading spinner while checking setup status
  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        }}
      >
        <CircularProgress size={60} sx={{ color: 'white' }} />
      </Box>
    );
  }

  // Show setup page if system is not set up
  if (isSetupComplete === false) {
    return (
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <InitialSetup onSetupComplete={handleSetupComplete} />
          <ToastContainer position="top-right" autoClose={3000} />
        </ThemeProvider>
      </QueryClientProvider>
    );
  }

  // Normal app routing if setup is complete
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <CurrencyProvider>
            <Router>
            <div className="App">
              <Routes>
                {/* Public Guest Portal Website */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/unauthorized" element={<Unauthorized />} />
                
                {/* Customer/Guest Portal Routes */}
                <Route 
                  path="/customer/*" 
                  element={
                    <ProtectedRoute portal="guest">
                      <CustomerDashboard />
                    </ProtectedRoute>
                  } 
                />
                
                {/* Clerk/Staff Portal Routes */}
                <Route 
                  path="/clerk/*" 
                  element={
                    <ProtectedRoute portal="clerk">
                      <ClerkDashboard />
                    </ProtectedRoute>
                  } 
                />
                
                {/* Manager Portal Routes */}
                <Route 
                  path="/manager/*" 
                  element={
                    <ProtectedRoute portal="manager">
                      <ManagerDashboard />
                    </ProtectedRoute>
                  } 
                />
                
                {/* Travel Company Portal Routes */}
                <Route 
                  path="/travel-company/*" 
                  element={
                    <ProtectedRoute portal="travel-company">
                      <TravelCompanyDashboard />
                    </ProtectedRoute>
                  } 
                />
              </Routes>
              
              <ToastContainer
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
              />
            </div>
          </Router>
        </CurrencyProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
