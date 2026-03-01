import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Button,
  TextField,
  Divider,
  Card,
  CardContent,
  CardMedia,
  Chip,
} from '@mui/material';
import {
  CheckCircle,
  CalendarToday,
  People,
  KingBed,
} from '@mui/icons-material';
import Navbar from '../components/Navbar';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useCurrency } from '../contexts/CurrencyContext';

const BookingPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { room, bookingData } = location.state || {};
  const { format: formatCurrency } = useCurrency();
  
  const [specialRequests, setSpecialRequests] = useState('');
  const [loading, setLoading] = useState(false);

  if (!room || !bookingData) {
    navigate('/rooms');
    return null;
  }

  const calculateNights = () => {
    const checkIn = new Date(bookingData.checkIn);
    const checkOut = new Date(bookingData.checkOut);
    const diffTime = Math.abs(checkOut - checkIn);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const nights = calculateNights();
  const totalPrice = nights * room.price;

  const handleConfirmBooking = async () => {
    setLoading(true);
    
    try {
      // Calculate values needed for backend
      const checkInDate = new Date(bookingData.checkIn);
      const checkOutDate = new Date(bookingData.checkOut);
      const numberOfNights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
      const baseAmount = room.price * numberOfNights;
      
      // Format data according to backend requirements
      const reservationData = {
        room: room._id || room.id || room.name, // Use room ID if available, otherwise name
        dates: {
          checkInDate: bookingData.checkIn,
          checkOutDate: bookingData.checkOut,
        },
        guestDetails: {
          numberOfGuests: bookingData.guests,
        },
        rateDetails: {
          roomRate: room.price,
          numberOfNights: numberOfNights,
          baseAmount: baseAmount,
          // Don't send totalAmount - let backend calculate with taxes and fees
        },
        bookingSource: 'Web',
      };
      
      // Only add specialRequests if it has content
      if (specialRequests && specialRequests.trim()) {
        reservationData.specialRequests = specialRequests.trim();
      }
      
      console.log('Sending booking data:', reservationData);

      const response = await api.post('/api/bookings', reservationData);
      
      console.log('Booking response:', response.data);
      toast.success('Booking confirmed successfully!');
      navigate('/my-bookings');
    } catch (error) {
      console.error('Booking error:', error);
      console.error('Error response:', error.response?.data);
      const errorMessage = error.response?.data?.message || error.response?.data?.error || 'Failed to create booking. Please try again.';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ bgcolor: '#fafafa', minHeight: '100vh' }}>
      <Navbar />

      <Container maxWidth="lg" sx={{ mt: 12, mb: 6 }}>
        <Typography variant="h3" sx={{ fontWeight: 800, mb: 4 }}>
          Confirm Your Booking
        </Typography>

        <Grid container spacing={4}>
          {/* Booking Details */}
          <Grid item xs={12} md={8}>
            <Paper elevation={2} sx={{ p: 4, borderRadius: 3, mb: 3 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>
                Booking Details
              </Typography>

              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <CalendarToday color="primary" />
                    <Typography variant="subtitle2" color="text.secondary">
                      Check-in
                    </Typography>
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {new Date(bookingData.checkIn).toLocaleDateString('en-US', {
                      weekday: 'short',
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <CalendarToday color="primary" />
                    <Typography variant="subtitle2" color="text.secondary">
                      Check-out
                    </Typography>
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {new Date(bookingData.checkOut).toLocaleDateString('en-US', {
                      weekday: 'short',
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <People color="primary" />
                    <Typography variant="subtitle2" color="text.secondary">
                      Guests
                    </Typography>
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {bookingData.guests} {bookingData.guests === 1 ? 'Guest' : 'Guests'}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <KingBed color="primary" />
                    <Typography variant="subtitle2" color="text.secondary">
                      Nights
                    </Typography>
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {nights} {nights === 1 ? 'Night' : 'Nights'}
                  </Typography>
                </Grid>
              </Grid>
            </Paper>

            <Paper elevation={2} sx={{ p: 4, borderRadius: 3 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>
                Special Requests
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={4}
                placeholder="Any special requests? (e.g., early check-in, high floor, etc.)"
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
            </Paper>
          </Grid>

          {/* Room Summary */}
          <Grid item xs={12} md={4}>
            <Card
              sx={{
                borderRadius: 3,
                position: 'sticky',
                top: 100,
              }}
            >
              <CardMedia
                component="img"
                height="200"
                image={room.image}
                alt={room.name}
              />
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
                  {room.name}
                </Typography>

                <Box sx={{ mb: 3 }}>
                  {room.features.slice(0, 4).map((feature, index) => (
                    <Chip
                      key={index}
                      label={feature}
                      size="small"
                      sx={{
                        mr: 0.5,
                        mb: 0.5,
                        bgcolor: 'rgba(25, 118, 210, 0.08)',
                        color: 'primary.main',
                      }}
                    />
                  ))}
                </Box>

                <Divider sx={{ mb: 2 }} />

                <Box sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">
                      {formatCurrency(room.price)} × {nights} nights
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {formatCurrency(totalPrice)}
                    </Typography>
                  </Box>
                </Box>

                <Divider sx={{ mb: 2 }} />

                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Total
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    {formatCurrency(totalPrice)}
                  </Typography>
                </Box>

                <Button
                  variant="contained"
                  fullWidth
                  size="large"
                  startIcon={<CheckCircle />}
                  onClick={handleConfirmBooking}
                  disabled={loading}
                  sx={{
                    py: 1.5,
                    borderRadius: 2,
                    fontWeight: 600,
                    boxShadow: 2,
                    '&:hover': {
                      boxShadow: 4,
                    },
                  }}
                >
                  {loading ? 'Processing...' : 'Confirm Booking'}
                </Button>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default BookingPage;
