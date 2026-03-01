import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Container,
  Paper,
  Divider,
  IconButton,
  Stepper,
  Step,
  StepLabel,
  Rating,
  Avatar,
  Fade,
  Slide,
  CircularProgress,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  Search,
  Hotel,
  CalendarToday,
  People,
  FilterList,
  CheckCircle,
  Close,
  ArrowForward,
  Wifi,
  AcUnit,
  Restaurant,
  LocalParking,
  Tv,
  Pool,
  FitnessCenter,
  RoomService,
  Star,
  KingBed,
  SingleBed,
  Bathtub,
  Balcony,
  EventAvailable,
  PersonOutline
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../../contexts/AuthContext';
import { useCurrency } from '../../contexts/CurrencyContext';

const BookRoomImproved = () => {
  const { user } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { format: formatCurrency, currencySymbol } = useCurrency();
  
  const [searchParams, setSearchParams] = useState({
    checkInDate: new Date(),
    checkOutDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
    guests: 1,
    roomType: 'any'
  });
  const [availableRooms, setAvailableRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [bookingDialog, setBookingDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [specialRequests, setSpecialRequests] = useState('');
  const [activeStep, setActiveStep] = useState(0);
  const [searchPerformed, setSearchPerformed] = useState(false);

  const roomTypes = [
    { value: 'any', label: 'Any Room Type' },
    { value: 'standard', label: 'Standard Room' },
    { value: 'deluxe', label: 'Deluxe Room' },
    { value: 'suite', label: 'Suite' },
    { value: 'presidential', label: 'Presidential Suite' }
  ];

  const amenityIcons = {
    'WiFi': <Wifi sx={{ fontSize: 18 }} />,
    'Free WiFi': <Wifi sx={{ fontSize: 18 }} />,
    'Air Conditioning': <AcUnit sx={{ fontSize: 18 }} />,
    'AC': <AcUnit sx={{ fontSize: 18 }} />,
    'Mini Bar': <Restaurant sx={{ fontSize: 18 }} />,
    'Restaurant': <Restaurant sx={{ fontSize: 18 }} />,
    'Parking': <LocalParking sx={{ fontSize: 18 }} />,
    'TV': <Tv sx={{ fontSize: 18 }} />,
    'Smart TV': <Tv sx={{ fontSize: 18 }} />,
    'Pool': <Pool sx={{ fontSize: 18 }} />,
    'Gym': <FitnessCenter sx={{ fontSize: 18 }} />,
    'Room Service': <RoomService sx={{ fontSize: 18 }} />,
    'King Bed': <KingBed sx={{ fontSize: 18 }} />,
    'Bathtub': <Bathtub sx={{ fontSize: 18 }} />,
    'Balcony': <Balcony sx={{ fontSize: 18 }} />
  };

  const steps = ['Search', 'Select Room', 'Confirm'];

  const searchAvailableRooms = async () => {
    setLoading(true);
    setSearchPerformed(true);
    setActiveStep(1);
    try {
      const response = await axios.get('/api/rooms/availability', {
        params: {
          checkInDate: searchParams.checkInDate.toISOString(),
          checkOutDate: searchParams.checkOutDate.toISOString(),
          guests: searchParams.guests,
          roomType: searchParams.roomType !== 'any' ? searchParams.roomType : undefined
        }
      });
      
      setAvailableRooms(response.data.data);
      toast.success(`Found ${response.data.data.length} available rooms`);
    } catch (error) {
      toast.error('Error searching for available rooms');
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookRoom = async () => {
    try {
      const bookingData = {
        customerId: user._id,
        roomId: selectedRoom._id,
        checkInDate: searchParams.checkInDate,
        checkOutDate: searchParams.checkOutDate,
        numberOfGuests: searchParams.guests,
        specialRequests: specialRequests
      };

      const response = await axios.post('/api/reservations', bookingData);
      
      toast.success('🎉 Room booked successfully!');
      setBookingDialog(false);
      setSelectedRoom(null);
      setSpecialRequests('');
      setActiveStep(2);
      
      setTimeout(() => {
        searchAvailableRooms();
      }, 2000);
    } catch (error) {
      toast.error('Error booking room');
      console.error('Booking error:', error);
    }
  };

  const getAmenityIcon = (amenity) => {
    return amenityIcons[amenity] || <CheckCircle sx={{ fontSize: 18 }} />;
  };

  const getRoomTypeImage = (room) => {
    const roomType = room?.roomType?.toLowerCase() || 'standard';
    const images = {
      'standard': 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80',
      'deluxe': 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80',
      'suite': 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80',
      'presidential': 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80'
    };
    return images[roomType] || images['standard'];
  };

  const calculateNights = () => {
    const timeDiff = searchParams.checkOutDate.getTime() - searchParams.checkInDate.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  };

  const calculateTotal = (room) => {
    const nights = calculateNights();
    return (room.pricePerNight * nights).toFixed(2);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ bgcolor: '#fafafa', minHeight: '100vh', pb: 6 }}>
        {/* Hero Section */}
        <Box
          sx={{
            background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
            color: 'white',
            py: { xs: 6, md: 8 },
            mb: -6,
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundImage: 'url(https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1920&q=80)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: 0.15,
              zIndex: 0
            }
          }}
        >
          <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              <Typography 
                variant="h2" 
                sx={{ 
                  fontWeight: 800,
                  mb: 2,
                  fontSize: { xs: '2rem', md: '3rem' },
                  textShadow: '2px 2px 4px rgba(0,0,0,0.2)'
                }}
              >
                Book Your Perfect Room
              </Typography>
              <Typography 
                variant="h6" 
                sx={{ 
                  opacity: 0.95,
                  fontSize: { xs: '1rem', md: '1.25rem' },
                  textShadow: '1px 1px 2px rgba(0,0,0,0.2)'
                }}
              >
                Find and reserve your ideal accommodation
              </Typography>
            </Box>

            {/* Progress Stepper */}
            <Box sx={{ maxWidth: 600, mx: 'auto', mb: 6 }}>
              <Stepper activeStep={activeStep} alternativeLabel>
                {steps.map((label) => (
                  <Step key={label}>
                    <StepLabel 
                      sx={{
                        '& .MuiStepLabel-label': {
                          color: 'rgba(255,255,255,0.7)',
                          fontWeight: 600
                        },
                        '& .MuiStepLabel-label.Mui-active': {
                          color: 'white',
                          fontWeight: 700
                        },
                        '& .MuiStepLabel-label.Mui-completed': {
                          color: 'white'
                        },
                        '& .MuiStepIcon-root': {
                          color: 'rgba(255,255,255,0.3)',
                          fontSize: '2rem'
                        },
                        '& .MuiStepIcon-root.Mui-active': {
                          color: 'white'
                        },
                        '& .MuiStepIcon-root.Mui-completed': {
                          color: 'white'
                        }
                      }}
                    >
                      {label}
                    </StepLabel>
                  </Step>
                ))}
              </Stepper>
            </Box>

            {/* Search Form */}
            <Paper
              elevation={8}
              sx={{
                p: { xs: 3, md: 4 },
                borderRadius: 4,
                background: 'rgba(255,255,255,0.98)',
                backdropFilter: 'blur(10px)'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <Search sx={{ fontSize: 32, color: 'primary.main', mr: 2 }} />
                <Typography 
                  variant="h5" 
                  sx={{ 
                    fontWeight: 700,
                    color: 'text.primary'
                  }}
                >
                  Search Available Rooms
                </Typography>
              </Box>

              <Grid container spacing={3}>
                <Grid item xs={12} sm={6} md={3}>
                  <DatePicker
                    label="Check-in Date"
                    value={searchParams.checkInDate}
                    onChange={(date) => setSearchParams({ ...searchParams, checkInDate: date })}
                    renderInput={(params) => (
                      <TextField 
                        {...params} 
                        fullWidth
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2
                          }
                        }}
                      />
                    )}
                    minDate={new Date()}
                  />
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1, color: 'text.secondary' }}>
                    <CalendarToday sx={{ fontSize: 16, mr: 0.5 }} />
                    <Typography variant="caption">
                      {searchParams.checkInDate.toLocaleDateString()}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <DatePicker
                    label="Check-out Date"
                    value={searchParams.checkOutDate}
                    onChange={(date) => setSearchParams({ ...searchParams, checkOutDate: date })}
                    renderInput={(params) => (
                      <TextField 
                        {...params} 
                        fullWidth
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2
                          }
                        }}
                      />
                    )}
                    minDate={searchParams.checkInDate}
                  />
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1, color: 'text.secondary' }}>
                    <CalendarToday sx={{ fontSize: 16, mr: 0.5 }} />
                    <Typography variant="caption">
                      {searchParams.checkOutDate.toLocaleDateString()}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6} md={2}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Guests"
                    value={searchParams.guests}
                    onChange={(e) => setSearchParams({ ...searchParams, guests: parseInt(e.target.value) })}
                    inputProps={{ min: 1, max: 10 }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2
                      }
                    }}
                  />
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1, color: 'text.secondary' }}>
                    <People sx={{ fontSize: 16, mr: 0.5 }} />
                    <Typography variant="caption">
                      {searchParams.guests} {searchParams.guests === 1 ? 'Guest' : 'Guests'}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6} md={2}>
                  <FormControl fullWidth>
                    <InputLabel>Room Type</InputLabel>
                    <Select
                      value={searchParams.roomType}
                      onChange={(e) => setSearchParams({ ...searchParams, roomType: e.target.value })}
                      label="Room Type"
                      sx={{
                        borderRadius: 2
                      }}
                    >
                      {roomTypes.map((type) => (
                        <MenuItem key={type.value} value={type.value}>
                          {type.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1, color: 'text.secondary' }}>
                    <FilterList sx={{ fontSize: 16, mr: 0.5 }} />
                    <Typography variant="caption">
                      Filter by type
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} md={2}>
                  <Button
                    variant="contained"
                    fullWidth
                    onClick={searchAvailableRooms}
                    disabled={loading}
                    startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <Search />}
                    sx={{ 
                      height: '56px',
                      borderRadius: 2,
                      fontWeight: 600,
                      fontSize: '1rem',
                      boxShadow: 3,
                      '&:hover': {
                        boxShadow: 6,
                        transform: 'translateY(-2px)'
                      },
                      transition: 'all 0.3s'
                    }}
                  >
                    {loading ? 'Searching...' : 'Search'}
                  </Button>
                </Grid>
              </Grid>

              {/* Search Summary */}
              {searchPerformed && (
                <Paper
                  elevation={0}
                  sx={{
                    mt: 3,
                    p: 2,
                    bgcolor: 'rgba(25, 118, 210, 0.05)',
                    borderRadius: 2,
                    border: '1px solid rgba(25, 118, 210, 0.2)'
                  }}
                >
                  <Grid container spacing={2}>
                    <Grid item xs={6} sm={3}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <EventAvailable sx={{ color: 'primary.main' }} />
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Nights
                          </Typography>
                          <Typography variant="body1" fontWeight={700}>
                            {calculateNights()}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PersonOutline sx={{ color: 'primary.main' }} />
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Guests
                          </Typography>
                          <Typography variant="body1" fontWeight={700}>
                            {searchParams.guests}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Hotel sx={{ color: 'primary.main' }} />
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Room Type
                          </Typography>
                          <Typography variant="body1" fontWeight={700}>
                            {roomTypes.find(t => t.value === searchParams.roomType)?.label.split(' ')[0] || 'Any'}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CheckCircle sx={{ color: 'success.main' }} />
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Available
                          </Typography>
                          <Typography variant="body1" fontWeight={700} color="success.main">
                            {availableRooms.length} Rooms
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                  </Grid>
                </Paper>
              )}
            </Paper>
          </Container>
        </Box>

        {/* Available Rooms */}
        <Container maxWidth="lg" sx={{ mt: 12 }}>
          {searchPerformed && (
            <>
              <Box sx={{ mb: 4 }}>
                <Typography 
                  variant="h4" 
                  sx={{ 
                    fontWeight: 800,
                    mb: 1,
                    color: 'text.primary'
                  }}
                >
                  Available Rooms
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  {availableRooms.length === 0 
                    ? 'No rooms available for selected dates. Please try different dates.'
                    : `We found ${availableRooms.length} perfect ${availableRooms.length === 1 ? 'room' : 'rooms'} for your stay`
                  }
                </Typography>
              </Box>

              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                  <CircularProgress size={60} />
                </Box>
              ) : (
                <Grid container spacing={4}>
                  {availableRooms.map((room) => (
                    <Grid item xs={12} sm={6} lg={4} key={room._id}>
                      <Card
                        elevation={2}
                        sx={{
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          borderRadius: 3,
                          overflow: 'hidden',
                          transition: 'all 0.3s',
                          border: '1px solid transparent',
                          '&:hover': {
                            transform: 'translateY(-10px)',
                            boxShadow: 8,
                            borderColor: 'primary.main',
                            '& .room-image': {
                              transform: 'scale(1.1)'
                            }
                          }
                        }}
                      >
                        <Box sx={{ position: 'relative', overflow: 'hidden', height: 220 }}>
                          <CardMedia
                            component="img"
                            height="220"
                            image={getRoomTypeImage(room)}
                            alt={`Room ${room.roomNumber}`}
                            className="room-image"
                            sx={{
                              transition: 'transform 0.5s'
                            }}
                          />
                          <Chip
                            label={room.roomType}
                            sx={{
                              position: 'absolute',
                              top: 12,
                              left: 12,
                              bgcolor: 'rgba(255, 255, 255, 0.95)',
                              fontWeight: 700,
                              backdropFilter: 'blur(10px)'
                            }}
                          />
                          <Chip
                            label={`Room ${room.roomNumber}`}
                            sx={{
                              position: 'absolute',
                              top: 12,
                              right: 12,
                              bgcolor: 'rgba(25, 118, 210, 0.95)',
                              color: 'white',
                              fontWeight: 700,
                              backdropFilter: 'blur(10px)'
                            }}
                          />
                        </Box>

                        <CardContent sx={{ flexGrow: 1, p: 3 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                            <Typography variant="h6" sx={{ fontWeight: 700, flex: 1 }}>
                              {room.roomType} Room
                            </Typography>
                            <Rating value={4.5} precision={0.5} size="small" readOnly />
                          </Box>

                          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            {room.bedType} • Max {room.maxOccupancy} guests • Floor {room.floor || '1'}
                          </Typography>

                          <Box sx={{ mb: 2.5 }}>
                            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 1 }}>
                              Amenities
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                              {room.amenities?.slice(0, 6).map((amenity, index) => (
                                <Chip 
                                  key={index}
                                  icon={getAmenityIcon(amenity)}
                                  label={amenity}
                                  size="small"
                                  sx={{
                                    bgcolor: 'rgba(25, 118, 210, 0.08)',
                                    color: 'primary.main',
                                    fontWeight: 600,
                                    fontSize: '0.75rem'
                                  }}
                                />
                              ))}
                            </Box>
                          </Box>

                          <Divider sx={{ mb: 2.5 }} />

                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Box>
                              <Typography variant="caption" color="text.secondary">
                                Price per night
                              </Typography>
                              <Typography variant="h4" sx={{ color: 'primary.main', fontWeight: 800 }}>
                                {formatCurrency(room.pricePerNight)}
                              </Typography>
                            </Box>
                            <Box sx={{ textAlign: 'right' }}>
                              <Typography variant="caption" color="text.secondary">
                                Total for {calculateNights()} {calculateNights() === 1 ? 'night' : 'nights'}
                              </Typography>
                              <Typography variant="h5" sx={{ fontWeight: 700, color: 'success.main' }}>
                                {formatCurrency(calculateTotal(room))}
                              </Typography>
                            </Box>
                          </Box>

                          <Button
                            variant="contained"
                            fullWidth
                            size="large"
                            startIcon={<CheckCircle />}
                            onClick={() => {
                              setSelectedRoom(room);
                              setBookingDialog(true);
                            }}
                            sx={{
                              borderRadius: 2,
                              py: 1.5,
                              fontWeight: 600,
                              fontSize: '1rem',
                              boxShadow: 2,
                              '&:hover': {
                                boxShadow: 4,
                                transform: 'translateY(-2px)'
                              },
                              transition: 'all 0.3s'
                            }}
                          >
                            Book This Room
                          </Button>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </>
          )}

          {!searchPerformed && (
            <Paper
              elevation={0}
              sx={{
                p: 8,
                textAlign: 'center',
                bgcolor: 'white',
                borderRadius: 4,
                border: '2px dashed',
                borderColor: 'divider'
              }}
            >
              <Hotel sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
                Start Your Search
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Select your dates and preferences above to find available rooms
              </Typography>
            </Paper>
          )}
        </Container>

        {/* Booking Dialog */}
        <Dialog 
          open={bookingDialog} 
          onClose={() => setBookingDialog(false)} 
          maxWidth="md" 
          fullWidth
          PaperProps={{
            sx: { borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ pb: 1 }}>
            <Typography variant="h5" sx={{ fontWeight: 800, color: 'primary.main' }}>
              Confirm Your Booking
            </Typography>
            <IconButton
              onClick={() => setBookingDialog(false)}
              sx={{
                position: 'absolute',
                right: 16,
                top: 16,
                color: 'grey.500'
              }}
            >
              <Close />
            </IconButton>
          </DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            {selectedRoom && (
              <Box>
                {/* Room Image */}
                <Box
                  component="img"
                  src={getRoomTypeImage(selectedRoom)}
                  alt={`Room ${selectedRoom.roomNumber}`}
                  sx={{
                    width: '100%',
                    height: 250,
                    objectFit: 'cover',
                    borderRadius: 3,
                    mb: 3,
                    boxShadow: 3
                  }}
                />

                <Grid container spacing={3}>
                  {/* Room Details */}
                  <Grid item xs={12} md={6}>
                    <Paper elevation={0} sx={{ p: 3, bgcolor: '#fafafa', borderRadius: 2, height: '100%' }}>
                      <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: 'primary.main' }}>
                        Room Details
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="body2" color="text.secondary">Room Number:</Typography>
                          <Typography variant="body1" fontWeight={600}>{selectedRoom.roomNumber}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="body2" color="text.secondary">Room Type:</Typography>
                          <Typography variant="body1" fontWeight={600}>{selectedRoom.roomType}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="body2" color="text.secondary">Bed Type:</Typography>
                          <Typography variant="body1" fontWeight={600}>{selectedRoom.bedType}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="body2" color="text.secondary">Max Guests:</Typography>
                          <Typography variant="body1" fontWeight={600}>{selectedRoom.maxOccupancy}</Typography>
                        </Box>
                      </Box>
                    </Paper>
                  </Grid>

                  {/* Booking Details */}
                  <Grid item xs={12} md={6}>
                    <Paper elevation={0} sx={{ p: 3, bgcolor: '#fafafa', borderRadius: 2, height: '100%' }}>
                      <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: 'primary.main' }}>
                        Booking Details
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="body2" color="text.secondary">Check-in:</Typography>
                          <Typography variant="body1" fontWeight={600}>
                            {searchParams.checkInDate.toLocaleDateString('en-US', { 
                              month: 'short', 
                              day: 'numeric', 
                              year: 'numeric' 
                            })}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="body2" color="text.secondary">Check-out:</Typography>
                          <Typography variant="body1" fontWeight={600}>
                            {searchParams.checkOutDate.toLocaleDateString('en-US', { 
                              month: 'short', 
                              day: 'numeric', 
                              year: 'numeric' 
                            })}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="body2" color="text.secondary">Guests:</Typography>
                          <Typography variant="body1" fontWeight={600}>{searchParams.guests}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="body2" color="text.secondary">Nights:</Typography>
                          <Typography variant="body1" fontWeight={600}>{calculateNights()}</Typography>
                        </Box>
                      </Box>
                    </Paper>
                  </Grid>

                  {/* Price Breakdown */}
                  <Grid item xs={12}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        bgcolor: 'rgba(25, 118, 210, 0.08)',
                        borderRadius: 2,
                        border: '2px solid',
                        borderColor: 'primary.main'
                      }}
                    >
                      <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                        Price Breakdown
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="body1">
                            {formatCurrency(selectedRoom.pricePerNight)} × {calculateNights()} {calculateNights() === 1 ? 'night' : 'nights'}
                          </Typography>
                          <Typography variant="body1" fontWeight={600}>
                            {formatCurrency(calculateTotal(selectedRoom))}
                          </Typography>
                        </Box>
                        <Divider />
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="h6" sx={{ fontWeight: 700 }}>
                            Total Amount
                          </Typography>
                          <Typography variant="h4" sx={{ color: 'primary.main', fontWeight: 800 }}>
                            {formatCurrency(calculateTotal(selectedRoom))}
                          </Typography>
                        </Box>
                      </Box>
                    </Paper>
                  </Grid>

                  {/* Special Requests */}
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      multiline
                      rows={3}
                      label="Special Requests (Optional)"
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      placeholder="E.g., Late check-in, extra pillows, high floor, etc."
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2
                        }
                      }}
                    />
                  </Grid>
                </Grid>
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 2 }}>
            <Button 
              onClick={() => setBookingDialog(false)}
              sx={{
                px: 3,
                py: 1.2,
                borderRadius: 2,
                fontWeight: 600
              }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleBookRoom} 
              variant="contained"
              size="large"
              endIcon={<ArrowForward />}
              sx={{
                px: 4,
                py: 1.2,
                borderRadius: 2,
                fontWeight: 600,
                boxShadow: 3,
                '&:hover': {
                  boxShadow: 6,
                  transform: 'translateY(-2px)'
                },
                transition: 'all 0.3s'
              }}
            >
              Confirm Booking
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
};

export default BookRoomImproved;
