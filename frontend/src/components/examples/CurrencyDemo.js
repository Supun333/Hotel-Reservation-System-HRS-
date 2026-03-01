/**
 * Example Component: Currency Formatter Demo
 * 
 * This component demonstrates how to use the currency system
 * in your HMS components
 * 
 * Location: frontend/src/components/examples/CurrencyDemo.js
 */

import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Divider,
  Chip,
  TextField,
  Button,
  MenuItem,
  Select,
  FormControl,
  InputLabel
} from '@mui/material';
import { useCurrency } from '../../contexts/CurrencyContext';

const CurrencyDemo = () => {
  const { 
    currency, 
    currencySymbol, 
    currencyConfig,
    format,
    formatWithCurrency,
    getAllCurrencies,
    updateCurrency 
  } = useCurrency();

  const [testAmount, setTestAmount] = useState(1234.56);
  const [selectedCurrency, setSelectedCurrency] = useState(currency);

  const handleCurrencyChange = async (newCurrency) => {
    setSelectedCurrency(newCurrency);
    // In a real app, you would save this to the hotel settings
    // await api.put('/api/setup/hotel', { currency: newCurrency });
    // updateCurrency(newCurrency);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Currency System Demo
      </Typography>

      <Grid container spacing={3}>
        {/* Current Currency Info */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Current Currency Settings
              </Typography>
              <Divider sx={{ my: 2 }} />
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Currency Code
                </Typography>
                <Typography variant="h5">
                  {currency}
                </Typography>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Currency Symbol
                </Typography>
                <Typography variant="h5">
                  {currencySymbol}
                </Typography>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Currency Name
                </Typography>
                <Typography variant="h6">
                  {currencyConfig.name}
                </Typography>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Decimal Separator
                </Typography>
                <Chip label={currencyConfig.decimal || 'None'} size="small" />
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Thousand Separator
                </Typography>
                <Chip label={currencyConfig.thousand} size="small" />
              </Box>

              <Box>
                <Typography variant="body2" color="text.secondary">
                  Decimal Precision
                </Typography>
                <Chip label={currencyConfig.precision} size="small" />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Formatting Examples */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Formatting Examples
              </Typography>
              <Divider sx={{ my: 2 }} />

              <TextField
                fullWidth
                type="number"
                label="Test Amount"
                value={testAmount}
                onChange={(e) => setTestAmount(parseFloat(e.target.value) || 0)}
                sx={{ mb: 3 }}
              />

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Formatted (with symbol)
                </Typography>
                <Typography variant="h5" color="primary">
                  {format(testAmount)}
                </Typography>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Formatted (without symbol)
                </Typography>
                <Typography variant="h5">
                  {format(testAmount, false)}
                </Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" gutterBottom>
                Common Use Cases:
              </Typography>

              <Box sx={{ mb: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  Room Rate per Night
                </Typography>
                <Typography variant="h6">
                  {format(150)} / night
                </Typography>
              </Box>

              <Box sx={{ mb: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  Total Bill Amount
                </Typography>
                <Typography variant="h6" color="success.main">
                  Total: {format(testAmount)}
                </Typography>
              </Box>

              <Box sx={{ mb: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  Balance Due
                </Typography>
                <Typography variant="h6" color="error.main">
                  Balance: {format(testAmount * 0.3)}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Multi-Currency Display */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Same Amount in Different Currencies
              </Typography>
              <Divider sx={{ my: 2 }} />

              <Grid container spacing={2}>
                {getAllCurrencies().map((curr) => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={curr.code}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle2" color="text.secondary">
                          {curr.name}
                        </Typography>
                        <Typography variant="h6">
                          {formatWithCurrency(testAmount, curr.code)}
                        </Typography>
                        <Chip 
                          label={curr.code} 
                          size="small" 
                          color={curr.code === currency ? 'primary' : 'default'}
                        />
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Currency Selector */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Test Different Currencies
              </Typography>
              <Divider sx={{ my: 2 }} />

              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Select Currency</InputLabel>
                <Select
                  value={selectedCurrency}
                  onChange={(e) => handleCurrencyChange(e.target.value)}
                  label="Select Currency"
                >
                  {getAllCurrencies().map((curr) => (
                    <MenuItem key={curr.code} value={curr.code}>
                      {curr.symbol} - {curr.name} ({curr.code})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Preview: {formatWithCurrency(testAmount, selectedCurrency)}
              </Typography>

              <Button 
                variant="contained" 
                onClick={() => updateCurrency(selectedCurrency)}
                disabled={selectedCurrency === currency}
              >
                Apply Currency (Demo Only)
              </Button>
              
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                Note: In production, this would update via API and require manager authorization
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Code Examples */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Code Examples
              </Typography>
              <Divider sx={{ my: 2 }} />

              <Box sx={{ bgcolor: 'grey.100', p: 2, borderRadius: 1, mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Basic Usage:
                </Typography>
                <pre style={{ margin: 0, fontSize: '12px' }}>
{`import { useCurrency } from '../contexts/CurrencyContext';

const MyComponent = () => {
  const { format } = useCurrency();
  
  return <div>{format(1234.56)}</div>;
};`}
                </pre>
              </Box>

              <Box sx={{ bgcolor: 'grey.100', p: 2, borderRadius: 1, mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Multiple Values:
                </Typography>
                <pre style={{ margin: 0, fontSize: '12px' }}>
{`const { format, currencySymbol } = useCurrency();

return (
  <>
    <p>Room Rate: {format(room.price)}</p>
    <p>Tax: {format(tax)}</p>
    <p>Total: {format(total)}</p>
    <small>All prices in {currencySymbol}</small>
  </>
);`}
                </pre>
              </Box>

              <Box sx={{ bgcolor: 'grey.100', p: 2, borderRadius: 1 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Custom Currency:
                </Typography>
                <pre style={{ margin: 0, fontSize: '12px' }}>
{`const { formatWithCurrency } = useCurrency();

// Display in multiple currencies
<>
  <p>USD: {formatWithCurrency(amount, 'USD')}</p>
  <p>EUR: {formatWithCurrency(amount, 'EUR')}</p>
  <p>LKR: {formatWithCurrency(amount, 'LKR')}</p>
</>`}
                </pre>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CurrencyDemo;
