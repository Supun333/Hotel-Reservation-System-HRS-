# Backend Scripts - HMS ESOFT

## 📁 Available Scripts

### 🔄 System Reset Scripts

#### 1. **resetSystem.js** - Interactive Full Reset
Complete system reset with interactive configuration.

```bash
node scripts/resetSystem.js
# or
npm run reset
```

**Features:**
- ✅ Interactive prompts for custom configuration
- ✅ Custom hotel setup
- ✅ Custom administrator account
- ✅ 15 currency options
- ✅ Safety confirmations
- ✅ Optional sample rooms
- ✅ Production-ready

**Use Cases:**
- First-time production setup
- New hotel configuration
- Complete system migration

---

#### 2. **quickResetSystem.js** - Quick Demo Reset
Fast reset with default configuration for testing/demo.

```bash
node scripts/quickResetSystem.js
# or
npm run reset:quick
```

**Features:**
- ⚡ One-command execution (10 seconds)
- ⚡ Default configuration
- ⚡ Pre-configured admin (admin@hotel.com / Admin@123)
- ⚡ 39 sample rooms automatically created
- ⚡ Grand Plaza Hotel setup

**Use Cases:**
- Development testing
- Quick demos
- Learning the system
- After code changes

**Default Credentials:**
```
Email:    admin@hotel.com
Password: Admin@123
```

**Default Rooms Created:**
- 10 Standard Rooms ($100/night)
- 12 Deluxe Rooms ($150/night)
- 9 Suites ($250/night)
- 2 Presidential Suites ($500/night)

---

### 🌱 Database Seeding Scripts

#### 3. **seedDatabase.js** - Sample Data
Populate database with sample customers, staff, and rooms.

```bash
node scripts/seedDatabase.js
# or
npm run seed
```

**Creates:**
- 3 Sample customers
- 2 Travel companies
- 3 Clerks
- 2 Managers
- 5 Rooms

**Note:** Clears existing data before seeding.

---

### 👤 User Management Scripts

#### 4. **createInitialManager.js** - Create Admin
Create initial system administrator account.

```bash
node scripts/createInitialManager.js
# or
npm run create-admin
```

**Creates:**
- Email: admin@hotel.com
- Password: admin123
- Full system access

**Note:** Only creates if no managers exist.

---

#### 5. **resetManagerPassword.js** - Reset Manager Password
Reset password for a specific manager.

```bash
node scripts/resetManagerPassword.js
```

**Interactive:** Prompts for manager email and new password.

---

#### 6. **resetAllManagerPasswords.js** - Reset All Passwords
Reset all manager passwords to default.

```bash
node scripts/resetAllManagerPasswords.js
```

**Caution:** Resets ALL manager passwords to 'admin123'.

---

#### 7. **checkManagers.js** - List Managers
Display all manager accounts in the system.

```bash
node scripts/checkManagers.js
```

**Shows:**
- Manager names

---

#### 8. **showManagers.js** - View Manager Details
Display comprehensive manager information.

```bash
node scripts/showManagers.js
```

**Shows:**
- All manager accounts with full details
- Employee information
- Management level and permissions
- Password hash (encrypted)
- Account creation dates
- Common default passwords to try
- Available actions

**Use When:**
- Need to see all manager information
- Want to know common default passwords
- Troubleshooting login issues

---

#### 9. **showManagersWithPasswords.js** - Test Manager Passwords
Advanced script that tests passwords and finds working credentials.

```bash
node scripts/showManagersWithPasswords.js
```

**Features:**
- ✅ Auto-tests common default passwords
- ✅ Shows working credentials
- ✅ Interactive password testing
- ✅ Quick copy section for login
- ✅ Identifies accounts needing reset

**Tests Against:**
- admin123
- Admin@123
- password123
- Password@123
- manager123
- Manager@123

**Use When:**
- Forgot manager password
- Need to find working credentials
- Want to test custom passwords
- Preparing to login

**📖 Documentation:** See [MANAGER_PASSWORD_SCRIPTS.md](../MANAGER_PASSWORD_SCRIPTS.md)
- Email addresses
- Employee IDs
- Status

---

### 💰 Billing & Reservation Scripts

#### 8. **addSampleReservations.js** - Add Test Bookings
Create sample reservations for testing.

```bash
node scripts/addSampleReservations.js
```

**Creates:** Multiple test reservations with different statuses.

---

#### 9. **recalculateReservationTotals.js** - Fix Totals
Recalculate all reservation totals.

```bash
node scripts/recalculateReservationTotals.js
```

**Use When:**
- Pricing changes
- Tax rate updates
- Data corruption

---

#### 10. **updateAllReservationTotals.js** - Update Billing
Update billing totals for all reservations.

```bash
node scripts/updateAllReservationTotals.js
```

**Use When:**
- Batch billing updates needed
- After tax changes

---

### 🌍 Migration Scripts

#### 11. **migrateCurrency.js** - Currency Migration
Migrate hotel to new currency system.

```bash
node scripts/migrateCurrency.js
```

**Use When:**
- Upgrading to multi-currency support
- Changing hotel currency

---

## 🚀 Quick Start Guide

### First Time Setup (Production)

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your settings

# 3. Reset system with interactive setup
npm run reset

# 4. Follow prompts to configure your hotel

# 5. Start the server
npm start
```

---

### Development/Testing Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env

# 3. Quick reset with defaults
npm run reset:quick

# 4. Start server
npm run dev
```

---

## 📋 Script Usage Matrix

| Script | Production | Development | Testing | Demo |
|--------|-----------|-------------|---------|------|
| resetSystem.js | ✅ | ✅ | ❌ | ❌ |
| quickResetSystem.js | ❌ | ✅ | ✅ | ✅ |
| seedDatabase.js | ❌ | ✅ | ✅ | ✅ |
| createInitialManager.js | ✅ | ✅ | ✅ | ✅ |
| resetManagerPassword.js | ✅ | ✅ | ✅ | ✅ |
| addSampleReservations.js | ❌ | ✅ | ✅ | ✅ |
| recalculateReservationTotals.js | ✅ | ✅ | ✅ | ✅ |

---

## ⚠️ Important Warnings

### Before Running Reset Scripts:

1. **🚨 BACKUP YOUR DATABASE**
   ```bash
   mongodump --uri="your_mongodb_uri" --out="./backup"
   ```

2. **⚠️ DATA LOSS WARNING**
   - Reset scripts delete ALL data
   - This action cannot be undone
   - Always backup first

3. **🔒 PRODUCTION SAFETY**
   - Never run quick reset on production
   - Use interactive reset for production
   - Test on development first

---

## 🔐 Default Credentials

### Quick Reset:
```
Email:    admin@hotel.com
Password: Admin@123
```

### Seed Database:
```
Email:    admin@hotel.com
Password: password123
```

### Create Initial Manager:
```
Email:    admin@hotel.com
Password: admin123
```

**⚠️ Change all default passwords after first login!**

---

## 🐛 Troubleshooting

### Connection Error
```bash
# Check MongoDB is running
mongosh "your_mongodb_uri"

# Verify .env file
cat .env | grep MONGODB_URI
```

### Script Won't Run
```bash
# Check Node.js version (need v14+)
node --version

# Install dependencies
npm install

# Check script exists
ls scripts/
```

### Database Not Clearing
```bash
# Manually drop database
mongosh "your_mongodb_uri"
> use hotel_management
> db.dropDatabase()
> exit

# Then run script again
npm run reset:quick
```

---

## 📊 Sample Data Overview

### Quick Reset Creates:

**Hotel Configuration:**
- Name: Grand Plaza Hotel
- Currency: USD
- 39 Rooms across 10 floors

**Administrator:**
- 1 System admin with full access

**Room Distribution:**
```
Floor 1-2:  Standard (10 rooms)
Floor 3-5:  Deluxe (12 rooms)
Floor 6-8:  Suite (9 rooms)
Floor 9-10: Presidential (2 rooms)
```

### Seed Database Creates:

**Users:**
- 3 Customers
- 2 Travel Companies
- 3 Clerks
- 2 Managers

**Rooms:**
- 5 Sample rooms (mixed types)

---

## 🔄 Common Workflows

### Reset to Factory State
```bash
npm run reset:quick
```

### Custom Production Setup
```bash
npm run reset
# Follow interactive prompts
```

### Add Sample Data
```bash
npm run seed
```

### Create First Admin
```bash
npm run create-admin
```

### Reset Forgotten Password
```bash
node scripts/resetManagerPassword.js
```

### Check All Managers
```bash
node scripts/checkManagers.js
```

---

## 📚 Documentation

**Detailed Guides:**
- [System Reset Guide](../SYSTEM_RESET_GUIDE.md) - Complete reset documentation
- [Quick Reference](../SYSTEM_RESET_QUICK_REFERENCE.md) - Quick commands reference

**Related Docs:**
- [Login/Logout Fix](../../hotelWebSite/LOGIN_LOGOUT_FIX.md)
- [API Documentation](../API_DOCUMENTATION.md)
- [Database Schema](../DATABASE_SCHEMA.md)

---

## 🎯 Best Practices

### ✅ DO:
- ✅ Backup before running reset scripts
- ✅ Use quick reset for development
- ✅ Use interactive reset for production
- ✅ Change default passwords immediately
- ✅ Test scripts on development first
- ✅ Run during maintenance window (production)

### ❌ DON'T:
- ❌ Run reset on production without backup
- ❌ Keep default passwords
- ❌ Run multiple scripts simultaneously
- ❌ Use quick reset for production
- ❌ Skip backup confirmations

---

## 📞 Support

**Issues?**
1. Check troubleshooting section above
2. Review error messages in console
3. Verify MongoDB connection
4. Check .env configuration
5. Restore from backup if needed

**Need Help?**
- Review documentation files
- Check script comments
- Test on development environment

---

## 📝 Version History

### v1.0 - October 13, 2025
- ✅ Initial script collection
- ✅ Interactive reset script
- ✅ Quick reset script
- ✅ Comprehensive documentation
- ✅ 15 currency support
- ✅ Sample data generation

---

## 🎉 Quick Commands Reference

```bash
# Production Setup
npm run reset

# Development Setup
npm run reset:quick

# Add Sample Data
npm run seed

# Create Admin
npm run create-admin

# Start Server
npm start

# Development Mode
npm run dev
```

---

**HMS-ESOFT Development Team**  
**Last Updated:** October 13, 2025  
**Version:** 1.0
