import React from 'react';
import { Box, Container, Typography } from '@mui/material';
import { LocationOn } from '@mui/icons-material';

const NearbyAttractionsTest = () => {
  console.log('NearbyAttractionsTest component rendered!');
  
  return (
    <Box sx={{ py: 8, bgcolor: '#ffeb3b', minHeight: '400px' }}>
      <Container maxWidth="lg">
        <Box sx={{ textAlign: 'center' }}>
          <LocationOn sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
          <Typography variant="h2" sx={{ fontWeight: 700, mb: 2, color: 'error.main' }}>
            🗺️ TEST: Nearby Attractions Component
          </Typography>
          <Typography variant="h5" sx={{ mb: 3 }}>
            If you can see this yellow box, the component is working!
          </Typography>
          <Typography variant="body1" sx={{ maxWidth: 600, mx: 'auto' }}>
            This is a test version to verify the component renders correctly.
            The full version with Google Maps will replace this.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default NearbyAttractionsTest;
