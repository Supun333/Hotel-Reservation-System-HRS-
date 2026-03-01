# Currency and Logo Update Summary

## Changes Made

### 1. Currency Change: RS → USD ($)

All currency references have been updated from Sri Lankan Rupees (RS/LKR) to US Dollars (USD) with the `$` symbol.

### 2. Logo Update

Hotel logo URL updated to:
```
https://graphicsprings.com/wp-content/uploads/2024/09/hotel-logo-design-with-a-modern-high-rise-building-silhouette.webp
```

## Files Modified

### Frontend (hotelWebSite)

1. **`src/contexts/HotelContext.jsx`**
   - Updated default logo URL from `null` to the new logo URL
   - This ensures the logo displays even when hotel info is not yet loaded from the backend

### Backend

1. **`src/models/Hotel.js`**
   - Already configured with USD as default currency
   - Currency symbol defaults to `$`

2. **Created: `scripts/updateCurrencyAndLogo.js`**
   - Script to update all existing hotel records in the database
   - Changes currency from any value to USD
   - Updates logo URL for all hotels
   - Provides detailed console output during execution

## How Currency Works in the System

### Default Currency
- **Backend**: USD (defined in Hotel model)
- **Frontend**: USD (used when hotel info not available)

### Currency Display
The system uses the `useCurrency()` hook from `CurrencyContext` which:
- Fetches the hotel's configured currency from the API
- Formats all prices using the `formatCurrency()` function
- Displays with the appropriate symbol ($, €, £, etc.)

### Where Currency is Used
1. **Room Prices**: `{formatCurrency(room.price)}/night`
2. **Booking Totals**: `{formatCurrency(totalPrice)}`
3. **My Bookings**: `{formatCurrency(booking.totalPrice)}`

## Logo Display

The logo is displayed in:
- **Navbar**: Top-left corner of all pages
- Fallback to hotel icon if logo URL is not available
- Responsive sizing for mobile and desktop views

## Running the Update Script

If you need to update existing hotel records in the database:

```bash
cd backend
node scripts/updateCurrencyAndLogo.js
```

This will:
1. Connect to MongoDB
2. Find all hotel records
3. Update currency to USD ($)
4. Update logo to the new URL
5. Display results

## Verification

To verify the changes:

1. **Check Frontend:**
   - Visit the hotel website
   - Logo should display in the navbar
   - All prices should show with `$` symbol

2. **Check Backend:**
   - Create a new hotel through setup
   - Default currency will be USD
   - Default currency symbol will be $

3. **Check Database:**
   - Run: `node scripts/showHotelInfo.js`
   - Verify currency shows as USD
   - Verify logo URL is set

## Future Currency Changes

To change currency in the future:

1. **For New Hotels:**
   - Modify default in `backend/src/models/Hotel.js`
   - Update `hotelWebSite/src/contexts/HotelContext.jsx` fallback values

2. **For Existing Hotels:**
   - Use the hotel setup/admin panel to change currency
   - Or create a similar update script

## Supported Currencies

The system currently supports:
- USD - US Dollar ($)
- EUR - Euro (€)
- GBP - British Pound (£)
- LKR - Sri Lankan Rupee (Rs.)
- INR - Indian Rupee (₹)
- AUD - Australian Dollar (A$)
- CAD - Canadian Dollar (C$)
- JPY - Japanese Yen (¥)
- CNY - Chinese Yuan (¥)
- AED - UAE Dirham (د.إ)
- SGD - Singapore Dollar (S$)
- MYR - Malaysian Ringgit (RM)
- THB - Thai Baht (฿)
- ZAR - South African Rand (R)
- CHF - Swiss Franc (CHF)

## Notes

- Currency formatting is handled by `utils/currency.js` in both backend and frontend
- The system uses the `useCurrency()` hook for consistent formatting across all pages
- Logo URL can be updated through the hotel setup process or directly in the database
- All existing reservations and bookings will automatically display with the new currency symbol
