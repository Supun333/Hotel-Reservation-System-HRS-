# My Bookings Page - User-Specific Reservations Fix

## Issue Fixed
The My Bookings page was showing **ALL reservations** from the database instead of only the logged-in user's reservations.

## Root Cause
The backend `getReservations` controller in `backend/src/controllers/reservations.js` was fetching all reservations without filtering by the authenticated user:

```javascript
// BEFORE - Shows all reservations ❌
const getReservations = asyncHandler(async (req, res) => {
  const reservations = await Reservation.find()
    .populate('room', 'roomNumber roomType dailyRate status')
    .populate('customer', 'name email phone')
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: reservations.length, data: reservations });
});
```

## Solution Applied

### Backend Changes

**File**: `h:\Github\HMS-ESOFT\backend\src\controllers\reservations.js`

Added user filtering to only return reservations belonging to the authenticated user:

```javascript
// AFTER - Shows only user's reservations ✅
const getReservations = asyncHandler(async (req, res) => {
  // Filter reservations by the logged-in user
  const userId = req.user._id;
  
  console.log('Fetching reservations for user:', userId);
  
  const reservations = await Reservation.find({ customer: userId })
    .populate('room', 'roomNumber roomType dailyRate status images image')
    .populate('customer', 'name email phone')
    .sort({ createdAt: -1 });
    
  console.log(`Found ${reservations.length} reservations for user ${userId}`);
  
  res.status(200).json({ success: true, count: reservations.length, data: reservations });
});
```

**Key Changes:**
1. ✅ Added `{ customer: userId }` filter to `Reservation.find()`
2. ✅ Get user ID from `req.user._id` (set by authentication middleware)
3. ✅ Added console logging for debugging
4. ✅ Enhanced populate to include `images` and `image` fields

### Frontend Improvements

**File**: `h:\Github\HMS-ESOFT\HotelWebSite\src\pages\MyBookings.jsx`

Enhanced the image handling to support multiple backend formats:

```javascript
const fetchBookings = async () => {
  try {
    setLoading(true);
    const response = await api.get('/api/bookings/my-bookings');
    
    console.log('My bookings response:', response.data);
    
    // Transform reservation data to booking format
    const transformedBookings = (response.data.data || []).map(reservation => {
      // Handle different image formats
      let roomImage;
      if (reservation.room?.image) {
        if (typeof reservation.room.image === 'string') {
          roomImage = reservation.room.image;
        } else if (typeof reservation.room.image === 'object' && reservation.room.image.url) {
          roomImage = reservation.room.image.url;
        }
      } else if (reservation.room?.images && Array.isArray(reservation.room.images) && reservation.room.images.length > 0) {
        roomImage = reservation.room.images[0];
      } else {
        // Default fallback image
        roomImage = 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80';
      }
      
      return {
        _id: reservation._id,
        id: reservation._id,
        roomName: reservation.room?.roomType || 'Room',
        roomNumber: reservation.room?.roomNumber,
        roomImage: roomImage,
        checkIn: reservation.dates?.checkInDate,
        checkOut: reservation.dates?.checkOutDate,
        guests: reservation.guestDetails?.numberOfGuests || reservation.guestDetails?.totalGuests || 1,
        status: reservation.status,
        totalPrice: reservation.rateDetails?.totalAmount || 0,
        nights: reservation.rateDetails?.numberOfNights || 0,
        specialRequests: reservation.specialRequests,
        createdAt: reservation.createdAt,
      };
    });

    console.log('Transformed bookings:', transformedBookings);
    setBookings(transformedBookings);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    toast.error('Failed to load bookings');
  } finally {
    setLoading(false);
  }
};
```

**Key Improvements:**
1. ✅ Smart image handling (string, object, or array formats)
2. ✅ Added console logging for debugging
3. ✅ Better fallback handling for missing data
4. ✅ Enhanced room number display

Added room number to the card display:

```javascript
<Box>
  <Typography variant="h5" sx={{ fontWeight: 700 }}>
    {booking.roomName || 'Room'}
  </Typography>
  {booking.roomNumber && (
    <Typography variant="caption" color="text.secondary">
      Room #{booking.roomNumber}
    </Typography>
  )}
</Box>
```

## How It Works Now

### Authentication Flow
1. User logs in → JWT token saved to localStorage
2. Token sent with API requests via Axios interceptor
3. Backend `protect` middleware verifies token and sets `req.user`
4. Controllers can access `req.user._id` to filter data

### Booking Retrieval Flow
1. Frontend calls: `GET /api/bookings/my-bookings`
2. Request includes: `Authorization: Bearer <token>`
3. Backend extracts user ID from token
4. Database query: `Reservation.find({ customer: userId })`
5. Returns only reservations where `customer` field matches logged-in user
6. Frontend displays user-specific bookings

## Testing

### 1. Test User-Specific Filtering

**Login as User A:**
```bash
# In browser console after login
const userData = JSON.parse(localStorage.getItem('hotelUser'));
console.log('Logged in as:', userData.name, userData._id);
```

**Navigate to My Bookings:**
- URL: `http://localhost:5173/my-bookings`
- Should show only User A's reservations

**Login as User B:**
- Logout and login as different user
- Navigate to My Bookings
- Should show only User B's reservations (different from User A)

### 2. Check Console Logs

**Expected Backend Logs:**
```
Fetching reservations for user: 68e5509a1d084b3d723a05e6
Found 3 reservations for user 68e5509a1d084b3d723a05e6
```

**Expected Frontend Logs:**
```javascript
My bookings response: {
  success: true,
  count: 3,
  data: [
    { _id: '...', customer: { _id: '68e5509a1d084b3d723a05e6', ... }, ... },
    // All reservations have same customer ID
  ]
}
```

### 3. Verify Database Query

**In MongoDB/Database:**
```javascript
// This is what the backend now queries
db.reservations.find({ customer: ObjectId("68e5509a1d084b3d723a05e6") })
```

**Before (WRONG):**
```javascript
// This is what it was querying before
db.reservations.find() // Returns ALL reservations
```

### 4. Test Edge Cases

**No Bookings:**
- Login with new user who hasn't made any bookings
- Should show: "No bookings yet" message
- Should NOT show other users' bookings

**Logout State:**
- Try accessing `/my-bookings` without login
- Should redirect to `/login` (handled by ProtectedRoute)

**Invalid Token:**
- Manually corrupt token in localStorage
- Should get 401 error
- Should auto-logout and redirect to login

## Security Improvements

### Before ❌
- Any authenticated user could see ALL reservations
- Privacy violation - users could see other customers' bookings
- No data isolation between users

### After ✅
- Users can ONLY see their own reservations
- Query filtered by `customer: userId` at database level
- Full data isolation - users cannot access other users' data
- Follows principle of least privilege

## API Endpoint Documentation

### GET /api/bookings/my-bookings

**Authentication:** Required (JWT Token)

**Description:** Fetches all reservations for the authenticated user

**Request:**
```http
GET /api/bookings/my-bookings HTTP/1.1
Host: localhost:5000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "68e5509a1d084b3d723a05e7",
      "customer": {
        "_id": "68e5509a1d084b3d723a05e6",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "room": {
        "_id": "68e0829d42667a4ee7f866cd",
        "roomNumber": "101",
        "roomType": "Deluxe",
        "dailyRate": 150,
        "status": "Reserved",
        "image": "https://..."
      },
      "dates": {
        "checkInDate": "2025-10-15T14:00:00.000Z",
        "checkOutDate": "2025-10-17T11:00:00.000Z"
      },
      "guestDetails": {
        "numberOfGuests": 2,
        "totalGuests": 2
      },
      "status": "Confirmed",
      "rateDetails": {
        "totalAmount": 345.50,
        "numberOfNights": 2
      },
      "createdAt": "2025-10-11T10:30:00.000Z"
    }
  ]
}
```

**Filtering Logic:**
- Only returns reservations where `customer` field matches `req.user._id`
- Automatically enforced by backend - no way for user to bypass
- Sorted by creation date (newest first)

## Files Modified

### Backend
- ✅ `h:\Github\HMS-ESOFT\backend\src\controllers\reservations.js`
  - Line 5-17: Added user filtering to `getReservations` function

### Frontend
- ✅ `h:\Github\HMS-ESOFT\HotelWebSite\src\pages\MyBookings.jsx`
  - Line 29-75: Enhanced image handling and logging
  - Line 177-186: Added room number display

## Benefits

1. **Privacy** - Users can only see their own bookings
2. **Security** - Database-level filtering prevents unauthorized access
3. **Performance** - Smaller result set (only user's data, not all reservations)
4. **Better UX** - Clearer display with room numbers and better image handling
5. **Debugging** - Added console logs to track what data is being fetched

## Next Steps (Optional Enhancements)

1. **Add Filters**
   - Filter by status (Pending, Confirmed, Cancelled)
   - Filter by date range
   - Search by room type

2. **Add Sorting**
   - Sort by date (upcoming first vs past first)
   - Sort by status
   - Sort by total price

3. **Add Pagination**
   - Show 10 bookings per page
   - Add "Load More" button
   - Improve performance for users with many bookings

4. **Add Actions**
   - Cancel booking button
   - Modify booking button
   - Download receipt/confirmation

5. **Add Statistics**
   - Total spent
   - Favorite room type
   - Number of stays this year

## Troubleshooting

### Issue: Still seeing all reservations

**Check:**
1. Backend changes saved and server restarted
2. User is authenticated (check `req.user` in backend logs)
3. Token is valid (not expired)
4. Database has `customer` field populated in reservations

**Solution:**
```bash
# Restart backend server
cd backend
npm start
```

### Issue: No bookings showing when user has bookings

**Check:**
1. Console logs - what user ID is being used?
2. Database - do reservations have matching `customer` field?
3. Token valid - try logout and login again

**Debug:**
```javascript
// In browser console
const user = JSON.parse(localStorage.getItem('hotelUser'));
console.log('User ID:', user._id);

// In MongoDB
db.reservations.find({ customer: ObjectId("USER_ID_HERE") })
```

### Issue: 401 Unauthorized error

**Check:**
1. Token exists in localStorage
2. Token not expired
3. Backend auth middleware working

**Solution:**
- Logout and login again to get fresh token
- Check backend logs for auth middleware errors

## Summary

✅ **FIXED**: My Bookings page now shows only the logged-in user's reservations  
✅ **SECURITY**: Database-level filtering ensures data privacy  
✅ **UX**: Better image handling and room number display  
✅ **DEBUGGING**: Console logs help track data flow  

The application now properly isolates user data and follows security best practices!
