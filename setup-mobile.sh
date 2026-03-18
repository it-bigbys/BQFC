#!/bin/bash

echo "📱 Setting up Mobile App (React Native + Expo)..."
echo ""

# Check if Expo CLI is installed
if ! command -v expo &> /dev/null; then
    echo "📦 Installing Expo CLI globally..."
    npm install -g expo-cli eas-cli
fi

# Create mobile app directory
echo "📁 Creating mobile app..."
npx create-expo-app mobile-app --template blank

cd mobile-app

# Install dependencies
echo "📦 Installing dependencies..."
npm install @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs
npm install axios @react-native-async-storage/async-storage
npm install react-native-paper
npm install expo-image-picker expo-location expo-notifications
npm install expo-camera expo-av expo-file-system
npm install react-native-gesture-handler react-native-reanimated
npm install react-native-safe-area-context react-native-screens

# Create directory structure
echo "📁 Creating project structure..."
mkdir -p src/screens
mkdir -p src/components
mkdir -p src/navigation
mkdir -p src/services
mkdir -p src/context
mkdir -p src/utils
mkdir -p src/constants
mkdir -p src/hooks

echo ""
echo "✅ Mobile app setup complete!"
echo ""
echo "📝 Next steps:"
echo "1. cd mobile-app"
echo ""
echo "2. Start development server:"
echo "   npm start"
echo ""
echo "3. Test on device:"
echo "   - Press 'i' for iOS simulator"
echo "   - Press 'a' for Android emulator"
echo "   - Scan QR code with Expo Go app"
echo ""
echo "4. Build for production:"
echo "   eas build --platform all"
echo ""
echo "📚 See MOBILE_APP_GUIDE.md for detailed instructions"
