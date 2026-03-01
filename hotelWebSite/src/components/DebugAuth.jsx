import { useEffect, useState } from 'react';
import { Box, Paper, Typography, Button } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';

const DebugAuth = () => {
  const { user, isAuthenticated } = useAuth();
  const [localStorageData, setLocalStorageData] = useState(null);

  const checkLocalStorage = () => {
    const stored = localStorage.getItem('hotelUser');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setLocalStorageData(parsed);
      } catch (error) {
        setLocalStorageData({ error: 'Failed to parse' });
      }
    } else {
      setLocalStorageData(null);
    }
  };

  useEffect(() => {
    checkLocalStorage();
  }, [user]);

  return (
    <Box sx={{ p: 3 }}>
      <Paper sx={{ p: 3, mb: 2 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Auth Debug Info</Typography>
        
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Is Authenticated: {isAuthenticated ? '✅ Yes' : '❌ No'}
        </Typography>

        <Typography variant="subtitle2" sx={{ mb: 2 }}>
          User in Context:
        </Typography>
        <pre style={{ 
          background: '#f5f5f5', 
          padding: '10px', 
          borderRadius: '4px', 
          overflow: 'auto',
          fontSize: '12px'
        }}>
          {JSON.stringify(user, null, 2)}
        </pre>

        <Typography variant="subtitle2" sx={{ mb: 2, mt: 2 }}>
          localStorage Data:
        </Typography>
        <pre style={{ 
          background: '#f5f5f5', 
          padding: '10px', 
          borderRadius: '4px', 
          overflow: 'auto',
          fontSize: '12px'
        }}>
          {JSON.stringify(localStorageData, null, 2)}
        </pre>

        <Typography variant="subtitle2" sx={{ mb: 1, mt: 2 }}>
          Token Present:
        </Typography>
        <Typography>
          In Context: {user?.token ? `✅ Yes (${user.token.substring(0, 20)}...)` : '❌ No'}
        </Typography>
        <Typography>
          In localStorage: {localStorageData?.token ? `✅ Yes (${localStorageData.token.substring(0, 20)}...)` : '❌ No'}
        </Typography>

        <Button 
          variant="outlined" 
          onClick={checkLocalStorage} 
          sx={{ mt: 2 }}
        >
          Refresh Check
        </Button>
      </Paper>
    </Box>
  );
};

export default DebugAuth;
