# System Reset Scripts - HMS ESOFT

## 📖 Overview

This document describes two system reset scripts that allow you to reset your Hotel Management System to initial setup state.

---

## 🔄 Available Reset Scripts

### 1. **Interactive Reset Script** - `resetSystem.js`
**Full interactive setup with custom configuration**

#### Features:
- ✅ Interactive command-line interface
- ✅ Custom hotel configuration
- ✅ Custom administrator account
- ✅ Currency selection (15 currencies)
- ✅ Backup reminder and safety checks
- ✅ Optional sample room creation
- ✅ Production-ready setup

#### When to Use:
- Setting up for **production** environment
- Need custom hotel configuration
- Want to specify exact settings
- First-time system setup
- Migrating to new hotel

---

### 2. **Quick Reset Script** - `quickResetSystem.js`
**Fast demo/testing setup with defaults**

#### Features:
- ⚡ One-command execution
- ⚡ Pre-configured defaults
- ⚡ 39 sample rooms created automatically
- ⚡ Default admin account
- ⚡ Testing/demo ready

#### When to Use:
- **Testing** and **development** purposes
- Quick demo setup
- Learning the system
- After development changes
- Reset to known state

---

## 📋 Script Comparison

| Feature | Interactive Reset | Quick Reset |
|---------|------------------|-------------|
| **Execution** | Interactive prompts | One command |
| **Configuration** | Custom | Default |
| **Admin Account** | Custom credentials | Default (admin@hotel.com) |
| **Hotel Setup** | Custom details | Default (Grand Plaza Hotel) |
| **Currency** | 15 options | USD |
| **Sample Rooms** | Optional | 39 rooms (auto) |
| **Use Case** | Production | Testing/Demo |
| **Time Required** | 5-10 minutes | 10 seconds |
| **Backup Check** | Yes | No |
| **Safety** | High (confirmations) | Low (direct) |

---

## 🚀 Usage Instructions

### Interactive Reset Script

#### Step 1: Navigate to Backend
```bash
cd backend
```

#### Step 2: Run the Script
```bash
node scripts/resetSystem.js
```

#### Step 3: Follow Prompts

The script will guide you through:

1. **⚠️ Warning and Confirmation**
   - Understand what will be deleted
   - Type `yes` to continue

2. **📋 Backup Confirmation**
   - Confirm you have backed up your database
   - Type `yes` to proceed

3. **🏨 Hotel Information**
   ```
   Hotel Name: [Your Hotel Name]
   Brand Name: [Optional]
   Hotel Email: [contact@yourhotel.com]
   Hotel Phone: [+1234567890]
   ```

4. **📍 Hotel Address**
   ```
   Street Address: [123 Main St]
   City: [New York]
   State/Province: [NY]
   Country: [USA]
   Zip/Postal Code: [10001]
   ```

5. **⭐ Hotel Details**
   ```
   Star Rating (1-5): [4]
   Total Rooms: [100]
   Total Floors: [10]
   ```

6. **💰 Financial Settings**
   ```
   Select Currency:
   1. USD ($)    2. EUR (€)    3. GBP (£)
   4. LKR (Rs.)  5. INR (₹)    6. AUD (A$)
   7. CAD (C$)   8. JPY (¥)    9. CNY (¥)
   10. AED (د.إ) 11. SGD (S$)  12. MYR (RM)
   13. THB (฿)   14. ZAR (R)   15. CHF (Fr.)
   
   Select Number: [1]
   Tax Rate %: [10]
   ```

7. **🕐 Operating Hours**
   ```
   Check-in Time (HH:MM): [14:00]
   Check-out Time (HH:MM): [11:00]
   ```

8. **👤 Administrator Account**
   ```
   Administrator Name: [John Smith]
   Administrator Email: [john@yourhotel.com]
   Administrator Phone: [+1234567890]
   
   Password Requirements:
   - Minimum 8 characters
   - At least one uppercase
   - At least one lowercase
   - At least one number
   
   Password: [********]
   Confirm Password: [********]
   ```

9. **🏠 Sample Rooms**
   ```
   Create sample rooms? (yes/no): [yes]
   ```

#### Step 4: Review Summary

After completion, you'll see:
- ✅ Hotel configuration
- ✅ Administrator credentials
- ✅ Login instructions
- ✅ Next steps

---

### Quick Reset Script

#### Step 1: Navigate to Backend
```bash
cd backend
```

#### Step 2: Run the Script
```bash
node scripts/quickResetSystem.js
```

#### Step 3: Wait for Completion (10 seconds)

The script automatically:
- 🧹 Clears all data
- 👤 Creates admin (admin@hotel.com / Admin@123)
- 🏨 Creates Grand Plaza Hotel
- 🏠 Creates 39 sample rooms

#### Default Configuration:

**Hotel:**
- Name: Grand Plaza Hotel
- Email: info@grandplaza.com
- Currency: USD ($)
- Tax Rate: 10%
- Check-in: 14:00
- Check-out: 11:00

**Administrator:**
- Email: admin@hotel.com
- Password: Admin@123
- Employee ID: ADMIN001

**Rooms Created:**
- 10 Standard Rooms (Floor 1-2) - $100/night
- 12 Deluxe Rooms (Floor 3-5) - $150/night
- 9 Suites (Floor 6-8) - $250/night
- 2 Presidential Suites (Floor 9-10) - $500/night

---

## 🔐 Default Credentials

### Quick Reset Default:
```
Email: admin@hotel.com
Password: Admin@123
```

### Interactive Reset:
```
Email: [Your chosen email]
Password: [Your chosen password]
```

---

## ⚠️ Important Warnings

### Before Running Any Reset:

1. **🚨 DATA LOSS WARNING**
   - ALL data will be permanently deleted
   - This includes:
     - All customer accounts
     - All reservations
     - All bookings
     - All billing records
     - All staff accounts
     - All rooms
     - All reports
     - Hotel configuration

2. **💾 BACKUP REQUIRED**
   ```bash
   # Create database backup first
   mongodump --uri="your_mongodb_uri" --out="./backup_$(date +%Y%m%d)"
   ```

3. **🔒 PRODUCTION WARNING**
   - DO NOT run on production without backup
   - Test on development environment first
   - Verify backup can be restored

4. **👥 USER IMPACT**
   - All users will be logged out
   - All sessions will be invalidated
   - Users need to re-register

---

## 📝 What Gets Reset

### ✅ Deleted Collections:
- ✅ Customers
- ✅ Travel Companies
- ✅ Clerks
- ✅ Managers
- ✅ Rooms
- ✅ Reservations
- ✅ Billing Records
- ✅ Reports
- ✅ Hotel Configuration

### ✅ Created After Reset:
- ✅ New Hotel Configuration
- ✅ New System Administrator
- ✅ Sample Rooms (if selected)

### ❌ NOT Affected:
- ❌ Database connection settings
- ❌ Environment variables
- ❌ Application code
- ❌ File uploads (images)
- ❌ Logs

---

## 🎯 Common Use Cases

### 1. **First-Time Setup**
```bash
# Use Interactive Reset
node scripts/resetSystem.js
```
**Why:** Need custom configuration for your specific hotel.

### 2. **Development Testing**
```bash
# Use Quick Reset
node scripts/quickResetSystem.js
```
**Why:** Fast reset to known state for testing features.

### 3. **Demo Preparation**
```bash
# Use Quick Reset
node scripts/quickResetSystem.js
```
**Why:** Quick demo environment with sample data.

### 4. **Production Migration**
```bash
# Use Interactive Reset
node scripts/resetSystem.js
```
**Why:** Clean setup with proper credentials and configuration.

### 5. **System Corrupted**
```bash
# Backup first!
mongodump --uri="your_uri" --out="./backup"

# Then reset
node scripts/resetSystem.js
```
**Why:** Start fresh with clean data.

---

## 🔍 Troubleshooting

### Issue: "Database connection failed"
**Solution:**
```bash
# Check .env file exists
ls -la .env

# Check MongoDB is running
mongosh "your_mongodb_uri"

# Check environment variables
node -e "require('dotenv').config(); console.log(process.env.MONGODB_URI)"
```

### Issue: "Manager already exists"
**Solution:**
```bash
# The database is not empty
# Run reset script again to clear all data first
```

### Issue: "Password doesn't meet requirements"
**Solution:**
- Use at least 8 characters
- Include uppercase (A-Z)
- Include lowercase (a-z)
- Include numbers (0-9)
- Example: `Admin@123`

### Issue: "Script hangs on prompt"
**Solution:**
```bash
# Exit with Ctrl+C
# Run again and type answers completely before Enter
```

### Issue: "Rooms not created"
**Solution:**
```bash
# Check if you said 'yes' to sample rooms
# Or manually create rooms in the dashboard after setup
```

---

## 🔄 Reset Recovery

### If Reset Goes Wrong:

#### 1. Restore from Backup
```bash
# Stop the application
npm stop

# Restore database
mongorestore --uri="your_mongodb_uri" --drop ./backup_folder

# Restart application
npm start
```

#### 2. Run Reset Again
```bash
# The scripts are idempotent - safe to run multiple times
node scripts/resetSystem.js
```

#### 3. Manual Database Clear
```bash
# If needed, manually clear via MongoDB
mongosh "your_mongodb_uri"
> use hotel_management
> db.dropDatabase()
> exit

# Then run reset script
node scripts/resetSystem.js
```

---

## 📊 Sample Data Details

### Quick Reset Rooms:

#### Standard Rooms (10 total)
- Floor: 1-2
- Rooms: 101-105, 201-205
- Rate: $100/night
- Capacity: 2 guests
- Beds: Double or Queen

#### Deluxe Rooms (12 total)
- Floor: 3-5
- Rooms: 301-304, 401-404, 501-504
- Rate: $150/night
- Capacity: 3 guests
- Beds: Queen
- Features: Balcony, City View

#### Suites (9 total)
- Floor: 6-8
- Rooms: 601-603, 701-703, 801-803
- Rate: $250/night
- Capacity: 4 guests
- Beds: King
- Features: Kitchenette, Living Room, Ocean View

#### Presidential Suites (2 total)
- Floor: 9-10
- Rooms: 901, 1001
- Rate: $500/night
- Capacity: 6 guests
- Beds: 2 King beds
- Features: Full Kitchen, Dining Room, Private Elevator

---

## 🎓 Best Practices

### ✅ DO:
- ✅ Always backup before reset
- ✅ Test restore process before production reset
- ✅ Use interactive reset for production
- ✅ Use quick reset for development
- ✅ Change default passwords immediately
- ✅ Document custom configurations
- ✅ Run during maintenance window
- ✅ Notify users before production reset

### ❌ DON'T:
- ❌ Run on production without backup
- ❌ Keep default passwords
- ❌ Reset during business hours (production)
- ❌ Assume data can be recovered
- ❌ Skip backup confirmation prompts
- ❌ Use quick reset for production
- ❌ Run multiple resets simultaneously

---

## 🛠️ Script Maintenance

### Adding New Collections:

If you add new models, update both scripts:

```javascript
// Add to the collections array
const collections = [
  { model: Customer, name: 'Customers' },
  { model: TravelCompany, name: 'Travel Companies' },
  // ... existing collections ...
  { model: YourNewModel, name: 'Your New Collection' } // ADD HERE
];
```

### Customizing Default Data:

Edit `quickResetSystem.js`:
```javascript
// Change default hotel settings
const hotel = await Hotel.create({
  name: 'Your Hotel Name',      // CUSTOMIZE
  currency: 'EUR',               // CUSTOMIZE
  taxRate: 15,                   // CUSTOMIZE
  // ... other settings ...
});
```

---

## 📚 Related Documentation

- [Authentication Setup](./AUTHENTICATION_GUIDE.md)
- [Database Backup Guide](./BACKUP_GUIDE.md)
- [Manager Dashboard Guide](../frontend/MANAGER_DASHBOARD_GUIDE.md)
- [Initial Setup Guide](./INITIAL_SETUP_GUIDE.md)

---

## 🎉 After Reset Checklist

### Immediately After Reset:

- [ ] Login with new credentials
- [ ] Change default password
- [ ] Update hotel information
- [ ] Upload hotel logo
- [ ] Configure email settings
- [ ] Set up payment methods
- [ ] Add staff accounts
- [ ] Create/verify rooms
- [ ] Test booking flow
- [ ] Test payment processing
- [ ] Verify notifications
- [ ] Update documentation

### Before Going Live:

- [ ] All staff trained
- [ ] All settings verified
- [ ] Test bookings completed
- [ ] Payment gateway tested
- [ ] Email notifications working
- [ ] Backup schedule set
- [ ] Monitoring configured
- [ ] Support contacts updated

---

## 📞 Support

### If You Need Help:

**Before Reset:**
- Review this documentation thoroughly
- Test on development environment first
- Have backup ready

**During Reset:**
- Read all prompts carefully
- Don't skip backup confirmation
- Save credentials securely

**After Reset:**
- If issues occur, restore from backup
- Check troubleshooting section
- Review error messages

---

## 📄 License & Credits

**HMS ESOFT - Hotel Management System**  
Version: 1.0  
Created: October 13, 2025  

**Scripts:**
- `resetSystem.js` - Interactive production reset
- `quickResetSystem.js` - Quick development reset

**Author:** HMS-ESOFT Development Team

---

## 🔄 Version History

### v1.0 - October 13, 2025
- ✅ Initial release
- ✅ Interactive reset script
- ✅ Quick reset script
- ✅ 15 currency support
- ✅ Sample room generation
- ✅ Safety confirmations
- ✅ Comprehensive documentation

---

**🎉 Your system is ready for a fresh start!**
