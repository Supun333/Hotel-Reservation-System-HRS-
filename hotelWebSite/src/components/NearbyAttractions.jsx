import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Button,
  Tabs,
  Tab,
} from '@mui/material';
import {
  LocationOn,
  Restaurant,
  Museum,
  ShoppingBag,
  LocalActivity,
  Nature,
  BeachAccess,
  AccountBalance,
  OpenInNew,
  Map as MapIcon,
  Explore,
} from '@mui/icons-material';
import { useHotel } from '../contexts/HotelContext';
import GoogleMapComponent from './GoogleMapComponent';

const NearbyAttractions = () => {
  const { hotelAddress, hotelInfo } = useHotel();
  const [activeTab, setActiveTab] = useState(0);
  const [mapViewMode, setMapViewMode] = useState(0); // 0 = Interactive, 1 = Direct Google Maps

  // Helper: get full hotel address
  const getFullAddress = () => {
    if (typeof hotelAddress === 'string' && hotelAddress) return hotelAddress;
    if (hotelAddress && typeof hotelAddress === 'object') {
      const { street, city, state, country } = hotelAddress;
      return [street, city, state, country].filter(Boolean).join(', ');
    }
    if (hotelInfo?.address) {
      const { street, city, state, country } = hotelInfo.address;
      return [street, city, state, country].filter(Boolean).join(', ');
    }
    return 'Colombo, Sri Lanka';
  };

  const fullAddress = getFullAddress();
  const encodedAddress = encodeURIComponent(fullAddress);

  const categories = [
    { id: 0, name: 'Tourist Attractions', icon: <LocalActivity />, query: 'tourist attractions', color: '#e91e63', desc: 'Popular landmarks and attractions' },
    { id: 1, name: 'Restaurants', icon: <Restaurant />, query: 'restaurants', color: '#ff5722', desc: 'Fine dining and local cuisine' },
    { id: 2, name: 'Museums', icon: <Museum />, query: 'museums', color: '#9c27b0', desc: 'Art galleries and museums' },
    { id: 3, name: 'Shopping', icon: <ShoppingBag />, query: 'shopping malls', color: '#ff9800', desc: 'Shopping centers and markets' },
    { id: 4, name: 'Parks & Nature', icon: <Nature />, query: 'parks', color: '#4caf50', desc: 'Parks, gardens, and nature spots' },
    { id: 5, name: 'Beaches', icon: <BeachAccess />, query: 'beaches', color: '#00bcd4', desc: 'Beaches and waterfronts' },
    { id: 6, name: 'Historical Sites', icon: <AccountBalance />, query: 'historical places', color: '#795548', desc: 'Historical landmarks and sites' },
  ];

  const handleTabChange = (e, newValue) => setActiveTab(newValue);
  const handleMapViewChange = (e, newValue) => setMapViewMode(newValue);
  const activeCategory = categories[activeTab];

  const getDirectMapUrl = (category) =>
    `https://www.google.com/maps/search/${category.query}+near+${encodedAddress}/`;

  const getEmbedMapUrl = () =>
    `https://www.google.com/maps/embed/v1/search?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}&q=${activeCategory.query}+near+${encodedAddress}&zoom=14`;

  return (
    <Box sx={{ py: { xs: 6, md: 8 }, bgcolor: '#f7f9fc' }}>
      <Container maxWidth="xl">
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: { xs: 4, md: 5 } }}>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 700,
              background: 'linear-gradient(45deg, #1976d2, #42a5f5)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Explore Nearby Attractions
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ mt: 1 }}>
            Click a category to discover popular spots near the hotel
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1, gap: 1 }}>
            <LocationOn color="primary" />
            <Typography color="text.secondary">{fullAddress}</Typography>
          </Box>
        </Box>

        {/* Map Card with Category Tabs */}
        <Card sx={{ borderRadius: 3, boxShadow: 4, overflow: 'hidden' }}>
          {/* Category Tabs */}
          <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'white' }}>
            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              variant="scrollable"
              scrollButtons="auto"
              aria-label="Nearby categories tabs"
              sx={{
                '& .MuiTab-root': { 
                  textTransform: 'none', 
                  fontWeight: 600, 
                  minHeight: 60,
                  fontSize: '0.95rem',
                },
              }}
            >
              {categories.map((cat) => (
                <Tab
                  key={cat.id}
                  icon={cat.icon}
                  label={cat.name}
                  iconPosition="start"
                  sx={{ 
                    '&.Mui-selected': { 
                      color: cat.color,
                      bgcolor: `${cat.color}14`,
                    } 
                  }}
                />
              ))}
            </Tabs>
          </Box>

          {/* Map View Mode Tabs */}
          <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: '#fafafa' }}>
            <Tabs
              value={mapViewMode}
              onChange={handleMapViewChange}
              variant="fullWidth"
              aria-label="Map view mode"
              sx={{
                minHeight: 48,
                '& .MuiTab-root': { 
                  textTransform: 'none', 
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  minHeight: 48,
                },
              }}
            >
              {/* <Tab 
                icon={<Explore sx={{ fontSize: 18 }} />} 
                iconPosition="start"
                label="Interactive Map" 
                sx={{ '&.Mui-selected': { color: '#1976d2' } }}
              /> */}
              <Tab 
                icon={<MapIcon sx={{ fontSize: 18 }} />} 
                iconPosition="start"
                label="Google Maps View" 
                sx={{ '&.Mui-selected': { color: '#1976d2' } }}
              />
            </Tabs>
          </Box>

          {/* Map Display */}
          <CardContent sx={{ p: 0, height: { xs: 420, sm: 520, md: 620, lg: 700 } }}>
            {mapViewMode === 0 ? (
              // Interactive Map with Places API
              <GoogleMapComponent 
                key={`${activeCategory.id}-${activeCategory.name}`}
                category={activeCategory}
                hotelAddress={fullAddress}
              />
            ) : (
              // Direct Google Maps Embed
              <Box sx={{ width: '100%', height: '100%', position: 'relative' }}>
                <iframe
                  key={`${activeCategory.id}-${activeCategory.name}-embed`}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                  src={getEmbedMapUrl()}
                />
              </Box>
            )}
          </CardContent>

          {/* Current Category Info Bar */}
          <Box 
            sx={{ 
              bgcolor: `${activeCategory.color}`,
              color: 'white',
              p: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 2,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 50,
                  height: 50,
                  borderRadius: '50%',
                  bgcolor: 'rgba(255,255,255,0.2)',
                }}
              >
                {activeCategory.icon}
              </Box>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  {activeCategory.name}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  {activeCategory.desc}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="contained"
                endIcon={<OpenInNew />}
                onClick={() => window.open(getDirectMapUrl(activeCategory), '_blank')}
                sx={{
                  bgcolor: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  '&:hover': { 
                    bgcolor: 'rgba(255,255,255,0.3)',
                  },
                }}
                title={`Open ${activeCategory.name} in Google Maps`}
              >
                Open in Google Maps
              </Button>
              <Button
                variant="outlined"
                startIcon={<LocationOn />}
                onClick={() =>
                  window.open(
                    `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`,
                    '_blank'
                  )
                }
                sx={{
                  borderColor: 'white',
                  color: 'white',
                  '&:hover': {
                    bgcolor: 'rgba(255,255,255,0.1)',
                    borderColor: 'white',
                  },
                }}
                title="Directions to hotel"
              >
                Directions to Hotel
              </Button>
            </Box>
          </Box>
        </Card>
      </Container>
    </Box>
  );
};

export default NearbyAttractions;
