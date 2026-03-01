# Room Page Quick Reference

## 🎯 Quick Feature Overview

### Guest Validation ✅
- **What**: Validates room capacity against guest count
- **Where**: Search filters, room cards, booking dialog
- **How**: Automatically filters and disables unsuitable rooms
- **Feedback**: Dimmed cards, warning chips, disabled buttons

### Floor Grouping 🏢
- **What**: Organizes rooms by floor with visual separators
- **Where**: Main room listing area
- **Toggle**: "List View" ↔ "Group by Floor" button
- **Visual**: Floor chips + gradient lines

### Advanced Filters 🔍
- **Date Range**: Check-in/check-out dates
- **Guest Count**: Number of guests (validates capacity)
- **Room Type**: Filter by Standard/Deluxe/Suite
- **Floor**: Filter by specific floor
- **Price Range**: Min/max price filters

---

## 🚀 How to Use

### For Customers

**Basic Search**
1. Enter check-in and check-out dates
2. Enter number of guests
3. Click "Search Available Rooms"

**Advanced Search**
4. Select room type from dropdown
5. Select specific floor
6. Set price range
7. Rooms filter automatically

**Booking**
8. Click "Book Now" on desired room
9. Review booking details
10. Click "Continue" to proceed

### Visual Indicators

| Indicator | Meaning |
|-----------|---------|
| Normal card | Room can accommodate your party |
| Dimmed card with orange border | Room capacity too small |
| Warning chip "Max X guests" | Room limit |
| Disabled "Book Now" button | Cannot book this room |
| Floor chip | Floor number |
| Price chip | Nightly rate |

---

## ⚠️ Validation Rules

### Guest Count
- ✅ Rooms shown if capacity ≥ guest count
- ❌ Unsuitable rooms dimmed, booking disabled
- 💡 Adjust guest count or choose different room

### Dates
- ✅ Check-in must be today or later
- ✅ Check-out must be after check-in
- ❌ Past dates not allowed

### Booking
- ✅ Must be logged in
- ✅ Room must accommodate guests
- ✅ Valid date range required

---

## 🎨 UI Elements

### Search Filter Section
```
┌─────────────────────────────────────────┐
│ 🗓️ Search Available Rooms              │
├─────────────────────────────────────────┤
│ Check-in | Check-out | Guests | [Search]│
└─────────────────────────────────────────┘
```

### Advanced Filter Section
```
┌─────────────────────────────────────────┐
│ Advanced Filters                        │
├─────────────────────────────────────────┤
│ Room Type | Floor | Min $ | Max $       │
└─────────────────────────────────────────┘
```

### Floor Grouped View
```
┌─────────────────────────────────────────┐
│ [Floor 1] 5 rooms available             │
│ ═══════════════════════════════════════ │
│ [Room Card] [Room Card] [Room Card]     │
└─────────────────────────────────────────┘
┌─────────────────────────────────────────┐
│ [Floor 2] 4 rooms available             │
│ ═══════════════════════════════════════ │
│ [Room Card] [Room Card] [Room Card]     │
└─────────────────────────────────────────┘
```

### Room Card (Suitable)
```
┌─────────────────────────────┐
│         [Image]      [$150] │
│                             │
│ Deluxe Suite                │
│ Room #101 • Floor 2         │
│ ⭐⭐⭐⭐⭐ 4.8               │
│ [👥 4 Guests] [🛏️ King]    │
│ WiFi, AC, TV, Mini-bar      │
│                             │
│ [        Book Now        ]  │
└─────────────────────────────┘
```

### Room Card (Unsuitable - dimmed)
```
┌─────────────────────────────┐ 🔶 Orange border
│         [Image]  [Max 2][$100]
│                             │ ⬇️ 60% opacity
│ Standard Room               │
│ Room #105 • Floor 1         │
│ ⭐⭐⭐⭐ 4.2                 │
│ [👥 2 Guests ⚠️] [🛏️ Queen]│
│ WiFi, AC, TV                │
│                             │
│ [Accommodates 2 guests only]│ ❌ Disabled
└─────────────────────────────┘
```

---

## 🔧 Common Tasks

### Clear All Filters
- Click "Clear Filters" button (top right)
- Resets dates, guests, and all advanced filters
- Shows all rooms

### Switch Views
- Click "List View" - Shows all rooms in grid
- Click "Group by Floor" - Organizes by floor

### Find Budget Room
1. Set "Max Price ($)" to your budget
2. Optionally set other filters
3. Browse results

### Find Room on Specific Floor
1. Select floor from "Floor" dropdown
2. Optionally filter by price/type
3. Browse results

### Search for Large Group
1. Enter guest count (e.g., 6)
2. Search available rooms
3. Only 6+ capacity rooms shown
4. Smaller rooms are dimmed

---

## 💡 Tips & Tricks

### Best Practices
1. **Always enter guest count** - Ensures you only see suitable rooms
2. **Use date filters** - Guarantees availability
3. **Check floor preference** - Consider accessibility/noise
4. **Compare prices** - Use min/max price filters
5. **Review room details** - Check amenities before booking

### Troubleshooting

**Problem**: No rooms showing
- **Solution**: Clear filters, check date range

**Problem**: All rooms dimmed
- **Solution**: Reduce guest count or filter by larger rooms

**Problem**: Can't click "Book Now"
- **Solution**: Room doesn't accommodate your guests - choose different room

**Problem**: "Please login to book"
- **Solution**: Login/register before booking

---

## 📱 Mobile Usage

### Touch-Friendly
- Large buttons (56px height)
- Touch targets properly spaced
- Swipeable cards (future enhancement)

### Responsive Layout
- **Mobile**: 1 room per row, stacked filters
- **Tablet**: 2 rooms per row, condensed filters
- **Desktop**: 3 rooms per row, inline filters

---

## 🎯 Error Messages

| Message | Meaning | Action |
|---------|---------|--------|
| "Please select both check-in and check-out dates" | Missing dates | Select both dates |
| "Please specify the number of guests" | No guest count | Enter guest count |
| "Check-in date cannot be in the past" | Invalid date | Choose future date |
| "Check-out date must be after check-in date" | Invalid range | Adjust dates |
| "This room can accommodate a maximum of X guests" | Capacity exceeded | Reduce guests or choose bigger room |
| "No rooms available for the selected criteria" | No matches | Adjust filters |
| "Please login to book a room" | Not authenticated | Login first |

---

## 🏆 Feature Highlights

### Smart Filtering
- Real-time updates as you type/select
- Combines all filters intelligently
- Shows count of matching rooms

### Visual Feedback
- Color-coded capacity indicators
- Hover effects on available rooms
- Progress indicators during search

### User-Friendly
- Clear error messages
- Helpful tooltips
- Intuitive button labels

### Accessible
- Keyboard navigation supported
- Screen reader friendly
- High contrast options

---

## 🔍 Filter Examples

### Example 1: Budget-Conscious Solo Traveler
```
Guest Count: 1
Max Price: $100
Room Type: Standard
Result: Affordable single rooms
```

### Example 2: Family Vacation
```
Guest Count: 4
Room Type: Suite
Floor: 2 or higher
Result: Family-friendly suites with good views
```

### Example 3: Business Traveler
```
Guest Count: 1
Floor: 1 (ground floor)
Check-in: Tomorrow
Check-out: +2 days
Result: Convenient ground floor rooms
```

### Example 4: Weekend Getaway Couple
```
Guest Count: 2
Min Price: $150
Room Type: Deluxe
Result: Premium rooms for special occasion
```

---

## 📊 Quick Stats Display

When viewing results, you'll see:
- Number of rooms matching filters
- Price range of shown rooms
- Floors represented
- Capacity range

Example:
```
Showing 8 rooms
Prices: $120 - $300/night
Floors: 1, 2, 3
Capacity: 2-6 guests
```

---

## ⚡ Keyboard Shortcuts (Future)

| Key | Action |
|-----|--------|
| `/` | Focus search |
| `Esc` | Close dialog |
| `↑↓` | Navigate rooms |
| `Enter` | Book selected room |
| `Ctrl+F` | Open filters |

---

## 🎨 Color Guide

- **Blue (#667eea)**: Primary actions, available items
- **Purple (#764ba2)**: Accent, gradients
- **Orange (#ff9800)**: Warnings, capacity issues
- **Gray (#ccc)**: Disabled items
- **Green**: Success messages
- **Red**: Errors

---

## 📞 Support

Having issues? Check:
1. Browser console for errors
2. Network tab for API failures
3. This guide for common solutions
4. Contact hotel IT support

---

**Quick Access**: Bookmark this page for easy reference!

**Version**: 2.0 | **Last Updated**: October 11, 2025
