import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in from localStorage
    const storedUser = localStorage.getItem('hotelUser');
    console.log('AuthContext - Initializing, checking localStorage...');
    
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        console.log('AuthContext - Found stored user:', parsedUser.name, parsedUser._id);
        console.log('AuthContext - Token exists:', !!parsedUser.token);
        
        // Set user immediately to avoid UI flicker
        setUser(parsedUser);
        
        // Validate token on mount (async)
        validateSession(parsedUser.token);
      } catch (error) {
        console.error('AuthContext - Error parsing stored user:', error);
        // Clear corrupted data
        localStorage.removeItem('hotelUser');
        setUser(null);
      }
    } else {
      console.log('AuthContext - No stored user found');
      setUser(null);
    }
    setLoading(false);
  }, []);

  const validateSession = async (token) => {
    if (!token) {
      console.log('AuthContext - No token to validate');
      return;
    }
    
    try {
      console.log('AuthContext - Validating session...');
      // Try to fetch current user profile to validate token
      const response = await api.get('/api/auth/me');
      
      if (response.data.success) {
        // ✅ Backend returns { data: { user: {...}, userType: "..." } }
        // Extract the user object from the nested structure
        const serverData = response.data.data;
        const serverUser = serverData.user || serverData; // Handle both flat and nested
        
        console.log('AuthContext - Session valid for user:', serverUser.name, serverUser._id);
        
        // Update user with latest data from server, preserving the token
        const updatedUser = { 
          ...serverUser, 
          token,
          refreshToken: serverUser.refreshToken || token, // Keep refresh token if available
          userType: serverData.userType || serverUser.userType // Preserve userType
        };
        
        // Update both state and localStorage
        setUser(updatedUser);
        localStorage.setItem('hotelUser', JSON.stringify(updatedUser));
        console.log('AuthContext - Session updated with server data');
      }
    } catch (error) {
      console.error('AuthContext - Session validation failed:', error);
      if (error.response?.status === 401) {
        // Token is invalid, logout
        console.log('AuthContext - Token invalid (401), logging out');
        logout();
      }
    }
  };

  const login = (userData) => {
    console.log('AuthContext - Logging in user:', userData);
    console.log('AuthContext - User ID:', userData._id);
    console.log('AuthContext - Token:', userData.token?.substring(0, 20) + '...');
    
    // Clear any existing session data first
    localStorage.removeItem('hotelUser');
    localStorage.removeItem('hotelBookings');
    
    // Set new user data
    setUser(userData);
    localStorage.setItem('hotelUser', JSON.stringify(userData));
    
    console.log('AuthContext - New session saved for user:', userData.name);
    console.log('AuthContext - Saved to localStorage');
  };

  const signup = (userData) => {
    console.log('AuthContext - Signing up user:', userData);
    console.log('AuthContext - User ID:', userData._id);
    console.log('AuthContext - Token:', userData.token?.substring(0, 20) + '...');
    
    // Clear any existing session data first
    localStorage.removeItem('hotelUser');
    localStorage.removeItem('hotelBookings');
    
    // Set new user data
    setUser(userData);
    localStorage.setItem('hotelUser', JSON.stringify(userData));
    
    console.log('AuthContext - New session saved for user:', userData.name);
    console.log('AuthContext - Saved to localStorage');
  };

  const updateUser = (updatedData) => {
    const updatedUser = { ...user, ...updatedData };
    setUser(updatedUser);
    localStorage.setItem('hotelUser', JSON.stringify(updatedUser));
  };

  const logout = () => {
    console.log('AuthContext - Logging out user:', user?.name);
    
    // Clear state first
    setUser(null);
    
    // Clear all localStorage items
    localStorage.removeItem('hotelUser');
    localStorage.removeItem('hotelBookings');
    
    // Clear any other cached data
    sessionStorage.clear();
    
    // Clear any API headers that might have cached the token
    if (typeof window !== 'undefined') {
      // Force a small delay to ensure state is cleared
      setTimeout(() => {
        console.log('AuthContext - Session cleared, localStorage verified:', localStorage.getItem('hotelUser'));
      }, 100);
    }
    
    console.log('AuthContext - Session cleared');
  };

  const refreshUserProfile = async () => {
    try {
      const response = await api.get('/api/auth/me');
      if (response.data.success) {
        // ✅ Backend returns { data: { user: {...}, userType: "..." } }
        // Extract the user object from the nested structure
        const serverData = response.data.data;
        const serverUser = serverData.user || serverData; // Handle both flat and nested
        
        const updatedUser = { 
          ...serverUser, 
          token: user.token,
          userType: serverData.userType || serverUser.userType
        };
        
        setUser(updatedUser);
        localStorage.setItem('hotelUser', JSON.stringify(updatedUser));
        return updatedUser;
      }
    } catch (error) {
      console.error('Failed to refresh profile:', error);
      throw error;
    }
  };

  const value = {
    user,
    login,
    signup,
    logout,
    updateUser,
    refreshUserProfile,
    isAuthenticated: !!user,
    loading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
