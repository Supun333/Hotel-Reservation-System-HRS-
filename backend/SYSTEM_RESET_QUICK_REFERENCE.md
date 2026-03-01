# System Reset - Quick Reference Card

## 🚀 Quick Commands

### Production Setup (Interactive)
```bash
cd backend
node scripts/resetSystem.js
```
**Use when:** First time setup, production environment, need custom config

### Development Setup (Quick)
```bash
cd backend
node scripts/quickResetSystem.js
```
**Use when:** Testing, demo, development

---

## 🔐 Default Credentials (Quick Reset)

```
Email:    admin@hotel.com
Password: Admin@123
```

⚠️ **Change immediately after first login!**

---

## 📋 Quick Reset Default Configuration

| Item | Value |
|------|-------|
| Hotel Name | Grand Plaza Hotel |
| Currency | USD ($) |
| Tax Rate | 10% |
| Check-in | 14:00 |
| Check-out | 11:00 |
| Total Rooms | 39 |
| Standard | 10 rooms @ $100 |
| Deluxe | 12 rooms @ $150 |
| Suite | 9 rooms @ $250 |
| Presidential | 2 rooms @ $500 |

---

## ⚠️ Before Running Reset

```bash
# 1. Backup Database
mongodump --uri="your_uri" --out="./backup_$(date +%Y%m%d)"

# 2. Verify Backup
mongorestore --uri="test_uri" --drop ./backup_folder

# 3. Stop Application (if running)
npm stop

# 4. Run Reset
node scripts/resetSystem.js  # or quickResetSystem.js

# 5. Restart Application
npm start
```

---

## 🔄 What Gets Deleted

✅ All Customers  
✅ All Travel Companies  
✅ All Clerks  
✅ All Managers  
✅ All Rooms  
✅ All Reservations  
✅ All Billing Records  
✅ All Reports  
✅ Hotel Configuration  

**⚠️ THIS CANNOT BE UNDONE!**

---

## 💾 Backup Commands

### Full Backup
```bash
mongodump --uri="mongodb://localhost:27017/hotel_db" --out="./backup"
```

### Restore Backup
```bash
mongorestore --uri="mongodb://localhost:27017/hotel_db" --drop ./backup
```

### Specific Collection
```bash
mongodump --uri="mongodb://localhost:27017/hotel_db" --collection=customers --out="./backup"
```

---

## 🎯 After Reset Checklist

**Immediate:**
- [ ] Login with new credentials
- [ ] Change default password
- [ ] Verify hotel settings
- [ ] Test room creation
- [ ] Test staff registration

**Before Production:**
- [ ] Add all rooms
- [ ] Register all staff
- [ ] Configure payment gateway
- [ ] Test booking flow
- [ ] Set up email notifications
- [ ] Configure backup schedule

---

## 🐛 Quick Troubleshooting

### Connection Error
```bash
# Check MongoDB
mongosh "your_mongodb_uri"

# Check .env file
cat .env | grep MONGODB_URI
```

### Reset Failed
```bash
# Try again - scripts are safe to re-run
node scripts/quickResetSystem.js
```

### Can't Login After Reset
```
1. Clear browser cache
2. Use correct credentials (admin@hotel.com / Admin@123)
3. Check backend is running (npm start)
4. Check console for errors
```

---

## 📊 Room Layout (Quick Reset)

```
Floor 10: [1001] Presidential Suite - $500
Floor 9:  [901] Presidential Suite - $500

Floor 8:  [801] [802] [803] Suite - $250
Floor 7:  [701] [702] [703] Suite - $250
Floor 6:  [601] [602] [603] Suite - $250

Floor 5:  [501] [502] [503] [504] Deluxe - $150
Floor 4:  [401] [402] [403] [404] Deluxe - $150
Floor 3:  [301] [302] [303] [304] Deluxe - $150

Floor 2:  [201] [202] [203] [204] [205] Standard - $100
Floor 1:  [101] [102] [103] [104] [105] Standard - $100
```

**Total: 39 Rooms**

---

## 🌍 Available Currencies

```
1.  USD ($)      United States Dollar
2.  EUR (€)      Euro
3.  GBP (£)      British Pound
4.  LKR (Rs.)    Sri Lankan Rupee
5.  INR (₹)      Indian Rupee
6.  AUD (A$)     Australian Dollar
7.  CAD (C$)     Canadian Dollar
8.  JPY (¥)      Japanese Yen
9.  CNY (¥)      Chinese Yuan
10. AED (د.إ)    UAE Dirham
11. SGD (S$)     Singapore Dollar
12. MYR (RM)     Malaysian Ringgit
13. THB (฿)      Thai Baht
14. ZAR (R)      South African Rand
15. CHF (Fr.)    Swiss Franc
```

---

## 🔒 Password Requirements

```
✅ Minimum 8 characters
✅ At least 1 uppercase letter (A-Z)
✅ At least 1 lowercase letter (a-z)
✅ At least 1 number (0-9)

Examples:
✅ Admin@123
✅ Manager2024!
✅ MyHotel@2025

❌ admin123 (no uppercase, no special char)
❌ ADMIN@123 (no lowercase)
❌ Admin@Pass (no number)
```

---

## 🚦 Reset Decision Tree

```
Need custom config?
├─ YES → Use resetSystem.js (Interactive)
└─ NO
   └─ Production or Development?
      ├─ Production → Use resetSystem.js (Interactive)
      └─ Development → Use quickResetSystem.js (Quick)
```

---

## 📞 Emergency Recovery

### If Reset Went Wrong:

1. **Restore from Backup**
   ```bash
   mongorestore --uri="your_uri" --drop ./backup_folder
   ```

2. **Or Reset Again**
   ```bash
   node scripts/resetSystem.js
   ```

3. **Or Clear and Manual Setup**
   ```bash
   mongosh "your_uri"
   > use hotel_db
   > db.dropDatabase()
   > exit
   ```

---

## 📱 Contact & Support

**Documentation:**  
- Full Guide: `backend/SYSTEM_RESET_GUIDE.md`
- Authentication: `hotelWebSite/LOGIN_LOGOUT_FIX.md`

**Scripts Location:**  
- Interactive: `backend/scripts/resetSystem.js`
- Quick: `backend/scripts/quickResetSystem.js`

---

## ⏱️ Time Estimates

| Task | Time |
|------|------|
| Quick Reset | 10 seconds |
| Interactive Reset | 5-10 minutes |
| Backup Database | 1-5 minutes |
| Restore Backup | 1-5 minutes |
| First Login | 30 seconds |
| Change Password | 1 minute |
| Basic Config | 5 minutes |

---

## 🎯 Common Scenarios

### Scenario 1: New Hotel Setup
```bash
1. Create database backup location
2. Run: node scripts/resetSystem.js
3. Follow prompts for your hotel
4. Login and customize
```

### Scenario 2: Demo Preparation
```bash
1. Run: node scripts/quickResetSystem.js
2. Wait 10 seconds
3. Login: admin@hotel.com / Admin@123
4. Start demo
```

### Scenario 3: Development Testing
```bash
# Before each test run
node scripts/quickResetSystem.js
npm test
```

### Scenario 4: Data Corruption
```bash
# First try backup restore
mongorestore --uri="uri" --drop ./backup

# If no backup exists
node scripts/resetSystem.js
```

---

## ✅ Pre-Flight Checklist

Before running reset script:

```
[ ] Database backup created
[ ] Backup tested (restore to test DB)
[ ] Application stopped
[ ] Users notified (if production)
[ ] Credentials ready (interactive)
[ ] .env file verified
[ ] MongoDB running
[ ] Maintenance window scheduled (production)
```

---

**Version:** 1.0  
**Last Updated:** October 13, 2025  
**HMS-ESOFT Development Team**

---

🎉 **Quick Start:** `cd backend && node scripts/quickResetSystem.js`
