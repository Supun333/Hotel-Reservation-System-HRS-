import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText
} from '@mui/material';
import {
  Edit as EditIcon,
  Cancel as CancelIcon,
  Visibility as ViewIcon
} from '@mui/icons-material';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../../contexts/AuthContext';
import { useCurrency } from '../../contexts/CurrencyContext';

const MyReservations = () => {
  const { user } = useAuth();
  const { format: formatCurrency } = useCurrency();
  const [reservations, setReservations] = useState([]);
  const [filteredReservations, setFilteredReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [detailsDialog, setDetailsDialog] = useState(false);
  const [cancelDialog, setCancelDialog] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [cancelReason, setCancelReason] = useState('');

  const statusFilters = ['all', 'confirmed', 'checked-in', 'checked-out', 'cancelled'];

  useEffect(() => {
    fetchReservations();
  }, []);

  useEffect(() => {
    filterReservations();
  }, [reservations, activeTab]);

  const fetchReservations = async () => {
    try {
      const response = await axios.get(`/api/customers/${user._id}/reservations`);
      setReservations(response.data.data);
    } catch (error) {
      toast.error('Error fetching reservations');
      console.error('Fetch reservations error:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterReservations = () => {
    const filter = statusFilters[activeTab];
    if (filter === 'all') {
      setFilteredReservations(reservations);
    } else {
      setFilteredReservations(reservations.filter(res => res.status === filter));
    }
  };

  const handleCancelReservation = async () => {
    try {
      await axios.put(`/api/reservations/${selectedReservation._id}/cancel`, {
        cancellationReason: cancelReason
      });
      
      toast.success('Reservation cancelled successfully');
      setCancelDialog(false);
      setCancelReason('');
      setSelectedReservation(null);
      fetchReservations();
    } catch (error) {
      toast.error('Error cancelling reservation');
      console.error('Cancel reservation error:', error);
    }
  };

  const getStatusColor = (status) => {
    const colorMap = {
      'confirmed': 'success',
      'checked-in': 'info',
      'checked-out': 'default',
      'cancelled': 'error'
    };
    return colorMap[status] || 'default';
  };

  const canCancelReservation = (reservation) => {
    return reservation.status === 'confirmed' && 
           new Date(reservation.checkInDate) > new Date();
  };

  const calculateNights = (checkIn, checkOut) => {
    const timeDiff = new Date(checkOut).getTime() - new Date(checkIn).getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>Loading your reservations...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          My Reservations
        </Typography>
        <Typography variant="body2" color="text.secondary">
          View and manage your hotel bookings
        </Typography>
      </Box>
      
      {/* Status Filter Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs 
          value={activeTab} 
          onChange={(e, newValue) => setActiveTab(newValue)}
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label={`All (${reservations.length})`} />
          <Tab label={`Confirmed (${reservations.filter(r => r.status === 'confirmed').length})`} />
          <Tab label={`Checked In (${reservations.filter(r => r.status === 'checked-in').length})`} />
          <Tab label={`Checked Out (${reservations.filter(r => r.status === 'checked-out').length})`} />
          <Tab label={`Cancelled (${reservations.filter(r => r.status === 'cancelled').length})`} />
        </Tabs>
      </Box>
      
      {filteredReservations.length === 0 ? (
        <Box 
          sx={{ 
            textAlign: 'center', 
            py: 8,
            px: 2,
            backgroundColor: 'background.paper',
            borderRadius: 2,
            border: '1px dashed',
            borderColor: 'divider'
          }}
        >
          <Typography variant="h6" gutterBottom color="text.secondary">
            {activeTab === 0 
              ? "No reservations yet" 
              : `No ${statusFilters[activeTab]} reservations`}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {activeTab === 0 
              ? "Start by booking your perfect room!" 
              : `You don't have any ${statusFilters[activeTab]} reservations at the moment.`}
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredReservations.map((reservation) => (
            <Grid item xs={12} md={6} lg={4} key={reservation._id}>
              <Card 
                sx={{ 
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 4
                  }
                }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Box>
                      <Typography variant="h6" component="div">
                        Room {reservation.roomNumber || 'TBD'}
                      </Typography>
                      {reservation.roomType && (
                        <Typography variant="body2" color="text.secondary">
                          {reservation.roomType}
                        </Typography>
                      )}
                    </Box>
                    <Chip 
                      label={reservation.status.replace('-', ' ').toUpperCase()} 
                      color={getStatusColor(reservation.status)}
                      size="small"
                    />
                  </Box>
                  
                  <Box sx={{ mb: 2, p: 1.5, backgroundColor: 'action.hover', borderRadius: 1 }}>
                    <Grid container spacing={1}>
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Check-in
                        </Typography>
                        <Typography variant="body2" fontWeight="medium">
                          {new Date(reservation.checkInDate).toLocaleDateString()}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Check-out
                        </Typography>
                        <Typography variant="body2" fontWeight="medium">
                          {new Date(reservation.checkOutDate).toLocaleDateString()}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Box>
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Guests
                    </Typography>
                    <Typography variant="body2" fontWeight="medium">
                      {reservation.numberOfGuests}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Nights
                    </Typography>
                    <Typography variant="body2" fontWeight="medium">
                      {calculateNights(reservation.checkInDate, reservation.checkOutDate)}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                      <Typography variant="body2" color="text.secondary">
                        Total Amount
                      </Typography>
                      <Typography variant="h6" color="primary">
                        {reservation.totalAmount ? formatCurrency(reservation.totalAmount) : 'TBD'}
                      </Typography>
                    </Box>
                    
                    <Box display="flex" gap={1}>
                      <Button
                        fullWidth
                        size="small"
                        variant="outlined"
                        startIcon={<ViewIcon />}
                        onClick={() => {
                          setSelectedReservation(reservation);
                          setDetailsDialog(true);
                        }}
                      >
                        Details
                      </Button>
                      
                      {canCancelReservation(reservation) && (
                        <Button
                          fullWidth
                          size="small"
                          color="error"
                          variant="outlined"
                          startIcon={<CancelIcon />}
                          onClick={() => {
                            setSelectedReservation(reservation);
                            setCancelDialog(true);
                          }}
                        >
                          Cancel
                        </Button>
                      )}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
      
      {/* Reservation Details Dialog */}
      <Dialog open={detailsDialog} onClose={() => setDetailsDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box>
            <Typography variant="h5">Reservation Details</Typography>
            <Typography variant="body2" color="text.secondary">
              Booking ID: {selectedReservation?._id}
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          {selectedReservation && (
            <Box>
              <Grid container spacing={3}>
                {/* Room Information */}
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" gutterBottom color="primary">
                        Room Information
                      </Typography>
                      <List dense>
                        <ListItem>
                          <ListItemText
                            primary="Room Number"
                            secondary={selectedReservation.roomNumber || 'To be assigned'}
                          />
                        </ListItem>
                        {selectedReservation.roomType && (
                          <ListItem>
                            <ListItemText
                              primary="Room Type"
                              secondary={selectedReservation.roomType}
                            />
                          </ListItem>
                        )}
                        <ListItem>
                          <ListItemText
                            primary="Number of Guests"
                            secondary={selectedReservation.numberOfGuests}
                          />
                        </ListItem>
                      </List>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Stay Details */}
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" gutterBottom color="primary">
                        Stay Details
                      </Typography>
                      <List dense>
                        <ListItem>
                          <ListItemText
                            primary="Check-in Date"
                            secondary={new Date(selectedReservation.checkInDate).toLocaleDateString('en-US', { 
                              weekday: 'long', 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric' 
                            })}
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemText
                            primary="Check-out Date"
                            secondary={new Date(selectedReservation.checkOutDate).toLocaleDateString('en-US', { 
                              weekday: 'long', 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric' 
                            })}
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemText
                            primary="Duration"
                            secondary={`${calculateNights(selectedReservation.checkInDate, selectedReservation.checkOutDate)} night(s)`}
                          />
                        </ListItem>
                      </List>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Status & Payment */}
                <Grid item xs={12}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" gutterBottom color="primary">
                        Status & Payment
                      </Typography>
                      <List dense>
                        <ListItem>
                          <ListItemText
                            primary="Status"
                            secondary={
                              <Chip 
                                label={selectedReservation.status.replace('-', ' ').toUpperCase()} 
                                color={getStatusColor(selectedReservation.status)} 
                                size="small"
                                sx={{ mt: 0.5 }}
                              />
                            }
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemText
                            primary="Total Amount"
                            secondary={
                              <Typography variant="h6" color="primary" sx={{ mt: 0.5 }}>
                                {selectedReservation.totalAmount ? formatCurrency(selectedReservation.totalAmount) : 'TBD'}
                              </Typography>
                            }
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemText
                            primary="Booked On"
                            secondary={new Date(selectedReservation.createdAt).toLocaleString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          />
                        </ListItem>
                      </List>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Special Requests */}
                {selectedReservation.specialRequests && (
                  <Grid item xs={12}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="h6" gutterBottom color="primary">
                          Special Requests
                        </Typography>
                        <Typography variant="body2" sx={{ mt: 1, p: 2, backgroundColor: 'action.hover', borderRadius: 1 }}>
                          {selectedReservation.specialRequests}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                )}

                {/* Cancellation Info */}
                {selectedReservation.status === 'cancelled' && selectedReservation.cancellationReason && (
                  <Grid item xs={12}>
                    <Card variant="outlined" sx={{ borderColor: 'error.main' }}>
                      <CardContent>
                        <Typography variant="h6" gutterBottom color="error">
                          Cancellation Information
                        </Typography>
                        <Typography variant="body2" sx={{ mt: 1, p: 2, backgroundColor: 'error.lighter', borderRadius: 1 }}>
                          {selectedReservation.cancellationReason}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                )}
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsDialog(false)} variant="contained">
            Close
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Cancel Reservation Dialog */}
      <Dialog open={cancelDialog} onClose={() => setCancelDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <CancelIcon color="error" />
            <Typography variant="h6">Cancel Reservation</Typography>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ mb: 2, p: 2, backgroundColor: 'warning.lighter', borderRadius: 1, border: '1px solid', borderColor: 'warning.main' }}>
            <Typography variant="body2" fontWeight="medium" gutterBottom>
              ⚠️ Important Notice
            </Typography>
            <Typography variant="body2" color="text.secondary">
              This action cannot be undone. Please review the cancellation policy before proceeding.
            </Typography>
          </Box>

          {selectedReservation && (
            <Box sx={{ mb: 3, p: 2, backgroundColor: 'action.hover', borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                Reservation Details
              </Typography>
              <Box display="flex" justifyContent="space-between" sx={{ mt: 1 }}>
                <Typography variant="body2" color="text.secondary">Room:</Typography>
                <Typography variant="body2" fontWeight="medium">
                  {selectedReservation.roomNumber || 'TBD'}
                </Typography>
              </Box>
              <Box display="flex" justifyContent="space-between" sx={{ mt: 0.5 }}>
                <Typography variant="body2" color="text.secondary">Check-in:</Typography>
                <Typography variant="body2" fontWeight="medium">
                  {new Date(selectedReservation.checkInDate).toLocaleDateString()}
                </Typography>
              </Box>
              <Box display="flex" justifyContent="space-between" sx={{ mt: 0.5 }}>
                <Typography variant="body2" color="text.secondary">Check-out:</Typography>
                <Typography variant="body2" fontWeight="medium">
                  {new Date(selectedReservation.checkOutDate).toLocaleDateString()}
                </Typography>
              </Box>
              <Box display="flex" justifyContent="space-between" sx={{ mt: 0.5 }}>
                <Typography variant="body2" color="text.secondary">Amount:</Typography>
                <Typography variant="body2" fontWeight="medium" color="primary">
                  {selectedReservation.totalAmount ? formatCurrency(selectedReservation.totalAmount) : 'TBD'}
                </Typography>
              </Box>
            </Box>
          )}
          
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Reason for Cancellation (Optional)"
            placeholder="Please let us know why you're cancelling..."
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            variant="outlined"
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => {
            setCancelDialog(false);
            setCancelReason('');
          }} variant="outlined">
            Keep Reservation
          </Button>
          <Button 
            onClick={handleCancelReservation} 
            color="error" 
            variant="contained"
            startIcon={<CancelIcon />}
          >
            Confirm Cancellation
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MyReservations;