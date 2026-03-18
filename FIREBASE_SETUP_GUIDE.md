# 🔥 Firebase Setup Guide - Enable Multi-User Access

## Why Use Firebase?

**Without Firebase (Default)**:
- Data stored locally on each PC
- Each installation has separate data
- Users can't see each other's data

**With Firebase**:
- ✅ Data stored in the cloud
- ✅ All users share the same data
- ✅ Real-time synchronization
- ✅ Access from any PC

---

## Step 1: Create Firebase Project

1. Go to https://console.firebase.google.com/
2. Click "Add project" or select existing project
3. Enter project name (e.g., "bigbys-monitoring")
4. Disable Google Analytics (optional)
5. Click "Create project"

---

## Step 2: Enable Realtime Database

1. In Firebase Console, click "Realtime Database" in left menu
2. Click "Create Database"
3. Choose location (e.g., "United States")
4. Start in "Test mode" (we'll secure it later)
5. Click "Enable"

---

## Step 3: Get Service Account Key

1. Click the gear icon ⚙️ next to "Project Overview"
2. Click "Project settings"
3. Go to "Service accounts" tab
4. Click "Generate new private key"
5. Click "Generate key"
6. A JSON file will download

---

## Step 4: Add Service Account to App

### For Development (Your PC):
1. Rename the downloaded file to `firebase-service-account.json`
2. Copy it to your project folder (same folder as package.json)
3. **IMPORTANT**: Never commit this file to Git!

### For Production (Installed App):
1. After installing the app, find the installation folder:
   - Usually: `C:\Program Files\Bigby's Monitoring System\resources\app`
2. Copy `firebase-service-account.json` to that folder
3. Restart the app

---

## Step 5: Add Database URL

1. In Firebase Console, go to Realtime Database
2. Copy the database URL (looks like: `https://your-project-id.firebaseio.com`)
3. Create/edit `.env` file in your project:
   ```
   FIREBASE_DATABASE_URL=https://your-project-id.firebaseio.com
   ```

---

## Step 6: Test Firebase Connection

1. Restart the app
2. Check the console/logs
3. You should see:
   ```
   ✓ Firebase initialized successfully
   ✓ Using Firebase for data storage
   ✓ Storage mode: Firebase (shared)
   ```

4. If you see this instead:
   ```
   ⚠ Firebase not available, using local JSON storage
   ```
   Then Firebase is not configured yet.

---

## Step 7: Verify Multi-User Access

### Test on Same PC:
1. Login and add a user
2. Logout
3. Login with the new user
4. Data should be there!

### Test on Different PCs:
1. Install app on PC #1
2. Add Firebase service account file
3. Login and add data
4. Install app on PC #2
5. Add same Firebase service account file
6. Login - you should see the same data!

---

## Security Rules (Important!)

After testing, secure your database:

1. Go to Firebase Console > Realtime Database > Rules
2. Replace with:
   ```json
   {
     "rules": {
       ".read": "auth != null",
       ".write": "auth != null"
     }
   }
   ```
3. Click "Publish"

This requires authentication to read/write data.

---

## Distributing to Multiple Users

### Option 1: Share Service Account (Simple)
1. Give all users the same `firebase-service-account.json` file
2. They copy it to installation folder
3. Everyone shares the same database

**Pros**: Simple, everyone sees same data
**Cons**: Less secure, everyone has admin access

### Option 2: Individual Authentication (Secure)
1. Each user gets their own Firebase account
2. Use Firebase Authentication
3. Set up proper security rules
4. More complex but more secure

---

## Troubleshooting

### "Firebase not available"
**Check**:
- Is `firebase-service-account.json` in the right folder?
- Is the filename exactly correct?
- Is the JSON file valid?

### "Permission denied"
**Check**:
- Are database rules too restrictive?
- Start with test mode rules
- Check Firebase Console for errors

### "Database URL not found"
**Check**:
- Is `.env` file present?
- Is `FIREBASE_DATABASE_URL` set correctly?
- Does URL match your Firebase project?

### Data not syncing
**Check**:
- Is internet connection working?
- Check Firebase Console > Realtime Database
- Look for data in the database viewer

---

## Storage Mode Indicator

The app shows which storage mode it's using:

**Check via API**:
```javascript
fetch('http://localhost:3000/api/storage-mode')
  .then(r => r.json())
  .then(data => console.log(data));
```

**Response**:
```json
{
  "mode": "firebase",
  "message": "Using Firebase - data is shared across all users"
}
```

or

```json
{
  "mode": "local",
  "message": "Using local storage - data is stored on this PC only"
}
```

---

## Quick Setup Checklist

- [ ] Create Firebase project
- [ ] Enable Realtime Database
- [ ] Download service account key
- [ ] Rename to `firebase-service-account.json`
- [ ] Copy to app folder
- [ ] Add database URL to `.env`
- [ ] Restart app
- [ ] Check logs for "Firebase initialized"
- [ ] Test on multiple PCs
- [ ] Set security rules

---

## Files Needed

1. `firebase-service-account.json` - Service account key
2. `.env` - Contains `FIREBASE_DATABASE_URL`
3. `firebase-config.js` - Already included in app
4. `electron-server-firebase.js` - Already included in app

---

## Cost

Firebase Realtime Database is FREE for:
- Up to 1 GB stored data
- Up to 10 GB/month downloaded
- Up to 100 simultaneous connections

This is more than enough for most small to medium businesses!

---

**STATUS**: Firebase support is built-in and ready to use!

Just add the service account file and restart the app.
