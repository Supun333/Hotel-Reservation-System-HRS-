import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box } from '@mui/material';
import PortalLayout from '../../components/PortalLayout';
import MyReservations from '../../components/customer/MyReservations';

const CustomerDashboard = () => {
  return (
    <Routes>
      {/* Guest Portal Routes with Navigation */}
      <Route
        path="/"
        element={
          <PortalLayout 
            title="Reservations From The Web" 
            subtitle="View and manage bookings"
          >
            <MyReservations />
          </PortalLayout>
        }
      />
      
      {/* Fallback to landing page */}
      <Route path="*" element={<Navigate to="/customer" replace />} />
    </Routes>
  );
};

export default CustomerDashboard;