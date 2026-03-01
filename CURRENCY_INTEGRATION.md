# Currency Integration Guide

## Overview

The HMS-ESOFT hotel management system now supports dynamic currency display based on the hotel's initial setup configuration. All price displays across the website automatically format according to the currency set during hotel initialization (e.g., LKR - Sri Lankan Rupee).

## What Was Changed

### 1. Currency Context Activated

The existing `CurrencyContext` has been integrated into the application:

**File:** `hotelWebSite/src/App.jsx`
```jsx
<ErrorBoundary>
  <ThemeProvider theme={theme}>
    <AuthProvider>
      <HotelProvider>
        <CurrencyProvider>  {/* ✅ Added */}
          <Router>
            {/* ... routes ... */}
          </Router>
        </CurrencyProvider>
      </HotelProvider>
    </AuthProvider>
  </ThemeProvider>
</ErrorBoundary>
```

### 2. Hotel Context Enhanced

Added currency information to HotelContext:

**File:** `hotelWebSite/src/contexts/HotelContext.jsx`
```jsx
const value = {
  hotelName,
  brandName,
  currency,        // e.g., "LKR"
  currencySymbol,  // e.g., "Rs."
  currencyName,    // e.g., "Sri Lankan Rupee"
  taxRate,         // e.g., 10
  // ... other fields
};
```

### 3. Pages Updated with Currency Formatting

All pages with price displays now use the `useCurrency` hook:

#### Home.jsx
- Room price cards: `${formatCurrency(room.price)}/night`

#### Rooms.jsx
- Price chip on room cards: `${formatCurrency(room.price)}/night`
- Min/Max price filter labels: `Min Price (${currencySymbol})`
- Booking dialog price: `{formatCurrency(selectedRoom?.price || 0)} / night`

#### BookingPage.jsx
- Price per night calculation: `{formatCurrency(room.price)} × {nights} nights`
- Subtotal display: `{formatCurrency(totalPrice)}`
- Total price: `{formatCurrency(totalPrice)}`

#### MyBookings.jsx
- Booking total price: `{formatCurrency(booking.totalPrice)}`

## Supported Currencies

The system supports 15 international currencies:

| Code | Symbol | Name |
|------|--------|------|
| USD | $ | US Dollar |
| EUR | € | Euro |
| GBP | £ | British Pound |
| **LKR** | **Rs.** | **Sri Lankan Rupee** |
| INR | ₹ | Indian Rupee |
| AUD | A$ | Australian Dollar |
| CAD | C$ | Canadian Dollar |
| JPY | ¥ | Japanese Yen |
| CNY | ¥ | Chinese Yuan |
| AED | د.إ | UAE Dirham |
| SGD | S$ | Singapore Dollar |
| MYR | RM | Malaysian Ringgit |
| THB | ฿ | Thai Baht |
| ZAR | R | South African Rand |
| CHF | CHF | Swiss Franc |

## Currency Configuration (LKR Example)

**File:** `hotelWebSite/src/utils/currency.js`

```javascript
LKR: {
  code: 'LKR',
  symbol: 'Rs.',
  name: 'Sri Lankan Rupee',
  position: 'before',  // Symbol before number: Rs.2,500
  decimal: '.',        // Decimal separator
  thousand: ',',       // Thousand separator
  precision: 2         // 2 decimal places
}
```

### Example Output for LKR:
- Input: `2500`
- Output: `Rs.2,500.00`

## How to Use Currency Formatting

### In a React Component:

```jsx
import { useCurrency } from '../contexts/CurrencyContext';

const MyComponent = () => {
  const { format: formatCurrency, currencySymbol } = useCurrency();
  
  const price = 2500;
  
  return (
    <div>
      {/* Format a price */}
      <p>Price: {formatCurrency(price)}</p>  {/* Rs.2,500.00 */}
      
      {/* Use symbol in labels */}
      <input placeholder={`Enter amount in ${currencySymbol}`} />  {/* Enter amount in Rs. */}
    </div>
  );
};
```

### Available Currency Context Methods:

```jsx
const {
  format,              // Format with hotel currency: format(2500) => "Rs.2,500.00"
  formatWithCurrency,  // Format with specific currency: formatWithCurrency(2500, 'USD') => "$2,500.00"
  currency,            // Current currency code: "LKR"
  currencySymbol,      // Current symbol: "Rs."
  getAllCurrencies,    // Get all 15 supported currencies
  updateCurrency       // Change currency (admin only)
} = useCurrency();
```

## How Hotel Currency is Set

The currency is configured during the initial hotel setup:

1. **Manager logs in** to the management system
2. **Navigates to Setup** (first-time setup or settings)
3. **Enters hotel information:**
   - Hotel Name: "Lux"
   - Currency: "LKR" (Sri Lankan Rupee)
   - Tax Rate: 10%
   - Address, amenities, etc.
4. **System saves** to MongoDB
5. **Website automatically** uses LKR for all price displays

### Example Hotel Setup Data:
```json
{
  "_id": "674ec7d2c1cec0a9cea1a1ce",
  "name": "Lux",
  "brandName": "Lux",
  "currency": "LKR",
  "currencySymbol": "Rs.",
  "taxRate": 10,
  "address": {
    "street": "unawatuna",
    "city": "Galle",
    "state": "southern",
    "country": "Sri Lanka"
  }
}
```

## API Integration

### Backend Endpoint:
```
GET /api/setup/hotel
```

**Response:**
```json
{
  "success": true,
  "data": {
    "name": "Lux",
    "currency": "LKR",
    "currencySymbol": "Rs.",
    "currencyName": "Sri Lankan Rupee",
    "taxRate": 10
  }
}
```

### Currency Context Initialization:

The `CurrencyContext` automatically:
1. Fetches hotel currency from `/api/setup/hotel` on mount
2. Caches currency in `localStorage` for faster loading
3. Updates all components using `useCurrency` hook
4. Applies formatting to all price displays

## Testing the Currency Integration

### 1. Verify Currency Display:
```bash
# Start backend
cd backend
npm run dev  # Port 5000

# Start frontend
cd hotelWebSite
npm run dev  # Port 5174
```

### 2. Check Browser:
Open: `http://localhost:5174`

**Expected Results:**
- Home page room prices show: `Rs.199/night`, `Rs.349/night`, `Rs.599/night`
- Rooms page shows: `Rs.X,XXX/night` format
- Booking page shows: `Rs.X,XXX × N nights`
- My Bookings shows: `Rs.X,XXX.XX`

### 3. Verify API Response:
Open browser console and check:
```javascript
// Should log hotel currency
localStorage.getItem('hotelCurrency')  // "LKR"
```

### 4. Test Different Pages:
- ✅ Home page (3 room cards)
- ✅ Rooms page (all room cards + filters + booking dialog)
- ✅ Booking page (price breakdown + total)
- ✅ My Bookings page (booking history)

## Common Issues & Solutions

### Issue 1: Prices Still Show $
**Symptom:** Prices display as "$2,500" instead of "Rs.2,500"

**Solution:**
1. Clear browser cache and localStorage
2. Restart frontend development server
3. Check if `CurrencyProvider` is in App.jsx
4. Verify API returns correct currency

### Issue 2: Currency Not Loading
**Symptom:** Prices show as "NaN" or blank

**Solution:**
1. Check backend is running on port 5000
2. Verify `/api/setup/hotel` endpoint works
3. Check browser console for errors
4. Ensure hotel setup is complete in database

### Issue 3: Wrong Currency Symbol
**Symptom:** Shows "Rs." but should show different symbol

**Solution:**
1. Update hotel setup in manager portal
2. Change currency in initial setup
3. Currency will auto-update on next page load

## Adding a New Currency

If you need to add a new currency to the system:

**File:** `hotelWebSite/src/utils/currency.js`

```javascript
export const CURRENCIES = {
  // ... existing currencies
  
  // Add new currency
  PHP: {
    code: 'PHP',
    symbol: '₱',
    name: 'Philippine Peso',
    position: 'before',
    decimal: '.',
    thousand: ',',
    precision: 2
  }
};
```

Then update backend to include PHP in hotel setup options.

## Files Changed

### Frontend (hotelWebSite):
- ✅ `src/App.jsx` - Added CurrencyProvider
- ✅ `src/contexts/HotelContext.jsx` - Added currency fields
- ✅ `src/pages/Home.jsx` - Updated room price displays
- ✅ `src/pages/Rooms.jsx` - Updated room cards, filters, booking dialog
- ✅ `src/pages/BookingPage.jsx` - Updated price breakdown
- ✅ `src/pages/MyBookings.jsx` - Updated booking totals

### Existing Files (No Changes Needed):
- `src/contexts/CurrencyContext.jsx` - Already implemented
- `src/utils/currency.js` - Already has 15 currencies

### Backend:
- No changes needed - already returns currency in `/api/setup/hotel`

## Migration Notes

### For Existing Installations:

If your hotel was set up before this currency integration:

1. **No action needed** - The system will default to USD if no currency is set
2. **Optional:** Update hotel setup to set preferred currency:
   - Login as manager
   - Go to Settings/Setup
   - Update currency to your local currency (e.g., LKR)
   - Save changes
3. **Website will auto-update** - All prices will display in new currency

### For New Installations:

1. Complete initial hotel setup
2. Select your country's currency
3. All prices will automatically format correctly

## Future Enhancements

Potential improvements for the currency system:

1. **Multi-currency support** - Allow guests to view prices in their preferred currency
2. **Exchange rates** - Auto-convert prices using live exchange rates
3. **Currency selector** - Let users switch between currencies on the website
4. **Payment gateway integration** - Process payments in multiple currencies
5. **Currency reports** - Analytics showing bookings by currency

## Summary

✅ **Currency context activated** - CurrencyProvider wraps entire app
✅ **All pages updated** - Home, Rooms, Booking, MyBookings use formatCurrency()
✅ **LKR fully supported** - Sri Lankan Rupee displays as "Rs.2,500.00"
✅ **Dynamic formatting** - Changes automatically based on hotel setup
✅ **No manual updates needed** - Fetches currency from API on load
✅ **15 currencies supported** - Easy to switch between any supported currency

## Support

For issues or questions about the currency system:

1. Check browser console for errors
2. Verify backend API is running
3. Confirm hotel setup is complete
4. Review this documentation
5. Check `CurrencyContext.jsx` implementation

---

**Last Updated:** January 2025  
**System Version:** HMS-ESOFT v1.0  
**Currency Integration:** Complete ✅
