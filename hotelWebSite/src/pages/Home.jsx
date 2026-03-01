import { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Rating,
  Paper,
  Avatar,
  Chip,
} from '@mui/material';
import {
  Star,
  Wifi,
  Pool,
  Restaurant,
  FitnessCenter,
  Spa,
  LocalParking,
  RoomService,
  ArrowForward,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { Carousel } from 'react-responsive-carousel';
import Navbar from '../components/Navbar';
import { useHotel } from '../contexts/HotelContext';
import { useCurrency } from '../contexts/CurrencyContext';
import NearbyAttractions from '../components/NearbyAttractions';


const Home = () => {
  const navigate = useNavigate();
  const { hotelName, brandName, hotelAddress, starRating } = useHotel();
  const { format: formatCurrency } = useCurrency();

  const heroImages = [
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1920&q=80',
    'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1920&q=80',
    'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1920&q=80',
  ];

  const rooms = [
    {
      id: 1,
      name: 'Deluxe Room',
      image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80',
      price: 199,
      rating: 4.8,
      features: ['King Bed', 'City View', 'Free WiFi', '32m²'],
    },
    {
      id: 2,
      name: 'Executive Suite',
      image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80',
      price: 349,
      rating: 4.9,
      features: ['2 Bedrooms', 'Ocean View', 'Living Room', '65m²'],
    },
    {
      id: 3,
      name: 'Presidential Suite',
      image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80',
      price: 599,
      rating: 5.0,
      features: ['3 Bedrooms', 'Panoramic View', 'Private Pool', '120m²'],
    },
  ];

  const amenities = [
    { icon: <Wifi />, name: 'Free WiFi', color: '#1976d2' },
    { icon: <Pool />, name: 'Swimming Pool', color: '#0288d1' },
    { icon: <Restaurant />, name: 'Restaurant', color: '#f57c00' },
    { icon: <FitnessCenter />, name: 'Fitness Center', color: '#388e3c' },
    { icon: <Spa />, name: 'Spa & Wellness', color: '#7b1fa2' },
    { icon: <LocalParking />, name: 'Free Parking', color: '#5d4037' },
    { icon: <RoomService />, name: '24/7 Room Service', color: '#c62828' },
  ];

  const reviews = [
    {
      name: 'Sarah Johnson',
      rating: 5,
      comment: 'Absolutely amazing experience! The staff was incredibly friendly and the room was spotless.',
      date: 'October 2025',
      avatar: 'S',
    },
    {
      name: 'Michael Chen',
      rating: 5,
      comment: 'Best hotel I have stayed at. The amenities are top-notch and the location is perfect.',
      date: 'September 2025',
      avatar: 'M',
    },
    {
      name: 'Emma Williams',
      rating: 4,
      comment: 'Great value for money. Loved the pool and the breakfast buffet was excellent!',
      date: 'September 2025',
      avatar: 'E',
    },
  ];

  return (
    <Box sx={{ bgcolor: '#fafafa' }}>
      <Navbar />

      {/* Hero Section with Carousel */}
      <Box
        sx={{
          mt: 8,
          position: 'relative',
          '& .carousel .slide': {
            background: 'transparent',
          },
        }}
      >
        <Carousel
          showArrows
          autoPlay
          infiniteLoop
          showStatus={false}
          showThumbs={false}
          interval={5000}
          transitionTime={800}
        >
          {heroImages.map((image, index) => (
            <Box
              key={index}
              sx={{
                height: { xs: '60vh', md: '80vh' },
                position: 'relative',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.5))',
                  zIndex: 1,
                },
              }}
            >
              <img
                src={image}
                alt={`Hero ${index + 1}`}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            </Box>
          ))}
        </Carousel>

        {/* Hero Content Overlay */}
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center',
            zIndex: 2,
            width: '90%',
            maxWidth: 800,
          }}
        >
          <Typography
            variant="h1"
            sx={{
              color: 'white',
              fontWeight: 800,
              fontSize: { xs: '2.5rem', md: '4rem' },
              mb: 2,
              textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
            }}
          >
            Welcome to {brandName || hotelName}
          </Typography>
          <Typography
            variant="h5"
            sx={{
              color: 'white',
              mb: 4,
              fontSize: { xs: '1.1rem', md: '1.5rem' },
              textShadow: '1px 1px 2px rgba(0,0,0,0.5)',
            }}
          >
            Experience luxury and comfort in the heart of the city
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              size="large"
              endIcon={<ArrowForward />}
              onClick={() => navigate('/rooms')}
              sx={{
                px: 4,
                py: 1.5,
                fontSize: '1.1rem',
                borderRadius: 3,
                boxShadow: 4,
                '&:hover': {
                  boxShadow: 8,
                  transform: 'translateY(-2px)',
                },
                transition: 'all 0.3s',
              }}
            >
              Book Now
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate('/rooms')}
              sx={{
                px: 4,
                py: 1.5,
                fontSize: '1.1rem',
                borderRadius: 3,
                color: 'white',
                borderColor: 'white',
                borderWidth: 2,
                '&:hover': {
                  borderColor: 'white',
                  borderWidth: 2,
                  bgcolor: 'rgba(255,255,255,0.1)',
                },
              }}
            >
              Explore Rooms
            </Button>
          </Box>
        </Box>
      </Box>

      {/* Featured Rooms */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography
          variant="h3"
          sx={{ textAlign: 'center', fontWeight: 800, mb: 2, color: 'text.primary' }}
        >
          Our Finest Rooms
        </Typography>
        <Typography
          variant="h6"
          sx={{ textAlign: 'center', color: 'text.secondary', mb: 6 }}
        >
          Discover comfort and elegance in every stay
        </Typography>

        <Box
          sx={{
            display: 'flex',
            gap: 3,
            overflowX: 'auto',
            pb: 2,
            px: { xs: 0, md: 2 },
            '&::-webkit-scrollbar': {
              height: 8,
            },
            '&::-webkit-scrollbar-track': {
              bgcolor: 'rgba(0,0,0,0.05)',
              borderRadius: 4,
            },
            '&::-webkit-scrollbar-thumb': {
              bgcolor: 'rgba(25, 118, 210, 0.3)',
              borderRadius: 4,
              '&:hover': {
                bgcolor: 'rgba(25, 118, 210, 0.5)',
              },
            },
          }}
        >
          {rooms.map((room) => (
            <Card
              key={room.id}
              sx={{
                minWidth: { xs: 280, sm: 340, md: 380 },
                maxWidth: { xs: 280, sm: 340, md: 380 },
                borderRadius: 4,
                overflow: 'hidden',
                transition: 'all 0.3s',
                flexShrink: 0,
                '&:hover': {
                  transform: 'translateY(-10px)',
                  boxShadow: 8,
                  '& .room-image': {
                    transform: 'scale(1.1)',
                  },
                },
              }}
            >
              <Box sx={{ position: 'relative', overflow: 'hidden', height: 250 }}>
                <CardMedia
                  component="img"
                  height="250"
                  image={room.image}
                  alt={room.name}
                  className="room-image"
                  sx={{ transition: 'transform 0.5s' }}
                />
                <Chip
                  label={`${formatCurrency(room.price)}/night`}
                  sx={{
                    position: 'absolute',
                    top: 16,
                    right: 16,
                    bgcolor: 'rgba(255,255,255,0.95)',
                    fontWeight: 700,
                    fontSize: '1rem',
                  }}
                />
              </Box>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {room.name}
                  </Typography>
                  <Rating value={room.rating} precision={0.1} size="small" readOnly />
                </Box>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                  {room.features.map((feature, index) => (
                    <Chip
                      key={index}
                      label={feature}
                      size="small"
                      sx={{
                        bgcolor: 'rgba(25, 118, 210, 0.08)',
                        color: 'primary.main',
                        fontWeight: 600,
                      }}
                    />
                  ))}
                </Box>
                <Button
                  variant="contained"
                  fullWidth
                  onClick={() => navigate('/rooms')}
                  sx={{
                    borderRadius: 2,
                    py: 1.2,
                    fontWeight: 600,
                  }}
                >
                  View Details
                </Button>
              </CardContent>
            </Card>
          ))}
        </Box>
      </Container>

      {/* Amenities Section */}
      <Box sx={{ bgcolor: 'white', py: 8 }}>
        <Container maxWidth="lg">
          <Typography
            variant="h3"
            sx={{ textAlign: 'center', fontWeight: 800, mb: 2 }}
          >
            World-Class Amenities
          </Typography>
          <Typography
            variant="h6"
            sx={{ textAlign: 'center', color: 'text.secondary', mb: 6 }}
          >
            Everything you need for a perfect stay
          </Typography>

          <Box
            sx={{
              display: 'flex',
              gap: 3,
              overflowX: 'auto',
              pb: 2,
              px: { xs: 0, md: 2 },
              '&::-webkit-scrollbar': {
                height: 8,
              },
              '&::-webkit-scrollbar-track': {
                bgcolor: 'rgba(0,0,0,0.05)',
                borderRadius: 4,
              },
              '&::-webkit-scrollbar-thumb': {
                bgcolor: 'rgba(25, 118, 210, 0.3)',
                borderRadius: 4,
                '&:hover': {
                  bgcolor: 'rgba(25, 118, 210, 0.5)',
                },
              },
            }}
          >
            {amenities.map((amenity, index) => (
              <Paper
                key={index}
                sx={{
                  minWidth: { xs: 140, sm: 160, md: 180 },
                  maxWidth: { xs: 140, sm: 160, md: 180 },
                  p: 3,
                  textAlign: 'center',
                  borderRadius: 3,
                  transition: 'all 0.3s',
                  flexShrink: 0,
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: 6,
                  },
                }}
              >
                <Box
                  sx={{
                    width: 60,
                    height: 60,
                    borderRadius: '50%',
                    bgcolor: `${amenity.color}15`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 2,
                  }}
                >
                  <Box sx={{ color: amenity.color, '& svg': { fontSize: 30 } }}>
                    {amenity.icon}
                  </Box>
                </Box>
                <Typography variant="body1" sx={{ fontWeight: 600, fontSize: '0.95rem' }}>
                  {amenity.name}
                </Typography>
              </Paper>
            ))}
          </Box>
        </Container>
      </Box>

      {/* Customer Reviews */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography
          variant="h3"
          sx={{ textAlign: 'center', fontWeight: 800, mb: 2 }}
        >
          What Our Guests Say
        </Typography>
        <Typography
          variant="h6"
          sx={{ textAlign: 'center', color: 'text.secondary', mb: 6 }}
        >
          Real experiences from real guests
        </Typography>

        <Box
          sx={{
            position: 'relative',
            px: { xs: 0, md: 6 },
            '& .carousel .slide': {
              background: 'transparent',
            },
            '& .carousel .control-arrow': {
              opacity: 0.7,
              '&:hover': {
                opacity: 1,
              },
            },
          }}
        >
          <Carousel
            showArrows
            autoPlay
            infiniteLoop
            showStatus={false}
            showThumbs={false}
            interval={5000}
            transitionTime={500}
            centerMode
            centerSlidePercentage={100}
            renderArrowPrev={(onClickHandler, hasPrev) =>
              hasPrev && (
                <Button
                  onClick={onClickHandler}
                  sx={{
                    position: 'absolute',
                    left: { xs: 0, md: -20 },
                    top: '50%',
                    transform: 'translateY(-50%)',
                    zIndex: 2,
                    minWidth: 40,
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    bgcolor: 'white',
                    boxShadow: 3,
                    '&:hover': {
                      bgcolor: 'primary.main',
                      color: 'white',
                    },
                  }}
                >
                  ‹
                </Button>
              )
            }
            renderArrowNext={(onClickHandler, hasNext) =>
              hasNext && (
                <Button
                  onClick={onClickHandler}
                  sx={{
                    position: 'absolute',
                    right: { xs: 0, md: -20 },
                    top: '50%',
                    transform: 'translateY(-50%)',
                    zIndex: 2,
                    minWidth: 40,
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    bgcolor: 'white',
                    boxShadow: 3,
                    '&:hover': {
                      bgcolor: 'primary.main',
                      color: 'white',
                    },
                  }}
                >
                  ›
                </Button>
              )
            }
          >
            {reviews.map((review, index) => (
              <Box key={index} sx={{ px: { xs: 1, md: 4 }, pb: 3 }}>
                <Card
                  sx={{
                    p: { xs: 3, md: 4 },
                    mx: 'auto',
                    maxWidth: 700,
                    borderRadius: 4,
                    boxShadow: 4,
                    background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <Avatar
                      sx={{
                        width: 60,
                        height: 60,
                        bgcolor: 'primary.main',
                        mr: 2,
                        fontSize: '1.5rem',
                      }}
                    >
                      {review.avatar}
                    </Avatar>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        {review.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {review.date}
                      </Typography>
                    </Box>
                  </Box>
                  <Rating value={review.rating} readOnly size="large" sx={{ mb: 2 }} />
                  <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8, fontSize: '1.1rem' }}>
                    "{review.comment}"
                  </Typography>
                </Card>
              </Box>
            ))}
          </Carousel>
        </Box>
      </Container>

      {/* Nearby Attractions Section */}
      <NearbyAttractions />

      {/* CTA Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
          color: 'white',
          py: 8,
        }}
      >
        <Container maxWidth="md" sx={{ textAlign: 'center' }}>
          <Typography variant="h3" sx={{ fontWeight: 800, mb: 2 }}>
            Ready for Your Stay?
          </Typography>
          <Typography variant="h6" sx={{ mb: 4, opacity: 0.95 }}>
            Book your perfect room today and experience luxury like never before
          </Typography>
          <Button
            variant="contained"
            size="large"
            endIcon={<ArrowForward />}
            onClick={() => navigate('/rooms')}
            sx={{
              bgcolor: 'white',
              color: 'primary.main',
              px: 5,
              py: 2,
              fontSize: '1.1rem',
              borderRadius: 3,
              boxShadow: 4,
              '&:hover': {
                bgcolor: 'rgba(255,255,255,0.9)',
                boxShadow: 8,
              },
            }}
          >
            Book Now
          </Button>
        </Container>
      </Box>

      {/* Footer */}
      <Box sx={{ bgcolor: '#263238', color: 'white', py: 4 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid item xs={12} md={4}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                {brandName || hotelName}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.8 }}>
                Experience unparalleled luxury and comfort in the heart of the city.
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                Contact
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.8 }}>
                {hotelAddress || '123 Luxury Avenue, City Center'}<br />
                {/* Phone: (555) 123-4567<br />
                Email: info@grandluxe.com */}
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                Hours
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.8 }}>
                Check-in: 3:00 PM<br />
                Check-out: 11:00 AM<br />
                Reception: 24/7
              </Typography>
            </Grid>
          </Grid>
          <Box sx={{ borderTop: '1px solid rgba(255,255,255,0.1)', mt: 4, pt: 3, textAlign: 'center' }}>
            <Typography variant="body2" sx={{ opacity: 0.7 }}>
              © 2025 {brandName || hotelName}. All rights reserved.
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default Home;
