import { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Button,
  CircularProgress,
  Divider,
} from '@mui/material';
import {
  CalendarToday,
  People,
  CheckCircle,
  Schedule,
  Cancel,
} from '@mui/icons-material';
import Navbar from '../components/Navbar';
import api from '../services/api';
import { toast } from 'react-toastify';
import { useCurrency } from '../contexts/CurrencyContext';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const { format: formatCurrency } = useCurrency();

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/bookings/my-bookings');

      const transformedBookings = (response.data.data || []).map((reservation) => {
        let roomImage;
        if (reservation.room?.image) {
          if (typeof reservation.room.image === 'string') {
            roomImage = reservation.room.image;
          } else if (typeof reservation.room.image === 'object' && reservation.room.image.url) {
            roomImage = reservation.room.image.url;
          }
        } else if (reservation.room?.images?.length > 0) {
          roomImage = reservation.room.images[0];
        } else {
          roomImage = 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80';
        }

        return {
          _id: reservation._id,
          roomName: reservation.room?.roomType || 'Room',
          roomNumber: reservation.room?.roomNumber,
          roomImage,
          checkIn: reservation.dates?.checkInDate,
          checkOut: reservation.dates?.checkOutDate,
          guests: reservation.guestDetails?.numberOfGuests || 1,
          status: reservation.status,
          totalPrice: reservation.rateDetails?.totalAmount || 0,
          nights: reservation.rateDetails?.numberOfNights || 0,
          specialRequests:
            Array.isArray(reservation.notes) && reservation.notes.length > 0
              ? reservation.notes[0].note
              : reservation.specialRequests || '',
        };
      });

      setBookings(transformedBookings);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
        return 'success';
      case 'pending':
        return 'warning';
      case 'cancelled':
        return 'error';
      case 'completed':
        return 'info';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
        return <CheckCircle />;
      case 'pending':
        return <Schedule />;
      case 'cancelled':
        return <Cancel />;
      default:
        return <CheckCircle />;
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          bgcolor: '#fafafa',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Navbar />
        <Container
          maxWidth="lg"
          sx={{
            flex: 1,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            py: 8,
          }}
        >
          <Box sx={{ textAlign: 'center' }}>
            <CircularProgress size={60} sx={{ color: 'primary.main' }} />
            <Typography
              variant="h6"
              sx={{ mt: 3, color: 'text.secondary', fontWeight: 500 }}
            >
              Loading your bookings...
            </Typography>
          </Box>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: '#f9fafb', minHeight: '100vh' }}>
      <Navbar />
      <Container maxWidth="lg" sx={{ mt: 12, mb: 6 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 4 }}>
          My Bookings
        </Typography>

        {bookings.length === 0 ? (
          <Paper
            sx={{
              p: 8,
              textAlign: 'center',
              borderRadius: 3,
              border: '2px dashed',
              borderColor: 'divider',
              backgroundColor: '#fff',
            }}
          >
            <Typography
              variant="h5"
              sx={{ fontWeight: 600, mb: 2, color: 'text.secondary' }}
            >
              No bookings yet
            </Typography>
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ mb: 3 }}
            >
              Start planning your perfect stay.
            </Typography>
            <Button
              variant="contained"
              href="/rooms"
              sx={{ borderRadius: 2, px: 4, py: 1.2 }}
            >
              Browse Rooms
            </Button>
          </Paper>
        ) : (
          <Grid container spacing={3}>
            {bookings.map((booking) => (
              <Grid item xs={12} key={booking._id}>
                <Card
                  sx={{
                    borderRadius: 3,
                    overflow: 'hidden',
                    boxShadow: '0 3px 10px rgba(0,0,0,0.08)',
                    transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 6px 16px rgba(0,0,0,0.12)',
                    },
                  }}
                >
                  <Grid container alignItems="stretch">
                    {/* Fixed-size image section */}
                    <Grid
                      item
                      xs={12}
                      md={4}
                      sx={{
                        height: { xs: 200, md: 220 },
                        overflow: 'hidden',
                      }}
                    >
                      <CardMedia
                        component="img"
                        image={booking.roomImage}
                        alt={booking.roomName}
                        sx={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                      />
                    </Grid>

                    {/* Details Section */}
                    <Grid item xs={12} md={8}>
                      <CardContent
                        sx={{
                          p: { xs: 2.5, md: 3 },
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          backgroundColor: '#fff',
                        }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            mb: 2,
                          }}
                        >
                          <Box>
                            <Typography variant="h6" sx={{ fontWeight: 700 }}>
                              {booking.roomName}
                            </Typography>
                            {booking.roomNumber && (
                              <Typography
                                variant="body2"
                                color="text.secondary"
                              >
                                Room #{booking.roomNumber}
                              </Typography>
                            )}
                          </Box>
                          <Chip
                            icon={getStatusIcon(booking.status)}
                            label={booking.status}
                            color={getStatusColor(booking.status)}
                            sx={{
                              fontWeight: 600,
                              textTransform: 'capitalize',
                            }}
                          />
                        </Box>

                        <Divider sx={{ mb: 2 }} />

                        <Grid container spacing={2}>
                          <Grid item xs={6} sm={3}>
                            <Typography variant="caption" color="text.secondary">
                              Check-in
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 600 }}>
                              {new Date(booking.checkIn).toLocaleDateString()}
                            </Typography>
                          </Grid>
                          <Grid item xs={6} sm={3}>
                            <Typography variant="caption" color="text.secondary">
                              Check-out
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 600 }}>
                              {new Date(booking.checkOut).toLocaleDateString()}
                            </Typography>
                          </Grid>
                          <Grid item xs={6} sm={3}>
                            <Typography variant="caption" color="text.secondary">
                              Guests
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 600 }}>
                              {booking.guests} {booking.guests === 1 ? 'Guest' : 'Guests'}
                            </Typography>
                          </Grid>
                          <Grid item xs={6} sm={3}>
                            <Typography variant="caption" color="text.secondary">
                              Total Price
                            </Typography>
                            <Typography
                              variant="h6"
                              sx={{ fontWeight: 700, color: 'primary.main' }}
                            >
                              {formatCurrency(booking.totalPrice)}
                            </Typography>
                          </Grid>
                        </Grid>

                        {booking.specialRequests && (
                          <Box sx={{ mt: 2 }}>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              Special Requests
                            </Typography>
                            <Typography variant="body2" sx={{ mt: 0.5 }}>
                              {booking.specialRequests}
                            </Typography>
                          </Box>
                        )}
                      </CardContent>
                    </Grid>
                  </Grid>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>
    </Box>
  );
};

export default MyBookings;
