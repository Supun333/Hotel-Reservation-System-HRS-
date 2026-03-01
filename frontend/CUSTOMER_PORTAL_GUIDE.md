# Guest Portal - Customer Access (/customer)

## Overview
The HMS Frontend now has a **Guest Portal** accessible at the `/customer` path for hotel guests to view and manage their reservations.

## ✅ Implementation Complete!

The Customer Dashboard has been fully implemented with routing to all customer portal features.

## Access Points

### 1. **Customer Portal** - `/customer/*`
**Purpose**: Guest self-service portal  
**Users**: Hotel guests/customers  
**Access**: `http://localhost:3000/customer`

**Features**:
- ✅ View My Reservations
- ✅ Book New Rooms
- ✅ View Billing History
- ✅ Manage Profile
- ✅ View Hotel Website

### 2. **Clerk Portal** - `/clerk/*`
**Purpose**: Staff reservation management  
**Users**: Hotel clerks and managers  
**Access**: `http://localhost:3000/clerk`

**Features**:
- ✅ Manage ALL Reservations
- ✅ Check-In/Check-Out
- ✅ Room Management
- ✅ Dashboard Analytics

## Customer Guest Portal Routes

### Available Routes

```
http://localhost:3000/customer/                    → Hotel Website Landing Page
http://localhost:3000/customer/reservations        → My Reservations (Guest Portal)
http://localhost:3000/customer/book-room           → Book New Room
http://localhost:3000/customer/billing             → Billing History
http://localhost:3000/customer/profile             → My Profile
```

## Features by Route

### 1. Landing Page - `/customer/`
**File**: `frontend/src/pages/customer/GuestPortalWebsite.js`

**Features**:
- 🎨 Beautiful hero carousel
- 🏨 Room showcase with pricing
- ⭐ Hotel amenities display
- 📸 Photo gallery
- 💬 Customer reviews
- 📞 Contact information
- 🔗 Quick booking links

**What It Shows**:
- Standard Room ($180/night)
- Deluxe Room ($250/night)
- Executive Suite ($450/night)
- Presidential Suite ($850/night)

**Amenities Highlighted**:
- Free WiFi
- Swimming Pool
- Restaurant
- Fitness Center
- Spa & Wellness
- Free Parking
- 24/7 Room Service
- Air Conditioning

### 2. My Reservations - `/customer/reservations` ⭐ GUEST PORTAL
**File**: `frontend/src/components/customer/MyReservations.js`

**Features**:
- ✅ **View All Reservations** - See all your bookings
- ✅ **Status Filtering** - Filter by:
  - All
  - Confirmed
  - Checked-In
  - Checked-Out
  - Cancelled
- ✅ **Reservation Details** - View complete booking information:
  - Reservation ID
  - Room details
  - Check-in/out dates
  - Guest information
  - Payment status
  - Special requests
- ✅ **Cancel Reservations** - Cancel upcoming bookings
- ✅ **Edit Reservations** - Modify booking details (if allowed)
- ✅ **Color-Coded Status** - Visual status indicators
- ✅ **Tabs Navigation** - Easy filtering by status

**Customer View**:
- Only shows **own reservations** (filtered by customer ID)
- Cannot see other guests' bookings
- Secure and private

**Status Colors**:
- **Confirmed** - Green (success)
- **Checked-In** - Blue (info)
- **Checked-Out** - Grey (default)
- **Cancelled** - Red (error)

**Cancellation Rules**:
- Can cancel if status is "Confirmed"
- Can cancel if check-in date is in future
- Cannot cancel after check-in
- Requires cancellation reason

### 3. Book Room - `/customer/book-room`
**File**: `frontend/src/components/customer/BookRoomImproved.js`

**Features**:
- Browse available rooms
- Select check-in and check-out dates
- View room details:
  - Room type
  - Capacity
  - Amenities
  - Pricing
  - Photos
- Calculate total cost
- Enter guest information
- Special requests
- Payment options
- Booking confirmation

### 4. Billing History - `/customer/billing`
**File**: `frontend/src/components/customer/BillingHistory.js`

**Features**:
- View all bills and invoices
- Payment history
- Payment status tracking
- Download receipts
- Filter by date range
- Total spending summary

### 5. My Profile - `/customer/profile`
**File**: `frontend/src/components/customer/Profile.js`

**Features**:
- View account information
- Update personal details:
  - Name
  - Email
  - Phone number
  - Address
- Change password
- Manage preferences:
  - Room type preference
  - Smoking preference
  - Bed type preference
- View loyalty points
- Membership tier

## Technical Implementation

### Customer Dashboard Structure

**File**: `frontend/src/pages/customer/CustomerDashboard.js`

```javascript
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PortalLayout from '../../components/PortalLayout';
import MyReservations from '../../components/customer/MyReservations';
import BookRoomImproved from '../../components/customer/BookRoomImproved';
import BillingHistory from '../../components/customer/BillingHistory';
import Profile from '../../components/customer/Profile';
import GuestPortalWebsite from './GuestPortalWebsite';

const CustomerDashboard = () => {
  return (
    <Routes>
      {/* Landing Page */}
      <Route path="/" element={<GuestPortalWebsite />} />
      
      {/* Guest Portal - My Reservations */}
      <Route
        path="/reservations"
        element={
          <PortalLayout title="My Reservations" subtitle="View and manage your bookings">
            <MyReservations />
          </PortalLayout>
        }
      />
      
      {/* Book New Room */}
      <Route
        path="/book-room"
        element={
          <PortalLayout title="Book a Room" subtitle="Find and reserve your perfect stay">
            <BookRoomImproved />
          </PortalLayout>
        }
      />
      
      {/* Billing History */}
      <Route
        path="/billing"
        element={
          <PortalLayout title="Billing History" subtitle="View your invoices and payments">
            <BillingHistory />
          </PortalLayout>
        }
      />
      
      {/* Profile */}
      <Route
        path="/profile"
        element={
          <PortalLayout title="My Profile" subtitle="Manage your account information">
            <Profile />
          </PortalLayout>
        }
      />
      
      {/* Fallback */}
      <Route path="*" element={<Navigate to="/customer" replace />} />
    </Routes>
  );
};

export default CustomerDashboard;
```

### API Endpoints Used

**My Reservations**:
```javascript
GET /api/customers/:customerId/reservations  // Get customer's reservations
PUT /api/reservations/:id/cancel              // Cancel reservation
PUT /api/reservations/:id                     // Edit reservation
```

**Book Room**:
```javascript
GET  /api/rooms/available                     // Get available rooms
POST /api/reservations                        // Create reservation
```

**Billing**:
```javascript
GET /api/customers/:customerId/billing        // Get billing history
GET /api/customers/:customerId/billing-history // Get all bills
```

**Profile**:
```javascript
GET /api/customers/:customerId                // Get customer details
PUT /api/customers/:customerId                // Update customer
```

## How to Access

### For Customers

1. **Open Browser**: Navigate to `http://localhost:3000`
2. **Login**: Click "Login" and enter customer credentials
3. **Access Portal**: You'll be redirected to `/customer`
4. **View Reservations**: Click on navigation to go to `/customer/reservations`

### Navigation Flow

```
Landing Page (/)
    ↓
Customer Login
    ↓
/customer (Hotel Website)
    ↓
Click "Book Now" → /customer/book-room
    ↓
Complete Booking
    ↓
View in "My Reservations" → /customer/reservations (GUEST PORTAL)
```

## Protected Routes

All `/customer/*` routes are protected by authentication:

**File**: `frontend/src/components/ProtectedRoute.js`

```javascript
<Route 
  path="/customer/*" 
  element={
    <ProtectedRoute portal="guest">
      <CustomerDashboard />
    </ProtectedRoute>
  } 
/>
```

**Protection Features**:
- Requires login
- Validates user session
- Redirects to login if not authenticated
- Preserves intended route after login

## User Experience

### First-Time Customer Journey

1. **Discover**: Land on hotel website at `/customer`
2. **Browse**: View rooms, amenities, and gallery
3. **Book**: Click "Book Now" → redirected to `/customer/book-room`
4. **Login/Signup**: If not authenticated, prompted to login
5. **Complete Booking**: Fill in details and confirm
6. **View Booking**: Automatically shown in `/customer/reservations`
7. **Manage**: Can view, edit, or cancel from reservations page

### Returning Customer Journey

1. **Login**: Direct login at `/login`
2. **Dashboard**: Redirected to `/customer`
3. **Quick Access**: Navigation menu shows:
   - My Reservations
   - Book Room
   - Billing
   - Profile
4. **Guest Portal**: Click "My Reservations" to manage bookings

## Navigation Menu

When logged in as customer, the navigation shows:

```
┌─────────────────────────────────┐
│  Grand Luxe Hotel (Logo)        │
├─────────────────────────────────┤
│  🏠 Home                         │
│  🏨 My Reservations ← GUEST PORTAL
│  ➕ Book Room                    │
│  💳 Billing                      │
│  👤 Profile                      │
│  🚪 Logout                       │
└─────────────────────────────────┘
```

## Comparison: Customer vs Clerk Portal

| Feature | Customer Portal (`/customer`) | Clerk Portal (`/clerk`) |
|---------|-------------------------------|-------------------------|
| **View Reservations** | ✅ Own only | ✅ All guests |
| **Book Room** | ✅ Self-service | ✅ For any customer |
| **Cancel Booking** | ✅ Own only | ✅ Any reservation |
| **Check-In/Out** | ❌ No | ✅ Yes |
| **View Billing** | ✅ Own only | ✅ All customers |
| **Room Management** | ❌ No | ✅ Yes |
| **Dashboard Analytics** | ❌ No | ✅ Yes |
| **Edit Any Reservation** | ❌ Own only | ✅ All reservations |
| **Payment Processing** | ✅ During booking | ✅ Checkout |

## Benefits

### For Customers
1. **Self-Service** - Manage bookings anytime
2. **Transparency** - See all reservation details
3. **Flexibility** - Cancel or modify bookings
4. **History** - Track past stays
5. **Convenience** - Book new rooms easily

### For Hotel
1. **Reduced Workload** - Customers self-manage
2. **Better Experience** - 24/7 access
3. **Data Accuracy** - Direct customer input
4. **Engagement** - Keep customers informed
5. **Efficiency** - Automated processes

## Security

### Customer Data Protection
- ✅ Authentication required
- ✅ Only see own reservations
- ✅ Secure API calls
- ✅ Token-based auth
- ✅ Session management
- ✅ HTTPS in production

### Privacy
- Customers cannot see:
  - Other guests' bookings
  - Other guests' personal info
  - Staff-only data
  - Internal notes
  - Pricing tiers

## Summary

✅ **Customer Guest Portal is now available at `/customer/reservations`**  
✅ **Complete routing implemented in CustomerDashboard**  
✅ **All components connected and functional**  
✅ **Protected authentication**  
✅ **User-friendly navigation**  
✅ **Secure and private**  

**Customers can now**:
- Visit hotel website at `/customer`
- Book rooms at `/customer/book-room`
- **View and manage their reservations at `/customer/reservations` (GUEST PORTAL)**
- Check billing at `/customer/billing`
- Update profile at `/customer/profile`

**The Guest Portal for customers is complete and ready to use!** 🎉