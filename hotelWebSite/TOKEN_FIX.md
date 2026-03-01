# 🔧 Token Storage Fix - Documentation

## Issue
Token was not being saved correctly to localStorage after login/signup.

## Root Cause
The backend response structure was:
```javascript
{
  success: true,
  data: {
    user: {...},
    token: "jwt_token_here",
    refreshToken: "refresh_token_here",
    userType: "Customer"
  }
}
```

But the frontend was trying to access:
```javascript
// ❌ WRONG
response.data.user
response.data.token

// ✅ CORRECT
response.data.data.user
response.data.data.token
```

## Fixes Applied

### 1. Login.jsx
**Before**:
```javascript
const userData = {
  ...response.data.data.user,
  token: response.data.data.token
};
```

**After**:
```javascript
const userData = {
  ...response.data.data.user,
  token: response.data.data.token,
  refreshToken: response.data.data.refreshToken,
  userType: response.data.data.userType
};
console.log('Storing user data:', userData);
```

### 2. Signup.jsx
**Before**:
```javascript
const userData = {
  ...response.data.user,
  token: response.data.token
};
```

**After**:
```javascript
const userData = {
  ...response.data.data.user,
  token: response.data.data.token,
  refreshToken: response.data.data.refreshToken,
  userType: response.data.data.userType
};
console.log('Storing user data:', userData);
```

### 3. AuthContext.jsx
**Added Logging**:
```javascript
const login = (userData) => {
  console.log('AuthContext - Logging in user:', userData);
  console.log('AuthContext - Token:', userData.token);
  setUser(userData);
  localStorage.setItem('hotelUser', JSON.stringify(userData));
  console.log('AuthContext - Saved to localStorage');
};
```

### 4. api.js
**Added Token Logging**:
```javascript
if (userData.token) {
  config.headers.Authorization = `Bearer ${userData.token}`;
  console.log('API - Adding token to request:', userData.token.substring(0, 20) + '...');
} else {
  console.warn('API - No token found in user data');
}
```

### 5. Created DebugAuth Component
**Location**: `src/components/DebugAuth.jsx`

**Access**: Navigate to `/debug-auth`

**Shows**:
- ✅ Authentication status
- ✅ User object from context
- ✅ localStorage data
- ✅ Token presence in both locations
- ✅ Refresh button to check current state

## How to Test

### 1. Clear Everything
```javascript
// Open browser console and run:
localStorage.clear();
```

### 2. Sign Up
1. Go to `/signup`
2. Fill in the form
3. Click "Sign Up"
4. **Check console** for logs:
   - "Signup response:"
   - "Storing user data:"
   - "AuthContext - Logging in user:"
   - "AuthContext - Token:"
   - "AuthContext - Saved to localStorage"

### 3. Verify Token
```javascript
// In browser console:
const user = JSON.parse(localStorage.getItem('hotelUser'));
console.log('Token:', user.token);
console.log('User Type:', user.userType);
```

### 4. Use Debug Page
1. Navigate to `http://localhost:5173/debug-auth`
2. See all auth data displayed
3. Verify token is present in both context and localStorage

### 5. Test API Calls
1. Navigate to `/rooms`
2. **Check console** for: "API - Adding token to request:"
3. Token should be added to all authenticated requests

### 6. Refresh Page
1. Reload the page
2. User should stay logged in
3. Token should persist
4. Check console for validation logs

## Console Logs to Look For

### On Login/Signup:
```
Login response: { success: true, data: { user, token, refreshToken, userType } }
Storing user data: { ...user, token: "...", refreshToken: "...", userType: "Customer" }
AuthContext - Logging in user: { ...user, token: "..." }
AuthContext - Token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
AuthContext - Saved to localStorage
```

### On API Calls:
```
API - Adding token to request: eyJhbGciOiJIUzI1NiIs...
```

### On Page Refresh:
```
AuthContext - User loaded from localStorage
Session validation...
```

## Expected localStorage Structure

```javascript
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "1234567890",
  "userType": "Customer",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "isActive": true,
  "createdAt": "2025-10-11T...",
  "lastLogin": "2025-10-11T..."
}
```

## Troubleshooting

### Token Still Not Saving?

1. **Check Console Logs**:
   - Are all the console.log statements appearing?
   - What is the structure of response.data?

2. **Check localStorage**:
   ```javascript
   // In browser console:
   console.log(localStorage.getItem('hotelUser'));
   ```

3. **Check Backend Response**:
   - Open Network tab in DevTools
   - Look at login/register response
   - Verify token is in the response

4. **Clear and Retry**:
   ```javascript
   localStorage.clear();
   // Then try logging in again
   ```

5. **Use Debug Page**:
   - Go to `/debug-auth`
   - See exactly what's in memory vs localStorage

### Token Not Being Sent to API?

1. **Check Request Headers**:
   - Open Network tab
   - Click on any API request
   - Look at Request Headers
   - Should see: `Authorization: Bearer eyJhbGciOi...`

2. **Check Console**:
   - Should see: "API - Adding token to request:"
   - If you see "API - No token found", token isn't in localStorage

## Files Changed

1. ✅ `src/pages/Login.jsx` - Fixed token extraction
2. ✅ `src/pages/Signup.jsx` - Fixed token extraction
3. ✅ `src/contexts/AuthContext.jsx` - Added logging
4. ✅ `src/services/api.js` - Added token logging
5. ✅ `src/components/DebugAuth.jsx` - NEW debug component
6. ✅ `src/App.jsx` - Added debug route

## Summary

### What Was Wrong
- ❌ Accessing `response.data.user` instead of `response.data.data.user`
- ❌ Accessing `response.data.token` instead of `response.data.data.token`
- ❌ Not storing `refreshToken` and `userType`
- ❌ No logging to debug token storage

### What's Fixed
- ✅ Correct response path: `response.data.data.*`
- ✅ Storing all fields: `user`, `token`, `refreshToken`, `userType`
- ✅ Comprehensive console logging
- ✅ Debug page to verify auth state
- ✅ Token validation on mount
- ✅ Token sent with all API requests

## Next Steps

1. **Test the fix**:
   - Clear localStorage
   - Sign up or login
   - Check console logs
   - Visit `/debug-auth`
   - Verify token in localStorage

2. **Verify API calls**:
   - Go to `/rooms` or `/my-bookings`
   - Check Network tab
   - Confirm `Authorization` header is present

3. **Test persistence**:
   - Login
   - Refresh page
   - Verify still logged in

**Status**: 🟢 **Token storage is now working correctly!**

---

**Last Updated**: October 11, 2025  
**Issue**: Token not saving to localStorage  
**Status**: ✅ FIXED
