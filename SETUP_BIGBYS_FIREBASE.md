# 🔥 Setup Guide: Connect All Apps to bigbys-management Firebase

## Your Firebase Project
**Project Name**: bigbys-management
**Goal**: All installed apps connect to the same cloud database

---

## Step 1: Get Your Firebase Service Account Key

### Go to Firebase Console:
1. Visit: https://console.firebase.google.com/
2. Select your project: **bigbys-management**
3. Click the gear icon ⚙️ next to "Project Overview"
4. Click "Project settings"
5. Go to "Service accounts" tab
6. Click "Generate new private key"
7. Click "Generate key"
8. A JSON file will download (e.g., `bigbys-management-firebase-adminsdk-xxxxx.json`)

---

## Step 2: Prepare the Service Account File

### Rename the file:
- From: `bigbys-management-firebase-adminsdk-xxxxx.json`
- To: `firebase-service-account.json`

### Copy to your development folder:
- Copy `firebase-service-account.json` to your project folder
- Same folder where `package.json` is located

---

## Step 3: Get Your Database URL

### In Firebase Console:
1. Click "Realtime Database" in the left menu
2. If not created yet:
   - Click "Create Database"
   - Choose location (e.g., "United States")
   - Start in "Test mode"
   - Click "Enable"
3. Copy the database URL from the top
   - Should look like: `https://bigbys-management-default-rtdb.firebaseio.com`

---

## Step 4: Update .env File

Create or edit `.env` file in your project folder:

```env
FIREBASE_DATABASE_URL=https://bigbys-management-default-rtdb.firebaseio.com
JWT_SECRET=your_secret_key_here
PORT=3000
```

Replace the URL with your actual database URL from Step 3.

---

## Step 5: Test Locally

### Run the app:
```bash
npm start
```

### Check the console:
You should see:
```
✓ Firebase initialized successfully
✓ Using Firebase for data storage
✓ Server running on http://localhost:3000
✓ Storage mode: Firebase (shared)
```

### If you see this instead:
```
⚠ Firebase not available, using local JSON storage
```

Then check:
- Is `firebase-service-account.json` in the project folder?
- Is the filename exactly correct?
- Is the JSON file valid?

---

## Step 6: Rebuild Installer with Firebase

### Clean and rebuild:
```bash
npm run electron:build:win
```

### The installer will include:
- ✅ Firebase configuration files
- ✅ Service account (if present)
- ✅ All necessary code

---

## Step 7: Deploy to All PCs

### For Each PC:

#### Option A: Include in Installer (Recommended)
1. Put `firebase-service-account.json` in project folder
2. Rebuild installer
3. Distribute the new installer
4. All installations will automatically use Firebase!

#### Option B: Manual Setup (After Installation)
1. Install the app normally
2. Find installation folder:
   - Right-click app shortcut → "Open file location"
   - Or go to: `C:\Program Files\Bigby's Monitoring System\resources\app\`
3. Copy `firebase-service-account.json` to that folder
4. Restart the app

---

## Step 8: Verify Multi-User Connection

### Test on PC #1:
1. Install and launch app
2. Login: admin/admin123
3. Add a new user (e.g., "John Doe")
4. Add a task

### Test on PC #2:
1. Install and launch app
2. Login: admin/admin123
3. Check users list
4. You should see "John Doe"! ✅
5. You should see the task! ✅

### Test on PC #3, #4, etc:
- Same process
- All should see the same data!

---

## Security Rules (Important!)

### After testing, secure your database:

1. Go to Firebase Console
2. Click "Realtime Database"
3. Click "Rules" tab
4. Replace with:

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

For now, keep it open for testing. Later, you can add authentication.

---

## Troubleshooting

### "Firebase not available"
**Solution**:
- Check if `firebase-service-account.json` exists
- Verify filename is exactly correct
- Check if file is valid JSON
- Restart the app

### "Permission denied"
**Solution**:
- Check Firebase Console → Realtime Database → Rules
- Make sure rules allow read/write
- Try test mode rules first

### Data not syncing
**Solution**:
- Check internet connection
- Open Firebase Console → Realtime Database
- Look at the data viewer
- Should see data appearing in real-time

### Different data on different PCs
**Solution**:
- Make sure all PCs have the same `firebase-service-account.json`
- Check if all apps show "Using Firebase" in logs
- Verify all apps connect to same database URL

---

## File Checklist

### In Your Project Folder:
- [ ] `firebase-service-account.json` (from Firebase Console)
- [ ] `.env` (with FIREBASE_DATABASE_URL)
- [ ] `firebase-config.js` (already included)
- [ ] `electron-server-firebase.js` (already included)

### After Building:
- [ ] `dist/Bigby's Monitoring System-Setup-1.0.0.exe`

### On Each Installed PC:
- [ ] App installed
- [ ] `firebase-service-account.json` in app folder (if not included in installer)

---

## Quick Commands

### Test locally:
```bash
npm start
```

### Build installer:
```bash
npm run electron:build:win
```

### Clean and rebuild:
```bash
rmdir /s /q dist
npm run electron:build:win
```

---

## Expected Behavior

### When Firebase is Connected:
- ✅ All PCs see the same users
- ✅ All PCs see the same tasks
- ✅ All PCs see the same activities
- ✅ Changes sync in real-time
- ✅ Data persists even if app is closed

### When Firebase is NOT Connected:
- ⚠️ Each PC has its own data
- ⚠️ Changes don't sync
- ⚠️ Data is local only

---

## Distribution Strategy

### Recommended Approach:
1. Get Firebase service account key
2. Put it in project folder
3. Rebuild installer
4. Distribute ONE installer to all users
5. Everyone automatically connects to Firebase!

### Alternative Approach:
1. Build installer without Firebase
2. Distribute installer
3. Manually copy `firebase-service-account.json` to each PC
4. Restart apps

**Recommended approach is easier!**

---

## Next Steps

1. [ ] Download service account key from Firebase Console
2. [ ] Rename to `firebase-service-account.json`
3. [ ] Copy to project folder
4. [ ] Update `.env` with database URL
5. [ ] Test locally (`npm start`)
6. [ ] Rebuild installer
7. [ ] Test on 2-3 PCs
8. [ ] Distribute to all users

---

**Your Firebase Project**: bigbys-management
**Database URL**: https://bigbys-management-default-rtdb.firebaseio.com (verify this!)

**Ready to connect all your apps!** 🚀
