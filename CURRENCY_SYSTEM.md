# Currency Parameterization System - HMS ESOFT

## Overview

The HMS (Hotel Management System) now includes a comprehensive currency parameterization system that allows hotels to configure their preferred currency during initial setup and use it consistently throughout the entire application.

## Supported Currencies

The system supports 15 international currencies:

| Code | Name | Symbol | Example |
|------|------|--------|---------|
| USD | US Dollar | $ | $1,234.56 |
| EUR | Euro | € | €1.234,56 |
| GBP | British Pound | £ | £1,234.56 |
| LKR | Sri Lankan Rupee | Rs. | Rs.1,234.56 |
| INR | Indian Rupee | ₹ | ₹1,234.56 |
| AUD | Australian Dollar | A$ | A$1,234.56 |
| CAD | Canadian Dollar | C$ | C$1,234.56 |
| JPY | Japanese Yen | ¥ | ¥1,235 |
| CNY | Chinese Yuan | ¥ | ¥1,234.56 |
| AED | UAE Dirham | د.إ | د.إ1,234.56 |
| SGD | Singapore Dollar | S$ | S$1,234.56 |
| MYR | Malaysian Ringgit | RM | RM1,234.56 |
| THB | Thai Baht | ฿ | ฿1,234.56 |
| ZAR | South African Rand | R | R1,234.56 |
| CHF | Swiss Franc | CHF | CHF1,234.56 |

## Architecture

### Backend Components

#### 1. Currency Utility (`backend/src/utils/currency.js`)

Core utility module that provides:
- Currency formatting functions
- Currency configuration (symbols, decimal separators, thousand separators)
- Currency validation
- Currency parsing

**Key Functions:**

```javascript
const { 
  formatCurrency,           // Format number as currency
  getCurrencySymbol,        // Get symbol for currency code
  getCurrencyName,          // Get full name of currency
  getAllCurrencies,         // Get all supported currencies
  getCurrencyConfig,        // Get config for specific currency
  isValidCurrency,          // Validate currency code
  parseCurrency             // Parse currency string to number
} = require('../utils/currency');
```

#### 2. Hotel Model Update

The Hotel schema now includes:
```javascript
currency: {
  type: String,
  default: 'USD',
  enum: ['USD', 'EUR', 'GBP', 'LKR', 'INR', 'AUD', 'CAD', 'JPY', 'CNY', 'AED', 'SGD', 'MYR', 'THB', 'ZAR', 'CHF']
},
currencySymbol: {
  type: String,
  default: '$'
}
```

The currency symbol is automatically set via a pre-save hook when the currency is changed.

#### 3. API Endpoints

**Get Hotel Information (includes currency):**
```
GET /api/setup/hotel
```

Response includes:
```json
{
  "success": true,
  "data": {
    "currency": "LKR",
    "currencySymbol": "Rs.",
    "currencyName": "Sri Lankan Rupee",
    ...
  }
}
```

**Get All Supported Currencies:**
```
GET /api/setup/currencies
```

Response:
```json
{
  "success": true,
  "data": [
    {
      "code": "USD",
      "symbol": "$",
      "name": "US Dollar",
      "position": "before",
      "decimal": ".",
      "thousand": ",",
      "precision": 2
    },
    ...
  ]
}
```

### Frontend Components

#### 1. Currency Utility (`frontend/src/utils/currency.js`)

Mirror of backend currency utility for client-side formatting:

```javascript
import { 
  formatCurrency,
  getCurrencySymbol,
  getCurrencyName,
  getAllCurrencies 
} from '../utils/currency';

// Format amount
const formatted = formatCurrency(1234.56, 'LKR'); // "Rs.1,234.56"
```

#### 2. Currency Context (`frontend/src/contexts/CurrencyContext.js`)

React Context that provides currency functionality throughout the app:

```javascript
import { CurrencyProvider, useCurrency } from '../contexts/CurrencyContext';

// In your App.js or index.js
<CurrencyProvider>
  <YourApp />
</CurrencyProvider>

// In any component
const MyCom ponent = () => {
  const { currency, currencySymbol, format } = useCurrency();
  
  return (
    <div>
      <p>Currency: {currency}</p>
      <p>Symbol: {currencySymbol}</p>
      <p>Price: {format(1234.56)}</p> {/* Rs.1,234.56 if LKR */}
    </div>
  );
};
```

**Available Context Values:**

```javascript
{
  currency: 'LKR',                    // Current currency code
  currencySymbol: 'Rs.',              // Current currency symbol
  currencyConfig: {...},              // Full currency configuration
  loading: false,                     // Loading state
  format: (amount) => string,         // Format with current currency
  formatWithCurrency: (amount, code) => string,  // Format with specific currency
  updateCurrency: (code) => void,     // Update currency
  getAllCurrencies: () => array,      // Get all currencies
  refreshCurrency: () => void         // Refresh from API
}
```

### Hotel Website Components

Same structure as frontend:
- `hotelWebSite/src/utils/currency.js`
- `hotelWebSite/src/contexts/CurrencyContext.jsx`

## Setup Process

### During Initial Hotel Setup

1. Admin selects currency from dropdown (15 options available)
2. Currency is saved to Hotel model
3. Currency symbol is automatically set via pre-save hook
4. All subsequent operations use this currency

**Setup Form (`frontend/src/pages/InitialSetup.js`):**

The currency dropdown is in the "Settings" step:

```javascript
<FormControl fullWidth>
  <InputLabel>Currency</InputLabel>
  <Select
    value={formData.currency}
    onChange={handleChange('currency')}
    label="Currency"
  >
    {currencies.map((curr) => (
      <MenuItem key={curr.value} value={curr.value}>
        {curr.label}
      </MenuItem>
    ))}
  </Select>
</FormControl>
```

## Usage Examples

### Backend Usage

#### Example 1: Format Currency in Controller

```javascript
const { formatCurrency } = require('../utils/currency');

// In a controller
const getReservation = async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);
  const hotel = await Hotel.getActiveHotel();
  
  res.json({
    success: true,
    data: {
      ...reservation.toObject(),
      totalAmountFormatted: formatCurrency(
        reservation.rateDetails.totalAmount, 
        hotel.currency
      )
    }
  });
};
```

#### Example 2: Format Multiple Fields

```javascript
const { formatCurrencyFields } = require('../utils/currency');

const getBill = async (req, res) => {
  const bill = await Bill.findById(req.params.id);
  const hotel = await Hotel.getActiveHotel();
  
  const formattedBill = formatCurrencyFields(
    bill.toObject(),
    [
      'paymentDetails.totalAmount',
      'paymentDetails.totalPaid',
      'paymentDetails.balanceAmount',
      'charges.roomCharges'
    ],
    hotel.currency
  );
  
  res.json({ success: true, data: formattedBill });
};
```

### Frontend Usage

#### Example 1: Using Currency Context

```javascript
import React from 'react';
import { useCurrency } from '../contexts/CurrencyContext';

const ReservationCard = ({ reservation }) => {
  const { format } = useCurrency();
  
  return (
    <Card>
      <Typography variant="h6">
        Total: {format(reservation.totalAmount)}
      </Typography>
      <Typography>
        Paid: {format(reservation.totalPaid)}
      </Typography>
      <Typography>
        Balance: {format(reservation.balanceAmount)}
      </Typography>
    </Card>
  );
};
```

#### Example 2: Replace Hardcoded $ Symbols

**Before:**
```javascript
<Typography>
  ${bill.paymentDetails.totalAmount.toFixed(2)}
</Typography>
```

**After:**
```javascript
import { useCurrency } from '../contexts/CurrencyContext';

const BillComponent = ({ bill }) => {
  const { format } = useCurrency();
  
  return (
    <Typography>
      {format(bill.paymentDetails.totalAmount)}
    </Typography>
  );
};
```

#### Example 3: Display Multiple Currencies

```javascript
import { useCurrency } from '../contexts/CurrencyContext';

const PriceComparison = () => {
  const { formatWithCurrency } = useCurrency();
  const amount = 1000;
  
  return (
    <div>
      <p>USD: {formatWithCurrency(amount, 'USD')}</p>
      <p>EUR: {formatWithCurrency(amount, 'EUR')}</p>
      <p>LKR: {formatWithCurrency(amount, 'LKR')}</p>
    </div>
  );
};
```

### Hotel Website Usage

```javascript
import React from 'react';
import { useCurrency } from '../contexts/CurrencyContext';

const RoomCard = ({ room }) => {
  const { format, currencySymbol } = useCurrency();
  
  return (
    <Card>
      <Typography variant="h5">
        {format(room.price)}/night
      </Typography>
      <Chip label={`From ${currencySymbol}${room.price}`} />
    </Card>
  );
};
```

## Integration Checklist

To fully integrate the currency system into your HMS:

### ✅ Backend Integration

- [x] Currency utility created
- [x] Hotel model updated with currency fields
- [x] Setup controller returns currency info
- [x] API endpoint for supported currencies
- [ ] Update all controllers to use currency formatting
- [ ] Add currency to response DTOs where applicable

### ✅ Frontend Integration

- [x] Currency utility created
- [x] Currency context created
- [x] Initial setup form includes currency selection
- [ ] Wrap App with CurrencyProvider
- [ ] Replace hardcoded $ symbols with currency context
- [ ] Update all money displays to use format()

### ✅ Hotel Website Integration

- [x] Currency utility created
- [x] Currency context created
- [ ] Wrap App with CurrencyProvider
- [ ] Update room prices to use currency context
- [ ] Update booking totals to use currency context
- [ ] Update "My Bookings" to show correct currency

## Migration Steps

### Step 1: Wrap Your Applications

**Frontend (`frontend/src/index.js` or `App.js`):**

```javascript
import { CurrencyProvider } from './contexts/CurrencyContext';

ReactDOM.render(
  <React.StrictMode>
    <CurrencyProvider>
      <App />
    </CurrencyProvider>
  </React.StrictMode>,
  document.getElementById('root')
);
```

**Hotel Website (`hotelWebSite/src/main.jsx` or `App.jsx`):**

```javascript
import { CurrencyProvider } from './contexts/CurrencyContext';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <CurrencyProvider>
      <App />
    </CurrencyProvider>
  </React.StrictMode>
);
```

### Step 2: Update Existing Components

Find all instances of hardcoded currency and replace them:

**Search for:**
- `$`
- `.toFixed(2)`
- `toFixed(2)`
- Template literals with money amounts

**Replace with:**
```javascript
const { format } = useCurrency();
{format(amount)}
```

### Step 3: Update Backend Responses (Optional but Recommended)

Add formatted currency to API responses:

```javascript
const { formatCurrency } = require('../utils/currency');

// In controller
const hotel = await Hotel.getActiveHotel();
const currency = hotel.currency;

res.json({
  success: true,
  data: {
    amount: 1234.56,
    amountFormatted: formatCurrency(1234.56, currency)
  },
  currency: currency,
  currencySymbol: hotel.currencySymbol
});
```

## Testing

### Test Currency Selection

1. Clear database or set `isSetupCompleted: false` on Hotel
2. Run initial setup
3. Select different currency (e.g., LKR, EUR, INR)
4. Complete setup
5. Verify currency is saved in database
6. Check that all amounts display with correct symbol and formatting

### Test Currency Formatting

```javascript
// Backend test
const { formatCurrency } = require('./utils/currency');

console.log(formatCurrency(1234.56, 'USD')); // $1,234.56
console.log(formatCurrency(1234.56, 'EUR')); // €1.234,56
console.log(formatCurrency(1234.56, 'LKR')); // Rs.1,234.56
console.log(formatCurrency(1234.56, 'JPY')); // ¥1,235 (no decimals)
```

### Test Context Provider

```javascript
// Frontend test component
import { useCurrency } from './contexts/CurrencyContext';

const TestComponent = () => {
  const { currency, format, getAllCurrencies } = useCurrency();
  
  return (
    <div>
      <p>Current Currency: {currency}</p>
      <p>Formatted: {format(12345.67)}</p>
      <p>Supported: {getAllCurrencies().length} currencies</p>
    </div>
  );
};
```

## Updating Hotel Currency

After initial setup, managers can update the hotel currency:

**API Call:**
```javascript
PUT /api/setup/hotel
Authorization: Bearer {managerToken}

{
  "currency": "EUR"
}
```

**Frontend Example:**
```javascript
import api from '../utils/api';
import { useCurrency } from '../contexts/CurrencyContext';

const CurrencySettings = () => {
  const { currency, updateCurrency, refreshCurrency, getAllCurrencies } = useCurrency();
  
  const handleCurrencyChange = async (newCurrency) => {
    try {
      await api.put('/api/setup/hotel', { currency: newCurrency });
      await refreshCurrency();
      toast.success('Currency updated successfully!');
    } catch (error) {
      toast.error('Failed to update currency');
    }
  };
  
  return (
    <FormControl>
      <Select value={currency} onChange={(e) => handleCurrencyChange(e.target.value)}>
        {getAllCurrencies().map(curr => (
          <MenuItem key={curr.code} value={curr.code}>
            {curr.name} ({curr.symbol})
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};
```

## Troubleshooting

### Currency Not Displaying Correctly

1. Verify hotel currency is set in database
2. Check Currency Context is wrapping the app
3. Ensure useCurrency() is called within CurrencyProvider
4. Check browser console for errors

### Symbol Not Updating After Currency Change

1. Call `refreshCurrency()` after updating hotel settings
2. Verify pre-save hook is running on Hotel model
3. Clear browser cache/localStorage

### Different Currencies in Different Parts of App

1. Ensure all apps use the same currency source
2. Verify API endpoint `/api/setup/hotel` returns correct currency
3. Check localStorage is not overriding with old currency

## Best Practices

1. **Always use the currency context** - Don't hardcode currency symbols
2. **Format at display time** - Store numbers in database, format when displaying
3. **Consistent decimal places** - Use the currency's configured precision
4. **Handle null/undefined** - formatCurrency handles these gracefully
5. **Cache currency config** - Context provider handles this automatically
6. **Refresh on hotel updates** - Call refreshCurrency() when hotel settings change

## Future Enhancements

Potential additions to the currency system:

1. **Currency Conversion** - Real-time exchange rates
2. **Multi-Currency Support** - Display prices in multiple currencies
3. **Currency History** - Track currency changes over time
4. **Localization** - Number formatting based on locale
5. **Custom Currencies** - Allow adding custom currency configurations

---

## Quick Reference

### Backend
```javascript
const { formatCurrency, getCurrencySymbol } = require('./utils/currency');
formatCurrency(amount, currencyCode);
```

### Frontend / Hotel Website
```javascript
import { useCurrency } from './contexts/CurrencyContext';
const { format } = useCurrency();
format(amount);
```

### API Endpoints
- `GET /api/setup/hotel` - Get hotel info with currency
- `PUT /api/setup/hotel` - Update hotel currency
- `GET /api/setup/currencies` - Get all supported currencies

---

**Version:** 1.0.0  
**Last Updated:** October 11, 2025  
**Author:** HMS ESOFT Development Team
