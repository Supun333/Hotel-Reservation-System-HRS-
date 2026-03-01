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
  Chip,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  LinearProgress,
  Grid
} from '@mui/material';
import {
  Visibility,
  Search,
  FilterList,
  Refresh,
  GetApp,
  Close
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import PortalLayout from '../../components/PortalLayout';

const TravelCompanyDashboardImproved = () => {
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [viewDialog, setViewDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Sample/Dummy reservation data for demonstration
  const sampleReservations = [
    {
      _id: '1',
      reservationID: 'BK-2025-001',
      guestDetails: {
        primaryGuest: {
          name: 'John Smith',
          email: 'john.smith@email.com',
          phone: '+1-555-0101'
        },
        numberOfGuests: 2
      },
      room: {
        roomNumber: '201',
        roomType: 'Deluxe'
      },
      dates: {
        checkInDate: new Date('2025-10-15'),
        checkOutDate: new Date('2025-10-18')
      },
      rateDetails: {
        numberOfNights: 3,
        roomRate: 250,
        baseAmount: 750,
        totalAmount: 862.50
      },
      paymentDetails: {
        paymentStatus: 'Paid',
        paymentMethod: 'Credit Card',
        totalPaid: 862.50
      },
      status: 'Confirmed',
      specialRequests: 'High floor, king bed, late check-in after 10 PM'
    },
    {
      _id: '2',
      reservationID: 'EXP-2025-042',
      guestDetails: {
        primaryGuest: {
          name: 'Sarah Johnson',
          email: 'sarah.j@expedia.com',
          phone: '+1-555-0202'
        },
        numberOfGuests: 4
      },
      room: {
        roomNumber: '305',
        roomType: 'Suite'
      },
      dates: {
        checkInDate: new Date('2025-10-20'),
        checkOutDate: new Date('2025-10-25')
      },
      rateDetails: {
        numberOfNights: 5,
        roomRate: 450,
        baseAmount: 2250,
        totalAmount: 2587.50
      },
      paymentDetails: {
        paymentStatus: 'Partial',
        paymentMethod: 'Credit Card',
        totalPaid: 1293.75
      },
      status: 'Confirmed',
      specialRequests: 'Baby cot required, non-smoking room'
    },
    {
      _id: '3',
      reservationID: 'AGD-2025-128',
      guestDetails: {
        primaryGuest: {
          name: 'Michael Chen',
          email: 'mchen@agoda.com',
          phone: '+65-555-0303'
        },
        numberOfGuests: 1
      },
      room: {
        roomNumber: '102',
        roomType: 'Standard'
      },
      dates: {
        checkInDate: new Date('2025-10-12'),
        checkOutDate: new Date('2025-10-14')
      },
      rateDetails: {
        numberOfNights: 2,
        roomRate: 180,
        baseAmount: 360,
        totalAmount: 414
      },
      paymentDetails: {
        paymentStatus: 'Unpaid',
        paymentMethod: 'Pay at Hotel',
        totalPaid: 0
      },
      status: 'Pending',
      specialRequests: null
    },
    {
      _id: '4',
      reservationID: 'HTL-2025-089',
      guestDetails: {
        primaryGuest: {
          name: 'Emily Rodriguez',
          email: 'emily.r@hotels.com',
          phone: '+1-555-0404'
        },
        numberOfGuests: 2
      },
      room: {
        roomNumber: '408',
        roomType: 'Deluxe'
      },
      dates: {
        checkInDate: new Date('2025-10-10'),
        checkOutDate: new Date('2025-10-12')
      },
      rateDetails: {
        numberOfNights: 2,
        roomRate: 250,
        baseAmount: 500,
        totalAmount: 575
      },
      paymentDetails: {
        paymentStatus: 'Paid',
        paymentMethod: 'Credit Card',
        totalPaid: 575
      },
      status: 'Checked In',
      specialRequests: 'Anniversary celebration, champagne and flowers requested'
    },
    {
      _id: '5',
      reservationID: 'AIR-2025-215',
      guestDetails: {
        primaryGuest: {
          name: 'David Kim',
          email: 'david.kim@airbnb.com',
          phone: '+1-555-0505'
        },
        numberOfGuests: 3
      },
      room: {
        roomNumber: '501',
        roomType: 'Residential'
      },
      dates: {
        checkInDate: new Date('2025-09-28'),
        checkOutDate: new Date('2025-10-05')
      },
      rateDetails: {
        numberOfNights: 7,
        roomRate: 380,
        baseAmount: 2660,
        totalAmount: 3059
      },
      paymentDetails: {
        paymentStatus: 'Paid',
        paymentMethod: 'Credit Card',
        totalPaid: 3059
      },
      status: 'Checked Out',
      specialRequests: 'Family with child, need extra towels and toiletries'
    },
    {
      _id: '6',
      reservationID: 'PRC-2025-176',
      guestDetails: {
        primaryGuest: {
          name: 'Lisa Anderson',
          email: 'l.anderson@priceline.com',
          phone: '+1-555-0606'
        },
        numberOfGuests: 2
      },
      room: {
        roomNumber: '203',
        roomType: 'Deluxe'
      },
      dates: {
        checkInDate: new Date('2025-10-22'),
        checkOutDate: new Date('2025-10-26')
      },
      rateDetails: {
        numberOfNights: 4,
        roomRate: 250,
        baseAmount: 1000,
        totalAmount: 1150
      },
      paymentDetails: {
        paymentStatus: 'Paid',
        paymentMethod: 'Debit Card',
        totalPaid: 1150
      },
      status: 'Confirmed',
      specialRequests: 'Airport shuttle required, arrival time 2:30 PM'
    },
    {
      _id: '7',
      reservationID: 'TRP-2025-332',
      guestDetails: {
        primaryGuest: {
          name: 'Wei Zhang',
          email: 'wei.zhang@trip.com',
          phone: '+86-555-0707'
        },
        numberOfGuests: 1
      },
      room: {
        roomNumber: '304',
        roomType: 'Suite'
      },
      dates: {
        checkInDate: new Date('2025-11-01'),
        checkOutDate: new Date('2025-11-05')
      },
      rateDetails: {
        numberOfNights: 4,
        roomRate: 450,
        baseAmount: 1800,
        totalAmount: 2070
      },
      paymentDetails: {
        paymentStatus: 'Pending',
        paymentMethod: 'Bank Transfer',
        totalPaid: 0
      },
      status: 'Pending',
      specialRequests: 'Business traveler, need desk and printer access'
    },
    {
      _id: '8',
      reservationID: 'BK-2025-198',
      guestDetails: {
        primaryGuest: {
          name: 'Robert Taylor',
          email: 'r.taylor@booking.com',
          phone: '+1-555-0808'
        },
        numberOfGuests: 2
      },
      room: {
        roomNumber: '206',
        roomType: 'Standard'
      },
      dates: {
        checkInDate: new Date('2025-10-18'),
        checkOutDate: new Date('2025-10-20')
      },
      rateDetails: {
        numberOfNights: 2,
        roomRate: 180,
        baseAmount: 360,
        totalAmount: 414
      },
      paymentDetails: {
        paymentStatus: 'Paid',
        paymentMethod: 'PayPal',
        totalPaid: 414
      },
      status: 'Confirmed',
      specialRequests: null
    },
    {
      _id: '9',
      reservationID: 'MMT-2025-421',
      guestDetails: {
        primaryGuest: {
          name: 'Priya Sharma',
          email: 'priya.s@makemytrip.com',
          phone: '+91-555-0909'
        },
        numberOfGuests: 5
      },
      room: {
        roomNumber: '401',
        roomType: 'Suite'
      },
      dates: {
        checkInDate: new Date('2025-10-08'),
        checkOutDate: new Date('2025-10-09')
      },
      rateDetails: {
        numberOfNights: 1,
        roomRate: 450,
        baseAmount: 450,
        totalAmount: 517.50
      },
      paymentDetails: {
        paymentStatus: 'Cancelled',
        paymentMethod: 'Credit Card',
        totalPaid: 0
      },
      status: 'Cancelled',
      specialRequests: 'Group booking, adjacent rooms preferred'
    },
    {
      _id: '10',
      reservationID: 'HTW-2025-087',
      guestDetails: {
        primaryGuest: {
          name: 'Jennifer Brown',
          email: 'j.brown@hotwire.com',
          phone: '+1-555-1010'
        },
        numberOfGuests: 2
      },
      room: {
        roomNumber: '308',
        roomType: 'Deluxe'
      },
      dates: {
        checkInDate: new Date('2025-10-25'),
        checkOutDate: new Date('2025-10-28')
      },
      rateDetails: {
        numberOfNights: 3,
        roomRate: 250,
        baseAmount: 750,
        totalAmount: 862.50
      },
      paymentDetails: {
        paymentStatus: 'Paid',
        paymentMethod: 'Credit Card',
        totalPaid: 862.50
      },
      status: 'Confirmed',
      specialRequests: 'Honeymoon package, room decoration requested'
    },
    {
      _id: '11',
      reservationID: 'TRV-2025-554',
      guestDetails: {
        primaryGuest: {
          name: 'Anna Schmidt',
          email: 'anna.s@trivago.com',
          phone: '+49-555-1111'
        },
        numberOfGuests: 1
      },
      room: {
        roomNumber: '105',
        roomType: 'Standard'
      },
      dates: {
        checkInDate: new Date('2025-10-16'),
        checkOutDate: new Date('2025-10-19')
      },
      rateDetails: {
        numberOfNights: 3,
        roomRate: 180,
        baseAmount: 540,
        totalAmount: 621
      },
      paymentDetails: {
        paymentStatus: 'Partial',
        paymentMethod: 'Credit Card',
        totalPaid: 310.50
      },
      status: 'Confirmed',
      specialRequests: 'Quiet room away from elevator'
    },
    {
      _id: '12',
      reservationID: 'EXP-2025-677',
      guestDetails: {
        primaryGuest: {
          name: 'Carlos Martinez',
          email: 'carlos.m@expedia.com',
          phone: '+34-555-1212'
        },
        numberOfGuests: 3
      },
      room: {
        roomNumber: '502',
        roomType: 'Residential'
      },
      dates: {
        checkInDate: new Date('2025-10-05'),
        checkOutDate: new Date('2025-10-08')
      },
      rateDetails: {
        numberOfNights: 3,
        roomRate: 380,
        baseAmount: 1140,
        totalAmount: 1311
      },
      paymentDetails: {
        paymentStatus: 'Paid',
        paymentMethod: 'Credit Card',
        totalPaid: 1311
      },
      status: 'Checked Out',
      specialRequests: 'Early check-in requested, kitchenette needed'
    }
  ];

  // Filter reservations based on search and status
  const filteredReservations = sampleReservations.filter(reservation => {
    const matchesSearch = !searchQuery || 
      reservation.reservationID.toLowerCase().includes(searchQuery.toLowerCase()) ||
      reservation.guestDetails.primaryGuest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      reservation.guestDetails.primaryGuest.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = !filterStatus || reservation.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const reservations = filteredReservations;
  const loadingReservations = false;

  const getStatusColor = (status) => {
    const statusMap = {
      'Confirmed': 'primary',
      'Checked In': 'info',
      'Checked Out': 'success',
      'Cancelled': 'error',
      'Pending': 'warning'
    };
    return statusMap[status] || 'default';
  };

  const handleViewReservation = (reservation) => {
    setSelectedReservation(reservation);
    setViewDialog(true);
  };

  const handleRefresh = () => {
    toast.success('Data refreshed!');
  };

  const handleExport = () => {
    toast.info('Export functionality coming soon!');
  };

  return (
    <PortalLayout 
      title="Travel Company Portal"
      breadcrumbs={[{ label: 'Reservations', path: '/travel-company' }]}
    >
      <Box sx={{ p: 3 }}>
        {/* Header */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 1 }}>
            Reservation Requests
          </Typography>
          <Typography variant="body2" color="text.secondary">
            View and manage all reservation requests from your travel company
          </Typography>
        </Box>

        {/* Filters and Search */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={5}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search by guest name, reservation ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                  endAdornment: searchQuery && (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setSearchQuery('')}>
                        <Close fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Filter by Status</InputLabel>
                <Select
                  value={filterStatus}
                  label="Filter by Status"
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <MenuItem value="">All Statuses</MenuItem>
                  <MenuItem value="Pending">Pending</MenuItem>
                  <MenuItem value="Confirmed">Confirmed</MenuItem>
                  <MenuItem value="Checked In">Checked In</MenuItem>
                  <MenuItem value="Checked Out">Checked Out</MenuItem>
                  <MenuItem value="Cancelled">Cancelled</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                <Button 
                  variant="outlined" 
                  onClick={() => {
                    setSearchQuery('');
                    setFilterStatus('');
                  }}
                >
                  Clear
                </Button>
                <Button 
                  variant="outlined" 
                  startIcon={<Refresh />}
                  onClick={handleRefresh}
                >
                  Refresh
                </Button>
                <Button 
                  variant="contained" 
                  startIcon={<GetApp />}
                  onClick={handleExport}
                >
                  Export
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Paper>

        {/* Reservations Table */}
        <Paper>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: 'primary.main' }}>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Reservation ID</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Guest Name</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Guest Email</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Guest Phone</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Room Type</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Room Number</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Check-In</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Check-Out</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Nights</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Amount</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Status</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loadingReservations ? (
                  <TableRow>
                    <TableCell colSpan={12} align="center">
                      <LinearProgress />
                      <Typography variant="body2" sx={{ mt: 2 }} color="text.secondary">
                        Loading reservations...
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : reservations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={12} align="center" sx={{ py: 8 }}>
                      <Typography variant="h6" color="text.secondary" gutterBottom>
                        No reservation requests found
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {searchQuery || filterStatus 
                          ? 'Try adjusting your filters' 
                          : 'Reservation requests from your travel company will appear here'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  reservations.map((reservation) => (
                    <TableRow key={reservation._id} hover>
                      <TableCell sx={{ fontFamily: 'monospace', fontWeight: 'bold' }}>
                        {reservation.reservationID || 'N/A'}
                      </TableCell>
                      <TableCell>{reservation.guestDetails?.primaryGuest?.name || 'N/A'}</TableCell>
                      <TableCell>{reservation.guestDetails?.primaryGuest?.email || 'N/A'}</TableCell>
                      <TableCell>{reservation.guestDetails?.primaryGuest?.phone || 'N/A'}</TableCell>
                      <TableCell>
                        <Chip 
                          label={reservation.room?.roomType || 'N/A'} 
                          size="small" 
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>
                        {reservation.room?.roomNumber || 'N/A'}
                      </TableCell>
                      <TableCell>
                        {reservation.dates?.checkInDate 
                          ? new Date(reservation.dates.checkInDate).toLocaleDateString()
                          : 'N/A'}
                      </TableCell>
                      <TableCell>
                        {reservation.dates?.checkOutDate 
                          ? new Date(reservation.dates.checkOutDate).toLocaleDateString()
                          : 'N/A'}
                      </TableCell>
                      <TableCell>{reservation.rateDetails?.numberOfNights || 0}</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                        ${(reservation.rateDetails?.totalAmount || 0).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={reservation.status || 'Pending'} 
                          color={getStatusColor(reservation.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton 
                          size="small" 
                          color="primary"
                          onClick={() => handleViewReservation(reservation)}
                        >
                          <Visibility />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Table Footer with Count */}
          {reservations.length > 0 && (
            <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider', textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Showing {reservations.length} reservation{reservations.length !== 1 ? 's' : ''}
                {searchQuery || filterStatus ? ' (filtered)' : ''}
              </Typography>
            </Box>
          )}
        </Paper>

        {/* View Reservation Dialog */}
        <Dialog 
          open={viewDialog} 
          onClose={() => setViewDialog(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle sx={{ bgcolor: 'primary.main', color: 'white' }}>
            Reservation Details
          </DialogTitle>
          <DialogContent sx={{ mt: 2 }}>
            {selectedReservation && (
              <Box>
                {/* Guest Information */}
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                  Guest Information
                </Typography>
                <Grid container spacing={2} sx={{ mb: 3 }}>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Reservation ID</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500, fontFamily: 'monospace' }}>
                      {selectedReservation.reservationID}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Status</Typography>
                    <Box sx={{ mt: 0.5 }}>
                      <Chip 
                        label={selectedReservation.status} 
                        color={getStatusColor(selectedReservation.status)}
                        size="small"
                      />
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Guest Name</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {selectedReservation.guestDetails?.primaryGuest?.name || 'N/A'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Email</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {selectedReservation.guestDetails?.primaryGuest?.email || 'N/A'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Phone</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {selectedReservation.guestDetails?.primaryGuest?.phone || 'N/A'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Number of Guests</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {selectedReservation.guestDetails?.numberOfGuests || 1}
                    </Typography>
                  </Grid>
                </Grid>

                {/* Room Information */}
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                  Room Information
                </Typography>
                <Grid container spacing={2} sx={{ mb: 3 }}>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Room Number</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {selectedReservation.room?.roomNumber || 'N/A'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Room Type</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {selectedReservation.room?.roomType || 'N/A'}
                    </Typography>
                  </Grid>
                </Grid>

                {/* Stay Information */}
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                  Stay Information
                </Typography>
                <Grid container spacing={2} sx={{ mb: 3 }}>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Check-In Date</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {selectedReservation.dates?.checkInDate 
                        ? new Date(selectedReservation.dates.checkInDate).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })
                        : 'N/A'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Check-Out Date</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {selectedReservation.dates?.checkOutDate 
                        ? new Date(selectedReservation.dates.checkOutDate).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })
                        : 'N/A'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Number of Nights</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {selectedReservation.rateDetails?.numberOfNights || 0} night(s)
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Room Rate (per night)</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      ${(selectedReservation.rateDetails?.roomRate || 0).toLocaleString()}
                    </Typography>
                  </Grid>
                </Grid>

                {/* Payment Information */}
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                  Payment Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Base Amount</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      ${(selectedReservation.rateDetails?.baseAmount || 0).toLocaleString()}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Taxes & Fees</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      ${((selectedReservation.rateDetails?.totalAmount || 0) - (selectedReservation.rateDetails?.baseAmount || 0)).toLocaleString()}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Total Amount</Typography>
                    <Typography variant="h6" color="primary" sx={{ fontWeight: 'bold' }}>
                      ${(selectedReservation.rateDetails?.totalAmount || 0).toLocaleString()}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Payment Status</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {selectedReservation.paymentDetails?.paymentStatus || 'Pending'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Payment Method</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {selectedReservation.paymentDetails?.paymentMethod || 'N/A'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Amount Paid</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      ${(selectedReservation.paymentDetails?.totalPaid || 0).toLocaleString()}
                    </Typography>
                  </Grid>
                </Grid>

                {/* Special Requests */}
                {selectedReservation.specialRequests && (
                  <Box sx={{ mt: 3 }}>
                    <Typography variant="h6" sx={{ mb: 1, fontWeight: 'bold' }}>
                      Special Requests
                    </Typography>
                    <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                      <Typography variant="body2">
                        {selectedReservation.specialRequests}
                      </Typography>
                    </Paper>
                  </Box>
                )}
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setViewDialog(false)} variant="contained">
              Close
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </PortalLayout>
  );
};

export default TravelCompanyDashboardImproved;
