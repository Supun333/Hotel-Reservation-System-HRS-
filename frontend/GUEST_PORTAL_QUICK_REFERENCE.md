# Guest Portal Quick Reference

## ✅ Implementation Complete!

The Guest Portal is now fully functional in the HMS Frontend at the `/customer` path.

## Quick Access

### Customer Guest Portal
```
URL: http://localhost:3000/customer/reservations
```

**What It Does**:
- Customers can view their own reservations
- Filter by status (All, Confirmed, Checked-In, Checked-Out, Cancelled)
- View reservation details
- Cancel upcoming reservations
- Edit bookings (if allowed)

### All Customer Routes

```
http://localhost:3000/customer/                → Hotel Website
http://localhost:3000/customer/reservations     → Guest Portal (My Reservations)
http://localhost:3000/customer/book-room        → Book New Room
http://localhost:3000/customer/billing          → Billing History
http://localhost:3000/customer/profile          → My Profile
```

## Portal Comparison

### Customer Portal (`/customer/reservations`)
- **Who**: Hotel guests/customers
- **Access**: Own reservations only
- **Features**: View, cancel, edit own bookings

### Clerk Portal (`/clerk` → Reservations Tab)
- **Who**: Hotel staff (clerks, managers)
- **Access**: ALL reservations
- **Features**: Full management, check-in/out, payments

## How to Test

### 1. As a Customer

```bash
# Step 1: Start the frontend
cd h:\Github\HMS-ESOFT\frontend
npm start

# Step 2: Open browser
http://localhost:3000

# Step 3: Login as customer
Email: (customer email)
Password: (customer password)

# Step 4: Access Guest Portal
Navigate to: http://localhost:3000/customer/reservations

# Step 5: Explore
- View all your reservations
- Click tabs to filter by status
- Click "View" to see details
- Click "Cancel" to cancel a booking
```

### 2. As a Clerk

```bash
# Step 1: Open browser
http://localhost:3000

# Step 2: Login as clerk
Email: (clerk email)
Password: (clerk password)

# Step 3: Go to Reservations
You'll be at /clerk dashboard
Click "Reservations" tab (Tab 3)

# Step 4: Manage
- View ALL reservations
- Check-in guests
- Check-out with payment
- Add new reservations
- View bills
```

## Files Modified

### ✅ Created/Updated

1. **`frontend/src/pages/customer/CustomerDashboard.js`**
   - Added complete routing
   - Connected all customer components
   - Implemented navigation structure

2. **`frontend/CUSTOMER_PORTAL_GUIDE.md`**
   - Comprehensive documentation
   - Feature breakdown
   - Usage instructions

3. **`frontend/GUEST_PORTAL_QUICK_REFERENCE.md`**
   - Quick access guide
   - Testing instructions
   - Portal comparison

### ✅ Existing Components (Already Working)

1. **`frontend/src/components/customer/MyReservations.js`**
   - Guest portal functionality
   - Reservation viewing and management
   - Status filtering
   - Cancel functionality

2. **`frontend/src/components/customer/BookRoomImproved.js`**
   - Room booking interface
   - Available rooms
   - Booking process

3. **`frontend/src/components/customer/BillingHistory.js`**
   - Billing information
   - Payment history
   - Invoice viewing

4. **`frontend/src/components/customer/Profile.js`**
   - Customer profile management
   - Preferences
   - Account details

5. **`frontend/src/pages/customer/GuestPortalWebsite.js`**
   - Hotel landing page
   - Marketing website
   - Room showcase

## Backend Endpoints

### Customer Reservations
```javascript
GET /api/customers/:customerId/reservations
// Returns: Customer's own reservations only

Response:
{
  success: true,
  data: [
    {
      _id: "...",
      reservationID: "RES-001",
      customer: {...},
      room: {...},
      dates: {...},
      status: "Confirmed",
      rateDetails: {...}
    }
  ]
}
```

### All Reservations (Staff Only)
```javascript
GET /api/reservations/all
// Returns: All reservations (requires isStaff middleware)

Response:
{
  success: true,
  count: 100,
  data: [...]
}
```

## Status Flow

### Customer Reservation Lifecycle

```
1. Book Room (Customer)
   ↓
2. Status: Pending/Confirmed
   ↓
3. Check-In (Clerk) → Status: Checked In
   ↓
4. Stay Period
   ↓
5. Check-Out (Clerk) → Status: Checked Out
   ↓
6. View in History (Customer)
```

### Cancellation Flow

```
Customer wants to cancel
   ↓
Status must be: "Confirmed"
   ↓
Check-in date must be: Future
   ↓
Customer provides reason
   ↓
Status changed to: "Cancelled"
   ↓
Email notification sent
```

## Feature Matrix

| Feature | Customer Portal | Clerk Portal |
|---------|----------------|--------------|
| View Own Reservations | ✅ Yes | ✅ Yes |
| View All Reservations | ❌ No | ✅ Yes |
| Book Room | ✅ Yes | ✅ Yes |
| Cancel Own Booking | ✅ Yes | ✅ Yes |
| Cancel Any Booking | ❌ No | ✅ Yes |
| Check-In Guest | ❌ No | ✅ Yes |
| Check-Out Guest | ❌ No | ✅ Yes |
| Process Payment | ❌ No | ✅ Yes |
| View Own Billing | ✅ Yes | ✅ Yes |
| View All Billing | ❌ No | ✅ Yes |
| Edit Profile | ✅ Yes | ❌ No |
| Room Management | ❌ No | ✅ Yes |
| Dashboard Analytics | ❌ No | ✅ Yes |

## Navigation Structure

### Customer (After Login)

```
┌────────────────────────────────┐
│  Grand Luxe Hotel              │
├────────────────────────────────┤
│  🏠 Home                        │
│  🏨 My Reservations ← PORTAL   │
│  ➕ Book Room                   │
│  💳 Billing                     │
│  👤 Profile                     │
│  🚪 Logout                      │
└────────────────────────────────┘
```

### Clerk (After Login)

```
┌────────────────────────────────┐
│  HMS - Staff Portal            │
├────────────────────────────────┤
│  📊 Dashboard                   │
│  ↓                              │
│  Tab 1: Check-In/Out           │
│  Tab 2: Room Management        │
│  Tab 3: Reservations ← PORTAL  │
│  Tab 4: Quick Actions          │
└────────────────────────────────┘
```

## Troubleshooting

### Issue: Cannot access `/customer/reservations`

**Solution**:
1. Ensure you're logged in as a customer
2. Check URL: `http://localhost:3000/customer/reservations`
3. Clear browser cache
4. Check browser console for errors

### Issue: No reservations showing

**Solution**:
1. Verify customer has bookings in database
2. Check network tab for API calls
3. Verify endpoint: `GET /api/customers/:id/reservations`
4. Check backend logs

### Issue: Cannot cancel reservation

**Solution**:
1. Check reservation status (must be "Confirmed")
2. Check check-in date (must be in future)
3. Provide cancellation reason
4. Check backend validation

## Summary

✅ **Customer Guest Portal** → `http://localhost:3000/customer/reservations`  
✅ **Clerk Staff Portal** → `http://localhost:3000/clerk` (Reservations Tab)  
✅ **Full routing implemented**  
✅ **All components connected**  
✅ **Secure and functional**  

**The Guest Portal is ready for customers to use!** 🎉
