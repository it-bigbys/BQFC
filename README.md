# Monitoring System with Firebase Support

A modern web-based monitoring system with user management, task tracking, real-time chat, and Firebase Realtime Database integration.

## 🚀 Features

- **User Management** - Add, edit, delete users with different designations
- **Task Assignment** - Assign and track tasks for team members
- **Real-time Chat** - Direct messaging and group chats with professional UI
- **Activity Monitoring** - Track all system activities
- **Profile Management** - Users can update their profiles and upload pictures
- **Firebase Integration** - Optional Firebase Realtime Database support
- **Fallback Storage** - Automatic JSON file storage if Firebase not configured

## 📦 Installation

```bash
npm install
```

## 🔧 Configuration

1. Create a `.env` file in the root directory:

```env
PORT=3000
JWT_SECRET=your_secret_key_here
FIREBASE_DATABASE_URL=https://your-project-id.firebaseio.com
```

2. (Optional) For Firebase support, follow the [Firebase Setup Guide](FIREBASE_SETUP.md)

## 🏃 Running the Application

### With Firebase (Recommended)
```bash
npm run start:firebase
```

### With JSON Storage (Fallback)
```bash
npm run start:json
```

### Default
```bash
npm start
```

## 🔐 Default Login

- **Username:** admin
- **Password:** admin123

## 📚 Documentation

- [Firebase Setup Guide](FIREBASE_SETUP.md) - Complete guide to set up Firebase
- [Chat Features](CHAT_FEATURES.md) - Full list of chat system features
- [Landing Page Plan](BIGBYS_LANDING_PAGE_PLAN.md) - Marketing page structure

## 🎨 Tech Stack

- **Backend:** Node.js, Express
- **Database:** Firebase Realtime Database / JSON File Storage
- **Authentication:** JWT
- **File Upload:** Multer
- **Frontend:** Vanilla JavaScript, CSS3
- **Security:** bcryptjs for password hashing

## 📱 Features Overview

### Admin Features
- Add/Edit/Delete users
- Assign tasks to users
- View all activities
- Access all chats
- Monitor system usage

### User Features
- View assigned tasks
- Update profile information
- Upload profile picture
- Chat with other users
- Create group chats
- Send messages with emojis and formatting

### Chat Features
- Direct messaging
- Group chats
- Emoji picker (100+ emojis)
- Text formatting (bold, italic, strikethrough, code)
- File attachments (images, documents)
- Voice messages
- Location sharing
- Message reactions
- Typing indicators
- Read receipts
- Search functionality

## 🔒 Security

- JWT-based authentication
- Password hashing with bcrypt
- File upload validation
- XSS protection
- Input sanitization
- Secure session management

## 🌐 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Opera

## 📝 License

MIT

---

**Note:** The system automatically uses JSON file storage if Firebase is not configured. Follow the [Firebase Setup Guide](FIREBASE_SETUP.md) to enable Firebase integration.


---

## 📱💻 Native Apps

### Desktop App (Electron)
Convert to native desktop application for Windows, macOS, and Linux.

```bash
# Quick setup
chmod +x setup-desktop.sh
./setup-desktop.sh

# Run in development
npm run electron:dev

# Build for production
npm run electron:build
```

**Features**: System tray, auto-updates, keyboard shortcuts, native menus

**Documentation**: See `DESKTOP_APP_GUIDE.md`

### Mobile App (React Native + Expo)
Convert to native mobile apps for iOS and Android.

```bash
# Quick setup
chmod +x setup-mobile.sh
./setup-mobile.sh

# Run on device
cd mobile-app
npm start
```

**Features**: Push notifications, camera, GPS, biometric auth, offline mode

**Documentation**: See `MOBILE_APP_GUIDE.md`

### Quick Start Guide
See `QUICK_START_APPS.md` for the fastest path to building native apps.

**Summary**: See `APPS_CONVERSION_SUMMARY.md` for complete overview.

---

## 🌐 Platform Support

| Platform | Status | Guide |
|----------|--------|-------|
| Web Browser | ✅ Ready | Current setup |
| Windows Desktop | ✅ Ready | DESKTOP_APP_GUIDE.md |
| macOS Desktop | ✅ Ready | DESKTOP_APP_GUIDE.md |
| Linux Desktop | ✅ Ready | DESKTOP_APP_GUIDE.md |
| iOS Mobile | ✅ Ready | MOBILE_APP_GUIDE.md |
| Android Mobile | ✅ Ready | MOBILE_APP_GUIDE.md |
# BQFC
