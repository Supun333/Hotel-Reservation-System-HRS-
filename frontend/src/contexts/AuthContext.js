import React, { createContext, useContext, useReducer, useEffect } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext();

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
      localStorage.setItem('token', action.payload.token);
      localStorage.setItem('user', JSON.stringify(action.payload.user));
      localStorage.setItem('loginTime', new Date().toISOString());
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        loading: false,
        error: null
      };
    case 'LOGOUT':
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('loginTime');
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: null
      };
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload
      };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        loading: false
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null
      };
    case 'TOKEN_REFRESH':
      localStorage.setItem('token', action.payload.token);
      return {
        ...state,
        token: action.payload.token
      };
    default:
      return state;
  }
};

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: true, // Start with loading true for initial token check
  error: null
};

// Helper function to check if token is valid and not expired
const isTokenValid = (token) => {
  try {
    if (!token) return false;
    
    const decoded = jwtDecode(token);
    const currentTime = Date.now() / 1000;
    
    // Check if token is expired (with 5 minute buffer)
    return decoded.exp > currentTime + 300;
  } catch (error) {
    console.error('Token validation error:', error);
    return false;
  }
};

// Helper function to check if user has manager access
const hasManagerAccess = (user) => {
  return user?.userType === 'manager' || user?.role === 'Manager' || user?.userType === 'Manager';
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        dispatch({ type: 'SET_LOADING', payload: true });
        
        const token = localStorage.getItem('token');
        const user = localStorage.getItem('user');
        const loginTime = localStorage.getItem('loginTime');
        
        if (token && user && isTokenValid(token)) {
          const parsedUser = JSON.parse(user);
          
          // Ensure userType exists and normalize it
          let userType = parsedUser.userType || parsedUser.role;
          if (!userType) {
            // Try to extract from token if available
            try {
              const decoded = jwtDecode(token);
              userType = decoded.userType || decoded.role || 'customer';
            } catch (err) {
              console.error('Could not decode token:', err);
              userType = 'customer';
            }
          }
          
          // Normalize userType to frontend format
          const normalizedUserType = {
            'Customer': 'customer',
            'TravelCompany': 'travel-company', 
            'Clerk': 'clerk',
            'Manager': 'manager'
          }[userType] || userType.toLowerCase();
          
          const userWithType = {
            ...parsedUser,
            userType: normalizedUserType,
            isManager: hasManagerAccess({ ...parsedUser, userType: normalizedUserType })
          };
          
          // Set axios default header
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          
          dispatch({
            type: 'LOGIN_SUCCESS',
            payload: {
              token,
              user: userWithType
            }
          });
          
          console.log('Auth initialized successfully for user:', userWithType.name, 'Type:', normalizedUserType);
        } else {
          // Invalid or expired token, clear storage
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          localStorage.removeItem('loginTime');
          dispatch({ type: 'SET_LOADING', payload: false });
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        // Clear potentially corrupted data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('loginTime');
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };
    
    initializeAuth();
  }, []);

  const login = async (email, password, userType) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });
      
      // Convert userType to backend format
      const backendUserType = {
        'customer': 'Customer',
        'travel-company': 'TravelCompany',
        'clerk': 'Clerk',
        'manager': 'Manager'
      }[userType] || 'Customer';
      
      console.log('Attempting login for:', email, 'as', backendUserType);
      
      const response = await axios.post('/api/auth/login', {
        email,
        password,
        userType: backendUserType
      });
      
      const { token, user, userType: responseUserType } = response.data.data;
      
      // Validate token
      if (!isTokenValid(token)) {
        throw new Error('Received invalid token from server');
      }
      
      // Convert backend userType to frontend format and add to user object
      const frontendUserType = {
        'Customer': 'customer',
        'TravelCompany': 'travel-company',
        'Clerk': 'clerk',
        'Manager': 'manager'
      }[responseUserType] || responseUserType?.toLowerCase() || 'customer';
      
      // Add userType and manager flag to user object
      const userWithType = {
        ...user,
        userType: frontendUserType,
        isManager: hasManagerAccess({ ...user, userType: frontendUserType }),
        loginTime: new Date().toISOString()
      };
      
      // Set axios default header
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: { token, user: userWithType }
      });
      
      console.log('Login successful for:', userWithType.name, 'Type:', frontendUserType, 'Manager:', userWithType.isManager);
      
      return { success: true, user: userWithType };
    } catch (error) {
      console.error('Login error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Login failed';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      return { success: false, message: errorMessage };
    }
  };

  const register = async (userData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      // Determine the correct endpoint based on user type
      let endpoint = '/api/auth/register';
      switch (userData.userType) {
        case 'customer':
          endpoint = '/api/auth/register/customer';
          break;
        case 'travel-company':
          endpoint = '/api/auth/register/travel-company';
          break;
        case 'clerk':
          endpoint = '/api/auth/register/clerk';
          break;
        case 'manager':
          endpoint = '/api/auth/register/manager';
          break;
        default:
          endpoint = '/api/auth/register/customer'; // fallback to customer
      }
      
      const response = await axios.post(endpoint, userData);
      
      const { token, user, userType } = response.data.data;
      
      // Convert backend userType to frontend format and add to user object
      const frontendUserType = {
        'Customer': 'customer',
        'TravelCompany': 'travel-company',
        'Clerk': 'clerk',
        'Manager': 'manager'
      }[userType] || 'customer';
      
      // Add userType to user object
      const userWithType = {
        ...user,
        userType: frontendUserType
      };
      
      // Set axios default header
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: { token, user: userWithType }
      });
      
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Registration failed';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      return { success: false, message: errorMessage };
    }
  };

  // Token refresh functionality
  const refreshToken = async () => {
    try {
      const currentToken = localStorage.getItem('token');
      if (!currentToken || !isTokenValid(currentToken)) {
        logout();
        return;
      }
      
      const response = await axios.post('/api/auth/refresh', {}, {
        headers: { Authorization: `Bearer ${currentToken}` }
      });
      
      const { token: newToken } = response.data.data;
      
      if (isTokenValid(newToken)) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
        dispatch({ type: 'TOKEN_REFRESH', payload: { token: newToken } });
        console.log('Token refreshed successfully');
      }
    } catch (error) {
      console.error('Token refresh failed:', error);
      // If refresh fails, logout the user
      logout();
    }
  };
  
  const logout = () => {
    console.log('Logging out user');
    delete axios.defaults.headers.common['Authorization'];
    dispatch({ type: 'LOGOUT' });
  };
  
  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const value = {
    ...state,
    login,
    register,
    logout,
    refreshToken,
    clearError,
    isManager: state.user?.isManager || false,
    hasManagerAccess: () => hasManagerAccess(state.user)
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};