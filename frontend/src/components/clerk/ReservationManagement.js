import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  InputAdornment,
  Button,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  FormControl,
  InputLabel,
  Select,
  LinearProgress,
  Alert
} from '@mui/material';
import {
  Search,
  MoreVert,
  Visibility,
  Cancel,
  Add,
  ExitToApp,
  Receipt,
  Print,
  Login
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { format } from 'date-fns';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import api from '../../utils/api';

const ReservationManagement = () => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [viewDialog, setViewDialog] = useState(false);
  const [addReservationDialog, setAddReservationDialog] = useState(false);
  const [cancelDialog, setCancelDialog] = useState(false);
  const [checkInDialog, setCheckInDialog] = useState(false);
  const [checkoutDialog, setCheckoutDialog] = useState(false);
  const [viewBillDialog, setViewBillDialog] = useState(false);
  const [checkInNotes, setCheckInNotes] = useState('');
  const [checkoutNotes, setCheckoutNotes] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  
  const [reservationForm, setReservationForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    roomNumber: '',
    checkInDate: null,
    checkOutDate: null,
    guests: 1,
    specialRequests: ''
  });

  const queryClient = useQueryClient();

  const { data: reservations, isLoading, error, refetch: refetchReservations } = useQuery({
    queryKey: ['reservations', page, rowsPerPage, searchTerm, statusFilter],
    queryFn: async () => {
      const response = await api.get('/api/reservations/all', {
        params: {
          page: page + 1,
          limit: rowsPerPage,
          search: searchTerm,
          status: statusFilter !== 'all' ? statusFilter : undefined
        }
      });
      console.log('Reservations API Response:', response.data);
      return response.data;
    },
    keepPreviousData: true,
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true
  });

  const { data: availableRoomsData, refetch: refetchAvailableRooms } = useQuery({
    queryKey: ['availableRooms'],
    queryFn: async () => {
      const response = await api.get('/api/rooms/available');
      console.log('Available Rooms Full Response:', response);
      console.log('Available Rooms Data:', response.data);
      console.log('Available Rooms Array:', response.data?.data);
      console.log('Number of available rooms:', response.data?.data?.length);
      return response.data;
    },
    staleTime: 0,
    refetchOnMount: true
  });

  const addReservationMutation = useMutation({
    mutationFn: async (reservationData) => {
      const response = await api.post('/api/reservations', reservationData);

      return response.data;
    },

   
    onSuccess: async () => {
      // Invalidate all related queries
      await queryClient.invalidateQueries({ queryKey: ['reservations'] });
      await queryClient.invalidateQueries({ queryKey: ['roomStatus'] });
      await queryClient.invalidateQueries({ queryKey: ['availableRooms'] });
      await queryClient.invalidateQueries({ queryKey: ['dashboardAnalytics'] });
      
      // Force immediate refetch
      await refetchReservations();
      
      toast.success('Reservation added successfully');
      setAddReservationDialog(false);
      resetReservationForm();
    },
    onError: (error) => {
      console.error('Error adding reservation:', error);
      console.error('Error response:', error.response?.data);
      
      // Display validation errors if available
      if (error.response?.data?.validationErrors) {
        const errorMessages = error.response.data.validationErrors.map(err => err.msg || err.message).join(', ');
        toast.error(`Validation Error: ${errorMessages}`);
      } else if (error.response?.data?.errors) {
        const errorMessages = error.response.data.errors.map(err => err.msg).join(', ');
        toast.error(`Validation Error: ${errorMessages}`);
      } else {
        toast.error(error.response?.data?.message || 'Failed to add reservation');
      }
    }
  });

  const cancelReservationMutation = useMutation({
    mutationFn: async (reservationId) => {
      const response = await api.post(`/api/reservations/${reservationId}/cancel`);
      return response.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries(['reservations']);
      await queryClient.invalidateQueries(['roomStatus']);
      await queryClient.invalidateQueries(['availableRooms']);
      await queryClient.invalidateQueries(['dashboardAnalytics']);
      await refetchReservations();
      toast.success('Reservation cancelled successfully');
      setCancelDialog(false);
      setSelectedReservation(null);
    },
    onError: (error) => {
      console.error('Error cancelling reservation:', error);
      toast.error(error.response?.data?.message || 'Failed to cancel reservation');
    }
  });

  const checkInReservationMutation = useMutation({
    mutationFn: async ({ reservationId, notes }) => {
      const response = await api.post(`/api/reservations/${reservationId}/check-in`, { notes });
      return response.data;
    },
    onSuccess: async (response) => {
      await queryClient.invalidateQueries(['reservations']);
      await queryClient.invalidateQueries(['roomStatus']);
      await queryClient.invalidateQueries(['todaysCheckIns']);
      await queryClient.invalidateQueries(['dashboardAnalytics']);
      await refetchReservations();
      
      toast.success('Guest checked in successfully!');
      setCheckInDialog(false);
      setCheckInNotes('');
      setSelectedReservation(null);
    },
    onError: (error) => {
      console.error('Error checking in reservation:', error);
      toast.error(error.response?.data?.message || 'Failed to check in reservation');
    }
  });

  const checkoutReservationMutation = useMutation({
    mutationFn: async ({ reservationId, notes, paymentAmount, paymentMethod }) => {
      const response = await api.post(`/api/reservations/${reservationId}/check-out`, { 
        notes,
        paymentAmount: paymentAmount ? parseFloat(paymentAmount) : 0,
        paymentMethod 
      });
      return response.data;
    },
    onSuccess: async (response) => {
      const data = response.data;
      await queryClient.invalidateQueries(['reservations']);
      await queryClient.invalidateQueries(['roomStatus']);
      await queryClient.invalidateQueries(['todaysCheckouts']);
      await queryClient.invalidateQueries(['dashboardAnalytics']);
      await refetchReservations();
      
      // Reset form fields
      setCheckoutDialog(false);
      setCheckoutNotes('');
      setPaymentAmount('');
      setPaymentMethod('Cash');
      
      // Build success message
      let message = 'Guest checked out successfully!';
      if (data.lateCharges && data.lateCharges > 0) {
        message += ` Late checkout charges: $${Number(data.lateCharges).toFixed(2)}.`;
      }
      if (data.paymentReceived && data.paymentReceived > 0) {
        message += ` Payment received: $${Number(data.paymentReceived).toFixed(2)}.`;
      }
      if (data.finalBalance !== undefined && data.finalBalance !== null) {
        message += ` Final balance: $${Number(data.finalBalance).toFixed(2)}`;
      }
      
      // Show bill information if available
      if (data.bill) {
        message += `. Bill #${data.bill.billNumber} generated.`;
      }
      
      toast.success(message, { autoClose: 5000 });
      
      // Show the bill after checkout if available
      if (data.bill) {
        setSelectedReservation({ ...data.data, bill: data.bill });
        setViewBillDialog(true);
      }
    },
    onError: (error) => {
      console.error('Error checking out reservation:', error);
      toast.error(error.response?.data?.message || 'Failed to check out reservation');
    }
  });

  const resetReservationForm = () => {
    setReservationForm({
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      roomNumber: '',
      checkInDate: null,
      checkOutDate: null,
      guests: 1,
      specialRequests: ''
    });
  };

  const handleMenuClick = (event, reservation) => {
    setAnchorEl(event.currentTarget);
    setSelectedReservation(reservation);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleOpenAddDialog = async () => {
    console.log('Opening Add Reservation dialog...');
    setAddReservationDialog(true);
    // Refetch available rooms when dialog opens
    await refetchAvailableRooms();
    console.log('Refetched available rooms');
  };

  const handleAddReservation = () => {
    if (reservationForm.customerName && reservationForm.roomNumber && 
        reservationForm.checkInDate && reservationForm.checkOutDate) {
      
      console.log('Submitting reservation with data:', reservationForm);
      
      // Format dates to ISO string
      const checkInDate = reservationForm.checkInDate instanceof Date 
        ? reservationForm.checkInDate.toISOString() 
        : new Date(reservationForm.checkInDate).toISOString();
      
      const checkOutDate = reservationForm.checkOutDate instanceof Date
        ? reservationForm.checkOutDate.toISOString()
        : new Date(reservationForm.checkOutDate).toISOString();
      
      // Calculate number of nights
      const nights = Math.ceil((new Date(checkOutDate) - new Date(checkInDate)) / (1000 * 60 * 60 * 24));
      
      // Get room rate - we need to fetch this from the selected room
      // For now, use a default rate - this should be improved to get actual room rate
      const roomRate = 100; // Default rate, should be from selected room
      const baseAmount = roomRate * nights;
      const totalAmount = baseAmount; // Can add taxes/fees later
      
      const reservationData = {
        room: reservationForm.roomNumber,
        guestDetails: {
          primaryGuest: {
            name: reservationForm.customerName,
            email: reservationForm.customerEmail || 'guest@hotel.com',
            phone: reservationForm.customerPhone || '0000000000',
            idType: 'Passport',
            idNumber: 'TEMP-' + Date.now()
          },
          totalGuests: reservationForm.guests || 1,
          childrenCount: 0
        },
        dates: {
          checkInDate: checkInDate,
          checkOutDate: checkOutDate
        },
        rateDetails: {
          roomRate: roomRate,
          numberOfNights: nights,
          baseAmount: baseAmount,
          totalAmount: totalAmount,
          taxes: {
            salesTax: { rate: 8.25, amount: 0 },
            occupancyTax: { rate: 2, amount: 0 },
            cityTax: { rate: 1.5, amount: 0 }
          },
          fees: {
            serviceFee: 0,
            resortFee: 0,
            parkingFee: 0,
            petFee: 0
          }
        },
        paymentDetails: {
          paymentMethod: 'Cash',
          paymentStatus: 'Pending',
          totalPaid: 0,
          balanceAmount: totalAmount
        },
        // Use empty array instead of string for special requests
        specialRequests: [],
        bookingSource: 'Direct',
        status: 'Pending'
      };
      
      console.log('Formatted reservation data:', reservationData);
      
      addReservationMutation.mutate(reservationData);
    } else {
      toast.error('Please fill in all required fields');
    }
  };

  const handleCancelReservation = () => {
    if (selectedReservation) {
      cancelReservationMutation.mutate(selectedReservation._id);
    }
  };

  const getStatusColor = (status) => {
    const statusLower = status?.toLowerCase();
    switch (statusLower) {
      case 'confirmed': 
        return 'success';
      case 'checked in': 
        return 'info';
      case 'checked out': 
        return 'default';
      case 'cancelled': 
        return 'error';
      case 'pending': 
        return 'warning';
      default: 
        return 'default';
    }
  };

  const filteredReservations = reservations?.data || [];
  
  console.log('Filtered Reservations:', filteredReservations);
  console.log('Total reservations:', filteredReservations.length);
  const totalCount = reservations?.count || filteredReservations.length;

  if (isLoading) {
    return (
      <Box>
        <Typography variant="h5" gutterBottom>
          Reservation Management
        </Typography>
        <LinearProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <Typography variant="h5" gutterBottom>
          Reservation Management
        </Typography>
        <Alert severity="error">
          Failed to load reservations. Please try again.
        </Alert>
      </Box>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
            Reservation Management
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleOpenAddDialog}
          >
            Add Reservation
          </Button>
        </Box>

        <Paper sx={{ p: 2, mb: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                placeholder="Search reservations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={statusFilter}
                  label="Status"
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="confirmed">Confirmed</MenuItem>
                  <MenuItem value="checked in">Checked In</MenuItem>
                  <MenuItem value="checked out">Checked Out</MenuItem>
                  <MenuItem value="cancelled">Cancelled</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth>
                <InputLabel>Source</InputLabel>
                <Select
                  value={sourceFilter}
                  label="Source"
                  onChange={(e) => setSourceFilter(e.target.value)}
                >
                  <MenuItem value="all">All Sources</MenuItem>
                  <MenuItem value="Web">Web Booking</MenuItem>
                  <MenuItem value="Direct">Direct (Front Desk)</MenuItem>
                  <MenuItem value="Phone">Phone</MenuItem>
                  <MenuItem value="Email">Email</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Paper>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Reservation ID</TableCell>
                <TableCell>Guest Name</TableCell>
                <TableCell>Room</TableCell>
                <TableCell>Check-in</TableCell>
                <TableCell>Check-out</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Source</TableCell>
                <TableCell>Total Amount</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredReservations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center">
                    <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                      No reservations found
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredReservations.map((reservation) => (
                  <TableRow key={reservation._id} hover>
                    <TableCell>{reservation.reservationID || reservation._id.slice(-6)}</TableCell>
                    <TableCell>{reservation.customer?.name || 'N/A'}</TableCell>
                    <TableCell>{reservation.room?.roomNumber || 'N/A'}</TableCell>
                    <TableCell>
                      {reservation.dates?.checkInDate 
                        ? format(new Date(reservation.dates.checkInDate), 'MMM dd, yyyy')
                        : 'N/A'
                      }
                    </TableCell>
                    <TableCell>
                      {reservation.dates?.checkOutDate 
                        ? format(new Date(reservation.dates.checkOutDate), 'MMM dd, yyyy')
                        : 'N/A'
                      }
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={reservation.status || 'Pending'}
                        color={getStatusColor(reservation.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={reservation.bookingSource || 'Direct'}
                        size="small"
                        variant="outlined"
                        color={reservation.bookingSource === 'Web' ? 'primary' : 'default'}
                        sx={{ 
                          fontWeight: 500,
                          borderWidth: reservation.bookingSource === 'Web' ? 2 : 1
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      ${(reservation.rateDetails?.totalAmount || reservation.totalAmount || 0).toFixed(2)}
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        onClick={(e) => handleMenuClick(e, reservation)}
                        size="small"
                      >
                        <MoreVert />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={totalCount}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
          />
        </TableContainer>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem
            onClick={() => {
              setViewDialog(true);
              handleMenuClose();
            }}
          >
            <Visibility sx={{ mr: 1 }} />
            View Details
          </MenuItem>
          
          {(selectedReservation?.status === 'Confirmed' || selectedReservation?.status === 'Pending') && (
            <MenuItem
              onClick={() => {
                setCheckInDialog(true);
                handleMenuClose();
              }}
            >
              <Login sx={{ mr: 1 }} />
              Check In Guest
            </MenuItem>
          )}
          
          {selectedReservation?.status === 'Checked In' && (
            <MenuItem
              onClick={() => {
                setCheckoutDialog(true);
                handleMenuClose();
              }}
            >
              <ExitToApp sx={{ mr: 1 }} />
              Check Out Now
            </MenuItem>
          )}
          
          <MenuItem
            onClick={() => {
              setViewBillDialog(true);
              handleMenuClose();
            }}
          >
            <Receipt sx={{ mr: 1 }} />
            View Bill
          </MenuItem>
          
          <MenuItem
            onClick={() => {
              setCancelDialog(true);
              handleMenuClose();
            }}
            disabled={selectedReservation?.status === 'Cancelled' || selectedReservation?.status === 'Checked Out'}
          >
            <Cancel sx={{ mr: 1 }} />
            Cancel Reservation
          </MenuItem>
        </Menu>

        <Dialog open={addReservationDialog} onClose={() => setAddReservationDialog(false)} maxWidth="md" fullWidth>
          <DialogTitle>Add New Reservation</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Customer Name"
                  value={reservationForm.customerName}
                  onChange={(e) => setReservationForm({...reservationForm, customerName: e.target.value})}
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={reservationForm.customerEmail}
                  onChange={(e) => setReservationForm({...reservationForm, customerEmail: e.target.value})}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Phone"
                  value={reservationForm.customerPhone}
                  onChange={(e) => setReservationForm({...reservationForm, customerPhone: e.target.value})}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Room</InputLabel>
                  <Select
                    value={reservationForm.roomNumber}
                    label="Room"
                    onChange={(e) => setReservationForm({...reservationForm, roomNumber: e.target.value})}
                  >
                    {!availableRoomsData?.data || availableRoomsData.data.length === 0 ? (
                      <MenuItem disabled>No available rooms</MenuItem>
                    ) : (
                      availableRoomsData.data.map((room) => (
                        <MenuItem key={room._id} value={room._id}>
                          Room {room.roomNumber} - {room.roomType} (${room.dailyRate}/night)
                        </MenuItem>
                      ))
                    )}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <DatePicker
                  label="Check-in Date"
                  value={reservationForm.checkInDate}
                  onChange={(date) => setReservationForm({...reservationForm, checkInDate: date})}
                  slotProps={{ textField: { fullWidth: true } }}
                  minDate={new Date()}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <DatePicker
                  label="Check-out Date"
                  value={reservationForm.checkOutDate}
                  onChange={(date) => setReservationForm({...reservationForm, checkOutDate: date})}
                  slotProps={{ textField: { fullWidth: true } }}
                  minDate={reservationForm.checkInDate || new Date()}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Number of Guests"
                  type="number"
                  value={reservationForm.guests}
                  onChange={(e) => setReservationForm({...reservationForm, guests: parseInt(e.target.value)})}
                  inputProps={{ min: 1, max: 10 }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Special Requests"
                  multiline
                  rows={3}
                  value={reservationForm.specialRequests}
                  onChange={(e) => setReservationForm({...reservationForm, specialRequests: e.target.value})}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAddReservationDialog(false)}>Cancel</Button>
            <Button 
              onClick={handleAddReservation}
              variant="contained"
              disabled={addReservationMutation.isLoading || !reservationForm.customerName || !reservationForm.roomNumber}
            >
              {addReservationMutation.isLoading ? 'Adding...' : 'Add Reservation'}
            </Button>
          </DialogActions>
        </Dialog>

        <Dialog open={viewDialog} onClose={() => setViewDialog(false)} maxWidth="md" fullWidth>
          <DialogTitle>Reservation Details</DialogTitle>
          <DialogContent>
            {selectedReservation && (
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">Reservation ID</Typography>
                  <Typography variant="body1">{selectedReservation.reservationID || selectedReservation._id}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">Status</Typography>
                  <Chip
                    label={selectedReservation.status || 'Pending'}
                    color={getStatusColor(selectedReservation.status)}
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">Booking Source</Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <Chip
                      label={selectedReservation.bookingSource || 'Direct'}
                      size="small"
                      variant="outlined"
                      color={selectedReservation.bookingSource === 'Web' ? 'primary' : 'default'}
                      sx={{ 
                        fontWeight: 500,
                        borderWidth: selectedReservation.bookingSource === 'Web' ? 2 : 1
                      }}
                    />
                  </Box>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">Guest Name</Typography>
                  <Typography variant="body1">{selectedReservation.customer?.name || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">Email</Typography>
                  <Typography variant="body1">{selectedReservation.customer?.email || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">Room</Typography>
                  <Typography variant="body1">
                    {selectedReservation.room?.roomNumber} - {selectedReservation.room?.roomType}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">Total Amount</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                    ${(selectedReservation.rateDetails?.totalAmount || selectedReservation.totalAmount || 0).toFixed(2)}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">Balance Due</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 'bold', color: 'error.main' }}>
                    ${(selectedReservation.paymentDetails?.balanceAmount || selectedReservation.rateDetails?.totalAmount || 0).toFixed(2)}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">Check-in Date</Typography>
                  <Typography variant="body1">
                    {selectedReservation.dates?.checkInDate 
                      ? format(new Date(selectedReservation.dates.checkInDate), 'MMM dd, yyyy')
                      : 'N/A'
                    }
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">Check-out Date</Typography>
                  <Typography variant="body1">
                    {selectedReservation.dates?.checkOutDate 
                      ? format(new Date(selectedReservation.dates.checkOutDate), 'MMM dd, yyyy')
                      : 'N/A'
                    }
                  </Typography>
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setViewDialog(false)}>Close</Button>
          </DialogActions>
        </Dialog>

        <Dialog open={cancelDialog} onClose={() => setCancelDialog(false)}>
          <DialogTitle>Cancel Reservation</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to cancel this reservation for {selectedReservation?.customer?.name}?
              This action cannot be undone.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCancelDialog(false)}>Keep Reservation</Button>
            <Button 
              onClick={handleCancelReservation}
              color="error"
              variant="contained"
              disabled={cancelReservationMutation.isLoading}
            >
              {cancelReservationMutation.isLoading ? 'Cancelling...' : 'Cancel Reservation'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Check-In Dialog */}
        <Dialog open={checkInDialog} onClose={() => setCheckInDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>
            Check In: {selectedReservation?.customer?.name}
          </DialogTitle>
          <DialogContent>
            <Box sx={{ mb: 2, mt: 2 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                <strong>Reservation ID:</strong> {selectedReservation?.reservationID}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                <strong>Room:</strong> {selectedReservation?.room?.roomNumber} - {selectedReservation?.room?.roomType}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                <strong>Guest:</strong> {selectedReservation?.customer?.name}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                <strong>Email:</strong> {selectedReservation?.customer?.email}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                <strong>Phone:</strong> {selectedReservation?.customer?.phone}
              </Typography>
            </Box>

            <Paper sx={{ p: 2, mb: 2, bgcolor: 'background.default' }}>
              <Typography variant="h6" gutterBottom>Stay Information</Typography>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2">Check-in Date:</Typography>
                <Typography variant="body2" fontWeight="bold">
                  {selectedReservation?.dates?.checkInDate && 
                    format(new Date(selectedReservation.dates.checkInDate), 'MMM dd, yyyy')}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2">Check-out Date:</Typography>
                <Typography variant="body2" fontWeight="bold">
                  {selectedReservation?.dates?.checkOutDate && 
                    format(new Date(selectedReservation.dates.checkOutDate), 'MMM dd, yyyy')}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2">Number of Nights:</Typography>
                <Typography variant="body2" fontWeight="bold">
                  {selectedReservation?.rateDetails?.numberOfNights || 0}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                <Typography variant="body1" fontWeight="bold">Total Amount:</Typography>
                <Typography variant="body1" fontWeight="bold" color="primary.main">
                  ${(selectedReservation?.rateDetails?.totalAmount || 0).toFixed(2)}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Amount Paid:</Typography>
                <Typography variant="body2" color="success.main">
                  ${(selectedReservation?.paymentDetails?.totalPaid || selectedReservation?.paymentDetails?.depositPaid || 0).toFixed(2)}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" fontWeight="bold" color="error.main">Balance Due:</Typography>
                <Typography variant="body2" fontWeight="bold" color="error.main">
                  ${((selectedReservation?.rateDetails?.totalAmount || 0) - 
                     (selectedReservation?.paymentDetails?.totalPaid || selectedReservation?.paymentDetails?.depositPaid || 0)).toFixed(2)}
                </Typography>
              </Box>
            </Paper>

            <Alert severity="info" sx={{ mb: 2 }}>
              Guest will be marked as checked-in and room status will be updated to "Occupied"
            </Alert>

            <TextField
              fullWidth
              multiline
              rows={3}
              label="Check-in Notes (Optional)"
              value={checkInNotes}
              onChange={(e) => setCheckInNotes(e.target.value)}
              placeholder="ID verification, special requests, room condition, etc..."
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => {
              setCheckInDialog(false);
              setCheckInNotes('');
            }}>Cancel</Button>
            <Button 
              onClick={() => checkInReservationMutation.mutate({
                reservationId: selectedReservation._id,
                notes: checkInNotes
              })}
              variant="contained"
              color="primary"
              disabled={checkInReservationMutation.isLoading}
              startIcon={<Login />}
            >
              {checkInReservationMutation.isLoading ? 'Processing...' : 'Complete Check-in'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Checkout Dialog */}
        <Dialog open={checkoutDialog} onClose={() => setCheckoutDialog(false)} maxWidth="md" fullWidth>
          <DialogTitle>
            Check Out: {selectedReservation?.customer?.name}
          </DialogTitle>
          <DialogContent>
            <Box sx={{ mb: 3, mt: 2 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Room {selectedReservation?.room?.roomNumber} • {selectedReservation?.room?.roomType}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Check-in: {selectedReservation?.dates?.actualCheckInDate && 
                  format(new Date(selectedReservation.dates.actualCheckInDate), 'MMM dd, yyyy')}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Expected Check-out: {selectedReservation?.dates?.checkOutDate && 
                  format(new Date(selectedReservation.dates.checkOutDate), 'MMM dd, yyyy')}
              </Typography>
            </Box>

            <Paper sx={{ p: 2, mb: 2, bgcolor: 'background.default' }}>
              <Typography variant="h6" gutterBottom>Billing Summary</Typography>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2">
                  Room Rate ({selectedReservation?.rateDetails?.numberOfNights} nights × 
                  ${selectedReservation?.rateDetails?.roomRate})
                </Typography>
                <Typography variant="body2">
                  ${(selectedReservation?.rateDetails?.baseAmount || 0).toFixed(2)}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Taxes & Fees</Typography>
                <Typography variant="body2" color="text.secondary">
                  ${((selectedReservation?.rateDetails?.taxes?.salesTax?.amount || 0) + 
                     (selectedReservation?.rateDetails?.taxes?.occupancyTax?.amount || 0) + 
                     (selectedReservation?.rateDetails?.taxes?.cityTax?.amount || 0) +
                     (selectedReservation?.rateDetails?.fees?.cleaningFee || 0) +
                     (selectedReservation?.rateDetails?.fees?.serviceFee || 0)).toFixed(2)}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2, pt: 1, borderTop: 1, borderColor: 'divider' }}>
                <Typography variant="body1" fontWeight="bold">Total Amount</Typography>
                <Typography variant="body1" fontWeight="bold" color="primary.main">
                  ${(selectedReservation?.rateDetails?.totalAmount || 0).toFixed(2)}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Previously Paid</Typography>
                <Typography variant="body2" color="success.main">
                  -${(selectedReservation?.paymentDetails?.totalPaid || selectedReservation?.paymentDetails?.depositPaid || 0).toFixed(2)}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h6" color="error.main">Current Balance</Typography>
                <Typography variant="h6" color="error.main">
                  ${((selectedReservation?.rateDetails?.totalAmount || 0) - 
                     (selectedReservation?.paymentDetails?.totalPaid || selectedReservation?.paymentDetails?.depositPaid || 0)).toFixed(2)}
                </Typography>
              </Box>

              <Alert severity="info" sx={{ mb: 2 }}>
                Late checkout charges will be added automatically if applicable
              </Alert>
            </Paper>

            {/* Payment Section */}
            <Paper sx={{ p: 2, mb: 2, bgcolor: 'grey.50' }}>
              <Typography variant="h6" gutterBottom>Checkout Payment</Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Payment Amount"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    placeholder="0.00"
                    InputProps={{
                      startAdornment: <InputAdornment position="start">$</InputAdornment>
                    }}
                    helperText={`Balance due: $${((selectedReservation?.rateDetails?.totalAmount || 0) - 
                      (selectedReservation?.paymentDetails?.totalPaid || selectedReservation?.paymentDetails?.depositPaid || 0)).toFixed(2)}`}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Payment Method</InputLabel>
                    <Select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      label="Payment Method"
                    >
                      <MenuItem value="Cash">Cash</MenuItem>
                      <MenuItem value="Credit Card">Credit Card</MenuItem>
                      <MenuItem value="Debit Card">Debit Card</MenuItem>
                      <MenuItem value="Bank Transfer">Bank Transfer</MenuItem>
                      <MenuItem value="Corporate Account">Corporate Account</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <Button
                fullWidth
                variant="outlined"
                onClick={() => {
                  const balance = (selectedReservation?.rateDetails?.totalAmount || 0) - 
                    (selectedReservation?.paymentDetails?.totalPaid || selectedReservation?.paymentDetails?.depositPaid || 0);
                  setPaymentAmount(balance.toFixed(2));
                }}
                sx={{ mt: 2 }}
              >
                Pay Full Balance
              </Button>
            </Paper>

            <TextField
              fullWidth
              multiline
              rows={3}
              label="Check-out Notes (Optional)"
              value={checkoutNotes}
              onChange={(e) => setCheckoutNotes(e.target.value)}
              placeholder="Room condition, damages, etc..."
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => {
              setCheckoutDialog(false);
              setPaymentAmount('');
              setPaymentMethod('Cash');
              setCheckoutNotes('');
            }}>Cancel</Button>
            <Button 
              onClick={() => checkoutReservationMutation.mutate({
                reservationId: selectedReservation._id,
                notes: checkoutNotes,
                paymentAmount: paymentAmount,
                paymentMethod: paymentMethod
              })}
              variant="contained"
              color="secondary"
              disabled={checkoutReservationMutation.isLoading}
              startIcon={<ExitToApp />}
            >
              {checkoutReservationMutation.isLoading ? 'Processing...' : 'Complete Check-out'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* View Bill Dialog */}
        <Dialog open={viewBillDialog} onClose={() => setViewBillDialog(false)} maxWidth="md" fullWidth>
          <DialogTitle>
            Invoice / Bill
            <IconButton
              aria-label="print"
              onClick={() => window.print()}
              sx={{ position: 'absolute', right: 8, top: 8 }}
            >
              <Print />
            </IconButton>
          </DialogTitle>
          <DialogContent>
            <Box id="bill-content" sx={{ p: 2 }}>
              {/* Hotel Header */}
              <Box sx={{ textAlign: 'center', mb: 3, borderBottom: 2, pb: 2 }}>
                <Typography variant="h4" fontWeight="bold">Hotel Management System</Typography>
                <Typography variant="body2" color="text.secondary">
                  123 Hotel Street, City, State 12345
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Phone: (555) 123-4567 | Email: info@hotel.com
                </Typography>
              </Box>

              {/* Bill Info */}
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="text.secondary">Bill To:</Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {selectedReservation?.customer?.name}
                  </Typography>
                  <Typography variant="body2">{selectedReservation?.customer?.email}</Typography>
                  <Typography variant="body2">{selectedReservation?.customer?.phone}</Typography>
                </Grid>
                <Grid item xs={6} sx={{ textAlign: 'right' }}>
                  <Typography variant="subtitle2" color="text.secondary">Invoice Details:</Typography>
                  <Typography variant="body2">
                    Reservation ID: {selectedReservation?.reservationID}
                  </Typography>
                  <Typography variant="body2">
                    Date: {format(new Date(), 'MMM dd, yyyy')}
                  </Typography>
                  <Typography variant="body2">
                    Status: <Chip label={selectedReservation?.status} size="small" />
                  </Typography>
                </Grid>
              </Grid>

              {/* Stay Details */}
              <Paper sx={{ p: 2, mb: 2, bgcolor: 'grey.50' }}>
                <Typography variant="h6" gutterBottom>Stay Details</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Room:</Typography>
                    <Typography variant="body1">
                      {selectedReservation?.room?.roomNumber} - {selectedReservation?.room?.roomType}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Check-in:</Typography>
                    <Typography variant="body1">
                      {selectedReservation?.dates?.checkInDate && 
                        format(new Date(selectedReservation.dates.checkInDate), 'MMM dd, yyyy')}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Check-out:</Typography>
                    <Typography variant="body1">
                      {selectedReservation?.dates?.checkOutDate && 
                        format(new Date(selectedReservation.dates.checkOutDate), 'MMM dd, yyyy')}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Number of Nights:</Typography>
                    <Typography variant="body1">
                      {selectedReservation?.rateDetails?.numberOfNights || 0}
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>

              {/* Charges Breakdown */}
              <TableContainer component={Paper} sx={{ mb: 2 }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Description</strong></TableCell>
                      <TableCell align="right"><strong>Amount</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell>
                        Room Charges ({selectedReservation?.rateDetails?.numberOfNights} nights × 
                        ${selectedReservation?.rateDetails?.roomRate})
                      </TableCell>
                      <TableCell align="right">
                        ${(selectedReservation?.rateDetails?.baseAmount || 0).toFixed(2)}
                      </TableCell>
                    </TableRow>
                    
                    <TableRow>
                      <TableCell>Sales Tax ({selectedReservation?.rateDetails?.taxes?.salesTax?.rate}%)</TableCell>
                      <TableCell align="right">
                        ${(selectedReservation?.rateDetails?.taxes?.salesTax?.amount || 0).toFixed(2)}
                      </TableCell>
                    </TableRow>
                    
                    <TableRow>
                      <TableCell>
                        Occupancy Tax ({selectedReservation?.rateDetails?.taxes?.occupancyTax?.rate}%)
                      </TableCell>
                      <TableCell align="right">
                        ${(selectedReservation?.rateDetails?.taxes?.occupancyTax?.amount || 0).toFixed(2)}
                      </TableCell>
                    </TableRow>
                    
                    <TableRow>
                      <TableCell>City Tax ({selectedReservation?.rateDetails?.taxes?.cityTax?.rate}%)</TableCell>
                      <TableCell align="right">
                        ${(selectedReservation?.rateDetails?.taxes?.cityTax?.amount || 0).toFixed(2)}
                      </TableCell>
                    </TableRow>

                    {(selectedReservation?.rateDetails?.fees?.cleaningFee || 0) > 0 && (
                      <TableRow>
                        <TableCell>Cleaning Fee</TableCell>
                        <TableCell align="right">
                          ${(selectedReservation?.rateDetails?.fees?.cleaningFee || 0).toFixed(2)}
                        </TableCell>
                      </TableRow>
                    )}

                    {(selectedReservation?.rateDetails?.fees?.serviceFee || 0) > 0 && (
                      <TableRow>
                        <TableCell>Service Fee</TableCell>
                        <TableCell align="right">
                          ${(selectedReservation?.rateDetails?.fees?.serviceFee || 0).toFixed(2)}
                        </TableCell>
                      </TableRow>
                    )}

                    <TableRow sx={{ bgcolor: 'grey.100' }}>
                      <TableCell><strong>Total Amount</strong></TableCell>
                      <TableCell align="right">
                        <strong>${(selectedReservation?.rateDetails?.totalAmount || 0).toFixed(2)}</strong>
                      </TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell>
                        Amount Paid
                        {selectedReservation?.paymentDetails?.paymentMethod && 
                          ` (${selectedReservation.paymentDetails.paymentMethod})`}
                      </TableCell>
                      <TableCell align="right" sx={{ color: 'success.main' }}>
                        -${(selectedReservation?.paymentDetails?.totalPaid || 0).toFixed(2)}
                      </TableCell>
                    </TableRow>

                    <TableRow sx={{ bgcolor: selectedReservation?.paymentDetails?.paymentStatus === 'Paid' ? 'success.lighter' : 'error.lighter' }}>
                      <TableCell>
                        <strong>Balance Due</strong>
                        <Chip 
                          label={selectedReservation?.paymentDetails?.paymentStatus || 'Pending'} 
                          size="small" 
                          sx={{ ml: 1 }}
                          color={selectedReservation?.paymentDetails?.paymentStatus === 'Paid' ? 'success' : 'warning'}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <strong style={{ color: ((selectedReservation?.rateDetails?.totalAmount || 0) - 
                             (selectedReservation?.paymentDetails?.totalPaid || 0)) > 0 ? 'red' : 'green' }}>
                          ${((selectedReservation?.rateDetails?.totalAmount || 0) - 
                             (selectedReservation?.paymentDetails?.totalPaid || 0)).toFixed(2)}
                        </strong>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Footer */}
              <Box sx={{ mt: 4, pt: 2, borderTop: 1, borderColor: 'divider', textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  Thank you for staying with us!
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  This is a computer-generated invoice. No signature required.
                </Typography>
              </Box>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setViewBillDialog(false)}>Close</Button>
            <Button 
              variant="contained" 
              startIcon={<Print />}
              onClick={() => window.print()}
            >
              Print Bill
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
};

export default ReservationManagement;
