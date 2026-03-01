# Quick Start: Integrating Currency System

## Immediate Steps to Enable Currency Parameterization

### Step 1: Integrate Currency Context in Frontend

**Edit `frontend/src/App.js`:**

Add the CurrencyProvider wrapper around your app:

```javascript
import { CurrencyProvider } from './contexts/CurrencyContext';

// Find your app return statement and wrap it:
function App() {
  return (
    <CurrencyProvider>
      {/* Your existing app content */}
      <Router>
        {/* ... your routes ... */}
      </Router>
    </CurrencyProvider>
  );
}
```

### Step 2: Integrate Currency Context in Hotel Website

**Edit `hotelWebSite/src/App.jsx` or `hotelWebSite/src/main.jsx`:**

```javascript
import { CurrencyProvider } from './contexts/CurrencyContext';

// In App.jsx
function App() {
  return (
    <CurrencyProvider>
      {/* Your existing app content */}
      <BrowserRouter>
        {/* ... your routes ... */}
      </BrowserRouter>
    </CurrencyProvider>
  );
}

// OR in main.jsx
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <CurrencyProvider>
      <App />
    </CurrencyProvider>
  </React.StrictMode>
);
```

### Step 3: Update a Sample Component (Frontend Example)

**Before (BillManagement.js):**
```javascript
<Typography>
  ${(stats.revenue?.totalRevenue || 0).toFixed(2)}
</Typography>
```

**After:**
```javascript
import { useCurrency } from '../../contexts/CurrencyContext';

const BillManagement = () => {
  const { format } = useCurrency();
  
  return (
    <Typography>
      {format(stats.revenue?.totalRevenue || 0)}
    </Typography>
  );
};
```

### Step 4: Update Hotel Website Components

**Before (Rooms.jsx):**
```javascript
<Typography>
  ${room.price}/night
</Typography>
```

**After:**
```javascript
import { useCurrency } from '../contexts/CurrencyContext';

const RoomsPage = () => {
  const { format } = useCurrency();
  
  return (
    <Typography>
      {format(room.price)}/night
    </Typography>
  );
};
```

### Step 5: Test the Setup

1. **Reset your hotel setup** (if needed for testing):
   ```javascript
   // In MongoDB or your database
   db.hotels.updateOne({}, { $set: { isSetupCompleted: false } })
   ```

2. **Run the setup wizard:**
   - Start backend: `cd backend && npm start`
   - Start frontend: `cd frontend && npm start`
   - Navigate to setup page
   - Select your currency (e.g., LKR for Sri Lankan Rupee)
   - Complete setup

3. **Verify currency is working:**
   - Check that prices show with correct symbol
   - Verify formatting matches selected currency
   - Test in both frontend and hotel website

## Files Created/Modified

### ✅ Created Files:
1. `backend/src/utils/currency.js` - Backend currency utility
2. `frontend/src/utils/currency.js` - Frontend currency utility
3. `frontend/src/contexts/CurrencyContext.js` - Frontend currency context
4. `hotelWebSite/src/utils/currency.js` - Hotel website currency utility
5. `hotelWebSite/src/contexts/CurrencyContext.jsx` - Hotel website currency context
6. `CURRENCY_SYSTEM.md` - Complete documentation

### ✅ Modified Files:
1. `backend/src/models/Hotel.js` - Added currency fields and pre-save hook
2. `backend/src/controllers/setup.js` - Added currency info to responses
3. `backend/src/routes/setup.js` - Added currencies endpoint
4. `frontend/src/pages/InitialSetup.js` - Expanded currency options

## Next Steps (Recommended)

### Priority 1: Wrap Apps with CurrencyProvider
- [ ] Update `frontend/src/App.js` or `frontend/src/index.js`
- [ ] Update `hotelWebSite/src/App.jsx` or `hotelWebSite/src/main.jsx`

### Priority 2: Update High-Traffic Components
- [ ] Frontend: BillManagement.js
- [ ] Frontend: AnalyticsDashboard.js
- [ ] Frontend: ReservationsList.js
- [ ] Hotel Website: Rooms.jsx
- [ ] Hotel Website: BookingPage.jsx
- [ ] Hotel Website: MyBookings.jsx

### Priority 3: Replace All Hardcoded Currency Symbols

Run a search in your project for:
```
Search: \$\{.*\.toFixed\(2\)
Replace with: {format(YOUR_AMOUNT)}
```

Common patterns to find and replace:
- `${amount.toFixed(2)}` → `{format(amount)}`
- `$${amount}` → `{format(amount)}`
- `Rs.${amount}` → `{format(amount)}`

## Quick Test Commands

### Test Backend Currency Utility
```bash
cd backend
node -e "const {formatCurrency} = require('./src/utils/currency'); console.log(formatCurrency(1234.56, 'LKR'));"
```

### Test API Endpoint
```bash
curl http://localhost:5000/api/setup/currencies
```

### Check Hotel Currency
```bash
curl http://localhost:5000/api/setup/hotel
```

## Common Issues & Solutions

### Issue: Currency context is undefined
**Solution:** Make sure CurrencyProvider wraps your component tree

### Issue: Currency shows as USD instead of selected currency
**Solution:** 
1. Check hotel record in database has correct currency
2. Call `refreshCurrency()` from context
3. Clear browser localStorage

### Issue: Format function not working
**Solution:** Make sure you're calling `useCurrency()` inside a component wrapped by CurrencyProvider

## Example: Complete Component Update

**Before:**
```javascript
import React from 'react';
import { Card, Typography } from '@mui/material';

const BillCard = ({ bill }) => {
  return (
    <Card>
      <Typography variant="h6">
        Total: ${bill.totalAmount.toFixed(2)}
      </Typography>
      <Typography>
        Paid: ${bill.totalPaid.toFixed(2)}
      </Typography>
      <Typography>
        Balance: ${bill.balanceAmount.toFixed(2)}
      </Typography>
    </Card>
  );
};

export default BillCard;
```

**After:**
```javascript
import React from 'react';
import { Card, Typography } from '@mui/material';
import { useCurrency } from '../contexts/CurrencyContext';

const BillCard = ({ bill }) => {
  const { format, currencySymbol } = useCurrency();
  
  return (
    <Card>
      <Typography variant="h6">
        Total: {format(bill.totalAmount)}
      </Typography>
      <Typography>
        Paid: {format(bill.totalPaid)}
      </Typography>
      <Typography>
        Balance: {format(bill.balanceAmount)}
      </Typography>
      <Typography variant="caption">
        All amounts in {currencySymbol}
      </Typography>
    </Card>
  );
};

export default BillCard;
```

## Verification Checklist

After integration, verify:

- [ ] Initial setup shows currency dropdown with 15 options
- [ ] Selected currency is saved to database
- [ ] Currency symbol appears correctly throughout app
- [ ] Number formatting matches currency rules (decimal, thousands separator)
- [ ] Currency persists across page refreshes
- [ ] Both frontend and hotel website use same currency
- [ ] Manager can update currency in settings (if implemented)

## Support

For detailed information, see `CURRENCY_SYSTEM.md`

For issues or questions:
1. Check the main documentation
2. Review the example code above
3. Verify all files are created correctly
4. Check console for errors

---

**Quick Reference:**

```javascript
// Import and use currency
import { useCurrency } from './contexts/CurrencyContext';

const MyComponent = () => {
  const { format, currency, currencySymbol } = useCurrency();
  
  return <div>{format(1234.56)}</div>; // Rs.1,234.56 (if LKR)
};
```
