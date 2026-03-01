import React, { useEffect, useState, useCallback } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow } from '@vis.gl/react-google-maps';
import { Box, Typography, Button, CircularProgress, Chip } from '@mui/material';
import { OpenInNew, Star } from '@mui/icons-material';

const GoogleMapComponent = ({ category, hotelAddress }) => {
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [hotelLocation, setHotelLocation] = useState(null);
  const [map, setMap] = useState(null);

  const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  // Default coordinates (Colombo, Sri Lanka)
  const defaultCenter = { lat: 6.9271, lng: 79.8612 };

  // Geocode hotel address to get coordinates
  useEffect(() => {
    const geocodeAddress = async () => {
      if (!hotelAddress || !API_KEY) {
        setHotelLocation(defaultCenter);
        return;
      }

      try {
        const response = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
            hotelAddress
          )}&key=${API_KEY}`
        );
        const data = await response.json();

        if (data.results && data.results[0]) {
          const location = data.results[0].geometry.location;
          setHotelLocation(location);
        } else {
          setHotelLocation(defaultCenter);
        }
      } catch (error) {
        console.error('Geocoding error:', error);
        setHotelLocation(defaultCenter);
      }
    };

    geocodeAddress();
  }, [hotelAddress, API_KEY]);

  // Search for nearby places using Places API
  const searchNearbyPlaces = useCallback(() => {
    if (!map || !hotelLocation || !category) {
      console.log('Missing requirements:', { map: !!map, hotelLocation: !!hotelLocation, category: !!category });
      return;
    }

    console.log('Starting search for:', category.name, 'at', hotelLocation);
    setLoading(true);
    setPlaces([]); // Clear previous results
    
    // Add a small delay to ensure map is fully loaded
    setTimeout(() => {
      try {
        // Check if google.maps.places is available
        if (typeof google === 'undefined' || !google.maps || !google.maps.places) {
          console.error('Google Maps Places library not loaded');
          setLoading(false);
          return;
        }

        // Create a div element for PlacesService (required by some browsers)
        const dummyDiv = document.createElement('div');
        const service = new google.maps.places.PlacesService(dummyDiv);
        
        // Try Text Search first (more flexible)
        const textSearchRequest = {
          location: new google.maps.LatLng(hotelLocation.lat, hotelLocation.lng),
          radius: 10000, // 10km radius - increased for better results
          query: category.query,
        };

        console.log('Text search request:', textSearchRequest);

        service.textSearch(textSearchRequest, (results, status) => {
          console.log('Text search response:', status, results ? results.length : 0);
          
          if (status === google.maps.places.PlacesServiceStatus.OK && results && results.length > 0) {
            // Get top 15 results
            const topPlaces = results.slice(0, 15).map((place) => ({
              id: place.place_id,
              name: place.name,
              lat: place.geometry.location.lat(),
              lng: place.geometry.location.lng(),
              rating: place.rating,
              userRatingsTotal: place.user_ratings_total,
              vicinity: place.vicinity || place.formatted_address,
              types: place.types,
              photos: place.photos,
              placeId: place.place_id,
            }));
            console.log('Found places:', topPlaces);
            setPlaces(topPlaces);
            setLoading(false);
          } else {
            // Fallback to Nearby Search if Text Search fails
            console.log('Text search failed, trying nearby search...');
            
            const nearbySearchRequest = {
              location: new google.maps.LatLng(hotelLocation.lat, hotelLocation.lng),
              radius: 10000,
              type: getPlaceType(category.query),
            };

            console.log('Nearby search request:', nearbySearchRequest);

            service.nearbySearch(nearbySearchRequest, (nearbyResults, nearbyStatus) => {
              console.log('Nearby search response:', nearbyStatus, nearbyResults ? nearbyResults.length : 0);
              
              if (nearbyStatus === google.maps.places.PlacesServiceStatus.OK && nearbyResults && nearbyResults.length > 0) {
                const topPlaces = nearbyResults.slice(0, 15).map((place) => ({
                  id: place.place_id,
                  name: place.name,
                  lat: place.geometry.location.lat(),
                  lng: place.geometry.location.lng(),
                  rating: place.rating,
                  userRatingsTotal: place.user_ratings_total,
                  vicinity: place.vicinity,
                  types: place.types,
                  photos: place.photos,
                  placeId: place.place_id,
                }));
                console.log('Found places via nearby search:', topPlaces);
                setPlaces(topPlaces);
              } else {
                console.error('Both searches failed:', nearbyStatus);
                setPlaces([]);
              }
              setLoading(false);
            });
          }
        });
      } catch (error) {
        console.error('Error searching places:', error);
        setLoading(false);
      }
    }, 300); // 300ms delay
  }, [map, hotelLocation, category]);

  // Map category query to Google Places type
  const getPlaceType = (query) => {
    const typeMap = {
      'tourist attractions': 'tourist_attraction',
      'restaurants': 'restaurant',
      'museums': 'museum',
      'shopping malls': 'shopping_mall',
      'parks': 'park',
      'beaches': 'natural_feature',
      'historical places': 'point_of_interest',
    };
    return typeMap[query] || 'point_of_interest';
  };

  // Search when category or location changes
  useEffect(() => {
    console.log('Effect triggered - map:', !!map, 'hotelLocation:', !!hotelLocation, 'category:', category?.name);
    if (map && hotelLocation && category) {
      searchNearbyPlaces();
    }
  }, [category, hotelLocation, map, searchNearbyPlaces]);

  if (!API_KEY) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 500 }}>
        <Typography color="error">Google Maps API key not found</Typography>
      </Box>
    );
  }

  if (!hotelLocation) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 500 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ position: 'relative', height: '100%', width: '100%' }}>
      <APIProvider apiKey={API_KEY} libraries={['places']}>
        <Map
          defaultCenter={hotelLocation}
          defaultZoom={14}
          gestureHandling="greedy"
          disableDefaultUI={false}
          mapId="nearby-attractions-map"
          onLoad={(mapInstance) => {
            console.log('Map loaded:', mapInstance);
            setMap(mapInstance);
          }}
          style={{ width: '100%', height: '100%' }}
        >
          {/* Hotel Marker */}
          <AdvancedMarker
            position={hotelLocation}
            onClick={() => setSelectedPlace({ id: 'hotel', name: 'Your Hotel', lat: hotelLocation.lat, lng: hotelLocation.lng })}
          >
            <Pin background={'#1976d2'} borderColor={'#0d47a1'} glyphColor={'#fff'} scale={1.2} />
          </AdvancedMarker>

          {/* Nearby Places Markers */}
          {places.map((place) => (
            <AdvancedMarker
              key={place.id}
              position={{ lat: place.lat, lng: place.lng }}
              onClick={() => setSelectedPlace(place)}
            >
              <Pin background={category.color} borderColor={'#fff'} glyphColor={'#fff'} scale={1} />
            </AdvancedMarker>
          ))}

          {/* Info Window */}
          {selectedPlace && (
            <InfoWindow
              position={{ lat: selectedPlace.lat, lng: selectedPlace.lng }}
              onCloseClick={() => setSelectedPlace(null)}
            >
              <Box sx={{ p: 1, minWidth: 200 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
                  {selectedPlace.name}
                </Typography>
                
                {selectedPlace.rating && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                    <Star sx={{ color: '#ffa726', fontSize: 16 }} />
                    <Typography variant="body2">
                      {selectedPlace.rating} ({selectedPlace.userRatingsTotal} reviews)
                    </Typography>
                  </Box>
                )}
                
                {selectedPlace.vicinity && (
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontSize: '0.85rem' }}>
                    {selectedPlace.vicinity}
                  </Typography>
                )}

                {selectedPlace.id !== 'hotel' && (
                  <Button
                    size="small"
                    variant="contained"
                    endIcon={<OpenInNew />}
                    onClick={() =>
                      window.open(
                        `https://www.google.com/maps/place/?q=place_id:${selectedPlace.placeId}`,
                        '_blank'
                      )
                    }
                    sx={{ mt: 1, textTransform: 'none' }}
                  >
                    View Details
                  </Button>
                )}
              </Box>
            </InfoWindow>
          )}
        </Map>
      </APIProvider>

      {/* Loading Overlay */}
      {loading && (
        <Box
          sx={{
            position: 'absolute',
            top: 10,
            left: '50%',
            transform: 'translateX(-50%)',
            bgcolor: 'white',
            px: 3,
            py: 1.5,
            borderRadius: 2,
            boxShadow: 3,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            zIndex: 1000,
          }}
        >
          <CircularProgress size={20} />
          <Typography variant="body2">Searching nearby {category.name.toLowerCase()}...</Typography>
        </Box>
      )}

      {/* Results Count */}
      {!loading && places.length > 0 && (
        <Box
          sx={{
            position: 'absolute',
            top: 10,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1000,
          }}
        >
          <Chip
            label={`Found ${places.length} ${category.name.toLowerCase()}`}
            sx={{
              bgcolor: 'white',
              fontWeight: 600,
              boxShadow: 2,
            }}
          />
        </Box>
      )}

      {/* No Results Message */}
      {!loading && places.length === 0 && map && (
        <Box
          sx={{
            position: 'absolute',
            top: 10,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1000,
          }}
        >
          <Chip
            label={`No ${category.name.toLowerCase()} found nearby`}
            sx={{
              bgcolor: 'warning.light',
              color: 'white',
              fontWeight: 600,
              boxShadow: 2,
            }}
          />
        </Box>
      )}
    </Box>
  );
};

export default GoogleMapComponent;
