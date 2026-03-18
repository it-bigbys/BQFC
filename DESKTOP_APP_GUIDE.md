# 💻 Desktop App Setup Guide (Electron)

## Overview
Convert your web app into a native desktop application for Windows, macOS, and Linux.

---

## 🚀 Quick Start

### Step 1: Install Dependencies
```bash
# Install Electron dependencies
npm install --save-dev electron electron-builder
npm install electron-store electron-updater
```

### Step 2: Setup Project Structure
```bash
# Create build folder for icons
mkdir build

# Icons needed:
# - build/icon.png (512x512 for Linux)
# - build/icon.ico (for Windows)
# - build/icon.icns (for macOS)
```

### Step 3: Run in Development
```bash
# Start the desktop app
npm run electron:dev
```

### Step 4: Build for Production
```bash
# Build for current platform
npm run electron:build

# Build for Windows
npm run electron:build:win

# Build for macOS
npm run electron:build:mac

# Build for Linux
npm run electron:build:linux

# Build for all platforms
npm run electron:build:all
```

---

## 📁 File Structure

```
your-project/
├── electron-main.js          # Main Electron process
├── electron-preload.js       # Preload script (security)
├── electron-package.json     # Electron-specific package.json
├── build/                    # Build resources
│   ├── icon.png             # Linux icon (512x512)
│   ├── icon.ico             # Windows icon
│   └── icon.icns            # macOS icon
├── dist/                     # Built applications (generated)
│   ├── win-unpacked/        # Windows build
│   ├── mac/                 # macOS build
│   └── linux-unpacked/      # Linux build
└── [existing web files]      # Your HTML, CSS, JS files
```

---

## 🎨 Features Added

### Native Desktop Features
✅ **System Tray Icon** - Minimize to tray
✅ **Native Menus** - File, Edit, View, Window, Help
✅ **Keyboard Shortcuts** - Cmd/Ctrl+N, Cmd/Ctrl+L, etc.
✅ **Auto Updates** - Automatic update checking
✅ **Desktop Notifications** - Native OS notifications
✅ **File Dialogs** - Native file picker
✅ **Persistent Storage** - electron-store for settings
✅ **Single Instance** - Only one app instance allowed
✅ **Window State** - Remember window size/position
✅ **Context Isolation** - Secure IPC communication

### Keyboard Shortcuts
- `Cmd/Ctrl + N` - New Task
- `Cmd/Ctrl + L` - Logout
- `Cmd/Ctrl + Q` - Quit
- `Cmd/Ctrl + 1` - Dashboard
- `Cmd/Ctrl + 2` - Users
- `Cmd/Ctrl + 3` - Tasks
- `Cmd/Ctrl + 4` - Chat
- `Cmd/Ctrl + R` - Reload
- `Cmd/Ctrl + +` - Zoom In
- `Cmd/Ctrl + -` - Zoom Out
- `Cmd/Ctrl + 0` - Reset Zoom
- `F11` - Toggle Fullscreen

---

## 🔧 Configuration

### Update package.json
Add these scripts to your main `package.json`:

```json
{
  "scripts": {
    "electron:dev": "NODE_ENV=development electron electron-main.js",
    "electron:start": "electron electron-main.js",
    "electron:build": "electron-builder",
    "electron:build:win": "electron-builder --win",
    "electron:build:mac": "electron-builder --mac",
    "electron:build:linux": "electron-builder --linux",
    "electron:build:all": "electron-builder -mwl"
  }
}
```

---

## 🖼️ Creating Icons

### Using Online Tools
1. Go to https://www.electron.build/icons
2. Upload a 1024x1024 PNG image
3. Download generated icons
4. Place in `build/` folder

### Using Command Line (macOS/Linux)
```bash
# Install imagemagick
brew install imagemagick  # macOS
sudo apt install imagemagick  # Linux

# Convert PNG to ICO (Windows)
convert icon.png -define icon:auto-resize=256,128,64,48,32,16 build/icon.ico

# Convert PNG to ICNS (macOS)
mkdir icon.iconset
sips -z 16 16 icon.png --out icon.iconset/icon_16x16.png
sips -z 32 32 icon.png --out icon.iconset/icon_16x16@2x.png
# ... (repeat for all sizes)
iconutil -c icns icon.iconset -o build/icon.icns
```

---

## 📦 Building Installers

### Windows (.exe)
```bash
npm run electron:build:win
```
Output:
- `dist/Bigby's Monitoring-1.0.0-x64.exe` (Installer)
- `dist/Bigby's Monitoring-1.0.0-x64-portable.exe` (Portable)

### macOS (.dmg)
```bash
npm run electron:build:mac
```
Output:
- `dist/Bigby's Monitoring-1.0.0.dmg` (Installer)
- `dist/Bigby's Monitoring-1.0.0-mac.zip` (Archive)

### Linux (.AppImage, .deb, .rpm)
```bash
npm run electron:build:linux
```
Output:
- `dist/Bigby's Monitoring-1.0.0.AppImage` (Universal)
- `dist/bigbys-monitoring_1.0.0_amd64.deb` (Debian/Ubuntu)
- `dist/bigbys-monitoring-1.0.0.x86_64.rpm` (Fedora/RedHat)

---

## 🔐 Code Signing (Optional)

### Windows
```bash
# Get a code signing certificate
# Add to electron-builder config:
"win": {
  "certificateFile": "path/to/cert.pfx",
  "certificatePassword": "password"
}
```

### macOS
```bash
# Requires Apple Developer account ($99/year)
# Add to electron-builder config:
"mac": {
  "identity": "Developer ID Application: Your Name (TEAM_ID)"
}
```

---

## 🚀 Auto Updates

### Setup GitHub Releases
1. Create GitHub repository
2. Generate GitHub token
3. Update `electron-package.json`:
```json
"publish": {
  "provider": "github",
  "owner": "yourusername",
  "repo": "monitoring-system"
}
```

### Publish Update
```bash
# Build and publish
GH_TOKEN=your_github_token npm run electron:build -- --publish always
```

---

## 🎯 Integration with Web App

### Detect Electron Environment
```javascript
// In your JavaScript files
if (window.electronAPI && window.electronAPI.isElectron) {
    // Running in Electron
    console.log('Desktop app mode');
    
    // Use Electron features
    window.electronAPI.showNotification('Hello', 'From desktop app!');
} else {
    // Running in browser
    console.log('Web browser mode');
}
```

### Use Electron Features
```javascript
// Show desktop notification
window.electronAPI.showNotification('New Message', 'You have a new chat message');

// Save to persistent storage
await window.electronAPI.setStoreValue('theme', 'dark');
const theme = await window.electronAPI.getStoreValue('theme');

// Open file picker
const filePath = await window.electronAPI.selectFile();

// Listen for menu actions
window.electronAPI.onNewTask(() => {
    document.getElementById('addTaskBtn').click();
});

window.electronAPI.onLogout(() => {
    document.getElementById('logoutBtn').click();
});

window.electronAPI.onNavigate((section) => {
    document.querySelector(`[data-section="${section}"]`).click();
});
```

---

## 📊 Distribution

### Windows
- Upload `.exe` to your website
- Users download and install
- Or publish to Microsoft Store

### macOS
- Upload `.dmg` to your website
- Users drag to Applications folder
- Or publish to Mac App Store

### Linux
- Upload `.AppImage`, `.deb`, `.rpm`
- Users install via package manager
- Or publish to Snap Store / Flathub

---

## 🐛 Troubleshooting

### "electron command not found"
```bash
npm install --save-dev electron
```

### "Cannot find module 'electron-store'"
```bash
npm install electron-store electron-updater
```

### Build fails on macOS
```bash
# Install Xcode Command Line Tools
xcode-select --install
```

### Build fails on Linux
```bash
# Install required packages
sudo apt install -y rpm
```

---

## 💡 Tips

1. **Development**: Use `npm run electron:dev` for hot reload
2. **Testing**: Test on all target platforms before release
3. **Size**: Electron apps are ~100-150MB (includes Chromium)
4. **Performance**: Same as web app (uses Chromium engine)
5. **Updates**: Implement auto-updates for easy maintenance

---

## 🎉 You're Done!

Your web app is now a native desktop application!

**Next Steps:**
1. Create app icons
2. Test on all platforms
3. Build installers
4. Distribute to users
5. Setup auto-updates

---

**Estimated Time**: 2-3 hours  
**Difficulty**: Easy  
**Result**: Native desktop app for Windows, Mac, and Linux! 🚀
