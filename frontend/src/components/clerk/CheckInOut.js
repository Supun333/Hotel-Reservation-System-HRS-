import React, { useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  ListItemSecondaryAction,
  Avatar,
  Chip,
  Divider,
  IconButton,
  Tooltip,
  Badge,
  Alert
} from '@mui/material';
import {
  Person,
  CheckCircle,
  ExitToApp,
  AccessTime,
  Phone,
  Email,
  CreditCard,
  Print,
  Assignment,
  Key
} from '@mui/icons-material';
import { format } from 'date-fns';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import { useCurrency } from '../../contexts/CurrencyContext';

const CheckInOut = ({ checkins = [], checkouts = [] }) => {
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [checkInDialog, setCheckInDialog] = useState(false);
  const [checkOutDialog, setCheckOutDialog] = useState(false);
  const [guestNotes, setGuestNotes] = useState('');
  const [additionalCharges, setAdditionalCharges] = useState('');
  const queryClient = useQueryClient();
  const { format: formatCurrency, currencySymbol } = useCurrency();

  // Ensure we always have arrays
  const safeCheckins = Array.isArray(checkins) ? checkins : [];
  const safeCheckouts = Array.isArray(checkouts) ? checkouts : [];

  const checkInMutation = useMutation({
    mutationFn: ({ reservationId, notes }) => 
      api.post(`/api/reservations/${reservationId}/check-in`, { notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todaysCheckins'] });
      queryClient.invalidateQueries({ queryKey: ['todaysCheckouts'] });
      queryClient.invalidateQueries({ queryKey: ['allRooms'] });
      queryClient.invalidateQueries({ queryKey: ['roomStatus'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardAnalytics'] });
      toast.success('Guest checked in successfully!');
      setCheckInDialog(false);
      setGuestNotes('');
      setSelectedReservation(null);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Check-in failed');
    }
  });

  const checkOutMutation = useMutation({
    mutationFn: ({ reservationId, notes }) => 
      api.post(`/api/reservations/${reservationId}/check-out`, { notes }),
    onSuccess: (response) => {
      const data = response.data;
      queryClient.invalidateQueries({ queryKey: ['todaysCheckins'] });
      queryClient.invalidateQueries({ queryKey: ['todaysCheckouts'] });
      queryClient.invalidateQueries({ queryKey: ['allRooms'] });
      queryClient.invalidateQueries({ queryKey: ['roomStatus'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardAnalytics'] });
      
      // Show detailed success message with charges
      let message = 'Guest checked out successfully!';
      if (data.additionalCharges > 0) {
        message += ` Late checkout charges: ${formatCurrency(data.additionalCharges)}`;
      }
      if (data.finalBalance > 0) {
        message += ` Final balance: ${formatCurrency(data.finalBalance)}`;
      }
      
      toast.success(message, { autoClose: 5000 });
      setCheckOutDialog(false);
      setAdditionalCharges('');
      setGuestNotes('');
      setSelectedReservation(null);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Check-out failed');
    }
  });

  const handleCheckIn = (reservation) => {
    setSelectedReservation(reservation);
    setCheckInDialog(true);
  };

  const handleCheckOut = (reservation) => {
    setSelectedReservation(reservation);
    setCheckOutDialog(true);
  };

  const executeCheckIn = () => {
    checkInMutation.mutate({
      reservationId: selectedReservation._id,
      notes: guestNotes
    });
  };

  const executeCheckOut = () => {
    checkOutMutation.mutate({
      reservationId: selectedReservation._id,
      notes: guestNotes
    });
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
      case 'pending':
        return 'primary';
      case 'checked in':
        return 'success';
      case 'checked out':
        return 'info';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Box>
      <Grid container spacing={3}>
        {/* Today's Check-ins */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Badge badgeContent={safeCheckins.length} color="primary">
                <CheckCircle color="primary" />
              </Badge>
              Today's Check-ins
            </Typography>
            
            {safeCheckins.length === 0 ? (
              <Alert severity="info">No check-ins scheduled for today</Alert>
            ) : (
              <List>
                {safeCheckins.map((reservation, index) => (
                  <React.Fragment key={reservation._id}>
                    <ListItem alignItems="flex-start">
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          <Person />
                        </Avatar>
                      </ListItemAvatar>
                      
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                              {reservation.customer?.name || 'Guest'}
                            </Typography>
                            <Chip 
                              label={reservation.status} 
                              color={getStatusColor(reservation.status)} 
                              size="small" 
                            />
                          </Box>
                        }
                        secondary={
                          <Box sx={{ mt: 1 }}>
                            <Typography variant="body2" color="text.secondary">
                              Room {reservation.room?.roomNumber} • {reservation.room?.roomType}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              <AccessTime sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
                              Expected: {reservation.dates?.checkInDate && format(new Date(reservation.dates.checkInDate), 'MMM dd, yyyy HH:mm')}
                            </Typography>
                            {reservation.customer?.phone && (
                              <Typography variant="body2" color="text.secondary">
                                <Phone sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
                                {reservation.customer.phone}
                              </Typography>
                            )}
                            <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                              Total: {formatCurrency(reservation.rateDetails?.totalAmount || reservation.totalAmount || 0)}
                            </Typography>
                          </Box>
                        }
                      />
                      
                      <ListItemSecondaryAction>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                          {(reservation.status === 'Confirmed' || reservation.status === 'Pending') && (
                            <Button
                              variant="contained"
                              size="small"
                              startIcon={<Key />}
                              onClick={() => handleCheckIn(reservation)}
                              sx={{ minWidth: 100 }}
                            >
                              Check In
                            </Button>
                          )}
                          
                          <Tooltip title="Print Details">
                            <IconButton size="small" color="info">
                              <Print />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </ListItemSecondaryAction>
                    </ListItem>
                    
                    {index < safeCheckins.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            )}
          </Paper>
        </Grid>

        {/* Today's Check-outs */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Badge badgeContent={safeCheckouts.length} color="secondary">
                <ExitToApp color="secondary" />
              </Badge>
              Today's Check-outs
            </Typography>
            
            {safeCheckouts.length === 0 ? (
              <Alert severity="info">No check-outs scheduled for today</Alert>
            ) : (
              <List>
                {safeCheckouts.map((reservation, index) => (
                  <React.Fragment key={reservation._id}>
                    <ListItem alignItems="flex-start">
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'secondary.main' }}>
                          <ExitToApp />
                        </Avatar>
                      </ListItemAvatar>
                      
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                              {reservation.customer?.name || 'Guest'}
                            </Typography>
                            <Chip 
                              label={reservation.status} 
                              color={getStatusColor(reservation.status)} 
                              size="small" 
                            />
                          </Box>
                        }
                        secondary={
                          <Box sx={{ mt: 1 }}>
                            <Typography variant="body2" color="text.secondary">
                              Room {reservation.room?.roomNumber} • {reservation.room?.roomType}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              <AccessTime sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
                              Expected: {reservation.dates?.checkOutDate && format(new Date(reservation.dates.checkOutDate), 'MMM dd, yyyy HH:mm')}
                            </Typography>
                            {reservation.customer?.phone && (
                              <Typography variant="body2" color="text.secondary">
                                <Phone sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
                                {reservation.customer.phone}
                              </Typography>
                            )}
                            <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                              Bill: {formatCurrency(reservation.rateDetails?.totalAmount || reservation.totalAmount || 0)}
                            </Typography>
                          </Box>
                        }
                      />
                      
                      <ListItemSecondaryAction>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                          {reservation.status === 'Checked In' && (
                            <Button
                              variant="contained"
                              color="secondary"
                              size="small"
                              startIcon={<ExitToApp />}
                              onClick={() => handleCheckOut(reservation)}
                              sx={{ minWidth: 100 }}
                            >
                              Check Out
                            </Button>
                          )}
                          
                          <Tooltip title="View Bill">
                            <IconButton size="small" color="info">
                              <CreditCard />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </ListItemSecondaryAction>
                    </ListItem>
                    
                    {index < safeCheckouts.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Check-in Dialog */}
      <Dialog open={checkInDialog} onClose={() => setCheckInDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Check-in: {selectedReservation?.customer?.name}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Room {selectedReservation?.room?.roomNumber} • {selectedReservation?.room?.roomType}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Dates: {selectedReservation?.dates?.checkInDate && format(new Date(selectedReservation.dates.checkInDate), 'MMM dd')} - 
              {selectedReservation?.dates?.checkOutDate && format(new Date(selectedReservation.dates.checkOutDate), 'MMM dd, yyyy')}
            </Typography>
          </Box>
          
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Check-in Notes (Optional)"
            value={guestNotes}
            onChange={(e) => setGuestNotes(e.target.value)}
            placeholder="Any special requests or notes..."
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCheckInDialog(false)}>Cancel</Button>
          <Button 
            onClick={executeCheckIn}
            variant="contained"
            disabled={checkInMutation.isLoading}
            startIcon={<Key />}
          >
            Complete Check-in
          </Button>
        </DialogActions>
      </Dialog>

      {/* Check-out Dialog */}
      <Dialog open={checkOutDialog} onClose={() => setCheckOutDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Check-out: {selectedReservation?.customer?.name}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Room {selectedReservation?.room?.roomNumber} • {selectedReservation?.room?.roomType}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Check-in: {selectedReservation?.dates?.actualCheckInDate && format(new Date(selectedReservation.dates.actualCheckInDate), 'MMM dd, yyyy')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Expected Check-out: {selectedReservation?.dates?.checkOutDate && format(new Date(selectedReservation.dates.checkOutDate), 'MMM dd, yyyy')}
            </Typography>
          </Box>

          {/* Billing Summary */}
          <Paper sx={{ p: 2, mb: 2, bgcolor: 'background.default' }}>
            <Typography variant="h6" gutterBottom>Billing Summary</Typography>
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2">
                Room Rate ({selectedReservation?.rateDetails?.numberOfNights} nights × {currencySymbol}{selectedReservation?.rateDetails?.roomRate})
              </Typography>
              <Typography variant="body2">
                {formatCurrency(selectedReservation?.rateDetails?.baseAmount || 0)}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Taxes ({((selectedReservation?.rateDetails?.taxes?.salesTax?.rate || 0) + 
                         (selectedReservation?.rateDetails?.taxes?.occupancyTax?.rate || 0) + 
                         (selectedReservation?.rateDetails?.taxes?.cityTax?.rate || 0)).toFixed(1)}%)
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {formatCurrency(((selectedReservation?.rateDetails?.taxes?.salesTax?.amount || 0) + 
                   (selectedReservation?.rateDetails?.taxes?.occupancyTax?.amount || 0) + 
                   (selectedReservation?.rateDetails?.taxes?.cityTax?.amount || 0)))}
              </Typography>
            </Box>

            {(selectedReservation?.rateDetails?.fees?.cleaningFee || 
              selectedReservation?.rateDetails?.fees?.serviceFee || 
              selectedReservation?.rateDetails?.fees?.resortFee) && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  Fees
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {formatCurrency((selectedReservation?.rateDetails?.fees?.cleaningFee || 0) + 
                     (selectedReservation?.rateDetails?.fees?.serviceFee || 0) + 
                     (selectedReservation?.rateDetails?.fees?.resortFee || 0) + 
                     (selectedReservation?.rateDetails?.fees?.parkingFee || 0) + 
                     (selectedReservation?.rateDetails?.fees?.petFee || 0))}
                </Typography>
              </Box>
            )}

            <Divider sx={{ my: 1 }} />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body1" fontWeight="bold">
                Total Amount
              </Typography>
              <Typography variant="body1" fontWeight="bold" color="primary.main">
                {formatCurrency(selectedReservation?.rateDetails?.totalAmount || selectedReservation?.totalAmount || 0)}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Paid
              </Typography>
              <Typography variant="body2" color="success.main">
                -${(selectedReservation?.paymentDetails?.totalPaid || selectedReservation?.paymentDetails?.depositPaid || 0).toFixed(2)}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="h6" color="error.main">
                Balance Due
              </Typography>
              <Typography variant="h6" color="error.main">
                ${(selectedReservation?.paymentDetails?.balanceAmount || 
                   (selectedReservation?.rateDetails?.totalAmount || 0) - 
                   (selectedReservation?.paymentDetails?.totalPaid || 0)).toFixed(2)}
              </Typography>
            </Box>

            <Alert severity="info" sx={{ mt: 2 }}>
              Late checkout charges will be added automatically if applicable
            </Alert>
          </Paper>
          
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Check-out Notes (Optional)"
            value={guestNotes}
            onChange={(e) => setGuestNotes(e.target.value)}
            placeholder="Room condition, damages, etc..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCheckOutDialog(false)}>Cancel</Button>
          <Button 
            onClick={executeCheckOut}
            variant="contained"
            color="secondary"
            disabled={checkOutMutation.isLoading}
            startIcon={<ExitToApp />}
          >
            Complete Check-out
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CheckInOut;