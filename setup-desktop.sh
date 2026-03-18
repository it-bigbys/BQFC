#!/bin/bash

echo "🚀 Setting up Desktop App (Electron)..."
echo ""

# Install dependencies
echo "📦 Installing Electron dependencies..."
npm install --save-dev electron electron-builder
npm install electron-store electron-updater

# Create build directory
echo "📁 Creating build directory..."
mkdir -p build

# Copy package.json for Electron
echo "📄 Setting up Electron configuration..."
if [ ! -f "package.json.backup" ]; then
    cp package.json package.json.backup
fi

# Add Electron scripts to package.json
echo "✏️  Adding Electron scripts..."
node -e "
const fs = require('fs');
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
pkg.scripts = pkg.scripts || {};
pkg.scripts['electron:dev'] = 'NODE_ENV=development electron electron-main.js';
pkg.scripts['electron:start'] = 'electron electron-main.js';
pkg.scripts['electron:build'] = 'electron-builder';
pkg.scripts['electron:build:win'] = 'electron-builder --win';
pkg.scripts['electron:build:mac'] = 'electron-builder --mac';
pkg.scripts['electron:build:linux'] = 'electron-builder --linux';
pkg.scripts['electron:build:all'] = 'electron-builder -mwl';
fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2));
"

echo ""
echo "✅ Desktop app setup complete!"
echo ""
echo "📝 Next steps:"
echo "1. Add app icons to build/ folder:"
echo "   - build/icon.png (512x512 for Linux)"
echo "   - build/icon.ico (for Windows)"
echo "   - build/icon.icns (for macOS)"
echo ""
echo "2. Run in development:"
echo "   npm run electron:dev"
echo ""
echo "3. Build for production:"
echo "   npm run electron:build"
echo ""
echo "📚 See DESKTOP_APP_GUIDE.md for detailed instructions"
