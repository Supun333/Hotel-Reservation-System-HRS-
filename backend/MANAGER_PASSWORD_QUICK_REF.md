# 🔑 Manager Password Quick Reference

## 🚀 Quick Commands

### Show All Managers with Details
```bash
cd backend
node scripts/showManagers.js
```
**Output:** Full manager information, common passwords to try

---

### Test Passwords & Find Working Credentials
```bash
cd backend
node scripts/showManagersWithPasswords.js
```
**Output:** Auto-tests passwords, shows working credentials ✅

---

### Reset Specific Manager Password
```bash
cd backend
node scripts/resetManagerPassword.js
```
**Prompts:** Email and new password

---

### Reset ALL Manager Passwords
```bash
cd backend
node scripts/resetAllManagerPasswords.js
```
**Result:** All passwords → `admin123` ⚠️

---

## 🔐 Common Default Passwords

Try these passwords (in order):

| Password | Source | Probability |
|----------|--------|-------------|
| `Admin@123` | Quick Reset | ⭐⭐⭐⭐⭐ |
| `admin123` | Initial Manager | ⭐⭐⭐⭐ |
| `password123` | Seed Database | ⭐⭐⭐ |
| `Password@123` | Variant | ⭐⭐ |
| `manager123` | Manual | ⭐ |

---

## 📋 Manager Login Workflow

```
1. Need to login? → Run password testing script
   ↓
   cd backend
   node scripts/showManagersWithPasswords.js
   ↓
2. Script auto-tests common passwords
   ↓
3. Found working password?
   ├─ YES → Copy credentials & login! ✅
   │
   └─ NO → Try interactive testing
          ├─ Password found? → Login! ✅
          │
          └─ Still no? → Reset password
                  ↓
                  node scripts/resetManagerPassword.js
                  ↓
                  Login with new password ✅
```

---

## 🎯 Common Scenarios

### "I need to login NOW"
```bash
node scripts/showManagersWithPasswords.js
# Fastest way to get working credentials
```

---

### "I forgot my password"
```bash
# Option 1: Test common passwords
node scripts/showManagersWithPasswords.js

# Option 2: Reset it
node scripts/resetManagerPassword.js
```

---

### "None of the default passwords work"
```bash
# Interactive testing
node scripts/showManagersWithPasswords.js
# Type "yes" when asked for interactive test
# Try passwords you might have set
```

---

### "I want to see all manager info"
```bash
node scripts/showManagers.js
# Shows details but doesn't test passwords
```

---

## 📊 Script Comparison

| Need | Use This | Time | Safe |
|------|----------|------|------|
| View info only | showManagers.js | 5 sec | ✅ |
| Find passwords | showManagersWithPasswords.js | 10 sec | ✅ |
| Reset one password | resetManagerPassword.js | 30 sec | ✅ |
| Reset all passwords | resetAllManagerPasswords.js | 10 sec | ⚠️ |

---

## ⚡ Speed Commands

### Fastest Way to Login
```bash
# One command to get credentials
cd backend && node scripts/showManagersWithPasswords.js
```

### Quick View
```bash
# Just see manager emails
cd backend && node scripts/showManagers.js
```

### Emergency Reset
```bash
# Reset all to admin123
cd backend && node scripts/resetAllManagerPasswords.js
```

---

## 🔍 Example Output

### When Password is Found ✅
```
Testing: admin@hotel.com (System Administrator)...
   ✅ MATCH FOUND: "Admin@123"

🎉 Good news! You can login with these accounts:
   📧 admin@hotel.com → 🔑 "Admin@123"

📋 QUICK COPY - LOGIN CREDENTIALS
1. Email: admin@hotel.com
   Password: Admin@123
```

### When Password is Unknown ❌
```
Testing: manager@hotel.com (Hotel Manager)...
   ❌ No common password match

⚠️  These accounts need password reset:
   📧 manager@hotel.com

→ Run: node scripts/resetManagerPassword.js
```

---

## 🛠️ Troubleshooting

### "No managers found"
```bash
# Create initial manager
node scripts/createInitialManager.js
```

### "Database connection error"
```bash
# Check MongoDB is running
mongosh
```

### "Script hangs"
```bash
# Press Ctrl+C and try again
# Make sure to answer prompts fully
```

---

## 💾 After Finding Password

### Immediate Actions:
1. ✅ Copy the email and password
2. ✅ Go to http://localhost:3000/login
3. ✅ Select "Manager" user type
4. ✅ Paste credentials and login
5. ✅ Change password after login (recommended)

---

## 📖 Full Documentation

For complete details, see:
- [MANAGER_PASSWORD_SCRIPTS.md](./MANAGER_PASSWORD_SCRIPTS.md)
- [scripts/README.md](./scripts/README.md)

---

## 🎉 Quick Tips

**Before running any script:**
```bash
cd backend
```

**To test if MongoDB is running:**
```bash
mongosh
```

**To start backend server:**
```bash
npm start
```

**To login:**
- URL: http://localhost:3000/login
- Type: Manager
- Use credentials from script output

---

**Version:** 1.0  
**Last Updated:** October 13, 2025  
**HMS-ESOFT Development Team**
