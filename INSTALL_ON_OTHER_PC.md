# 📥 How to Install on Other PCs

## Simple 3-Step Process

### Step 1: Get the Installer to the Other PC

Choose ONE method:

#### Method A: USB Drive (Easiest)
1. Insert USB drive into your current PC
2. Copy `dist/Bigby's Monitoring System-Setup-1.0.0.exe` to USB
3. Eject USB safely
4. Insert USB into other PC
5. Copy the .exe file to Desktop or Downloads

#### Method B: Network Share
1. Put the .exe in a shared network folder
2. Access the shared folder from other PC
3. Copy the .exe file

#### Method C: Cloud Storage (Google Drive/Dropbox)
1. Upload `dist/Bigby's Monitoring System-Setup-1.0.0.exe` to Google Drive
2. Share the link
3. Download on other PC

#### Method D: Email (If file is small enough)
1. Attach the .exe to email
2. Send to yourself
3. Open email on other PC
4. Download attachment

---

### Step 2: Install on the Other PC

1. **Locate the file** on the other PC (Desktop, Downloads, or USB)

2. **Right-click** on `Bigby's Monitoring System-Setup-1.0.0.exe`

3. **Select** "Run as administrator" (recommended)

4. **Windows SmartScreen Warning** will appear:
   ```
   "Windows protected your PC"
   ```
   - Click "More info"
   - Click "Run anyway"
   
   ⚠️ This is normal! The app is safe, Windows just doesn't recognize it.

5. **Installation Wizard** opens:
   - Click "Next"
   - Choose installation folder (or keep default)
   - Select shortcuts:
     ☑️ Create desktop shortcut
     ☑️ Create Start Menu shortcut
   - Click "Install"
   - Wait 1-2 minutes
   - Click "Finish"

---

### Step 3: Launch and Use

1. **Find the app**:
   - Desktop shortcut (if created)
   - Start Menu → "Bigby's Monitoring System"
   - Or search "Bigby" in Windows search

2. **First Launch**:
   - App opens
   - Login screen appears

3. **Login**:
   - Username: `admin`
   - Password: `admin123`
   - Click "Login"

4. **Done!** App is ready to use!

---

## 🖼️ Visual Guide

### Installation Steps:

```
1. Double-click .exe file
   ↓
2. "Windows protected your PC" appears
   → Click "More info"
   → Click "Run anyway"
   ↓
3. Installation wizard opens
   → Click "Next"
   → Choose location
   → Select shortcuts
   → Click "Install"
   ↓
4. Installation completes
   → Click "Finish"
   ↓
5. Launch app from Desktop or Start Menu
   ↓
6. Login with admin/admin123
   ↓
7. Start using!
```

---

## ⚠️ Common Issues & Solutions

### Issue 1: "Windows protected your PC"
**Solution**: 
- Click "More info"
- Click "Run anyway"
- This is normal for unsigned apps

### Issue 2: Antivirus blocks the file
**Solution**:
- Temporarily disable antivirus
- Install the app
- Re-enable antivirus
- Add app to exceptions if needed

### Issue 3: "This app can't run on your PC"
**Solution**:
- Make sure it's Windows 10 or 11
- Make sure it's 64-bit Windows
- Try running as administrator

### Issue 4: Installation fails
**Solution**:
- Check available disk space (need ~200MB)
- Close other programs
- Restart PC and try again
- Run as administrator

### Issue 5: App won't start after installation
**Solution**:
- Check if antivirus blocked it
- Reinstall the app
- Run as administrator
- Check Windows Event Viewer for errors

---

## 📋 Requirements for Other PC

### Minimum Requirements:
- ✅ Windows 10 or Windows 11
- ✅ 64-bit operating system
- ✅ 200 MB free disk space
- ✅ 4 GB RAM (minimum)
- ✅ Internet connection (for online features)

### Recommended:
- Windows 10/11 (latest updates)
- 8 GB RAM or more
- SSD for faster performance

---

## 🔐 Security Notes

### Is it safe?
- ✅ Yes, completely safe
- ✅ No viruses or malware
- ✅ Built with Electron (same as VS Code, Slack, Discord)

### Why does Windows warn?
- App is not "code signed"
- Code signing costs $200/year
- Windows doesn't recognize the publisher
- The app itself is 100% safe

### How to verify?
- Check file size (~95 MB)
- Check file name matches exactly
- Download from trusted source only

---

## 👥 Installing for Multiple Users

### Same PC, Different Users:
- Install once
- All Windows users can access it
- Each user has their own login

### Multiple PCs:
- Copy the .exe to each PC
- Install on each PC separately
- Each PC runs independently

### Network Installation:
- Put .exe on network share
- Users install from network
- Or use deployment tools (for IT departments)

---

## 🔄 Updating the App

### When you release updates:
1. Build new installer with new version
2. Distribute new .exe file
3. Users run new installer
4. It updates the existing installation
5. Settings and data are preserved

---

## 🗑️ Uninstalling

### If user wants to remove:

**Method 1: Windows Settings**
1. Open Settings
2. Go to Apps
3. Find "Bigby's Monitoring System"
4. Click Uninstall

**Method 2: Start Menu**
1. Right-click app in Start Menu
2. Select Uninstall

**Method 3: Control Panel**
1. Open Control Panel
2. Programs → Uninstall a program
3. Find "Bigby's Monitoring System"
4. Click Uninstall

---

## 📞 Support Instructions for Users

### If users need help:

**Installation Help:**
1. Make sure Windows is up to date
2. Run installer as administrator
3. Click "Run anyway" when warned
4. Follow the wizard

**Login Help:**
- Default username: `admin`
- Default password: `admin123`
- Contact admin if credentials don't work

**Technical Issues:**
- Restart the app
- Restart the PC
- Reinstall the app
- Contact IT support

---

## 📤 Distribution Checklist

Before sending to users:

- [ ] Test installer on your PC
- [ ] Test on another PC if possible
- [ ] Prepare installation instructions
- [ ] Prepare login credentials
- [ ] Set up support contact
- [ ] Choose distribution method
- [ ] Upload/copy installer file
- [ ] Send instructions to users
- [ ] Be ready for support questions

---

## 🎯 Quick Reference

### For You (Distributor):
1. Copy `dist/Bigby's Monitoring System-Setup-1.0.0.exe`
2. Send to users via USB/email/cloud
3. Provide login credentials
4. Offer support if needed

### For Users (Recipients):
1. Get the .exe file
2. Run as administrator
3. Click "Run anyway" if warned
4. Follow installation wizard
5. Launch and login
6. Start using!

---

## ✅ Installation Checklist for Users

Print this for users:

```
□ Download/copy the installer file
□ Right-click → "Run as administrator"
□ Click "More info" → "Run anyway" (if warned)
□ Click "Next" in the wizard
□ Choose installation location
□ Select shortcut options
□ Click "Install"
□ Wait for installation to complete
□ Click "Finish"
□ Launch app from Desktop or Start Menu
□ Login with provided credentials
□ Start using the app!
```

---

## 🎉 That's It!

**Simple Process:**
1. Copy .exe to other PC
2. Run installer
3. Click through wizard
4. Launch and login

**Time Required:** 5-10 minutes per PC

**Difficulty:** Easy - anyone can do it!

---

**Need Help?** Check the troubleshooting section above or contact support.
