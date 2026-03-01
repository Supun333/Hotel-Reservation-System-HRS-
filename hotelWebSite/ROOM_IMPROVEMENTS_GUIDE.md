# Room Page Improvements Guide

## Overview
This document describes the comprehensive improvements made to the hotel website's room browsing and booking experience, including guest validation, advanced filtering, and floor-based room organization.

---

## 🎯 Problems Solved

### Before
- ❌ No validation for guest count vs room capacity
- ❌ Users could attempt to book rooms that can't accommodate their party size
- ❌ No way to filter rooms by multiple criteria
- ❌ Rooms displayed in a single flat list
- ❌ No clear indication of room limitations
- ❌ Poor user experience when searching for suitable rooms

### After
- ✅ Smart guest validation against room capacity
- ✅ Visual feedback when rooms can't accommodate selected guests
- ✅ Advanced filtering (room type, floor, price range, guests)
- ✅ Floor-based room grouping with visual separators
- ✅ Clear capacity indicators on room cards
- ✅ Disabled booking buttons for unsuitable rooms
- ✅ Enhanced booking dialog with capacity warnings

---

## 🎨 New Features

### 1. Guest Count Validation

**Search Level Validation**
- Guest count input in search filters
- Automatically filters out rooms that can't accommodate the selected number
- Visual feedback on unsuitable rooms (dimmed, warning chip)

**Room Card Level Validation**
- Rooms that can't accommodate guests are visually distinguished:
  - Reduced opacity (60%)
  - Orange border
  - Warning chip showing max capacity
  - Disabled "Book Now" button with helpful message
  - No hover effects

**Booking Dialog Validation**
- Info alert showing room capacity
- Guest selector limited to room's max capacity
- Error message if somehow exceeds capacity
- Visual error state on guest selector

### 2. Floor-Based Room Grouping

**Toggle View**
- Button to switch between "List View" and "Group by Floor"
- Default: Grouped view for better organization

**Floor Sections**
- Each floor has its own section
- Visual header with:
  - Floor number chip (primary color)
  - Room count for that floor
  - Gradient separator line
- Floors sorted in ascending order (Ground, 1st, 2nd, etc.)

**Benefits**
- Easy navigation for guests with floor preferences
- Clear visual organization
- Better spatial understanding of hotel layout
- Accessibility for guests with mobility concerns

### 3. Advanced Filtering System

**Filter Categories**

1. **Date Range**
   - Check-in and check-out date pickers
   - Prevents past date selection
   - Check-out must be after check-in

2. **Guest Count**
   - Number input (1-10 guests)
   - Filters rooms in real-time
   - Integrates with availability checking

3. **Room Type**
   - Dropdown with all available room types
   - Dynamically populated from available rooms
   - "All Types" option to clear filter

4. **Floor**
   - Dropdown with all floors in hotel
   - Sorted in ascending order
   - "All Floors" option to clear filter

5. **Price Range**
   - Min and max price inputs
   - Real-time filtering
   - Supports partial range (min only or max only)

**Filter Combination**
- All filters work together
- Filters are cumulative (AND logic)
- Clear indication of active filters
- "Clear Filters" button to reset all

### 4. Enhanced Room Cards

**Visual Improvements**
- Better card layout with consistent spacing
- Improved image display with hover zoom
- Price chip in top-right corner
- Capacity warning chip (when applicable)
- Floor and room number in subtitle

**Capacity Indicators**
- Guest count chip with visual feedback:
  - Default color: capacity OK
  - Warning color: capacity exceeded
- Clear messaging on book button

**Interactive States**
- Hover elevation (when room is suitable)
- Image zoom on hover (when clickable)
- Disabled state for unsuitable rooms
- Smooth transitions

### 5. Improved Booking Dialog

**Enhanced Information**
- Room capacity alert at top
- Clear room name in title
- Better layout with spacing
- Price display box with label

**Better Validation**
- Guest selector shows only valid options
- Visual error state when invalid
- Helpful error messages
- Clear capacity information

---

## 💻 Technical Implementation

### State Management

```javascript
const [guestCount, setGuestCount] = useState(1);
const [groupByFloor, setGroupByFloor] = useState(true);
const [filters, setFilters] = useState({
  minPrice: '',
  maxPrice: '',
  roomType: '',
  floor: '',
});
```

### Key Functions

**1. getFilteredRooms()**
```javascript
// Applies all active filters to room list
// Returns: Array of rooms matching all criteria
const getFilteredRooms = () => {
  let filtered = [...rooms];
  
  // Filter by guest count
  if (guestCount > 0) {
    filtered = filtered.filter(room => room.maxGuests >= guestCount);
  }
  
  // Filter by price range
  if (filters.minPrice) {
    filtered = filtered.filter(room => room.price >= parseFloat(filters.minPrice));
  }
  if (filters.maxPrice) {
    filtered = filtered.filter(room => room.price <= parseFloat(filters.maxPrice));
  }
  
  // Filter by room type
  if (filters.roomType) {
    filtered = filtered.filter(room => 
      room.name.toLowerCase().includes(filters.roomType.toLowerCase())
    );
  }
  
  // Filter by floor
  if (filters.floor) {
    filtered = filtered.filter(room => room.floor === parseInt(filters.floor));
  }
  
  return filtered;
};
```

**2. getRoomsByFloor()**
```javascript
// Groups filtered rooms by floor
// Returns: Array of { floor: number, rooms: [] } objects
const getRoomsByFloor = () => {
  const filtered = getFilteredRooms();
  const grouped = {};
  
  filtered.forEach(room => {
    const floor = room.floor || 0;
    if (!grouped[floor]) {
      grouped[floor] = [];
    }
    grouped[floor].push(room);
  });
  
  // Sort floors in ascending order
  return Object.keys(grouped)
    .sort((a, b) => parseInt(a) - parseInt(b))
    .map(floor => ({
      floor: parseInt(floor),
      rooms: grouped[floor],
    }));
};
```

**3. renderRoomCard(room)**
```javascript
// Renders a single room card with capacity validation
// Parameters: room object
// Returns: JSX Card component
const renderRoomCard = (room) => {
  const canAccommodateGuests = room.maxGuests >= guestCount;
  
  return (
    <Card sx={{
      opacity: canAccommodateGuests ? 1 : 0.6,
      border: canAccommodateGuests ? 'none' : '2px solid #ff9800',
      // ... more styles
    }}>
      {/* Room card content with conditional styling */}
    </Card>
  );
};
```

**4. handleBookNow(room)**
```javascript
// Validates guest count before opening booking dialog
const handleBookNow = (room) => {
  // Check authentication
  if (!isAuthenticated) {
    toast.info('Please login to book a room');
    navigate('/login');
    return;
  }
  
  // Validate guest count against room capacity
  if (guestCount > room.maxGuests) {
    toast.error(
      `This room can accommodate a maximum of ${room.maxGuests} guests. ` +
      `Please select a different room or reduce guest count.`
    );
    return;
  }
  
  // Pre-fill booking data
  setSelectedRoom(room);
  setBookingData({
    checkIn: filterDates.checkIn,
    checkOut: filterDates.checkOut,
    guests: guestCount || 1,
  });
  setBookingDialogOpen(true);
};
```

### Helper Functions

```javascript
// Get unique room types for filter dropdown
const getRoomTypes = () => {
  const types = new Set(rooms.map(room => room.name));
  return Array.from(types);
};

// Get unique floors for filter dropdown
const getFloors = () => {
  const floors = new Set(rooms.map(room => room.floor || 0));
  return Array.from(floors).sort((a, b) => a - b);
};

// Clear all filters
const handleClearFilters = () => {
  setFilterDates({ checkIn: '', checkOut: '' });
  setGuestCount(1);
  setFilters({ minPrice: '', maxPrice: '', roomType: '', floor: '' });
  fetchRooms();
};
```

---

## 🎨 UI Components

### Search Filter Card

```jsx
<Card sx={{ mb: 4, p: 3, borderRadius: 3, boxShadow: 2 }}>
  <Typography variant="h6">Search Available Rooms</Typography>
  <Grid container spacing={2}>
    {/* Check-in date */}
    <Grid item xs={12} sm={3}>
      <TextField type="date" label="Check-in Date" />
    </Grid>
    
    {/* Check-out date */}
    <Grid item xs={12} sm={3}>
      <TextField type="date" label="Check-out Date" />
    </Grid>
    
    {/* Guest count */}
    <Grid item xs={12} sm={2}>
      <TextField type="number" label="Guests" />
    </Grid>
    
    {/* Search button */}
    <Grid item xs={12} sm={4}>
      <Button>Search Available Rooms</Button>
    </Grid>
  </Grid>
</Card>
```

### Advanced Filters Card

```jsx
<Card sx={{ mb: 4, p: 3, borderRadius: 3, boxShadow: 2 }}>
  <Typography variant="h6">Advanced Filters</Typography>
  <Grid container spacing={2}>
    {/* Room type dropdown */}
    <Grid item xs={12} sm={3}>
      <FormControl fullWidth>
        <InputLabel>Room Type</InputLabel>
        <Select>{/* Options */}</Select>
      </FormControl>
    </Grid>
    
    {/* Floor dropdown */}
    <Grid item xs={12} sm={3}>
      <FormControl fullWidth>
        <InputLabel>Floor</InputLabel>
        <Select>{/* Options */}</Select>
      </FormControl>
    </Grid>
    
    {/* Price range */}
    <Grid item xs={12} sm={3}>
      <TextField label="Min Price ($)" />
    </Grid>
    <Grid item xs={12} sm={3}>
      <TextField label="Max Price ($)" />
    </Grid>
  </Grid>
</Card>
```

### Floor Section Header

```jsx
<Box sx={{ mb: 3 }}>
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
    <Chip
      label={`Floor ${floorNumber}`}
      color="primary"
      sx={{ fontSize: '1.1rem', fontWeight: 700, py: 2.5, px: 1 }}
    />
    <Typography variant="body2" color="text.secondary">
      {roomCount} rooms available
    </Typography>
  </Box>
  <Box sx={{
    height: 2,
    background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
    borderRadius: 1,
  }} />
</Box>
```

### Room Card (Enhanced)

```jsx
<Card sx={{
  opacity: canAccommodateGuests ? 1 : 0.6,
  border: canAccommodateGuests ? 'none' : '2px solid #ff9800',
}}>
  <Box sx={{ position: 'relative' }}>
    <CardMedia component="img" image={room.image} />
    
    {/* Price chip */}
    <Chip label={`$${room.price}/night`} color="primary" />
    
    {/* Capacity warning chip (conditional) */}
    {!canAccommodateGuests && (
      <Chip label={`Max ${room.maxGuests} guests`} color="warning" />
    )}
  </Box>
  
  <CardContent>
    <Typography variant="h5">{room.name}</Typography>
    <Typography variant="caption">
      Room #{room.roomNumber} • Floor {room.floor}
    </Typography>
    
    {/* Amenity chips with capacity indicator */}
    <Chip
      icon={<People />}
      label={`${room.maxGuests} Guests`}
      color={canAccommodateGuests ? 'default' : 'warning'}
    />
    
    {/* Book button */}
    <Button
      disabled={!canAccommodateGuests}
      onClick={() => handleBookNow(room)}
    >
      {canAccommodateGuests 
        ? 'Book Now' 
        : `Accommodates ${room.maxGuests} guests only`
      }
    </Button>
  </CardContent>
</Card>
```

---

## 📋 User Flow

### Searching for Rooms

1. **User arrives at /rooms page**
   - Sees all available rooms grouped by floor (default)
   - Can toggle to list view if preferred

2. **User enters search criteria**
   - Selects check-in and check-out dates
   - Enters number of guests
   - Clicks "Search Available Rooms"

3. **System validates and filters**
   - Checks date range validity
   - Filters rooms by availability (backend)
   - Filters by guest capacity (frontend)
   - Shows toast with result count

4. **User applies advanced filters (optional)**
   - Selects room type (e.g., "Deluxe Suite")
   - Selects specific floor (e.g., "Floor 2")
   - Sets price range (e.g., $100-$300)

5. **Results update in real-time**
   - Rooms re-filtered with each change
   - Floor groups update automatically
   - Visual feedback on unsuitable rooms

### Booking a Room

1. **User finds suitable room**
   - Reviews room details
   - Checks capacity matches their needs
   - Sees price and amenities

2. **User clicks "Book Now"**
   - System validates guest count
   - If invalid: Shows error toast
   - If valid: Opens booking dialog

3. **Booking dialog opens**
   - Pre-filled with search dates and guest count
   - Shows capacity alert
   - User can adjust details

4. **User confirms details**
   - Reviews dates, guests, price
   - Clicks "Continue"
   - Navigates to booking page

### Handling Unsuitable Rooms

1. **User searches for 4 guests**
   - System filters rooms
   - 2-person rooms shown dimmed with warning

2. **User tries to book 2-person room**
   - Button is disabled
   - Shows message: "Accommodates 2 guests only"
   - User cannot proceed

3. **User clicks anyway (if enabled)**
   - Toast error: "This room can accommodate a maximum of 2 guests..."
   - Booking dialog doesn't open
   - User must select different room or reduce guests

---

## 🎯 Validation Rules

### Guest Count Validation

| Scenario | Frontend Behavior | User Feedback |
|----------|------------------|---------------|
| Guest count ≤ room capacity | Normal display, enabled booking | Green "Book Now" button |
| Guest count > room capacity | Dimmed card, disabled button | Warning chip, disabled button with message |
| No guest count specified | Default to 1 guest | All rooms available |
| Guest count in dialog > room max | Error state on selector | Red text, error message |

### Date Validation

| Rule | Implementation | Error Message |
|------|---------------|---------------|
| Check-in < today | Disabled dates, validation | "Check-in date cannot be in the past" |
| Check-out ≤ check-in | Validation on search | "Check-out date must be after check-in date" |
| Missing check-in or check-out | Disabled search button | "Please select both check-in and check-out dates" |
| Dates overlap with existing booking | Backend validation | "Room not available for selected dates" |

### Price Range Validation

| Input | Behavior |
|-------|----------|
| Min price only | Show rooms ≥ min price |
| Max price only | Show rooms ≤ max price |
| Both min and max | Show rooms in range |
| Min > max | No error, but no results (edge case) |
| Negative values | Prevented by input type |

---

## 🎨 Styling & Visual Feedback

### Color Coding

```javascript
const colorScheme = {
  suitable: {
    opacity: 1,
    border: 'none',
    buttonBackground: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    chipColor: 'default',
  },
  unsuitable: {
    opacity: 0.6,
    border: '2px solid #ff9800',
    buttonBackground: '#ccc',
    chipColor: 'warning',
  },
  floor: {
    headerBackground: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
    chipColor: 'primary',
  },
};
```

### Interactive States

**Room Cards**
- Hover: `translateY(-8px)` + increased shadow (if suitable)
- Hover: No transform (if unsuitable)
- Image hover: `scale(1.05)` (if suitable)

**Buttons**
- Hover: Slightly darker gradient
- Disabled: Gray background, no pointer
- Active: Pressed effect

**Filters**
- Active filter: Primary color
- Inactive: Default/outlined style
- Clear button: Outlined, secondary action

---

## 📊 Performance Considerations

### Filtering Performance

```javascript
// ✅ Good: Single pass through data
const filtered = rooms.filter(room => {
  return room.maxGuests >= guestCount &&
         room.price >= minPrice &&
         room.price <= maxPrice;
});

// ❌ Avoid: Multiple passes
const filtered = rooms
  .filter(room => room.maxGuests >= guestCount)
  .filter(room => room.price >= minPrice)
  .filter(room => room.price <= maxPrice);
```

### Optimization Strategies

1. **Memoization**
   - Consider using `useMemo` for getRoomTypes() and getFloors()
   - These derive from room data which changes infrequently

2. **Debouncing**
   - Price range inputs could benefit from debouncing
   - Currently updates on every keystroke

3. **Lazy Loading**
   - If hotel has 100+ rooms, consider pagination
   - Or virtual scrolling for floor groups

4. **Image Optimization**
   - Use responsive images
   - Lazy load images below fold
   - Consider WebP format

---

## 🧪 Testing Scenarios

### Manual Testing Checklist

**Guest Validation**
- [ ] Search with 1 guest - all rooms available
- [ ] Search with 4 guests - only 4+ capacity rooms shown
- [ ] Try booking 2-person room with 4 guests - shows error
- [ ] Booking dialog limits guests to room capacity
- [ ] Guest selector shows error if exceeds max

**Floor Grouping**
- [ ] Toggle "Group by Floor" button
- [ ] Rooms grouped correctly by floor
- [ ] Floors sorted in ascending order
- [ ] Room count per floor is accurate
- [ ] List view shows all rooms ungrouped

**Advanced Filters**
- [ ] Room type filter shows only selected type
- [ ] Floor filter shows only selected floor
- [ ] Price range filters correctly
- [ ] Min price only works
- [ ] Max price only works
- [ ] All filters work together
- [ ] Clear filters resets everything

**Visual Feedback**
- [ ] Unsuitable rooms are dimmed
- [ ] Warning chip appears on unsuitable rooms
- [ ] Book button disabled for unsuitable rooms
- [ ] Hover effects disabled for unsuitable rooms
- [ ] Floor separators render correctly

**Edge Cases**
- [ ] No rooms match filters - shows appropriate message
- [ ] All rooms unsuitable for guest count - all dimmed
- [ ] Single room on floor - floor group still shows
- [ ] Room with no floor set - defaults to floor 0
- [ ] No filters applied - shows all rooms

### User Scenarios

**Scenario 1: Family of 4**
```
1. User enters 4 guests
2. Clicks "Search Available Rooms"
3. Sees only rooms that can accommodate 4+
4. Smaller rooms are dimmed with warning
5. Books a suitable 4-person room successfully
```

**Scenario 2: Budget Traveler**
```
1. User sets max price to $150
2. Sees only affordable rooms
3. Combines with floor preference (Ground floor)
4. Finds budget room on ground floor
5. Books successfully
```

**Scenario 3: Accessibility Needs**
```
1. User filters by "Ground Floor" only
2. Sees all ground floor rooms
3. Reviews amenities for accessibility
4. Books room on ground floor
```

**Scenario 4: Group Booking (Error)**
```
1. User enters 8 guests
2. Tries to book 4-person room
3. Sees error toast
4. Button is disabled
5. User reduces guests or picks larger room
```

---

## 🚀 Future Enhancements

### Short Term
1. **Save Filter Preferences**
   - Store user's last filter selection in localStorage
   - Auto-apply on next visit

2. **Sort Options**
   - Sort by price (low to high, high to low)
   - Sort by capacity
   - Sort by rating

3. **Room Comparison**
   - Allow selecting multiple rooms
   - Side-by-side comparison view
   - Highlight differences

### Medium Term
1. **Smart Recommendations**
   - "Based on your search, we recommend..."
   - Similar rooms suggestion
   - Upgrade options

2. **Interactive Floor Plan**
   - Visual map of each floor
   - Click rooms on map to view details
   - See exact room location

3. **Availability Calendar**
   - Month view showing available dates
   - Click date to select
   - Visual indication of busy periods

### Long Term
1. **AI-Powered Search**
   - Natural language search: "Quiet room on high floor for 2 people"
   - Learn from user behavior
   - Personalized results

2. **Virtual Tours**
   - 360° room previews
   - AR room preview (mobile)
   - Interactive amenity showcase

3. **Dynamic Pricing**
   - Show price trends
   - Best price guarantee
   - Price alerts

---

## 📱 Responsive Design

### Breakpoints

```javascript
// Material-UI breakpoints
xs: 0px     // Mobile
sm: 600px   // Tablet
md: 900px   // Small desktop
lg: 1200px  // Desktop
xl: 1536px  // Large desktop
```

### Mobile Optimizations (< 600px)

1. **Search Filters**
   - Stack vertically (Grid xs={12})
   - Full-width buttons
   - Larger touch targets

2. **Room Cards**
   - Full width (Grid xs={12})
   - Larger images
   - Simplified layout

3. **Floor Headers**
   - Compact chip size
   - Stack elements on very small screens

### Tablet (600px - 900px)

1. **Search Filters**
   - 2-column layout
   - Dates side by side
   - Guests + button below

2. **Room Cards**
   - 2-column grid (Grid md={6})
   - Balanced layout

### Desktop (> 900px)

1. **Search Filters**
   - 4-column layout
   - All in one row
   - Optimal space usage

2. **Room Cards**
   - 3-column grid (Grid lg={4})
   - Full feature display

---

## 🔧 Troubleshooting

### Common Issues

**Issue: Rooms not filtering by guest count**
```javascript
// Check:
1. guestCount state is set correctly
2. room.maxGuests field exists in data
3. Comparison logic: room.maxGuests >= guestCount
```

**Issue: Floor grouping not working**
```javascript
// Check:
1. groupByFloor state is true
2. room.floor field exists and is a number
3. getRoomsByFloor() returns data
4. Map function has unique keys
```

**Issue: "Book Now" button always disabled**
```javascript
// Check:
1. canAccommodateGuests calculation is correct
2. guestCount has a value (not null/undefined)
3. Button disabled prop: disabled={!canAccommodateGuests}
```

**Issue: Filters not clearing**
```javascript
// Check:
1. handleClearFilters() resets all state
2. fetchRooms() is called without parameters
3. State updates are triggering re-render
```

### Debug Helpers

```javascript
// Add console logs
console.log('Guest count:', guestCount);
console.log('Filtered rooms:', getFilteredRooms());
console.log('Rooms by floor:', getRoomsByFloor());
console.log('Active filters:', filters);

// Check room capacity
rooms.forEach(room => {
  console.log(`${room.name}: max ${room.maxGuests} guests, current: ${guestCount}`);
});
```

---

## 📚 Code Examples

### Complete Filter Example

```jsx
// In component
const [filters, setFilters] = useState({
  minPrice: '',
  maxPrice: '',
  roomType: '',
  floor: '',
});

// Update specific filter
const handleRoomTypeChange = (e) => {
  setFilters({ ...filters, roomType: e.target.value });
};

// Apply filters
const getFilteredRooms = () => {
  return rooms.filter(room => {
    // Guest count
    if (guestCount && room.maxGuests < guestCount) return false;
    
    // Price range
    if (filters.minPrice && room.price < parseFloat(filters.minPrice)) return false;
    if (filters.maxPrice && room.price > parseFloat(filters.maxPrice)) return false;
    
    // Room type
    if (filters.roomType && !room.name.toLowerCase().includes(filters.roomType.toLowerCase())) {
      return false;
    }
    
    // Floor
    if (filters.floor && room.floor !== parseInt(filters.floor)) return false;
    
    return true;
  });
};

// Render
<FormControl fullWidth>
  <InputLabel>Room Type</InputLabel>
  <Select
    value={filters.roomType}
    onChange={handleRoomTypeChange}
  >
    <MenuItem value="">All Types</MenuItem>
    {getRoomTypes().map(type => (
      <MenuItem key={type} value={type}>{type}</MenuItem>
    ))}
  </Select>
</FormControl>
```

### Complete Validation Example

```jsx
const handleBookNow = (room) => {
  // Authentication check
  if (!isAuthenticated) {
    toast.info('Please login to book a room');
    navigate('/login');
    return;
  }
  
  // Guest capacity validation
  if (guestCount > room.maxGuests) {
    toast.error(
      `This room can accommodate a maximum of ${room.maxGuests} guests. ` +
      `Please select a different room or reduce guest count.`
    );
    return;
  }
  
  // All validations passed
  setSelectedRoom(room);
  setBookingData({
    checkIn: filterDates.checkIn || '',
    checkOut: filterDates.checkOut || '',
    guests: guestCount || 1,
  });
  setBookingDialogOpen(true);
};
```

---

## 📖 Summary

### What Was Improved

1. ✅ **Guest Validation** - Rooms validated against guest count
2. ✅ **Floor Grouping** - Visual organization by floor
3. ✅ **Advanced Filters** - Type, floor, price range
4. ✅ **Visual Feedback** - Clear indicators for unsuitable rooms
5. ✅ **Enhanced UX** - Better dialogs, messages, and interactions

### Key Benefits

- **For Users**: Easier to find suitable rooms, clear validation feedback
- **For Hotel**: Prevent booking errors, better organization
- **For Developers**: Clean code, maintainable, extensible

### Files Modified

- `hotelWebSite/src/pages/Rooms.jsx` - Complete overhaul

### Lines of Code

- Added: ~400 lines
- Modified: ~200 lines
- Deleted: ~100 lines (old card code)
- Net: +500 lines

---

## 🎓 Learning Resources

### React Patterns Used

1. **Controlled Components** - All form inputs
2. **Conditional Rendering** - Room cards, filters
3. **Array Methods** - filter(), map(), sort()
4. **State Management** - Multiple useState hooks
5. **Props Drilling** - Room data to renderRoomCard()

### Material-UI Components Used

- Grid, Container, Box
- Card, CardMedia, CardContent
- TextField, Select, MenuItem, FormControl
- Button, Chip, Typography
- Dialog, Alert, CircularProgress
- Icons: People, KingBed, CalendarToday, Refresh

### Best Practices Followed

1. ✅ Component composition (renderRoomCard)
2. ✅ Descriptive variable names
3. ✅ Consistent code formatting
4. ✅ Inline comments for complex logic
5. ✅ User-friendly error messages
6. ✅ Accessibility considerations
7. ✅ Responsive design
8. ✅ Performance optimization

---

**Last Updated**: October 11, 2025
**Version**: 2.0
**Author**: HMS-ESOFT Development Team
