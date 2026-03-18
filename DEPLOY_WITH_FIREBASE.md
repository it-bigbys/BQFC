# 📦 Deploy Bigby's Management with Firebase

## Goal
Install the app on multiple PCs so they all connect to the same Firebase database (bigbys-management).

---

## Prerequisites

Before deploying, you need:
- [ ] Firebase service account key downloaded
- [ ] File renamed to `firebase-service-account.json`
- [ ] File placed in project folder
- [ ] `.env` file updated with database URL

---

## Deployment Method 1: Include Firebase in Installer (Recommended)

### Step 1: Prepare Firebase
```bash
# Run the setup script
setup-firebase.bat
```

This will check if Firebase is configured correctly.

### Step 2: Build Installer
```bash
# Clean old build
rmdir /s /q dist

# Build new installer with Firebase
npm run electron:build:win
```

### Step 3: Verify Firebase is Included
The installer at `dist/Bigby's Monitoring System-Setup-1.0.0.exe` now includes:
- ✅ Firebase configuration
- ✅ Service account credentials
- ✅ All necessary files

### Step 4: Distribute
1. Copy installer to USB drive or cloud storage
2. Give to all users
3. They install normally
4. Apps automatically connect to Firebase!

### Step 5: Test
- Install on PC #1, add a user
- Install on PC #2, check if user appears
- Both should see the same data! ✅

---

## Deployment Method 2: Manual Firebase Setup (Alternative)

### Step 1: Build Installer Without Firebase
```bash
# Remove firebase-service-account.json temporarily
move firebase-service-account.json firebase-service-account.json.backup

# Build installer
npm run electron:build:win

# Restore file
move firebase-service-account.json.backup firebase-service-account.json
```

### Step 2: Distribute Installer
Give the installer to all users.

### Step 3: Manual Setup on Each PC
After installation on each PC:

1. Find installation folder:
   ```
   C:\Program Files\Bigby's Monitoring System\resources\app\
   ```

2. Copy `firebase-service-account.json` to that folder

3. Restart the app

4. App now connects to Firebase!

---

## Verification Checklist

### On Each PC After Installation:

#### Check 1: App Launches
- [ ] App opens without errors
- [ ] Loading screen appears
- [ ] Home page loads

#### Check 2: Firebase Connection
Open DevTools (F12) and check console:
- [ ] See: "✓ Firebase initialized successfully"
- [ ] See: "✓ Using Firebase for data storage"
- [ ] See: "✓ Storage mode: Firebase (shared)"

#### Check 3: Data Sync
- [ ] Login on PC #1
- [ ] Add a user "Test User"
- [ ] Login on PC #2
- [ ] "Test User" appears in users list
- [ ] Data is synced! ✅

---

## Firebase Database Structure

Your data will be stored in Firebase like this:

```
bigbys-management-default-rtdb
├── admins
│   └── 1
│       ├── username: "admin"
│       ├── password: "[hashed]"
│       └── created_at: "2024-..."
├── users
│   ├── 1
│   │   ├── name: "John Doe"
│   │   ├── email: "john@example.com"
│   │   ├── username: "john"
│   │   └── ...
│   └── 2
│       └── ...
├── tasks
│   └── ...
├── activities
│   └── ...
├── chats
│   └── ...
└── messages
    └── ...
```

You can view this in Firebase Console → Realtime Database.

---

## Monitoring & Management

### View Data in Firebase Console:
1. Go to https://console.firebase.google.com/
2. Select "bigbys-management"
3. Click "Realtime Database"
4. See all data in real-time!

### Monitor Usage:
- Click "Usage" tab
- See number of connections
- See data transfer
- See storage used

### Backup Data:
1. In Realtime Database
2. Click "⋮" (three dots)
3. Click "Export JSON"
4. Save backup file

---

## Troubleshooting

### Problem: "Using local storage" instead of Firebase

**Check**:
1. Is `firebase-service-account.json` in the app folder?
2. Is the filename exactly correct?
3. Restart the app

**Solution**:
```bash
# On the PC with the issue
cd "C:\Program Files\Bigby's Monitoring System\resources\app\"
dir firebase-service-account.json
```

If not found, copy the file there.

### Problem: Different data on different PCs

**Check**:
1. Are all PCs using Firebase? (check logs)
2. Do all PCs have internet connection?
3. Are all PCs using the same service account file?

**Solution**:
- Verify all PCs show "Using Firebase" in console
- Check Firebase Console to see which PCs are connected

### Problem: "Permission denied" errors

**Check**:
1. Firebase Console → Realtime Database → Rules
2. Make sure rules allow read/write

**Solution**:
Set rules to:
```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

---

## Security Considerations

### Current Setup (Test Mode):
- ✅ Easy to set up
- ✅ Works immediately
- ⚠️ Anyone with service account can access
- ⚠️ No user-level permissions

### For Production:
Consider adding:
- Firebase Authentication
- User-level security rules
- Encrypted service account
- Access logging

---

## Scaling

### Current Limits (Firebase Free Tier):
- 1 GB stored data
- 10 GB/month downloads
- 100 simultaneous connections

### If You Need More:
- Upgrade to Firebase Blaze plan
- Pay only for what you use
- No upfront costs

---

## Quick Reference

### Build with Firebase:
```bash
setup-firebase.bat
npm run electron:build:win
```

### Check Firebase Status:
```bash
node -e "require('./firebase-config').initializeFirebase()"
```

### View Logs:
- Open app
- Press F12
- Check Console tab

### Firebase Console:
https://console.firebase.google.com/project/bigbys-management

---

## Deployment Checklist

### Before Building:
- [ ] Firebase service account downloaded
- [ ] Renamed to `firebase-service-account.json`
- [ ] Placed in project folder
- [ ] `.env` updated with database URL
- [ ] Tested locally (`npm start`)

### Building:
- [ ] Run `setup-firebase.bat` to verify
- [ ] Run `npm run electron:build:win`
- [ ] Check installer size (~105 MB)
- [ ] Installer created successfully

### Testing:
- [ ] Install on test PC #1
- [ ] Check logs for "Firebase initialized"
- [ ] Add test data
- [ ] Install on test PC #2
- [ ] Verify data appears
- [ ] Both PCs show same data

### Distribution:
- [ ] Copy installer to USB/cloud
- [ ] Distribute to all users
- [ ] Provide installation instructions
- [ ] Provide login credentials (admin/admin123)

---

## Support

### If Users Have Issues:
1. Check if app shows "Using Firebase" in logs
2. Verify internet connection
3. Check Firebase Console for errors
4. Verify service account file exists
5. Try reinstalling

### Contact Info:
- Firebase Console: https://console.firebase.google.com/
- Project: bigbys-management
- Database: Realtime Database

---

**Your Firebase project "bigbys-management" is ready!**

Follow Method 1 (include Firebase in installer) for easiest deployment.
