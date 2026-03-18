# 🔥 Firebase Setup Guide

## Overview
This application now supports Firebase Realtime Database as the primary database. It automatically falls back to JSON file storage if Firebase is not configured.

---

## 📋 Prerequisites
- Node.js installed
- Firebase account (free tier works fine)
- Basic understanding of Firebase Console

---

## 🚀 Setup Steps

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project" or select existing project
3. Enter project name (e.g., "bigbys-monitoring")
4. Disable Google Analytics (optional)
5. Click "Create Project"

### Step 2: Enable Realtime Database

1. In Firebase Console, click "Realtime Database" in left sidebar
2. Click "Create Database"
3. Select location (choose closest to your users)
4. Start in **Test Mode** (for development)
   - Test mode rules expire in 30 days
   - For production, configure proper security rules
5. Click "Enable"

### Step 3: Get Database URL

1. In Realtime Database page, you'll see your database URL
2. It looks like: `https://your-project-id-default-rtdb.firebaseio.com/`
3. Copy this URL - you'll need it later

### Step 4: Generate Service Account Key

1. Click the gear icon ⚙️ next to "Project Overview"
2. Select "Project Settings"
3. Go to "Service Accounts" tab
4. Click "Generate New Private Key"
5. Click "Generate Key" in the popup
6. A JSON file will download - this is your service account key

### Step 5: Configure Your Application

1. **Rename the downloaded file** to `firebase-service-account.json`
2. **Move it to your project root** (same folder as server.js)
3. **Add to .gitignore** (IMPORTANT - never commit this file!)
   ```
   firebase-service-account.json
   ```

4. **Update .env file** with your database URL:
   ```env
   FIREBASE_DATABASE_URL=https://your-project-id-default-rtdb.firebaseio.com
   JWT_SECRET=your_secret_key_here
   PORT=3000
   ```

### Step 6: Run the Server

1. Stop the current server if running
2. Start with Firebase:
   ```bash
   node server-firebase.js
   ```

3. You should see:
   ```
   ✓ Firebase initialized successfully
   ✓ Server running on http://localhost:3000
   ✓ Database: Firebase Realtime Database
   ✓ Login with: admin/admin123
   ```

---

## 🔒 Security Rules (Production)

For production, update your Firebase Realtime Database rules:

```json
{
  "rules": {
    "admins": {
      ".read": "auth != null",
      ".write": "auth != null"
    },
    "users": {
      ".read": "auth != null",
      ".write": "auth != null",
      "$userId": {
        ".read": "auth != null",
        ".write": "auth != null"
      }
    },
    "tasks": {
      ".read": "auth != null",
      ".write": "auth != null"
    },
    "activities": {
      ".read": "auth != null",
      ".write": "auth != null"
    },
    "chats": {
      ".read": "auth != null",
      ".write": "auth != null"
    },
    "messages": {
      ".read": "auth != null",
      ".write": "auth != null"
    }
  }
}
```

---

## 📊 Database Structure

Your Firebase database will have this structure:

```
your-database/
├── admins/
│   └── 1/
│       ├── username: "admin"
│       ├── password: "hashed_password"
│       └── created_at: "2026-03-13T..."
├── users/
│   └── 1/
│       ├── name: "John Doe"
│       ├── email: "john@example.com"
│       ├── username: "johndoe"
│       ├── password: "hashed_password"
│       ├── designation: "IT"
│       ├── can_monitor: 1
│       ├── profile_picture: "/uploads/..."
│       └── created_at: "2026-03-13T..."
├── tasks/
│   └── 1/
│       ├── title: "Task Title"
│       ├── description: "Task Description"
│       ├── assigned_to: 1
│       ├── priority: "High"
│       ├── status: "Pending"
│       └── created_at: "2026-03-13T..."
├── activities/
│   └── 1/
│       ├── action: "User logged in"
│       └── created_at: "2026-03-13T..."
├── chats/
│   └── 1/
│       ├── name: "Group Name" (for groups)
│       ├── is_group: true/false
│       ├── members: [1, 2, 3]
│       ├── created_by: 1
│       └── created_at: "2026-03-13T..."
└── messages/
    └── 1/
        ├── chat_id: 1
        ├── sender_id: 1
        ├── message: "Hello!"
        └── created_at: "2026-03-13T..."
```

---

## 🔄 Switching Between Firebase and JSON

### Use Firebase (Recommended)
```bash
node server-firebase.js
```

### Use JSON File Storage (Fallback)
```bash
node server.js
```

The Firebase server automatically falls back to JSON if:
- `firebase-service-account.json` is not found
- Firebase initialization fails
- Database connection issues

---

## 🎯 Benefits of Firebase

### Real-time Sync
- Changes sync instantly across all clients
- No need for polling or manual refresh
- Live updates for chat messages

### Scalability
- Handles thousands of concurrent users
- Automatic scaling
- No server maintenance

### Reliability
- 99.95% uptime SLA
- Automatic backups
- Data replication

### Security
- Built-in authentication
- Granular security rules
- Encrypted connections

### Free Tier Includes
- 1 GB stored data
- 10 GB/month downloaded
- 100 simultaneous connections
- Perfect for small to medium apps

---

## 🐛 Troubleshooting

### Error: "Firebase service account not found"
- Make sure `firebase-service-account.json` is in project root
- Check file name spelling (case-sensitive)
- Verify file is valid JSON

### Error: "PERMISSION_DENIED"
- Check Firebase security rules
- Verify database URL in .env
- Ensure database is enabled

### Error: "Invalid credentials"
- Regenerate service account key
- Download new JSON file
- Replace old file

### Server uses JSON instead of Firebase
- Check console for Firebase initialization message
- Verify service account file exists
- Check .env file for FIREBASE_DATABASE_URL

---

## 📱 Firebase Console Features

### View Data
1. Go to Realtime Database in Firebase Console
2. See all data in real-time
3. Manually add/edit/delete data

### Monitor Usage
1. Go to "Usage" tab
2. See connections, storage, bandwidth
3. Set up alerts for limits

### Export Data
1. Click three dots menu
2. Select "Export JSON"
3. Download backup

### Import Data
1. Click three dots menu
2. Select "Import JSON"
3. Upload data file

---

## 🔐 Security Best Practices

1. **Never commit** `firebase-service-account.json` to Git
2. **Use environment variables** for sensitive data
3. **Enable security rules** in production
4. **Rotate keys** periodically
5. **Monitor access logs** in Firebase Console
6. **Use HTTPS** in production
7. **Validate all inputs** on server-side
8. **Implement rate limiting** for API endpoints

---

## 📚 Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Realtime Database Guide](https://firebase.google.com/docs/database)
- [Security Rules](https://firebase.google.com/docs/database/security)
- [Node.js Admin SDK](https://firebase.google.com/docs/admin/setup)

---

## 💡 Tips

1. **Development**: Use test mode for easy testing
2. **Production**: Always use proper security rules
3. **Backup**: Export data regularly
4. **Monitor**: Check usage to avoid quota limits
5. **Optimize**: Use indexes for large datasets
6. **Test**: Test security rules before deploying

---

## 🎉 You're All Set!

Your application is now using Firebase Realtime Database for:
- ✅ User management
- ✅ Task tracking
- ✅ Activity logs
- ✅ Real-time chat
- ✅ Profile pictures
- ✅ All data storage

Enjoy the benefits of a scalable, real-time database! 🚀
