# 🚀 Quick Start - Connect to Firebase

## Current Status
Your app is running in **local mode** (each PC has separate data).

To enable **Firebase mode** (all PCs share data), follow these steps:

---

## Step 1: Get Firebase Service Account (5 minutes)

### Go to Firebase Console:
1. Open: https://console.firebase.google.com/
2. Select project: **bigbys-management**
3. Click gear icon ⚙️ → "Project settings"
4. Click "Service accounts" tab
5. Click "Generate new private key"
6. Click "Generate key"
7. File downloads (e.g., `bigbys-management-firebase-adminsdk-xxxxx.json`)

### Rename and Copy:
8. Rename file to: `firebase-service-account.json`
9. Copy to your project folder (same folder as package.json)

---

## Step 2: Test Firebase Connection

### Restart the server:
```bash
npm start
```

### Check the output:
You should now see:
```
✓ Firebase initialized successfully
✓ Using Firebase for data storage
✓ Server running on http://localhost:3000
```

Instead of:
```
⚠ Firebase service account not found. Using demo mode.
```

---

## Step 3: Build Installer with Firebase

### Build:
```bash
npm run electron:build:win
```

### Result:
The installer at `dist/Bigby's Monitoring System-Setup-1.0.0.exe` now includes Firebase!

---

## Step 4: Distribute to All PCs

### Install on each PC:
1. Copy installer to USB or cloud
2. Install on each PC
3. All PCs automatically connect to Firebase
4. All PCs share the same data!

---

## Verify It's Working

### Test on PC #1:
1. Install and launch app
2. Login: admin/admin123
3. Add a user "Test User"

### Test on PC #2:
1. Install and launch app
2. Login: admin/admin123
3. Check users list
4. "Test User" should appear! ✅

---

## Commands

### Start with Firebase (default):
```bash
npm start
```

### Start with local storage only:
```bash
npm start:local
```

### Build installer:
```bash
npm run electron:build:win
```

---

## What You Need

**Required for Firebase**:
- [ ] `firebase-service-account.json` in project folder
- [ ] Internet connection

**Optional**:
- [ ] `.env` file with FIREBASE_DATABASE_URL (already set)

---

## Troubleshooting

### Still seeing "demo mode"?
- Check if `firebase-service-account.json` exists in project folder
- Check if filename is exactly correct (no extra spaces)
- Restart the server

### "Permission denied" errors?
- Go to Firebase Console → Realtime Database → Rules
- Set to test mode temporarily:
```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

---

## Summary

**Without firebase-service-account.json**:
- ⚠️ Local storage mode
- Each PC has separate data

**With firebase-service-account.json**:
- ✅ Firebase mode
- All PCs share data
- Real-time sync

---

**Next**: Get your service account file and restart the server!
