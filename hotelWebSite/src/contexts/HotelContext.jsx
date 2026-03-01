import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const HotelContext = createContext();

export const useHotel = () => {
  const context = useContext(HotelContext);
  if (!context) {
    throw new Error('useHotel must be used within a HotelProvider');
  }
  return context;
};

export const HotelProvider = ({ children }) => {
  const [hotelInfo, setHotelInfo] = useState(null);
  const [loading, setLoading] = useState(false); // Changed to false to not block initial render
  const [error, setError] = useState(null);

  // Fetch hotel information
  const fetchHotelInfo = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/api/setup/hotel');
      
      if (response.data.success) {
        setHotelInfo(response.data.data);
        // Store in localStorage for offline access
        localStorage.setItem('hotelInfo', JSON.stringify(response.data.data));
      }
    } catch (err) {
      console.error('Error fetching hotel info:', err);
      setError(err.message || 'Failed to load hotel information');
      
      // Try to load from localStorage if API fails
      const cachedInfo = localStorage.getItem('hotelInfo');
      if (cachedInfo) {
        try {
          setHotelInfo(JSON.parse(cachedInfo));
        } catch (parseError) {
          console.error('Error parsing cached hotel info:', parseError);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  // Fetch hotel info on mount
  useEffect(() => {
    fetchHotelInfo();
  }, []);

  // Refresh hotel info
  const refreshHotelInfo = () => {
    fetchHotelInfo();
  };

  const value = {
    hotelInfo,
    loading,
    error,
    refreshHotelInfo,
    // Convenience getters
    hotelName: hotelInfo?.name || 'Grand Luxe Hotel',
    brandName: hotelInfo?.brandName || 'Grand Luxe Hotel',
    hotelLogo: hotelInfo?.logo || 'https://graphicsprings.com/wp-content/uploads/2024/09/hotel-logo-design-with-a-modern-high-rise-building-silhouette.webp',
    hotelEmail: hotelInfo?.email || null,
    hotelPhone: hotelInfo?.phone || null,
    hotelAddress: hotelInfo?.fullAddress || null,
    addressObject: hotelInfo?.address || null, // Provide address object for map component
    currency: hotelInfo?.currency || 'USD',
    currencySymbol: hotelInfo?.currencySymbol || '$',
    currencyName: hotelInfo?.currencyName || 'US Dollar',
    checkInTime: hotelInfo?.checkInTime || '14:00',
    checkOutTime: hotelInfo?.checkOutTime || '11:00',
    starRating: hotelInfo?.starRating || 3,
    amenities: hotelInfo?.amenities || [],
    taxRate: hotelInfo?.taxRate || 10,
  };

  return (
    <HotelContext.Provider value={value}>
      {children}
    </HotelContext.Provider>
  );
};

export default HotelContext;
