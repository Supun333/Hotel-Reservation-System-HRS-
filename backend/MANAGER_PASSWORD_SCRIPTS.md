# Manager Password Scripts - HMS ESOFT

## 📖 Overview

Two new scripts have been created to help you view and test manager account credentials. These scripts are essential for troubleshooting login issues and managing manager accounts.

---

## 🔧 Available Scripts

### 1. **showManagers.js** - View Manager Information
Displays all manager accounts with detailed information.

### 2. **showManagersWithPasswords.js** - Test Manager Passwords
Advanced script that tests passwords against common defaults and allows interactive testing.

---

## 🚀 Script 1: Show Managers

### Basic Information Display

**Command:**
```bash
cd backend
node scripts/showManagers.js
```

**What It Shows:**
- ✅ All manager accounts in the system
- ✅ Basic information (name, email, phone)
- ✅ Employee details (ID, department, position)
- ✅ Management level and permissions
- ✅ Account status (active/inactive)
- ✅ Password hash (encrypted, not plain text)
- ✅ Creation and update timestamps
- ✅ Statistics summary
- ✅ Common default passwords to try
- ✅ Available actions and next steps

**Example Output:**
```
================================================================================
👥 HMS-ESOFT - CURRENT MANAGERS LIST
================================================================================

🔌 Connecting to database...
✅ Connected successfully!

🔍 Fetching manager accounts...

✅ Found 2 manager account(s)

================================================================================

📋 MANAGER 1
────────────────────────────────────────────────────────────────────────────────
👤 Name:              System Administrator
📧 Email:             admin@hotel.com
📞 Phone:             +1234567890

💼 Employee Information:
   Employee ID:      ADMIN001
   Department:       Administration
   Position:         System Administrator
   Hire Date:        10/13/2025
   Salary:           $100,000

🎯 Management Details:
   Management Level: Senior
   Permissions:      all
   Status:           ✅ Active

🔐 Account Information:
   Database ID:      67f8a3b2c1d4e5f6g7h8i9j0
   Password Hash:    $2a$12$abcdefghijklmnopqrstuv...
   Password Length:  60 characters
   Hash Type:        bcrypt

📅 Timestamps:
   Created:          10/13/2025, 10:30:00 AM
   Last Updated:     10/13/2025, 10:30:00 AM

────────────────────────────────────────────────────────────────────────────────
```

**Security Information:**
- ⚠️ Passwords are shown as bcrypt hashes (encrypted)
- ⚠️ Plain text passwords are NEVER stored
- ⚠️ Hashes cannot be reversed to original passwords
- ⚠️ If you forgot a password, you must reset it

**Common Default Passwords Listed:**
- `admin123` - Used by createInitialManager.js
- `Admin@123` - Used by quickResetSystem.js  
- `password123` - Used by seedDatabase.js
- `[Custom]` - If you used interactive reset

---

## 🧪 Script 2: Show Managers with Password Testing

### Advanced Password Testing

**Command:**
```bash
cd backend
node scripts/showManagersWithPasswords.js
```

**What It Does:**
1. ✅ Displays all manager accounts
2. ✅ **Automatically tests** against common passwords
3. ✅ Shows which passwords work
4. ✅ Allows **interactive password testing**
5. ✅ Provides ready-to-use login credentials

**Example Output:**
```
================================================================================
🔐 HMS-ESOFT - MANAGERS & PASSWORD TESTING
================================================================================

🔌 Connecting to database...
✅ Connected successfully!

🔍 Fetching manager accounts...

✅ Found 2 manager account(s)

🔍 Testing against common default passwords...

Testing: admin@hotel.com (System Administrator)...
   ✅ MATCH FOUND: "Admin@123"

Testing: manager@hotel.com (Hotel Manager)...
   ❌ No common password match

================================================================================
📊 PASSWORD TEST RESULTS
================================================================================

1. System Administrator
────────────────────────────────────────────────────────────────────────────────
   📧 Email:             admin@hotel.com
   📞 Phone:             +1234567890
   💼 Employee ID:       ADMIN001
   🎯 Position:          System Administrator
   📊 Management Level:  Senior
   ✅ Status:            Active
   📅 Created:           10/13/2025

   🔑 PASSWORD FOUND:    "Admin@123"
   ✅ Login Status:      Ready to login

2. Hotel Manager
────────────────────────────────────────────────────────────────────────────────
   📧 Email:             manager@hotel.com
   📞 Phone:             +1234567891
   💼 Employee ID:       MGR001
   🎯 Position:          Operations Manager
   📊 Management Level:  Senior
   ✅ Status:            Active
   📅 Created:           10/13/2025

   ⚠️  PASSWORD:          Unknown (not in common list)
   ❌ Login Status:      Password needs to be reset or tested manually

================================================================================
📈 SUMMARY
================================================================================

✅ Passwords Found:     1 out of 2
❌ Unknown Passwords:   1 out of 2

🎉 Good news! You can login with these accounts:
   📧 admin@hotel.com → 🔑 "Admin@123"

⚠️  These accounts need password reset:
   📧 manager@hotel.com

================================================================================
🧪 INTERACTIVE PASSWORD TESTING
================================================================================

Would you like to test a custom password? (yes/no): yes

📋 Available managers:
   1. admin@hotel.com (System Administrator)
   2. manager@hotel.com (Hotel Manager)

Select manager number (or "exit" to quit): 2

✅ Selected: manager@hotel.com

Enter password to test (or "exit" to quit): password123

🔍 Testing password...

✅ SUCCESS! Password is correct: "password123"

🎉 You can login with:
   Email:    manager@hotel.com
   Password: password123

================================================================================
📋 QUICK COPY - LOGIN CREDENTIALS
================================================================================

1. Email: admin@hotel.com
   Password: Admin@123

2. Email: manager@hotel.com
   Password: password123

================================================================================
✅ Script completed successfully!
================================================================================
```

**Features:**
- ✅ Automatic password testing
- ✅ Shows working credentials
- ✅ Interactive custom password testing
- ✅ Quick copy section for easy login
- ✅ Identifies accounts needing reset

---

## 🔑 Common Default Passwords

The scripts test against these common defaults:

| Password | Used By | When |
|----------|---------|------|
| `admin123` | createInitialManager.js | Initial admin creation |
| `Admin@123` | quickResetSystem.js | Quick reset |
| `password123` | seedDatabase.js | Database seeding |
| `Password@123` | Various | Common variant |
| `manager123` | Manual | Sometimes used |
| `Manager@123` | Manual | Sometimes used |

---

## 📋 Usage Scenarios

### Scenario 1: "I forgot the manager password"

**Solution:**
```bash
# Run the password testing script
cd backend
node scripts/showManagersWithPasswords.js

# It will automatically test common passwords
# If found, you'll see: ✅ PASSWORD FOUND: "Admin@123"
# Use that to login!
```

---

### Scenario 2: "None of the common passwords work"

**Solution:**
```bash
# Option 1: Interactive testing
node scripts/showManagersWithPasswords.js
# When prompted, type "yes" for interactive testing
# Try passwords you might have used

# Option 2: Reset the password
node scripts/resetManagerPassword.js
# Follow prompts to set a new password

# Option 3: Reset all passwords
node scripts/resetAllManagerPasswords.js
# All passwords become: admin123
```

---

### Scenario 3: "I just want to see manager information"

**Solution:**
```bash
# Use the basic script
cd backend
node scripts/showManagers.js

# Shows all details except password testing
```

---

### Scenario 4: "I need to login but don't know which email to use"

**Solution:**
```bash
# Run either script to see all manager emails
node scripts/showManagers.js

# Or
node scripts/showManagersWithPasswords.js

# Both show all manager email addresses
```

---

## 🔐 Security Notes

### Why Can't I See Plain Passwords?

**Answer:** Passwords are stored as **bcrypt hashes** for security.

**What is a hash?**
- One-way encryption
- Cannot be reversed to original password
- Industry standard security practice
- Protects passwords even if database is compromised

**Example:**
```
Plain Password:  Admin@123
Stored Hash:     $2a$12$abcdefghijklmnopqrstuvwxyz123456789...
```

**Important:**
- ✅ Hashes can be **verified** (is this password correct?)
- ❌ Hashes **cannot be decrypted** (what was the original?)
- ✅ This is **good for security**
- ✅ That's why we test passwords instead

---

### How Password Testing Works

```
1. You provide a password guess: "Admin@123"
2. Script hashes your guess: $2a$12$xyz...
3. Compares with stored hash: $2a$12$abc...
4. bcrypt.compare() returns: true or false
5. You know if password matches!
```

---

## 🛠️ Troubleshooting

### Issue: "No manager accounts found"

**Solution:**
```bash
# Create initial manager
node scripts/createInitialManager.js

# Or run quick reset
node scripts/quickResetSystem.js
```

---

### Issue: "Database connection failed"

**Solution:**
```bash
# Check MongoDB is running
mongosh

# Check .env file
cat .env | grep MONGODB_URI

# Start MongoDB if needed
# Windows: net start MongoDB
# Linux/Mac: sudo systemctl start mongod
```

---

### Issue: "Script shows managers but passwords don't work"

**Solution:**
```bash
# Reset the specific manager password
node scripts/resetManagerPassword.js

# Or reset all (caution!)
node scripts/resetAllManagerPasswords.js
```

---

### Issue: "Want to test my own password"

**Solution:**
```bash
# Run the advanced script
node scripts/showManagersWithPasswords.js

# When prompted:
# "Would you like to test a custom password? (yes/no): yes"

# Select manager and test your password
```

---

## 🚀 Quick Commands

### See All Managers
```bash
cd backend
node scripts/showManagers.js
```

### Test Passwords
```bash
cd backend
node scripts/showManagersWithPasswords.js
```

### Reset One Password
```bash
cd backend
node scripts/resetManagerPassword.js
```

### Reset All Passwords
```bash
cd backend
node scripts/resetAllManagerPasswords.js
```

---

## 📊 Script Comparison

| Feature | showManagers.js | showManagersWithPasswords.js |
|---------|----------------|------------------------------|
| Show manager list | ✅ | ✅ |
| Show details | ✅ | ✅ |
| Show password hash | ✅ | ❌ |
| Test common passwords | ❌ | ✅ |
| Interactive testing | ❌ | ✅ |
| Show working credentials | ❌ | ✅ |
| Quick copy section | ❌ | ✅ |
| Speed | Fast | Slower (tests passwords) |
| Best for | Viewing info | Finding passwords |

---

## 💡 Best Practices

### ✅ DO:
- ✅ Run showManagersWithPasswords.js when you need to login
- ✅ Use interactive testing if common passwords don't work
- ✅ Reset passwords if none match
- ✅ Keep a secure note of working credentials
- ✅ Change default passwords after login

### ❌ DON'T:
- ❌ Share password hashes publicly
- ❌ Commit working credentials to git
- ❌ Use weak default passwords in production
- ❌ Give same password to all managers
- ❌ Forget to backup before resetting

---

## 🎯 Common Workflow

```
1. Need to login as manager?
   ↓
2. Run: node scripts/showManagersWithPasswords.js
   ↓
3. Script tests common passwords
   ↓
4. Password found?
   ├─ YES → Use credentials to login! ✅
   │
   └─ NO → Interactive test?
            ├─ YES → Test custom password
            │
            └─ NO → Reset password
                    ↓
                    node scripts/resetManagerPassword.js
                    ↓
                    Login with new password ✅
```

---

## 📞 Support

### Need Help?

1. **Password testing failed:**
   - Reset the password using resetManagerPassword.js
   - Or reset all using resetAllManagerPasswords.js

2. **No managers found:**
   - Create initial manager: `node scripts/createInitialManager.js`
   - Or run system reset: `node scripts/quickResetSystem.js`

3. **Script errors:**
   - Check MongoDB is running
   - Verify .env configuration
   - Check console error messages

---

## 🎉 Summary

You now have two powerful scripts:

1. **showManagers.js**
   - View all manager information
   - See common default passwords
   - Get guidance on next steps

2. **showManagersWithPasswords.js**
   - Auto-test common passwords
   - Interactive password testing
   - Ready-to-use login credentials

**Both scripts are safe to run and won't modify any data!**

---

**Created:** October 13, 2025  
**Version:** 1.0  
**HMS-ESOFT Development Team**
