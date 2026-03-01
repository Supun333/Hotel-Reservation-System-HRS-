import { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Button,
  Chip,
  TextField,
  Rating,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  People,
  KingBed,
  CalendarToday,
  Refresh,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../contexts/AuthContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { toast } from 'react-toastify';
import api from '../services/api';

const Rooms = () => {
  const { format: formatCurrency, currencySymbol } = useCurrency();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [bookingData, setBookingData] = useState({
    checkIn: '',
    checkOut: '',
    guests: 1,
  });
  const [filterDates, setFilterDates] = useState({
    checkIn: '',
    checkOut: '',
  });
  const [searchingAvailability, setSearchingAvailability] = useState(false);
  const [guestCount, setGuestCount] = useState(1);
  const [groupByFloor, setGroupByFloor] = useState(true);
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    roomType: '',
    floor: '',
  });
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async (checkInDate = null, checkOutDate = null) => {
    try {
      setLoading(true);
      setError(null);
      
      // Build query params
      let queryParams = '';
      if (checkInDate && checkOutDate) {
        queryParams = `?checkIn=${checkInDate}&checkOut=${checkOutDate}`;
      }
      
      const response = await api.get(`/api/rooms/available${queryParams}`);
      
      console.log('Raw API response:', response.data);
      
      // Transform backend room data to frontend format
      const transformedRooms = response.data.data
        .map(room => {
          // Handle different image formats
          let imageUrl;
          if (typeof room.image === 'string') {
            // Image is a direct URL string
            imageUrl = room.image;
          } else if (room.image && typeof room.image === 'object') {
            // Image is an object with url property
            imageUrl = room.image.url;
          } else if (room.images && Array.isArray(room.images) && room.images.length > 0) {
            // Images array exists
            imageUrl = room.images[0];
          } else {
            // Fallback to default image
            imageUrl = getDefaultImage(room.name || room.roomType);
          }
          
          // Handle size - convert to string
          let sizeStr;
          if (typeof room.size === 'object' && room.size.area) {
            sizeStr = `${room.size.area} ${room.size.unit}`;
          } else if (typeof room.size === 'string') {
            sizeStr = room.size;
          } else {
            sizeStr = '30 sq ft';
          }
          
          // Ensure features is an array
          let featuresArray;
          if (Array.isArray(room.features)) {
            featuresArray = room.features;
          } else if (Array.isArray(room.amenities)) {
            featuresArray = room.amenities;
          } else {
            featuresArray = ['Free WiFi', 'Air Conditioning', 'TV'];
          }
          
          return {
            _id: room._id,
            id: room._id,
            name: room.name || room.roomType,
            roomNumber: room.roomNumber,
            image: imageUrl,
            price: room.price || room.dailyRate || room.baseRate || 149,
            rating: room.rating || 4.5,
            size: sizeStr,
            maxGuests: room.maxGuests || room.capacity?.maxOccupancy || 2,
            bedType: room.bedType || room.capacity?.bedType || 'Queen Bed',
            features: featuresArray,
            description: room.description || `Comfortable ${room.name || room.roomType} with modern amenities.`,
            status: room.status,
            floor: room.floor,
          };
        });

      console.log('Transformed rooms:', transformedRooms);
      setRooms(transformedRooms);
      
      if (checkInDate && checkOutDate) {
        toast.success(`Found ${transformedRooms.length} available rooms for selected dates`);
      }
    } catch (err) {
      console.error('Error fetching rooms:', err);
      setError('Failed to load rooms. Please try again.');
      toast.error('Failed to load rooms');
    } finally {
      setLoading(false);
      setSearchingAvailability(false);
    }
  };

  const getDefaultImage = (roomType) => {
    const images = {
      'Standard': 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80',
      'Deluxe': 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80',
      'Suite': 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80',
      'Presidential Suite': 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&q=80',
      'Family Room': 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80',
    };
    return images[roomType] || 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80';
  };

  const handleBookNow = (room) => {
    if (!isAuthenticated) {
      toast.info('Please login to book a room');
      navigate('/login');
      return;
    }

    // Validate guest count against room capacity
    if (guestCount > room.maxGuests) {
      toast.error(`This room can accommodate a maximum of ${room.maxGuests} guests. Please select a different room or reduce guest count.`);
      return;
    }

    setSelectedRoom(room);
    // Pre-fill booking dialog with filter dates if available
    if (filterDates.checkIn && filterDates.checkOut) {
      setBookingData({
        checkIn: filterDates.checkIn,
        checkOut: filterDates.checkOut,
        guests: guestCount || 1,
      });
    } else {
      setBookingData({
        ...bookingData,
        guests: guestCount || 1,
      });
    }
    setBookingDialogOpen(true);
  };

  const handleSearchAvailability = () => {
    if (!filterDates.checkIn || !filterDates.checkOut) {
      toast.error('Please select both check-in and check-out dates');
      return;
    }

    if (!guestCount || guestCount < 1) {
      toast.error('Please specify the number of guests');
      return;
    }

    const checkIn = new Date(filterDates.checkIn);
    const checkOut = new Date(filterDates.checkOut);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (checkIn < today) {
      toast.error('Check-in date cannot be in the past');
      return;
    }
    
    if (checkOut <= checkIn) {
      toast.error('Check-out date must be after check-in date');
      return;
    }

    setSearchingAvailability(true);
    fetchRooms(filterDates.checkIn, filterDates.checkOut);
  };

  const handleClearFilters = () => {
    setFilterDates({ checkIn: '', checkOut: '' });
    setGuestCount(1);
    setFilters({ minPrice: '', maxPrice: '', roomType: '', floor: '' });
    fetchRooms();
  };

  const handleBookingSubmit = () => {
    if (!bookingData.checkIn || !bookingData.checkOut) {
      toast.error('Please select check-in and check-out dates');
      return;
    }

    const checkIn = new Date(bookingData.checkIn);
    const checkOut = new Date(bookingData.checkOut);
    
    if (checkOut <= checkIn) {
      toast.error('Check-out date must be after check-in date');
      return;
    }

    // Validate guest count
    if (bookingData.guests > selectedRoom.maxGuests) {
      toast.error(`This room can accommodate a maximum of ${selectedRoom.maxGuests} guests`);
      return;
    }

    navigate('/booking', {
      state: {
        room: selectedRoom,
        bookingData: bookingData,
      },
    });
  };

  // Filter rooms based on all criteria
  const getFilteredRooms = () => {
    let filtered = [...rooms];

    // Filter by guest count
    if (guestCount > 0) {
      filtered = filtered.filter(room => room.maxGuests >= guestCount);
    }

    // Filter by price range
    if (filters.minPrice) {
      filtered = filtered.filter(room => room.price >= parseFloat(filters.minPrice));
    }
    if (filters.maxPrice) {
      filtered = filtered.filter(room => room.price <= parseFloat(filters.maxPrice));
    }

    // Filter by room type
    if (filters.roomType) {
      filtered = filtered.filter(room => room.name.toLowerCase().includes(filters.roomType.toLowerCase()));
    }

    // Filter by floor
    if (filters.floor) {
      filtered = filtered.filter(room => room.floor === parseInt(filters.floor));
    }

    return filtered;
  };

  // Group rooms by floor
  const getRoomsByFloor = () => {
    const filtered = getFilteredRooms();
    const grouped = {};
    
    filtered.forEach(room => {
      const floor = room.floor || 0;
      if (!grouped[floor]) {
        grouped[floor] = [];
      }
      grouped[floor].push(room);
    });

    // Sort floors in ascending order
    return Object.keys(grouped)
      .sort((a, b) => parseInt(a) - parseInt(b))
      .map(floor => ({
        floor: parseInt(floor),
        rooms: grouped[floor],
      }));
  };

  // Get unique room types for filter
  const getRoomTypes = () => {
    const types = new Set(rooms.map(room => room.name));
    return Array.from(types);
  };

  // Get unique floors for filter
  const getFloors = () => {
    const floors = new Set(rooms.map(room => room.floor || 0));
    return Array.from(floors).sort((a, b) => a - b);
  };

  // Render room card component
  const renderRoomCard = (room) => {
    const canAccommodateGuests = room.maxGuests >= guestCount;
    
    return (
      <Card
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 3,
          overflow: 'hidden',
          transition: 'all 0.3s',
          opacity: canAccommodateGuests ? 1 : 0.6,
          border: canAccommodateGuests ? 'none' : '2px solid #ff9800',
          '&:hover': {
            transform: canAccommodateGuests ? 'translateY(-8px)' : 'none',
            boxShadow: canAccommodateGuests ? 6 : 2,
          },
        }}
      >
        <Box sx={{ position: 'relative' }}>
          <CardMedia
            component="img"
            height="240"
            image={room.image}
            alt={room.name}
            sx={{
              transition: 'transform 0.3s',
              '&:hover': {
                transform: canAccommodateGuests ? 'scale(1.05)' : 'scale(1)',
              },
            }}
          />
          <Chip
            label={`${formatCurrency(room.price)}/night`}
            color="primary"
            sx={{
              position: 'absolute',
              top: 16,
              right: 16,
              fontWeight: 700,
              fontSize: '1rem',
            }}
          />
          {!canAccommodateGuests && (
            <Chip
              label={`Max ${room.maxGuests} guests`}
              color="warning"
              sx={{
                position: 'absolute',
                top: 16,
                left: 16,
                fontWeight: 600,
              }}
            />
          )}
        </Box>

        <CardContent sx={{ flexGrow: 1, p: 3 }}>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
            {room.name}
          </Typography>
          
          <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
            Room #{room.roomNumber} • Floor {room.floor || 'N/A'}
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Rating value={room.rating} precision={0.5} readOnly size="small" />
            <Typography variant="body2" color="text.secondary">
              {room.rating}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
            <Chip
              icon={<People />}
              label={`${room.maxGuests} Guests`}
              size="small"
              variant="outlined"
              color={canAccommodateGuests ? 'default' : 'warning'}
            />
            <Chip
              icon={<KingBed />}
              label={room.bedType}
              size="small"
              variant="outlined"
            />
            <Chip
              label={room.size}
              size="small"
              variant="outlined"
            />
          </Box>

          {Array.isArray(room.features) && room.features.length > 0 && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
              {room.features.slice(0, 4).map((feature, index) => (
                <Chip
                  key={index}
                  label={feature}
                  size="small"
                  color="primary"
                  variant="outlined"
                />
              ))}
              {room.features.length > 4 && (
                <Chip
                  label={`+${room.features.length - 4} more`}
                  size="small"
                  variant="outlined"
                />
              )}
            </Box>
          )}

          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {room.description}
          </Typography>

          <Button
            variant="contained"
            fullWidth
            onClick={() => handleBookNow(room)}
            disabled={!canAccommodateGuests}
            sx={{
              borderRadius: 2,
              py: 1.5,
              fontWeight: 600,
              background: canAccommodateGuests 
                ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                : '#ccc',
            }}
          >
            {canAccommodateGuests ? 'Book Now' : `Accommodates ${room.maxGuests} guests only`}
          </Button>
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <Box sx={{ bgcolor: '#fafafa', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <Container 
          maxWidth="lg" 
          sx={{ 
            flex: 1,
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            py: 8
          }}
        >
          <Box sx={{ textAlign: 'center' }}>
            <CircularProgress size={60} sx={{ color: 'primary.main' }} />
            <Typography variant="h6" sx={{ mt: 3, color: 'text.secondary', fontWeight: 500 }}>
              Loading rooms...
            </Typography>
          </Box>
        </Container>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ bgcolor: '#fafafa', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <Container 
          maxWidth="lg" 
          sx={{ 
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            py: 8
          }}
        >
          <Alert severity="error" sx={{ mb: 3, width: '100%', maxWidth: 600 }}>
            {error}
          </Alert>
          <Button
            variant="contained"
            startIcon={<Refresh />}
            onClick={fetchRooms}
            sx={{
              borderRadius: 2,
              px: 4,
              py: 1.5,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            }}
          >
            Retry
          </Button>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: '#fafafa', minHeight: '100vh' }}>
      <Navbar />

      <Container maxWidth="lg" sx={{ mt: 12, mb: 6 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h3" sx={{ fontWeight: 800 }}>
            Our Rooms
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant={groupByFloor ? 'contained' : 'outlined'}
              onClick={() => setGroupByFloor(!groupByFloor)}
              sx={{ borderRadius: 2 }}
            >
              {groupByFloor ? 'List View' : 'Group by Floor'}
            </Button>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={handleClearFilters}
              sx={{ borderRadius: 2 }}
            >
              Clear Filters
            </Button>
          </Box>
        </Box>

        {/* Date and Guest Filter Section */}
        <Card sx={{ mb: 4, p: 3, borderRadius: 3, boxShadow: 2 }}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
            <CalendarToday sx={{ mr: 1, verticalAlign: 'middle' }} />
            Search Available Rooms
          </Typography>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={3}>
              <TextField
                fullWidth
                type="date"
                label="Check-in Date"
                value={filterDates.checkIn}
                onChange={(e) => setFilterDates({ ...filterDates, checkIn: e.target.value })}
                InputLabelProps={{ shrink: true }}
                inputProps={{
                  min: new Date().toISOString().split('T')[0]
                }}
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                fullWidth
                type="date"
                label="Check-out Date"
                value={filterDates.checkOut}
                onChange={(e) => setFilterDates({ ...filterDates, checkOut: e.target.value })}
                InputLabelProps={{ shrink: true }}
                inputProps={{
                  min: filterDates.checkIn || new Date().toISOString().split('T')[0]
                }}
                disabled={!filterDates.checkIn}
              />
            </Grid>
            <Grid item xs={12} sm={2}>
              <TextField
                fullWidth
                type="number"
                label="Guests"
                value={guestCount}
                onChange={(e) => setGuestCount(parseInt(e.target.value) || 1)}
                InputProps={{
                  inputProps: { min: 1, max: 10 }
                }}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={handleSearchAvailability}
                disabled={searchingAvailability || !filterDates.checkIn || !filterDates.checkOut}
                sx={{ height: '56px' }}
              >
                {searchingAvailability ? <CircularProgress size={24} /> : 'Search Available Rooms'}
              </Button>
            </Grid>
          </Grid>
          {(filterDates.checkIn || filterDates.checkOut || guestCount > 1) && (
            <Alert severity="info" sx={{ mt: 2 }}>
              {filterDates.checkIn && filterDates.checkOut && (
                <>Showing rooms available from {new Date(filterDates.checkIn).toLocaleDateString()} to {new Date(filterDates.checkOut).toLocaleDateString()}</>
              )}
              {guestCount > 1 && (
                <> for {guestCount} {guestCount === 1 ? 'guest' : 'guests'}</>
              )}
            </Alert>
          )}
        </Card>

        {/* Advanced Filters */}
        <Card sx={{ mb: 4, p: 3, borderRadius: 3, boxShadow: 2 }}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
            Advanced Filters
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth>
                <InputLabel>Room Type</InputLabel>
                <Select
                style={{width:'200px'}}
                  value={filters.roomType}
                  label="Room Type"
                  onChange={(e) => setFilters({ ...filters, roomType: e.target.value })}
                >
                  <MenuItem value="">All Types</MenuItem>
                  {getRoomTypes().map((type, idx) => (
                    <MenuItem key={idx} value={type}>{type}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth>
                <InputLabel>Floor</InputLabel>
                <Select
                  value={filters.floor}
                  style={{width:'200px'}}
                  label="Floor"
                  onChange={(e) => setFilters({ ...filters, floor: e.target.value })}
                  MenuProps={{
                    PaperProps: {
                      style: {
                        maxHeight: 300,
                      },
                    },
                  }}
                >
                  <MenuItem value="">All Floors</MenuItem>
                  {getFloors().map((floor, idx) => (
                    <MenuItem key={idx} value={floor}>Floor {floor}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                fullWidth
                type="number"
                label={`Min Price (${currencySymbol})`}
                value={filters.minPrice}
                onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                InputProps={{
                  inputProps: { min: 0 }
                }}
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                fullWidth
                type="number"
                label={`Max Price (${currencySymbol})`}
                value={filters.maxPrice}
                onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                InputProps={{
                  inputProps: { min: 0 }
                }}
              />
            </Grid>
          </Grid>
        </Card>

        {getFilteredRooms().length === 0 ? (
          <Alert severity="info">
            {filterDates.checkIn && filterDates.checkOut 
              ? 'No rooms available for the selected criteria. Please try different filters.' 
              : 'No rooms match your filter criteria. Please adjust your filters.'}
          </Alert>
        ) : groupByFloor ? (
          // Floor-grouped view
          <>
            {getRoomsByFloor().map((floorGroup) => (
              <Box key={floorGroup.floor} sx={{ mb: 6 }}>
                {/* Floor Header with Divider */}
                <Box sx={{ mb: 3, position: 'relative' }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      mb: 2,
                    }}
                  >
                    <Chip
                      label={`Floor ${floorGroup.floor}`}
                      color="primary"
                      sx={{
                        fontSize: '1.1rem',
                        fontWeight: 700,
                        py: 2.5,
                        px: 1,
                      }}
                    />
                    <Typography variant="body2" color="text.secondary">
                      {floorGroup.rooms.length} {floorGroup.rooms.length === 1 ? 'room' : 'rooms'} available
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      height: 2,
                      background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
                      borderRadius: 1,
                      mb: 3,
                    }}
                  />
                </Box>

                {/* Rooms Grid for this floor */}
                <Grid container spacing={4}>
                  {floorGroup.rooms.map((room) => (
                    <Grid item xs={12} md={6} lg={4} key={room._id}>
                      {renderRoomCard(room)}
                    </Grid>
                  ))}
                </Grid>
              </Box>
            ))}
          </>
        ) : (
          // Regular grid view
          <Grid container spacing={4}>
            {getFilteredRooms().map((room) => (
              <Grid item xs={12} md={6} lg={4} key={room._id}>
                {renderRoomCard(room)}
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      {/* Booking Dialog */}
      <Dialog
        open={bookingDialogOpen}
        onClose={() => setBookingDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          Book {selectedRoom?.name}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            {selectedRoom && (
              <Alert severity="info" sx={{ mb: 2 }}>
                This room can accommodate up to <strong>{selectedRoom.maxGuests}</strong> {selectedRoom.maxGuests === 1 ? 'guest' : 'guests'}
              </Alert>
            )}
            
            <TextField
              fullWidth
              label="Check-in Date"
              type="date"
              value={bookingData.checkIn}
              onChange={(e) =>
                setBookingData({ ...bookingData, checkIn: e.target.value })
              }
              InputLabelProps={{ shrink: true }}
              inputProps={{ min: new Date().toISOString().split('T')[0] }}
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              label="Check-out Date"
              type="date"
              value={bookingData.checkOut}
              onChange={(e) =>
                setBookingData({ ...bookingData, checkOut: e.target.value })
              }
              InputLabelProps={{ shrink: true }}
              inputProps={{ min: bookingData.checkIn || new Date().toISOString().split('T')[0] }}
              sx={{ mb: 2 }}
            />

            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Number of Guests</InputLabel>
              <Select
                value={bookingData.guests}
                label="Number of Guests"
                onChange={(e) =>
                  setBookingData({ ...bookingData, guests: e.target.value })
                }
                error={bookingData.guests > (selectedRoom?.maxGuests || 10)}
              >
                {[...Array(selectedRoom?.maxGuests || 4)].map((_, i) => (
                  <MenuItem key={i + 1} value={i + 1}>
                    {i + 1} {i + 1 === 1 ? 'Guest' : 'Guests'}
                  </MenuItem>
                ))}
              </Select>
              {bookingData.guests > (selectedRoom?.maxGuests || 10) && (
                <Typography variant="caption" color="error" sx={{ mt: 0.5 }}>
                  This room can only accommodate {selectedRoom?.maxGuests} guests
                </Typography>
              )}
            </FormControl>

            <Box sx={{ mt: 3, p: 2, bgcolor: 'primary.light', borderRadius: 2 }}>
              <Typography variant="body2" color="primary.dark" sx={{ mb: 1 }}>
                Room Rate
              </Typography>
              <Typography variant="h6" color="primary.dark" sx={{ fontWeight: 700 }}>
                {formatCurrency(selectedRoom?.price || 0)} / night
              </Typography>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setBookingDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleBookingSubmit}
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            }}
          >
            Continue
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Rooms;
