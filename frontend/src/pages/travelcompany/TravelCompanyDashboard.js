import React from 'react';
import { Box, Typography } from '@mui/material';
import PortalLayout from '../../components/PortalLayout';

const TravelCompanyDashboard = () => {
  return (
    <PortalLayout 
      title="Travel Company Portal" 
      breadcrumbs={[{ label: 'Dashboard', path: '/travel-company' }]}
    >
      <Box sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          Travel Company Dashboard
        </Typography>
        <Typography variant="body1">
          Welcome to the Travel Company Portal. This dashboard provides 
          comprehensive tools for managing reservations, clients, and commissions.
        </Typography>
      </Box>
    </PortalLayout>
  );
};

export default TravelCompanyDashboard;