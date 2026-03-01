# Currency Integration Checklist

Use this checklist to track your currency system integration progress.

## ✅ Phase 1: Setup (COMPLETE)

- [x] Backend currency utility created
- [x] Frontend currency utility created  
- [x] Hotel website currency utility created
- [x] Currency contexts created
- [x] Hotel model updated with currency fields
- [x] Setup controller updated
- [x] API endpoints added
- [x] Initial setup form updated
- [x] Documentation created
- [x] Example components created
- [x] Migration script created

## 📋 Phase 2: Integration (YOUR TASKS)

### Backend Integration

- [ ] **Test migration script** (if you have existing data)
  ```bash
  cd backend
  node scripts/migrateCurrency.js
  ```

- [ ] **Verify hotel has currency** in database
  ```javascript
  db.hotels.findOne({}, { currency: 1, currencySymbol: 1 })
  ```

- [ ] **Optional: Update controllers** to return formatted currency
  - [ ] Reservations controller
  - [ ] Bills controller
  - [ ] Reports controller
  - [ ] Analytics controller

### Frontend Manager Portal Integration

- [ ] **Wrap App with CurrencyProvider**
  - File: `frontend/src/App.js` or `frontend/src/index.js`
  - Code:
    ```javascript
    import { CurrencyProvider } from './contexts/CurrencyContext';
    
    <CurrencyProvider>
      <App />
    </CurrencyProvider>
    ```

- [ ] **Update high-priority components:**
  - [ ] `frontend/src/components/manager/BillManagement.js`
  - [ ] `frontend/src/components/manager/AnalyticsDashboard.js`
  - [ ] `frontend/src/components/manager/ReportsDashboard.js`
  - [ ] `frontend/src/components/clerk/ReservationsList.js`
  - [ ] `frontend/src/components/customer/MyReservations.js`

- [ ] **Search and replace hardcoded currency:**
  - [ ] Search for: `\$\{.*\.toFixed\(2\)`
  - [ ] Search for: `\$\$`
  - [ ] Search for: `Rs\.`
  - [ ] Replace with: `{format(amount)}`

### Hotel Website Integration

- [ ] **Wrap App with CurrencyProvider**
  - File: `hotelWebSite/src/App.jsx` or `hotelWebSite/src/main.jsx`
  - Code:
    ```javascript
    import { CurrencyProvider } from './contexts/CurrencyContext';
    
    <CurrencyProvider>
      <App />
    </CurrencyProvider>
    ```

- [ ] **Update key components:**
  - [ ] `hotelWebSite/src/pages/Rooms.jsx`
  - [ ] `hotelWebSite/src/pages/BookingPage.jsx`
  - [ ] `hotelWebSite/src/pages/MyBookings.jsx`
  - [ ] `hotelWebSite/src/pages/Home.jsx`

- [ ] **Update room price displays**
  - [ ] Room cards
  - [ ] Booking summary
  - [ ] Booking confirmation

## 🧪 Phase 3: Testing

### Test Initial Setup

- [ ] **Reset setup status** (for testing)
  ```javascript
  db.hotels.updateOne({}, { $set: { isSetupCompleted: false } })
  ```

- [ ] **Run setup wizard**
  - [ ] Start backend: `cd backend && npm start`
  - [ ] Start frontend: `cd frontend && npm start`
  - [ ] Complete setup with currency: LKR
  - [ ] Verify currency saved in database

- [ ] **Test different currencies**
  - [ ] USD - US Dollar
  - [ ] EUR - Euro (decimal comma)
  - [ ] LKR - Sri Lankan Rupee
  - [ ] JPY - Japanese Yen (no decimals)

### Test Currency Display

- [ ] **Manager Portal**
  - [ ] Bills show correct currency
  - [ ] Analytics show correct currency
  - [ ] Reports show correct currency
  - [ ] All numbers formatted correctly

- [ ] **Hotel Website**
  - [ ] Room prices show correct currency
  - [ ] Booking totals show correct currency
  - [ ] "My Bookings" shows correct currency

### Test Currency Update

- [ ] **Update currency via API**
  ```bash
  curl -X PUT http://localhost:5000/api/setup/hotel \
    -H "Authorization: Bearer YOUR_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"currency":"EUR"}'
  ```

- [ ] **Verify currency updated**
  - [ ] Check database
  - [ ] Check API response
  - [ ] Refresh page - should show new currency

### Test Edge Cases

- [ ] **Null/undefined amounts** - Should show 0
- [ ] **Negative amounts** - Should format with minus sign
- [ ] **Very large numbers** - Should add thousand separators
- [ ] **Zero** - Should show 0.00
- [ ] **Decimal precision** - Should match currency (2 for USD, 0 for JPY)

## 📊 Phase 4: Verification

### Code Review

- [ ] **All $ symbols replaced** with format()
- [ ] **No .toFixed(2)** in display code
- [ ] **useCurrency() imported** in components
- [ ] **CurrencyProvider wraps** all apps
- [ ] **No hardcoded currency** symbols

### Visual Verification

- [ ] **Symbols display correctly** (not boxes/question marks)
- [ ] **Numbers formatted** with thousand separators
- [ ] **Decimals correct** (2 for most, 0 for JPY)
- [ ] **Consistent across app** - same currency everywhere
- [ ] **Responsive design** maintained

### Functional Verification

- [ ] **Currency persists** across page refreshes
- [ ] **Context loads** without errors
- [ ] **API endpoints work** correctly
- [ ] **Migration script works** (if applicable)
- [ ] **Setup wizard works** with currency selection

## 📚 Phase 5: Documentation

- [ ] **Team knows** how to use currency system
- [ ] **Documentation read** by developers
- [ ] **Examples reviewed** and understood
- [ ] **Demo component** tested
- [ ] **Best practices** followed

### Training Checklist

- [ ] Developers know how to use `useCurrency()`
- [ ] Developers know when to use `format()`
- [ ] Developers know how to add new currency
- [ ] Developers know how to update currency
- [ ] Developers know where to find documentation

## 🚀 Phase 6: Deployment

### Pre-Deployment

- [ ] **All tests pass**
- [ ] **Code reviewed**
- [ ] **Documentation complete**
- [ ] **Migration script tested**
- [ ] **Backup database**

### Deployment Steps

- [ ] **Run migration** on production database
  ```bash
  node backend/scripts/migrateCurrency.js
  ```

- [ ] **Deploy backend** with new currency utility
- [ ] **Deploy frontend** with currency context
- [ ] **Deploy website** with currency context
- [ ] **Verify** currency displays correctly

### Post-Deployment

- [ ] **Test production** setup wizard
- [ ] **Verify** existing data shows currency
- [ ] **Monitor** for errors
- [ ] **Collect** user feedback
- [ ] **Document** any issues

## 📈 Phase 7: Enhancement (Optional)

### Future Improvements

- [ ] Add currency conversion feature
- [ ] Add multi-currency pricing
- [ ] Add currency history tracking
- [ ] Add regional number formats
- [ ] Add currency symbols to PDFs
- [ ] Add currency to email templates
- [ ] Create currency settings page for managers
- [ ] Add currency change audit log

## ✅ Completion Criteria

Your currency integration is complete when:

- [x] ✅ All components use currency context
- [x] ✅ No hardcoded $ symbols in code
- [x] ✅ Currency displays correctly
- [x] ✅ Currency persists correctly
- [x] ✅ All tests pass
- [x] ✅ Documentation is complete
- [x] ✅ Team is trained
- [x] ✅ Deployed to production

## 📞 Need Help?

If you get stuck:

1. **Read documentation** - See CURRENCY_SYSTEM.md
2. **Check examples** - See CurrencyDemo.js
3. **Review guide** - See CURRENCY_QUICK_START.md
4. **Check console** - Look for errors
5. **Test API** - Verify endpoints work

---

## Quick Reference

### Import Currency Hook
```javascript
import { useCurrency } from './contexts/CurrencyContext';
```

### Use in Component
```javascript
const { format, currency, currencySymbol } = useCurrency();
return <div>{format(1234.56)}</div>;
```

### Update Currency
```javascript
PUT /api/setup/hotel
{ "currency": "EUR" }
```

---

**Track your progress** by checking off items as you complete them!

**Status:** ⏳ In Progress / ✅ Complete

**Last Updated:** October 11, 2025
