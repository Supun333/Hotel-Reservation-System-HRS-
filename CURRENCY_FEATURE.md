# 💰 Currency Parameterization Feature

## Overview

HMS-ESOFT now supports **15 international currencies** with automatic formatting throughout the entire system!

## Quick Links

- 📖 **[Complete Documentation](./CURRENCY_SYSTEM.md)** - Full technical reference
- 🚀 **[Quick Start Guide](./CURRENCY_QUICK_START.md)** - Integration in 5 minutes
- 📋 **[Implementation Summary](./CURRENCY_IMPLEMENTATION_SUMMARY.md)** - What was done

## Supported Currencies

USD ($) • EUR (€) • GBP (£) • LKR (Rs.) • INR (₹) • AUD (A$) • CAD (C$) • JPY (¥) • CNY (¥) • AED (د.إ) • SGD (S$) • MYR (RM) • THB (฿) • ZAR (R) • CHF (CHF)

## Features

✅ **Select currency during setup** - Choose from 15 currencies  
✅ **Automatic formatting** - Correct symbols, decimals, thousands separators  
✅ **Consistent display** - Same currency across all portals  
✅ **Easy integration** - Simple React hook: `useCurrency()`  
✅ **Locale-aware** - EUR uses comma decimals, JPY has no decimals  
✅ **Update anytime** - Change currency via hotel settings  

## How to Use

### 1. During Initial Setup
Select your preferred currency from the dropdown in the Settings step.

### 2. In Your Components
```javascript
import { useCurrency } from './contexts/CurrencyContext';

const MyComponent = () => {
  const { format } = useCurrency();
  return <div>Price: {format(1234.56)}</div>;
};
```

### 3. Example Output
- **USD**: $1,234.56
- **EUR**: €1.234,56
- **LKR**: Rs.1,234.56
- **JPY**: ¥1,235

## Integration Checklist

- [ ] Read [Quick Start Guide](./CURRENCY_QUICK_START.md)
- [ ] Wrap frontend app with `<CurrencyProvider>`
- [ ] Wrap hotel website with `<CurrencyProvider>`
- [ ] Update components to use `useCurrency()` hook
- [ ] Test with different currencies

## Files Created

**Backend:**
- `backend/src/utils/currency.js` - Currency utilities
- `backend/scripts/migrateCurrency.js` - Migration script

**Frontend:**
- `frontend/src/utils/currency.js` - Client-side utilities
- `frontend/src/contexts/CurrencyContext.js` - React context
- `frontend/src/components/examples/CurrencyDemo.js` - Demo component

**Hotel Website:**
- `hotelWebSite/src/utils/currency.js` - Client-side utilities
- `hotelWebSite/src/contexts/CurrencyContext.jsx` - React context

**Documentation:**
- `CURRENCY_SYSTEM.md` - Complete documentation
- `CURRENCY_QUICK_START.md` - Quick integration guide
- `CURRENCY_IMPLEMENTATION_SUMMARY.md` - Implementation overview

## API Endpoints

```bash
GET /api/setup/hotel          # Get hotel with currency info
GET /api/setup/currencies     # Get all supported currencies
PUT /api/setup/hotel          # Update hotel currency (Manager only)
```

## Support

See detailed documentation in [CURRENCY_SYSTEM.md](./CURRENCY_SYSTEM.md)

---

🎉 **Currency parameterization is ready to use!** Choose your currency, integrate the context, and enjoy automatic formatting across your HMS!
