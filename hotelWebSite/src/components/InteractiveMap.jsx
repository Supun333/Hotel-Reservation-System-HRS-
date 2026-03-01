import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Box, Typography, Button } from '@mui/material';
import { OpenInNew } from '@mui/icons-material';

// Fix for default marker icons in React-Leaflet
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

const InteractiveMap = ({ address, category, onOpenGoogleMaps }) => {
  // Default coordinates (Colombo, Sri Lanka) - you can replace with geocoding
  const defaultPosition = [6.9271, 79.8612];

  return (
    <Box sx={{ position: 'relative', height: 500, width: '100%', borderRadius: 2, overflow: 'hidden' }}>
      <MapContainer
        center={defaultPosition}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={defaultPosition}>
          <Popup>
            <Box sx={{ textAlign: 'center', p: 1 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                {address || 'Hotel Location'}
              </Typography>
              <Button
                size="small"
                variant="contained"
                endIcon={<OpenInNew />}
                onClick={onOpenGoogleMaps}
                sx={{ fontSize: '0.75rem' }}
              >
                View in Google Maps
              </Button>
            </Box>
          </Popup>
        </Marker>
      </MapContainer>

      {/* Overlay info */}
      <Box
        sx={{
          position: 'absolute',
          bottom: 16,
          left: 16,
          right: 16,
          bgcolor: 'white',
          p: 2,
          borderRadius: 2,
          boxShadow: 3,
          zIndex: 1000,
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
          🗺️ Interactive Map - {category}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Click marker for more options • Drag to explore • Zoom in/out
        </Typography>
      </Box>
    </Box>
  );
};

export default InteractiveMap;
