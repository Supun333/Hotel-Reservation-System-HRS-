import React, { createContext, useContext, useState, useEffect } from 'react';
import { formatCurrency, getCurrencySymbol, getCurrencyConfig, getAllCurrencies } from '../utils/currency';
import api from '../utils/api';

// Create Currency Context
const CurrencyContext = createContext();

/**
 * Currency Provider Component
 * Manages currency state and formatting throughout the application
 */
export const CurrencyProvider = ({ children }) => {
  const [currency, setCurrency] = useState('USD');
  const [currencySymbol, setCurrencySymbol] = useState('$');
  const [currencyConfig, setCurrencyConfig] = useState(getCurrencyConfig('USD'));
  const [loading, setLoading] = useState(true);

  // Fetch hotel currency from API on mount
  useEffect(() => {
    fetchHotelCurrency();
  }, []);

  // Fetch hotel currency configuration
  const fetchHotelCurrency = async () => {
    try {
      const response = await api.get('/api/setup/hotel');
      if (response.data.success && response.data.data) {
        const hotelCurrency = response.data.data.currency || 'USD';
        updateCurrency(hotelCurrency);
      }
    } catch (error) {
      console.error('Error fetching hotel currency:', error);
      // Default to USD if error
      updateCurrency('USD');
    } finally {
      setLoading(false);
    }
  };

  // Update currency and related config
  const updateCurrency = (newCurrency) => {
    setCurrency(newCurrency);
    setCurrencySymbol(getCurrencySymbol(newCurrency));
    setCurrencyConfig(getCurrencyConfig(newCurrency));
    
    // Store in localStorage for persistence
    localStorage.setItem('hotelCurrency', newCurrency);
  };

  // Format amount with current currency
  const format = (amount, includeSymbol = true) => {
    return formatCurrency(amount, currency, includeSymbol);
  };

  // Format amount with custom currency
  const formatWithCurrency = (amount, customCurrency, includeSymbol = true) => {
    return formatCurrency(amount, customCurrency, includeSymbol);
  };

  const value = {
    currency,
    currencySymbol,
    currencyConfig,
    loading,
    format,
    formatWithCurrency,
    updateCurrency,
    getAllCurrencies,
    refreshCurrency: fetchHotelCurrency
  };

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
};

/**
 * Custom hook to use currency context
 * @returns {Object} Currency context value
 */
export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  console.log("Currency context:", context);
  return context;
};

export default CurrencyContext;
