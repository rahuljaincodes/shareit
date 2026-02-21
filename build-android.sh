#!/bin/bash
# Build Shareit Android APK
# Run this from the shareit root directory

echo -e "\033[36m=== Building Shareit Android APK ===\033[0m"
echo ""

# Add Node.js to PATH if needed
if ! command -v node &> /dev/null; then
    export PATH="/c/Program Files/nodejs:$PATH"
fi

# Check prerequisites
echo "Step 1: Checking prerequisites..."

if ! command -v node &> /dev/null; then
    echo -e "\033[31m✗ Node.js not found\033[0m"
    exit 1
fi
echo -e "\033[32m✓ Node.js found: $(node --version)\033[0m"

if ! command -v java &> /dev/null; then
    echo -e "\033[33m⚠ Java JDK not found - required for Android build\033[0m"
    echo "  Download from: https://adoptium.net/"
else
    echo -e "\033[32m✓ Java found: $(java -version 2>&1 | head -n 1)\033[0m"
fi

# Check if Android Studio / SDK is installed
if [ ! -d "$HOME/AppData/Local/Android/Sdk" ] && [ ! -d "$ANDROID_HOME" ]; then
    echo -e "\033[33m⚠ Android SDK not found\033[0m"
    echo "  Install Android Studio from: https://developer.android.com/studio"
else
    echo -e "\033[32m✓ Android SDK found\033[0m"
fi

echo ""
echo "Step 2: Installing Capacitor dependencies..."
cd frontend

# Install Capacitor if not already installed
if ! npm list @capacitor/core &> /dev/null; then
    npm install @capacitor/core @capacitor/cli @capacitor/android
    if [ $? -ne 0 ]; then
        echo -e "\033[31m✗ Failed to install Capacitor\033[0m"
        exit 1
    fi
    echo -e "\033[32m✓ Capacitor installed\033[0m"
else
    echo -e "\033[32m✓ Capacitor already installed\033[0m"
fi

echo ""
echo "Step 3: Building web app..."
npm run build
if [ $? -ne 0 ]; then
    echo -e "\033[31m✗ Web build failed\033[0m"
    exit 1
fi
echo -e "\033[32m✓ Web build complete\033[0m"

echo ""
echo "Step 4: Checking Capacitor configuration..."
if [ ! -f "capacitor.config.ts" ] && [ ! -f "capacitor.config.json" ]; then
    echo -e "\033[33m⚠ Capacitor not initialized. Initializing now...\033[0m"
    npx cap init "Shareit" "com.shareit.app" --web-dir="dist"
    echo -e "\033[32m✓ Capacitor initialized\033[0m"
else
    echo -e "\033[32m✓ Capacitor config found\033[0m"
fi

echo ""
echo "Step 5: Adding/Updating Android platform..."
if [ ! -d "android" ]; then
    npx cap add android
    if [ $? -ne 0 ]; then
        echo -e "\033[31m✗ Failed to add Android platform\033[0m"
        exit 1
    fi
    echo -e "\033[32m✓ Android platform added\033[0m"
else
    echo -e "\033[33mAndroid platform exists, syncing...\033[0m"
    npx cap sync android
    if [ $? -ne 0 ]; then
        echo -e "\033[31m✗ Failed to sync Android platform\033[0m"
        exit 1
    fi
    echo -e "\033[32m✓ Android platform synced\033[0m"
fi

echo ""
echo -e "\033[32m=== Setup Complete! ===\033[0m"
echo ""
echo -e "\033[36mNext steps to build APK:\033[0m"
echo ""
echo "1. Open Android Studio:"
echo "   npx cap open android"
echo ""
echo "2. In Android Studio:"
echo "   - Wait for Gradle sync to complete"
echo "   - Build → Build Bundle(s) / APK(s) → Build APK(s)"
echo "   - Wait for build (3-5 minutes first time)"
echo "   - Click 'locate' to find your APK"
echo ""
echo "3. APK Location:"
echo "   frontend/android/app/build/outputs/apk/debug/app-debug.apk"
echo ""
echo -e "\033[33mNote: Make sure your backend API URL is accessible from mobile devices!\033[0m"
echo "Edit frontend/src/api.ts to set your API URL (e.g., http://YOUR_IP:3001)"
echo ""
