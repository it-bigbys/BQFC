# 📱 Mobile App Setup Guide (React Native + Expo)

## Overview
Create native iOS and Android apps from your web application using React Native and Expo.

---

## 🚀 Quick Start

### Step 1: Install Expo CLI
```bash
npm install -g expo-cli eas-cli
```

### Step 2: Create Mobile App
```bash
# Create new Expo project
npx create-expo-app mobile-app
cd mobile-app

# Install dependencies
npm install @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs
npm install axios @react-native-async-storage/async-storage
npm install react-native-paper
npm install expo-image-picker expo-location expo-notifications
npm install expo-camera expo-av expo-file-system
npm install react-native-gesture-handler react-native-reanimated
npm install react-native-safe-area-context react-native-screens
```

### Step 3: Run on Device/Simulator
```bash
# Start development server
npm start

# Then:
# - Press 'i' for iOS simulator
# - Press 'a' for Android emulator
# - Scan QR code with Expo Go app on physical device
```

### Step 4: Build for Production
```bash
# Configure EAS Build
eas login
eas build:configure

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android

# Build APK for testing
eas build --platform android --profile preview
```

---

## 📁 Project Structure

```
mobile-app/
├── App.js                    # Main entry point
├── app.json                  # App configuration
├── package.json              # Dependencies
├── eas.json                  # Build configuration
├── assets/                   # Images, fonts, icons
│   ├── icon.png             # App icon (1024x1024)
│   ├── splash.png           # Splash screen
│   └── adaptive-icon.png    # Android adaptive icon
├── src/
│   ├── screens/             # App screens
│   │   ├── LoginScreen.js
│   │   ├── DashboardScreen.js
│   │   ├── UsersScreen.js
│   │   ├── TasksScreen.js
│   │   ├── ChatScreen.js
│   │   ├── ChatListScreen.js
│   │   └── ProfileScreen.js
│   ├── components/          # Reusable components
│   │   ├── UserCard.js
│   │   ├── TaskCard.js
│   │   ├── ChatBubble.js
│   │   ├── Header.js
│   │   └── LoadingSpinner.js
│   ├── navigation/          # Navigation setup
│   │   └── AppNavigator.js
│   ├── services/            # API calls
│   │   └── api.js
│   ├── context/             # State management
│   │   └── AuthContext.js
│   ├── utils/               # Helper functions
│   │   └── helpers.js
│   ├── constants/           # Constants
│   │   ├── Colors.js
│   │   └── Config.js
│   └── hooks/               # Custom hooks
│       └── useAuth.js
└── README.md
```

---

## 🎨 Key Features for Mobile

### Native Features
✅ **Touch Gestures** - Swipe, pinch, long-press
✅ **Push Notifications** - Real-time alerts
✅ **Camera Integration** - Take photos for profile
✅ **Image Picker** - Choose from gallery
✅ **GPS Location** - Share location in chat
✅ **Voice Recording** - Voice messages
✅ **Biometric Auth** - Face ID / Fingerprint
✅ **Offline Mode** - Work without internet
✅ **Pull to Refresh** - Refresh data
✅ **Deep Linking** - Open specific screens
✅ **Share Extension** - Share to other apps
✅ **Background Tasks** - Sync data in background

### UI/UX Improvements
- Bottom tab navigation
- Native animations
- Platform-specific designs (iOS/Android)
- Haptic feedback
- Loading states
- Error handling
- Empty states
- Skeleton screens

---

## 📱 Screen Implementations

### 1. Login Screen
```javascript
// src/screens/LoginScreen.js
import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Title, Snackbar } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen({ navigation }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleLogin = async () => {
    setLoading(true);
    setError('');
    
    try {
      await login(username, password);
      navigation.replace('Main');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <Title style={styles.title}>Bigby's Monitoring</Title>
        
        <TextInput
          label="Username"
          value={username}
          onChangeText={setUsername}
          mode="outlined"
          style={styles.input}
          autoCapitalize="none"
        />
        
        <TextInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          mode="outlined"
          secureTextEntry
          style={styles.input}
        />
        
        <Button
          mode="contained"
          onPress={handleLogin}
          loading={loading}
          disabled={loading}
          style={styles.button}
        >
          Login
        </Button>
      </View>
      
      <Snackbar
        visible={!!error}
        onDismiss={() => setError('')}
        duration={3000}
      >
        {error}
      </Snackbar>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8F0',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 40,
    color: '#8B1A1A',
  },
  input: {
    marginBottom: 16,
  },
  button: {
    marginTop: 16,
    paddingVertical: 8,
    backgroundColor: '#FDB913',
  },
});
```

### 2. Dashboard Screen
```javascript
// src/screens/DashboardScreen.js
import React, { useEffect, useState } from 'react';
import { View, ScrollView, RefreshControl, StyleSheet } from 'react-native';
import { Card, Title, Paragraph } from 'react-native-paper';
import { getStats } from '../services/api';

export default function DashboardScreen() {
  const [stats, setStats] = useState({ totalUsers: 0, activeTasks: 0 });
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = async () => {
    try {
      const data = await getStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  useEffect(() => {
    loadStats();
  }, []);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <Card style={styles.card}>
        <Card.Content>
          <Title>Total Users</Title>
          <Paragraph style={styles.statNumber}>{stats.totalUsers}</Paragraph>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>Active Tasks</Title>
          <Paragraph style={styles.statNumber}>{stats.activeTasks}</Paragraph>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8F0',
    padding: 16,
  },
  card: {
    marginBottom: 16,
    elevation: 4,
  },
  statNumber: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FDB913',
    marginTop: 8,
  },
});
```

---

## 🔧 Configuration Files

### app.json
```json
{
  "expo": {
    "name": "Bigby's Monitoring",
    "slug": "bigbys-monitoring",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#FFF8F0"
    },
    "assetBundlePatterns": [
      "**/*"
    ],
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.bigbys.monitoring",
      "buildNumber": "1.0.0"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#FFF8F0"
      },
      "package": "com.bigbys.monitoring",
      "versionCode": 1,
      "permissions": [
        "CAMERA",
        "READ_EXTERNAL_STORAGE",
        "WRITE_EXTERNAL_STORAGE",
        "ACCESS_FINE_LOCATION",
        "RECORD_AUDIO",
        "NOTIFICATIONS"
      ]
    },
    "web": {
      "favicon": "./assets/favicon.png"
    },
    "plugins": [
      "expo-camera",
      "expo-location",
      "expo-notifications"
    ]
  }
}
```

### eas.json
```json
{
  "cli": {
    "version": ">= 5.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "autoIncrement": true
    }
  },
  "submit": {
    "production": {}
  }
}
```

---

## 🚀 Building & Publishing

### Build APK for Testing
```bash
eas build --platform android --profile preview
```

### Build for App Stores
```bash
# iOS App Store
eas build --platform ios --profile production

# Google Play Store
eas build --platform android --profile production
```

### Submit to Stores
```bash
# Submit to iOS App Store
eas submit --platform ios

# Submit to Google Play
eas submit --platform android
```

---

## 📊 App Store Requirements

### iOS App Store
- **Apple Developer Account**: $99/year
- **App Icon**: 1024x1024px
- **Screenshots**: Various sizes for different devices
- **Privacy Policy**: Required
- **App Description**: Clear and concise
- **Review Time**: 1-3 days

### Google Play Store
- **Google Play Console**: $25 one-time
- **App Icon**: 512x512px
- **Feature Graphic**: 1024x500px
- **Screenshots**: At least 2 per device type
- **Privacy Policy**: Required
- **App Description**: Clear and concise
- **Review Time**: Few hours to 1 day

---

## 🎨 Design Guidelines

### iOS (Human Interface Guidelines)
- Use SF Symbols
- Follow iOS navigation patterns
- Use native iOS components
- Respect safe areas
- Support dark mode

### Android (Material Design)
- Use Material icons
- Follow Material Design principles
- Use FAB for primary actions
- Support different screen sizes
- Use Material colors

---

## 🔔 Push Notifications

### Setup
```bash
# Install expo-notifications
expo install expo-notifications

# Get push token
import * as Notifications from 'expo-notifications';

const token = await Notifications.getExpoPushTokenAsync();
```

### Send Notification
```javascript
// From your server
await fetch('https://exp.host/--/api/v2/push/send', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    to: 'ExponentPushToken[xxxxxx]',
    title: 'New Message',
    body: 'You have a new chat message',
    data: { chatId: 123 },
  }),
});
```

---

## 💡 Tips

1. **Testing**: Use Expo Go app for quick testing
2. **Performance**: Optimize images and reduce bundle size
3. **Offline**: Implement offline-first architecture
4. **Updates**: Use Expo OTA updates for quick fixes
5. **Analytics**: Add analytics (Firebase, Amplitude)
6. **Crash Reporting**: Use Sentry or Bugsnag
7. **Deep Linking**: Implement for better UX
8. **Localization**: Support multiple languages

---

## 🐛 Troubleshooting

### "Expo Go not connecting"
- Ensure device and computer on same network
- Disable VPN
- Check firewall settings

### "Build failed"
- Check eas.json configuration
- Verify app.json settings
- Check EAS build logs

### "App crashes on startup"
- Check for missing dependencies
- Verify native module linking
- Check error logs in Expo

---

## 🎉 You're Done!

Your web app is now a native mobile app!

**Next Steps:**
1. Complete all screens
2. Test on real devices
3. Add push notifications
4. Submit to app stores
5. Market your app

---

**Estimated Time**: 2-3 weeks  
**Difficulty**: Medium  
**Result**: Native iOS & Android apps! 📱
