# Building Shareit Android APK

This guide explains how to build an Android APK from the Shareit web app using Capacitor.

## Current Status: PWA Available

The app already works as a **Progressive Web App (PWA)**. Users can:
- Open http://localhost:5173 (or your deployed URL) in Chrome/Android
- Tap "Add to Home Screen" 
- Use it like a native app (with offline support!)

## Building a True Android APK

To create a downloadable APK file, follow these steps:

### Prerequisites

1. **Android Studio** - Download from https://developer.android.com/studio
   - Install with Android SDK
   - Accept SDK licenses

2. **Java JDK** - Version 17 or higher
   - Download from https://adoptium.net/

3. **Node.js** - Already installed ✓

---

## Setup Instructions

### Step 1: Install Capacitor

```bash
cd frontend

# Install Capacitor
npm install @capacitor/core @capacitor/cli
npm install @capacitor/android

# Initialize Capacitor
npx cap init
```

When prompted:
- **App name:** Shareit
- **App package ID:** com.shareit.app (or your domain in reverse)
- **WebDir:** dist

### Step 2: Create Capacitor Config

Create `frontend/capacitor.config.ts`:

```typescript
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.shareit.app',
  appName: 'Shareit',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    // For development, point to your backend
    // url: 'http://10.0.2.2:3001', // Android emulator
    // cleartext: true
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: "#0f172a",
      showSpinner: false,
    }
  }
};

export default config;
```

### Step 3: Build the Web App

```bash
cd frontend
npm run build
```

### Step 4: Add Android Platform

```bash
npx cap add android
```

### Step 5: Copy Web Assets to Android

```bash
npx cap sync android
```

### Step 6: Open in Android Studio

```bash
npx cap open android
```

This opens Android Studio with your project.

### Step 7: Build APK in Android Studio

1. In Android Studio: **Build** → **Build Bundle(s) / APK(s)** → **Build APK(s)**
2. Wait for build to complete (3-5 minutes first time)
3. Click "locate" in the notification to find your APK
4. APK location: `frontend/android/app/build/outputs/apk/debug/app-debug.apk`

### Step 8: Sign APK (Optional - for Production)

For a release APK that can be distributed:

1. Generate keystore:
```bash
keytool -genkey -v -keystore shareit-release.keystore -alias shareit -keyalg RSA -keysize 2048 -validity 10000
```

2. In Android Studio: **Build** → **Generate Signed Bundle/APK**
3. Select **APK**, choose your keystore, enter passwords
4. Select **release** build variant
5. APK location: `frontend/android/app/build/outputs/apk/release/app-release.apk`

---

## Quick Build Script

I'll create automated scripts for you:

**For PowerShell:**
```powershell
.\build-android.ps1
```

**For Git Bash:**
```bash
./build-android.sh
```

---

## Important Notes

### Backend Server Configuration

**Issue:** The Android app needs to connect to your backend server.

**Solutions:**

1. **For Testing (Local Network):**
   - Find your PC's IP: `ipconfig` (look for IPv4)
   - Use IP in API calls: `http://192.168.1.x:3001`
   - Make sure firewall allows connections

2. **For Production:**
   - Deploy backend to a server (Heroku, AWS, DigitalOcean)
   - Update API URL in frontend to use production server
   - Example: `https://api.shareit.com`

3. **Modify frontend/src/api.ts:**
```typescript
const API_BASE_URL = process.env.VITE_API_URL || 'http://YOUR_PC_IP:3001';
```

---

## Testing the APK

### On Emulator:
1. In Android Studio: **Tools** → **AVD Manager**
2. Create/Start a virtual device
3. Drag APK onto emulator to install

### On Physical Device:
1. Enable **Developer Options** on your phone:
   - Go to Settings → About Phone
   - Tap "Build Number" 7 times
2. Enable **USB Debugging** in Developer Options
3. Connect phone via USB
4. Transfer APK and install
5. You may need to allow "Install from Unknown Sources"

---

## Distribution

Once you have the signed release APK:

1. **Direct Distribution:**
   - Share APK file directly
   - Users install manually

2. **Google Play Store:**
   - Create Google Play Developer account ($25 one-time)
   - Upload APK/Bundle
   - Fill app information
   - Submit for review

3. **Alternative Stores:**
   - Amazon Appstore
   - Samsung Galaxy Store
   - F-Droid (if open source)

---

## File Sizes

- Debug APK: ~15-20 MB
- Release APK: ~10-15 MB (optimized)

---

## Troubleshooting

### "SDK not found"
- Install Android Studio
- Set ANDROID_HOME environment variable
- Path: `C:\Users\YourName\AppData\Local\Android\Sdk`

### "Build failed"
- Open Android Studio
- File → Sync Project with Gradle Files
- View build errors in Build panel

### "App crashes on startup"
- Check Android Logcat in Android Studio
- Verify backend URL is accessible
- Check CORS settings on backend

---

Would you like me to create the automated build scripts now?
