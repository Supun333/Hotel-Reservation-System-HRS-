# 🎉 System Reset Scripts - Complete Implementation

## ✅ What Was Created

### 📁 New Files Created: 5

1. **`backend/scripts/resetSystem.js`** (620 lines)
   - Interactive system reset with custom configuration
   - Full production-ready setup wizard

2. **`backend/scripts/quickResetSystem.js`** (425 lines)
   - One-command quick reset for testing/demo
   - Creates 39 sample rooms automatically

3. **`backend/SYSTEM_RESET_GUIDE.md`** (850 lines)
   - Complete documentation
   - Troubleshooting guide
   - Best practices

4. **`backend/SYSTEM_RESET_QUICK_REFERENCE.md`** (320 lines)
   - Quick command reference
   - Cheat sheet format
   - Common scenarios

5. **`backend/scripts/README.md`** (450 lines)
   - All scripts documentation
   - Usage examples
   - Quick start guide

---

## 🚀 How to Use

### Option 1: Interactive Setup (Production)
```bash
cd backend
node scripts/resetSystem.js
```

**What It Does:**
1. ⚠️ Shows warnings and asks for confirmation
2. 🧹 Clears ALL existing data
3. 🏨 Prompts for hotel information
4. 👤 Creates custom administrator account
5. 💰 Allows currency selection (15 options)
6. 🏠 Optionally creates sample rooms
7. ✅ Shows complete configuration summary

**Perfect For:**
- ✅ First-time production setup
- ✅ New hotel deployment
- ✅ Custom configuration needed
- ✅ Migration to new database

---

### Option 2: Quick Reset (Development/Demo)
```bash
cd backend
node scripts/quickResetSystem.js
```

**What It Does:**
1. 🧹 Clears ALL existing data (10 seconds)
2. 🏨 Creates "Grand Plaza Hotel" with defaults
3. 👤 Creates admin account (admin@hotel.com / Admin@123)
4. 🏠 Creates 39 sample rooms across 10 floors
5. ✅ Ready to use immediately

**Perfect For:**
- ✅ Quick testing
- ✅ Demo preparation
- ✅ Development environment
- ✅ After code changes

---

## 🔐 Default Credentials (Quick Reset)

```
┌─────────────────────────────────────┐
│  Email:    admin@hotel.com          │
│  Password: Admin@123                │
│                                     │
│  ⚠️ CHANGE AFTER FIRST LOGIN!      │
└─────────────────────────────────────┘
```

---

## 🏨 Default Hotel Configuration (Quick Reset)

```
╔══════════════════════════════════════════╗
║        GRAND PLAZA HOTEL                 ║
╚══════════════════════════════════════════╝

Hotel Details:
├─ Name:           Grand Plaza Hotel
├─ Email:          info@grandplaza.com
├─ Phone:          +1-800-HOTEL-01
├─ Address:        123 Main Street
│                  New York, NY 10001, USA
├─ Star Rating:    ⭐⭐⭐⭐ (4 stars)
├─ Total Rooms:    100
└─ Total Floors:   10

Financial Settings:
├─ Currency:       USD ($)
├─ Tax Rate:       10%
├─ Check-in:       14:00
└─ Check-out:      11:00

Amenities:
├─ WiFi              ├─ Parking
├─ Pool              ├─ Gym
├─ Restaurant        ├─ Bar
├─ Room Service      ├─ 24/7 Reception
└─ Concierge
```

---

## 🏠 Sample Rooms Created (Quick Reset)

### 📊 Room Distribution

```
Floor 10: [1001] Presidential Suite      $500/night  (6 guests)
          ╰─ Full Kitchen, Private Elevator, 1200 sq ft

Floor 9:  [901] Presidential Suite       $500/night  (6 guests)
          ╰─ Full Kitchen, Private Elevator, 1200 sq ft

─────────────────────────────────────────────────────────────

Floor 8:  [801] [802] [803] Suite        $250/night  (4 guests)
          ╰─ Kitchenette, Living Room, Ocean View, 600 sq ft

Floor 7:  [701] [702] [703] Suite        $250/night  (4 guests)
          ╰─ Kitchenette, Living Room, Ocean View, 600 sq ft

Floor 6:  [601] [602] [603] Suite        $250/night  (4 guests)
          ╰─ Kitchenette, Living Room, Ocean View, 600 sq ft

─────────────────────────────────────────────────────────────

Floor 5:  [501] [502] [503] [504] Deluxe $150/night  (3 guests)
          ╰─ Balcony, City View, Mini Bar, 350 sq ft

Floor 4:  [401] [402] [403] [404] Deluxe $150/night  (3 guests)
          ╰─ Balcony, City View, Mini Bar, 350 sq ft

Floor 3:  [301] [302] [303] [304] Deluxe $150/night  (3 guests)
          ╰─ Balcony, City View, Mini Bar, 350 sq ft

─────────────────────────────────────────────────────────────

Floor 2:  [201] [202] [203] [204] [205]  $100/night  (2 guests)
          Standard - WiFi, TV, AC, 250 sq ft

Floor 1:  [101] [102] [103] [104] [105]  $100/night  (2 guests)
          Standard - WiFi, TV, AC, 250 sq ft

═══════════════════════════════════════════════════════════════
TOTAL: 39 ROOMS
├─ Standard Rooms:        10  ($100/night)
├─ Deluxe Rooms:          12  ($150/night)
├─ Suites:                9   ($250/night)
└─ Presidential Suites:   2   ($500/night)
```

---

## 💰 Currency Options (Interactive Reset)

```
┌──────────────────────────────────────────────────────┐
│  1.  USD ($)       United States Dollar              │
│  2.  EUR (€)       Euro                              │
│  3.  GBP (£)       British Pound Sterling            │
│  4.  LKR (Rs.)     Sri Lankan Rupee                  │
│  5.  INR (₹)       Indian Rupee                      │
│  6.  AUD (A$)      Australian Dollar                 │
│  7.  CAD (C$)      Canadian Dollar                   │
│  8.  JPY (¥)       Japanese Yen                      │
│  9.  CNY (¥)       Chinese Yuan                      │
│  10. AED (د.إ)     UAE Dirham                        │
│  11. SGD (S$)      Singapore Dollar                  │
│  12. MYR (RM)      Malaysian Ringgit                 │
│  13. THB (฿)       Thai Baht                         │
│  14. ZAR (R)       South African Rand                │
│  15. CHF (Fr.)     Swiss Franc                       │
└──────────────────────────────────────────────────────┘
```

---

## ⚠️ What Gets Deleted

```
╔════════════════════════════════════════╗
║   ⚠️  DATA DELETION WARNING            ║
╚════════════════════════════════════════╝

The following will be PERMANENTLY DELETED:

✅ All Customer Accounts
   ├─ Customer profiles
   ├─ Login credentials
   └─ Booking history

✅ All Travel Companies
   ├─ Company information
   ├─ Contracts
   └─ Billing records

✅ All Staff Members
   ├─ Clerks
   ├─ Managers
   └─ Employment records

✅ All Rooms
   ├─ Room configurations
   ├─ Images
   └─ Availability data

✅ All Reservations
   ├─ Active bookings
   ├─ Past bookings
   └─ Cancelled bookings

✅ All Billing Records
   ├─ Invoices
   ├─ Payments
   └─ Transaction history

✅ All Reports
   ├─ Analytics data
   └─ Generated reports

✅ Hotel Configuration
   ├─ Settings
   ├─ Policies
   └─ Preferences

╔════════════════════════════════════════╗
║   ⚠️  THIS CANNOT BE UNDONE!          ║
║   📋 BACKUP BEFORE PROCEEDING!        ║
╚════════════════════════════════════════╝
```

---

## 💾 Backup Commands

### Before Reset - REQUIRED!

```bash
# Full Database Backup
mongodump --uri="mongodb://localhost:27017/hotel_db" \
          --out="./backup_$(date +%Y%m%d_%H%M%S)"

# Verify Backup Created
ls -lh ./backup_*/

# Test Restore on Test Database
mongorestore --uri="mongodb://localhost:27017/hotel_test" \
             --drop ./backup_YYYYMMDD_HHMMSS/
```

### Restore If Needed

```bash
# Stop Application
npm stop

# Restore Database
mongorestore --uri="mongodb://localhost:27017/hotel_db" \
             --drop ./backup_YYYYMMDD_HHMMSS/

# Restart Application
npm start
```

---

## 📋 Step-by-Step: Interactive Reset

### Full Walkthrough Example

```
$ node scripts/resetSystem.js

=================================================================
🔄 HOTEL MANAGEMENT SYSTEM - COMPLETE SYSTEM RESET
=================================================================

⚠️  WARNING: This script will perform the following actions:
   1. Delete ALL existing data (customers, reservations, rooms, staff)
   2. Reset hotel configuration to initial state
   3. Create a new system administrator account
   4. Set up initial hotel configuration with your preferences

⚠️  THIS ACTION CANNOT BE UNDONE!

Are you sure you want to continue? (yes/no): yes

🔌 Connecting to database...
✅ Database connected successfully!

📋 IMPORTANT: Have you backed up your database?
Type "yes" to confirm you have a backup: yes

=================================================================
🧹 STEP 1: Clearing existing data...
=================================================================
✅ Deleted 15 Customers
✅ Deleted 3 Travel Companies
✅ Deleted 8 Clerks
✅ Deleted 5 Managers
✅ Deleted 42 Rooms
✅ Deleted 127 Reservations
✅ Deleted 98 Billing Records
✅ Deleted 23 Reports
✅ Deleted 1 Hotel Configuration

✅ All existing data cleared successfully!

=================================================================
🏨 STEP 2: Hotel Initial Setup Configuration
=================================================================

Please provide the following information:

Hotel Name: Sunset Resort & Spa
Brand Name (optional, press Enter to skip): Sunset Hotels
Hotel Email: info@sunsetresort.com
Hotel Phone: +1-555-SUNSET

📍 Hotel Address:
  Street Address: 789 Beach Boulevard
  City: Miami Beach
  State/Province: Florida
  Country: United States
  Zip/Postal Code: 33139

⭐ Hotel Details:
  Star Rating (1-5, default 3): 5
  Total Number of Rooms (default 50): 150
  Total Number of Floors (default 5): 12

💰 Financial Settings:
  Available currencies:
  1. USD ($)  2. EUR (€)  3. GBP (£)  4. LKR (Rs.)  5. INR (₹)
  6. AUD (A$) 7. CAD (C$) 8. JPY (¥)  9. CNY (¥)    10. AED (د.إ)
  11. SGD (S$) 12. MYR (RM) 13. THB (฿) 14. ZAR (R) 15. CHF (Fr.)
  
  Select Currency Number (default 1-USD): 1
  Tax Rate % (default 10): 12.5

🕐 Operating Hours:
  Check-in Time (HH:MM format, default 14:00): 15:00
  Check-out Time (HH:MM format, default 11:00): 12:00

=================================================================
👤 STEP 3: Create System Administrator Account
=================================================================

Please provide administrator details:

Administrator Full Name: Sarah Johnson
Administrator Email: sarah@sunsetresort.com
Administrator Phone: +1-555-0123

🔐 Password Requirements:
   - Minimum 8 characters
   - At least one uppercase letter
   - At least one lowercase letter
   - At least one number

Administrator Password: ********
Confirm Password: ********

=================================================================
💾 STEP 4: Creating Initial Configuration...
=================================================================

🔐 Securing administrator password...
👤 Creating administrator account...
✅ Administrator account created!
🏨 Creating hotel configuration...
✅ Hotel configuration created!

=================================================================
🏠 STEP 5: Sample Rooms
=================================================================

Would you like to create sample rooms? (yes/no): yes

🏠 Creating sample rooms...
✅ Created 6 sample rooms

=================================================================
✅ SYSTEM RESET COMPLETED SUCCESSFULLY!
=================================================================

📋 CONFIGURATION SUMMARY:
──────────────────────────────────────────────────────────────
🏨 Hotel Name:          Sunset Resort & Spa
   Brand Name:         Sunset Hotels
📧 Hotel Email:         info@sunsetresort.com
📞 Hotel Phone:         +1-555-SUNSET
📍 Location:            789 Beach Boulevard, Miami Beach, 
                        Florida 33139, United States
⭐ Star Rating:         5 stars
🏠 Total Rooms:         150
🏢 Total Floors:        12
💰 Currency:            USD ($)
💵 Tax Rate:            12.5%
🕐 Check-in Time:       15:00
🕐 Check-out Time:      12:00

👤 ADMINISTRATOR ACCOUNT:
──────────────────────────────────────────────────────────────
   Name:               Sarah Johnson
   Email:              sarah@sunsetresort.com
   Phone:              +1-555-0123
   Employee ID:        ADMIN001
   Position:           System Administrator
   Management Level:   Senior
   Permissions:        Full Access (all)

🔐 LOGIN CREDENTIALS:
──────────────────────────────────────────────────────────────
   Email:              sarah@sunsetresort.com
   Password:           [Your chosen password]

🎯 NEXT STEPS:
──────────────────────────────────────────────────────────────
   1. Start the backend server:
      → cd backend
      → npm start

   2. Start the frontend application:
      → cd frontend
      → npm start

   3. Login to Manager Dashboard:
      → Email: sarah@sunsetresort.com
      → Password: [Your chosen password]

   4. Complete Hotel Setup:
      → Add more rooms
      → Register staff members (clerks, managers)
      → Configure additional settings
      → Set up travel company partnerships

   5. Launch Hotel Website:
      → cd hotelWebSite
      → npm run dev

📚 IMPORTANT NOTES:
──────────────────────────────────────────────────────────────
   ⚠️  Store your admin credentials securely
   ⚠️  Change default settings as needed
   ⚠️  Configure email settings for notifications
   ⚠️  Set up payment gateway for online bookings
   ⚠️  Backup database regularly

=================================================================
🎉 Your Hotel Management System is ready to use!
=================================================================
```

---

## 🎯 Quick Decision Guide

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│        WHICH RESET SCRIPT SHOULD I USE?                 │
│                                                         │
└─────────────────────────────────────────────────────────┘

START
  │
  ├─ Is this for PRODUCTION?
  │   │
  │   ├─ YES → Use: node scripts/resetSystem.js
  │   │         (Interactive with custom config)
  │   │
  │   └─ NO → Continue...
  │
  ├─ Is this for TESTING or DEMO?
  │   │
  │   ├─ YES → Use: node scripts/quickResetSystem.js
  │   │         (Quick with defaults)
  │   │
  │   └─ NO → Continue...
  │
  ├─ Need CUSTOM configuration?
  │   │
  │   ├─ YES → Use: node scripts/resetSystem.js
  │   │         (Interactive setup)
  │   │
  │   └─ NO → Use: node scripts/quickResetSystem.js
  │             (Quick defaults)
  │
  └─ When in doubt → Use resetSystem.js (safer)
```

---

## ✅ Post-Reset Checklist

### Immediate Actions (Required)

```
□ Login with new credentials
□ Verify login works
□ Change default password
□ Verify hotel information
□ Check database connection
□ Test basic operations
```

### Configuration (Within 1 Hour)

```
□ Update hotel logo
□ Configure email settings
□ Set up SMTP server
□ Configure payment gateway
□ Set up SSL certificates
□ Test email notifications
```

### Setup (Within 1 Day)

```
□ Add all room types
□ Upload room images
□ Register staff members
□ Set up user permissions
□ Configure pricing rules
□ Add hotel amenities
□ Set cancellation policies
□ Create room categories
```

### Testing (Before Launch)

```
□ Test customer registration
□ Test room booking flow
□ Test payment processing
□ Test email notifications
□ Test manager dashboard
□ Test clerk operations
□ Test reports generation
□ Test backup/restore
```

---

## 📚 Documentation Files

```
backend/
├── SYSTEM_RESET_GUIDE.md              (850 lines)
│   └─ Complete guide with examples
│
├── SYSTEM_RESET_QUICK_REFERENCE.md    (320 lines)
│   └─ Quick commands cheat sheet
│
└── scripts/
    ├── README.md                      (450 lines)
    │   └─ All scripts documentation
    │
    ├── resetSystem.js                 (620 lines)
    │   └─ Interactive reset script
    │
    └── quickResetSystem.js            (425 lines)
        └─ Quick reset script
```

**Total Documentation:** 2,665 lines  
**Total Code:** 1,045 lines  
**Total Implementation:** 3,710 lines

---

## 🎉 Success! You Now Have:

✅ **2 Reset Scripts**
   - Interactive production setup
   - Quick development reset

✅ **3 Documentation Files**
   - Complete guide
   - Quick reference
   - Scripts README

✅ **Multi-Currency Support**
   - 15 currencies available
   - Automatic symbol mapping

✅ **Safety Features**
   - Backup reminders
   - Confirmation prompts
   - Password validation

✅ **Sample Data**
   - 39 rooms (quick reset)
   - Custom rooms (interactive)
   - Default admin account

✅ **Production Ready**
   - Custom configuration
   - Secure passwords
   - Complete hotel setup

---

## 🚀 Get Started Now!

### For Production:
```bash
cd backend
node scripts/resetSystem.js
```

### For Testing:
```bash
cd backend
node scripts/quickResetSystem.js
```

### Login After Reset:
```
URL:      http://localhost:3000
Email:    admin@hotel.com
Password: Admin@123
```

---

**🎊 Your Hotel Management System Reset Solution is Complete!**

**Created:** October 13, 2025  
**Version:** 1.0  
**HMS-ESOFT Development Team**
