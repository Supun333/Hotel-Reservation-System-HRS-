# HotelWebSite Not Showing - Troubleshooting Guide

## Changes Made

### 1. Added Error Boundary
Created `ErrorBoundary.jsx` component to catch and display React errors.

### 2. Fixed HotelContext Initial Loading State
Changed `loading` initial state from `true` to `false` to prevent blocking initial render.

**File:** `hotelWebSite/src/contexts/HotelContext.jsx`
- Changed: `const [loading, setLoading] = useState(false);`
- Reason: Starting with `loading=true` could block the initial render if the API call fails

## Current Setup

### Servers Running:
1. ✅ **Backend**: http://localhost:5000
2. ✅ **HotelWebSite**: http://localhost:5174 (Vite dev server)

### Environment Configuration:
- `.env` file has correct API URL: `VITE_API_URL=http://localhost:5000`

## Common Issues & Solutions

### Issue 1: Blank White Page

**Possible Causes:**
1. JavaScript error in React component
2. Failed API call blocking render
3. Missing dependencies
4. Build cache issue

**Solutions:**

#### A. Check Browser Console
1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for red error messages
4. Report any errors you see

#### B. Clear Browser Cache
1. Press Ctrl+Shift+Delete
2. Clear cached images and files
3. Refresh page (Ctrl+F5)

#### C. Clear Vite Cache
```bash
cd hotelWebSite
rm -rf node_modules/.vite
npm run dev
```

#### D. Reinstall Dependencies
```bash
cd hotelWebSite
rm -rf node_modules
rm package-lock.json
npm install
npm run dev
```

### Issue 2: "Network Error" or API Failures

**Check Backend Connection:**
```bash
# In PowerShell, test if backend is responding
curl http://localhost:5000/api/setup/hotel
```

**Expected Response:**
- Success: JSON with hotel data
- Error 404: No hotel set up yet (this is OK)
- Connection Refused: Backend not running

**Solution:**
```bash
cd backend
npm start
```

### Issue 3: CORS Errors

**Symptoms:**
- Console shows: "CORS policy: No 'Access-Control-Allow-Origin' header"

**Solution:**
Check `backend/server.js` has CORS enabled:
```javascript
const cors = require('cors');
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'],
  credentials: true
}));
```

### Issue 4: Port Already in Use

**If you see:**
```
Port 5173 is in use, trying another one...
Local: http://localhost:5174/
```

**This is normal!** Just use port 5174 instead.

## Debugging Steps

### Step 1: Check if Website HTML Loads
```bash
curl http://localhost:5174
```

Should return HTML with `<div id="root"></div>`

### Step 2: Check if React Is Loading
1. Open http://localhost:5174 in browser
2. Open DevTools (F12)
3. Console tab
4. You should see React development message

### Step 3: Check Network Tab
1. Open DevTools → Network tab
2. Refresh page
3. Look for failed requests (red)
4. Check if `/api/setup/hotel` request shows

### Step 4: Check React DevTools
1. Install React DevTools extension
2. Open Components tab
3. Should see component tree: App → ThemeProvider → AuthProvider → HotelProvider → Router

### Step 5: Test with Error Boundary
The ErrorBoundary component will now catch and display React errors with full stack traces.

## Manual Testing Commands

### Test Backend Health
```bash
curl http://localhost:5000/api/setup/status
```

### Test Hotel Info
```bash
curl http://localhost:5000/api/setup/hotel
```

### Check if Vite is Serving Files
```bash
curl http://localhost:5174/src/main.jsx
```

## Quick Fix Checklist

- [ ] Backend is running on port 5000
- [ ] Frontend is running on port 5174
- [ ] Browser console has no errors
- [ ] Network tab shows no failed requests
- [ ] Cleared browser cache
- [ ] Cleared Vite cache
- [ ] All dependencies installed

## Files Modified

1. **hotelWebSite/src/contexts/HotelContext.jsx**
   - Changed initial loading state to `false`
   - Prevents blocking render on initial load

2. **hotelWebSite/src/components/ErrorBoundary.jsx** (NEW)
   - Catches React errors
   - Displays error details
   - Provides reload button

3. **hotelWebSite/src/App.jsx**
   - Wrapped app in ErrorBoundary
   - Better error visibility

## Next Steps

1. **Open the website**: http://localhost:5174
2. **Check browser console** (F12 → Console)
3. **Report any errors** you see in the console
4. **Check Network tab** for failed API calls
5. **If ErrorBoundary shows**, click "Click for error details" and share the stack trace

## Expected Behavior

When everything works:
1. Website loads with Navbar
2. Shows hotel name (or "Grand Luxe Hotel" as fallback)
3. Hero section with carousel images
4. Rooms section
5. Footer

## Still Not Working?

If after trying all the above the website still doesn't show:

1. **Take a screenshot** of:
   - Browser console (F12 → Console)
   - Network tab (F12 → Network)
   - Error boundary message (if shown)

2. **Check file permissions** - ensure you can read/write files in the project

3. **Try a different browser** - Chrome, Firefox, or Edge

4. **Check Windows Firewall** - ensure ports 5000 and 5174 are not blocked

5. **Restart everything**:
   ```bash
   # Stop all terminals (Ctrl+C)
   # Then restart:
   cd backend
   npm start
   # New terminal:
   cd hotelWebSite
   npm run dev
   ```

## Contact Information

If you continue to experience issues, provide:
1. Screenshot of browser console errors
2. Output of `npm list` in hotelWebSite folder
3. Node version: `node --version`
4. npm version: `npm --version`
