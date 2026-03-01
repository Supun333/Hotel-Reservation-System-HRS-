import { useEffect, useState } from 'react';
import { Box, Paper, Typography, Button, Chip } from '@mui/material';
import { Refresh, CheckCircle, Error } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

const SessionDebug = () => {
  const { user, isAuthenticated } = useAuth();
  const [localStorageData, setLocalStorageData] = useState(null);
  const [syncStatus, setSyncStatus] = useState('checking');

  const checkSync = () => {
    try {
      const stored = localStorage.getItem('hotelUser');
      if (stored) {
        const parsedStored = JSON.parse(stored);
        setLocalStorageData(parsedStored);

        // Check if context user matches localStorage user
        if (user && parsedStored) {
          const isSync = user._id === parsedStored._id && 
                        user.email === parsedStored.email &&
                        user.name === parsedStored.name;
          setSyncStatus(isSync ? 'synced' : 'out-of-sync');
        } else if (!user && !parsedStored) {
          setSyncStatus('synced');
        } else {
          setSyncStatus('out-of-sync');
        }
      } else {
        setLocalStorageData(null);
        setSyncStatus(user ? 'out-of-sync' : 'synced');
      }
    } catch (error) {
      console.error('Error checking sync:', error);
      setSyncStatus('error');
    }
  };

  useEffect(() => {
    checkSync();
  }, [user]);

  const handleRefresh = () => {
    checkSync();
  };

  const handleClearStorage = () => {
    localStorage.clear();
    sessionStorage.clear();
    window.location.reload();
  };

  return (
    <Box sx={{ p: 3, maxWidth: 900, mx: 'auto' }}>
      <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Session Debug Info
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={handleRefresh}
              size="small"
            >
              Refresh
            </Button>
            <Button
              variant="outlined"
              color="error"
              onClick={handleClearStorage}
              size="small"
            >
              Clear All Storage
            </Button>
          </Box>
        </Box>

        {/* Sync Status */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
            Sync Status
          </Typography>
          <Chip
            icon={syncStatus === 'synced' ? <CheckCircle /> : <Error />}
            label={syncStatus === 'synced' ? 'Context and localStorage are in sync' : 
                   syncStatus === 'out-of-sync' ? 'Out of Sync - Refresh Required!' : 
                   'Error checking sync'}
            color={syncStatus === 'synced' ? 'success' : 'error'}
            sx={{ fontWeight: 600 }}
          />
        </Box>

        {/* Authentication Status */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
            Authentication Status
          </Typography>
          <Chip
            label={isAuthenticated ? 'Authenticated' : 'Not Authenticated'}
            color={isAuthenticated ? 'success' : 'default'}
          />
        </Box>

        {/* Context User Data */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
            Context User (useAuth)
          </Typography>
          {user ? (
            <Box sx={{ bgcolor: 'grey.100', p: 2, borderRadius: 1 }}>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>ID:</strong> {user._id || 'N/A'}
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>Name:</strong> {user.name || 'N/A'}
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>Email:</strong> {user.email || 'N/A'}
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>Phone:</strong> {user.phone || 'N/A'}
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>User Type:</strong> {user.userType || 'N/A'}
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>Token:</strong> {user.token ? `${user.token.substring(0, 30)}...` : 'N/A'}
              </Typography>
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary">
              No user in context
            </Typography>
          )}
        </Box>

        {/* localStorage User Data */}
        <Box>
          <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
            localStorage User
          </Typography>
          {localStorageData ? (
            <Box sx={{ bgcolor: 'grey.100', p: 2, borderRadius: 1 }}>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>ID:</strong> {localStorageData._id || 'N/A'}
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>Name:</strong> {localStorageData.name || 'N/A'}
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>Email:</strong> {localStorageData.email || 'N/A'}
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>Phone:</strong> {localStorageData.phone || 'N/A'}
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>User Type:</strong> {localStorageData.userType || 'N/A'}
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>Token:</strong> {localStorageData.token ? `${localStorageData.token.substring(0, 30)}...` : 'N/A'}
              </Typography>
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary">
              No user in localStorage
            </Typography>
          )}
        </Box>

        {/* Comparison */}
        {user && localStorageData && (
          <Box sx={{ mt: 3, p: 2, bgcolor: syncStatus === 'synced' ? 'success.50' : 'error.50', borderRadius: 1 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
              Comparison:
            </Typography>
            <Typography variant="body2" sx={{ mb: 0.5 }}>
              ID Match: {user._id === localStorageData._id ? '✅' : '❌'}
            </Typography>
            <Typography variant="body2" sx={{ mb: 0.5 }}>
              Name Match: {user.name === localStorageData.name ? '✅' : '❌'}
            </Typography>
            <Typography variant="body2" sx={{ mb: 0.5 }}>
              Email Match: {user.email === localStorageData.email ? '✅' : '❌'}
            </Typography>
            <Typography variant="body2">
              Token Match: {user.token === localStorageData.token ? '✅' : '❌'}
            </Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default SessionDebug;
