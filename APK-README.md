# Shareit - Android APK Build Guide

## ✨ Quick Summary

I've set up **Capacitor** to convert your Shareit web app into a native Android APK. The app already has PWA support, but now you can create a downloadable APK file for distribution.

---

## 📱 What's Available

### Option 1: PWA (Progressive Web App) - **Already Working!**
- ✅ No additional setup needed
- ✅ Works offline
- ✅ Can be "installed" on mobile devices
- ✅ Updates automatically
- **How to use:**
  1. Open the app URL in Chrome (Android) or Safari (iOS)
  2. Tap "Add to Home Screen"
  3. Use like a native app!

### Option 2: Native Android APK - **New Setup**
- ✅ True native app experience
- ✅ Can be distributed as APK file
- ✅ Can be published to Google Play Store
- ✅ Better performance and integration
- **Requires:** Android Studio + Build Tools

---

## 🚀 Quick Start - Build APK

### Prerequisites

1. **Android Studio** - [Download here](https://developer.android.com/studio)
   - Install with Android SDK
   - Accept SDK licenses during installation

2. **Java JDK 17+** - [Download here](https://adoptium.net/)

3. **Node.js** - Already installed ✓ (v22.22.0)

### Build Steps

**For Windows (PowerShell):**
```powershell
cd c:\Users\RBACH19\Vibecoding\shareit
.\build-android.ps1
```

**For Git Bash:**
```bash
cd /c/Users/RBACH19/Vibecoding/shareit
./build-android.sh
```

This script will:
1. Install Capacitor dependencies
2. Build the web app
3. Initialize Android project
4. Guide you to build the APK

### Final Step - Build in Android Studio

After running the script:

```bash
cd frontend
npx cap open android
```

In Android Studio:
1. Wait for Gradle sync (first time: 5-10 minutes)
2. **Build** → **Build Bundle(s) / APK(s)** → **Build APK(s)**
3. Wait 3-5 minutes
4. Click "locate" in notification
5. Your APK: `frontend/android/app/build/outputs/apk/debug/app-debug.apk`

---

## ⚙️ Configuration for Mobile

### Important: Backend URL Configuration

The mobile app needs to connect to your backend server. You have options:

#### Option 1: Local Testing (Same WiFi Network)

1. **Find your PC's IP address:**
   ```powershell
   ipconfig
   ```
   Look for "IPv4 Address" (e.g., 192.168.1.10)

2. **Update the backend URL:**
   - Copy `frontend/.env.example` to `frontend/.env.mobile`
   - Edit `frontend/.env.mobile`:
     ```env
     VITE_API_URL=http://192.168.1.10:3001
     ```
     (Replace with YOUR IP address)

3. **Allow firewall access:**
   ```powershell
   # Windows Firewall - allow Node.js
   New-NetFirewallRule -DisplayName "Node.js Server" -Direction Inbound -Program "C:\Program Files\nodejs\node.exe" -Action Allow
   ```

4. **Build with mobile config:**
   ```bash
   cd frontend
   npm run build:mobile
   npx cap sync android
   ```

#### Option 2: Deploy Backend to Cloud

Deploy your backend to:
- **Heroku** (free tier available)
- **Railway** (easy deployment)
- **AWS EC2** (more control)
- **DigitalOcean** (simple droplets)
- **Render** (free tier)

Then update `.env.mobile`:
```env
VITE_API_URL=https://your-backend.herokuapp.com
```

---

## 📦 Files Created

I've created these files for you:

1. **`BUILD-ANDROID-APK.md`** - Complete documentation
2. **`build-android.sh`** - Automated build script (Git Bash)
3. **`build-android.ps1`** - Automated build script (PowerShell)
4. **`frontend/capacitor.config.ts`** - Capacitor configuration
5. **`frontend/.env.example`** - Environment variables template
6. **`frontend/.env.mobile`** - Mobile build configuration

### Updated Files:

- **`frontend/package.json`** - Added Capacitor scripts
- **`frontend/src/api.ts`** - Support for environment-based API URLs

---

##Commands Overview

```bash
# Install and setup
npm run cap:init          # Initialize Capacitor
npm run cap:add:android   # Add Android platform

# Build and sync
npm run build:mobile      # Build for mobile
npm run cap:sync          # Sync web assets to Android
npm run cap:build         # Build + sync in one command

# Open Android Studio
npm run cap:open          # Open project in Android Studio
```

---

## 📋 APK Distribution Options

### 1. Direct Distribution (Easiest)
- Share the APK file directly
- Users enable "Install from Unknown Sources"
- No cost, immediate distribution
- **Best for:** Testing, internal use, small groups

### 2. Google Play Store (Professional)
- Create Google Play Developer account ($25 one-time)
- Upload signed APK/Bundle
- Reach millions of users
- Automatic updates
- **Best for:** Public apps, large user base

### 3. Alternative App Stores
- Amazon Appstore
- Samsung Galaxy Store
- Huawei AppGallery
- **Best for:** Wider reach without Google Play

---

## 🔍 Testing the APK

### On Android Emulator:
```bash
cd frontend
npx cap open android
```
Then in Android Studio:
- Tools → AVD Manager
- Create/Start virtual device
- App will auto-install

### On Physical Device:
1. Enable Developer Options:
   - Settings → About Phone
   - Tap "Build Number" 7 times
2. Enable USB Debugging
3. Connect via USB
4. Install APK

---

## 🎯 Quick Reference - Complete Workflow

```bash
# 1. Get your PC IP address
ipconfig  # Windows
# Note your IPv4 (e.g., 192.168.1.10)

# 2. Update mobile environment
# Edit frontend/.env.mobile with your IP

# 3. Build APK
cd c:\Users\RBACH19\Vibecoding\shareit
.\build-android.ps1

# 4. Open Android Studio
cd frontend
npx cap open android

# 5. In Android Studio
# Build → Build APK(s) → Wait → Locate APK

# 6. APK Location
# frontend\android\app\build\outputs\apk\debug\app-debug.apk
```

---

## 🐛 Troubleshooting

### "npm run cap:sync" fails
```bash
cd frontend
npm install @capacitor/core @capacitor/cli @capacitor/android
```

### "SDK not found"
- Install Android Studio
- Set environment variable:
  ```powershell
  $env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
  ```

### App can't connect to backend
- Check firewall settings
- Verify PC and phone on same WiFi
- Test backend URL in phone browser first
- Check backend CORS settings allow your IP

### Build fails in Android Studio
- File → Sync Project with Gradle Files
- Build → Clean Project
- Build → Rebuild Project

---

## 📏 Expected APK Size

- **Debug APK:** ~15-20 MB
- **Release APK:** ~10-15 MB (optimized & signed)

---

## 🎓 Next Steps

1. **Run the build script** to set up Capacitor
2. **Configure backend URL** in `.env.mobile`
3. **Build APK** in Android Studio
4. **Test on device** or emulator
5. **Share or publish** your app!

---

## Need Help?

- **Full Documentation:** See `BUILD-ANDROID-APK.md`
- **Capacitor Docs:** https://capacitorjs.com/docs
- **Android Studio:** https://developer.android.com/studio/intro

---

**Ready to build? Run:**
```powershell
.\build-android.ps1
```

🎉 Good luck with your mobile app!
