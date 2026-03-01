# Double-Hashed Password Fix

## Problem
Managers created through the **Team Management** interface could not login with their credentials. The system returned "Invalid credentials" error even when entering the correct password.

## Root Cause
The password was being **hashed twice**:

1. **First hash** - `staff.js` controller (line 130-132):
   ```javascript
   if (staffData.password) {
     const salt = await bcrypt.genSalt(10);
     staffData.password = await bcrypt.hash(staffData.password, salt);
   }
   ```

2. **Second hash** - Manager model `pre('save')` hook (line 210-214):
   ```javascript
   managerSchema.pre('save', async function(next) {
     if (!this.isModified('password')) return next();
     const salt = await bcrypt.genSalt(12);
     this.password = await bcrypt.hash(this.password, salt);
     next();
   });
   ```

### What Happened:
```
User Password: "MyPassword123"
       ↓
First Hash in Controller: "$2a$10$abc123..." (hashed with 10 rounds)
       ↓
Second Hash in Model Hook: "$2a$12$xyz789..." (hashed the hash with 12 rounds!)
       ↓
Stored in Database: Double-hashed, impossible to verify
```

### During Login:
```
User enters: "MyPassword123"
System compares: bcrypt.compare("MyPassword123", "$2a$12$xyz789...")
Result: FALSE (because it's comparing against a double-hashed password)
```

## Solution

### 1. Fixed the Code
**File:** `backend/src/controllers/staff.js`

**Before:**
```javascript
// Hash password if provided
if (staffData.password) {
  const salt = await bcrypt.genSalt(10);
  staffData.password = await bcrypt.hash(staffData.password, salt);
}

let newStaff;
if (userType === 'Manager') {
  newStaff = await Manager.create(staffData);
}
```

**After:**
```javascript
// Don't hash password here - let the model's pre-save hook handle it
// Both Manager and Clerk models have pre-save hooks for password hashing

let newStaff;
if (userType === 'Manager') {
  newStaff = await Manager.create(staffData);
}
```

### 2. Created Fix Script
**Script:** `backend/scripts/fixDoubleHashedPasswords.js`

This script allows you to reset passwords for managers who already have double-hashed passwords.

**Usage:**
```bash
cd backend
node scripts/fixDoubleHashedPasswords.js
```

**Features:**
- Lists all managers in the system
- Select individual manager or fix all at once
- Interactive password entry with confirmation
- Automatic password verification after update

## How to Fix Existing Managers

### Option 1: Use the Fix Script (Recommended)
```bash
cd backend
node scripts/fixDoubleHashedPasswords.js
```

Follow the prompts:
1. Select manager number or type "all"
2. Enter new password (min 6 characters)
3. Confirm password
4. Script will update and verify

### Option 2: Use Reset Manager Password Script
```bash
cd backend
node scripts/resetManagerPassword.js
```

Enter the manager's email and set a new password.

### Option 3: Delete and Recreate
Delete the affected manager(s) from Team Management and create them again with the fixed code.

## Verification

### Test Login After Fix:
1. Go to the login page
2. Select "Manager" as user type
3. Enter email and NEW password
4. Should login successfully ✅

### If Still Having Issues:
1. Check that you're using the correct email
2. Verify the password meets requirements (min 6 characters)
3. Try resetting the password again
4. Check browser console for detailed error messages

## Technical Details

### Manager Model Password Handling
```javascript
// Password field with select: false (hidden by default)
password: {
  type: String,
  required: [true, 'Password is required'],
  minlength: [6, 'Password must be at least 6 characters'],
  select: false
}

// Pre-save hook for password hashing
managerSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
managerSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};
```

### Auth Controller Login Flow
```javascript
const login = async (req, res) => {
  const { email, password, userType } = req.body;
  
  // Get user with password field
  const user = await Model.findOne({ email }).select('+password');
  
  // Compare password using model method
  const isMatch = await user.comparePassword(password);
  
  if (!isMatch) {
    return res.status(401).json({
      message: 'Invalid credentials'
    });
  }
  
  // Generate token and login...
};
```

## Prevention
✅ **Fixed in code** - Staff controller no longer manually hashes passwords
✅ **Models handle hashing** - Pre-save hooks in both Manager and Clerk models
✅ **Single hash** - Password is only hashed once by the model
✅ **Consistent behavior** - Same hashing logic for all user types

## Files Modified
1. `backend/src/controllers/staff.js` - Removed manual password hashing
2. `backend/scripts/fixDoubleHashedPasswords.js` - New script to fix existing managers

## Testing Checklist
- [ ] Create new manager through Team Management
- [ ] Verify password is saved correctly
- [ ] Login with the new manager credentials
- [ ] Should login successfully without errors
- [ ] Update manager details (not password)
- [ ] Should still be able to login
- [ ] Reset existing manager passwords using script
- [ ] Should be able to login with new passwords

## Related Files
- `backend/src/models/Manager.js` - Manager model with password hooks
- `backend/src/models/Clerk.js` - Clerk model (same pattern)
- `backend/src/controllers/auth.js` - Authentication logic
- `backend/src/controllers/staff.js` - Staff management (FIXED)
- `backend/scripts/resetManagerPassword.js` - Individual password reset
- `backend/scripts/resetAllManagerPasswords.js` - Bulk password reset
- `backend/scripts/fixDoubleHashedPasswords.js` - Fix double-hashed passwords (NEW)
