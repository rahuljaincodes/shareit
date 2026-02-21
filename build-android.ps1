# Build Shareit Android APK
# Run this from the shareit root directory in PowerShell

Write-Host "=== Building Shareit Android APK ===" -ForegroundColor Cyan
Write-Host ""

# Check prerequisites
Write-Host "Step 1: Checking prerequisites..." -ForegroundColor Yellow

# Check Node.js
try {
    $nodeVersion = node --version
    Write-Host "✓ Node.js found: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js not found" -ForegroundColor Red
    exit 1
}

# Check Java
try {
    $javaVersion = java -version 2>&1 | Select-Object -First 1
    Write-Host "✓ Java found: $javaVersion" -ForegroundColor Green
} catch {
    Write-Host "⚠ Java JDK not found - required for Android build" -ForegroundColor Yellow
    Write-Host "  Download from: https://adoptium.net/" -ForegroundColor White
}

# Check Android SDK
$androidSdkPath = "$env:LOCALAPPDATA\Android\Sdk"
if (-not $env:ANDROID_HOME) {
    $env:ANDROID_HOME = $androidSdkPath
}

if (Test-Path $env:ANDROID_HOME) {
    Write-Host "✓ Android SDK found: $env:ANDROID_HOME" -ForegroundColor Green
} else {
    Write-Host "⚠ Android SDK not found" -ForegroundColor Yellow
    Write-Host "  Install Android Studio from: https://developer.android.com/studio" -ForegroundColor White
}

Write-Host ""
Write-Host "Step 2: Installing Capacitor dependencies..." -ForegroundColor Yellow
Set-Location frontend

# Install Capacitor if not already installed
$capacitorInstalled = npm list @capacitor/core 2>$null
if ($LASTEXITCODE -ne 0) {
    npm install @capacitor/core @capacitor/cli @capacitor/android
    if ($LASTEXITCODE -ne 0) {
        Write-Host "✗ Failed to install Capacitor" -ForegroundColor Red
        exit 1
    }
    Write-Host "✓ Capacitor installed" -ForegroundColor Green
} else {
    Write-Host "✓ Capacitor already installed" -ForegroundColor Green
}

Write-Host ""
Write-Host "Step 3: Building web app..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "✗ Web build failed" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Web build complete" -ForegroundColor Green

Write-Host ""
Write-Host "Step 4: Checking Capacitor configuration..." -ForegroundColor Yellow
if (-not (Test-Path "capacitor.config.ts") -and -not (Test-Path "capacitor.config.json")) {
    Write-Host "⚠ Capacitor not initialized. Initializing now..." -ForegroundColor Yellow
    npx cap init "Shareit" "com.shareit.app" --web-dir="dist"
    Write-Host "✓ Capacitor initialized" -ForegroundColor Green
} else {
    Write-Host "✓ Capacitor config found" -ForegroundColor Green
}

Write-Host ""
Write-Host "Step 5: Adding/Updating Android platform..." -ForegroundColor Yellow
if (-not (Test-Path "android")) {
    npx cap add android
    if ($LASTEXITCODE -ne 0) {
        Write-Host "✗ Failed to add Android platform" -ForegroundColor Red
        exit 1
    }
    Write-Host "✓ Android platform added" -ForegroundColor Green
} else {
    Write-Host "Android platform exists, syncing..." -ForegroundColor Yellow
    npx cap sync android
    if ($LASTEXITCODE -ne 0) {
        Write-Host "✗ Failed to sync Android platform" -ForegroundColor Red
        exit 1
    }
    Write-Host "✓ Android platform synced" -ForegroundColor Green
}

Write-Host ""
Write-Host "=== Setup Complete! ===" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps to build APK:" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Open Android Studio:" -ForegroundColor White
Write-Host "   npx cap open android" -ForegroundColor Gray
Write-Host ""
Write-Host "2. In Android Studio:" -ForegroundColor White
Write-Host "   - Wait for Gradle sync to complete" -ForegroundColor Gray
Write-Host "   - Build → Build Bundle(s) / APK(s) → Build APK(s)" -ForegroundColor Gray
Write-Host "   - Wait for build (3-5 minutes first time)" -ForegroundColor Gray
Write-Host "   - Click 'locate' to find your APK" -ForegroundColor Gray
Write-Host ""
Write-Host "3. APK Location:" -ForegroundColor White
Write-Host "   frontend\android\app\build\outputs\apk\debug\app-debug.apk" -ForegroundColor Gray
Write-Host ""
Write-Host "Note: Make sure your backend API URL is accessible from mobile devices!" -ForegroundColor Yellow
Write-Host "Edit frontend\src\api.ts to set your API URL (e.g., http://YOUR_IP:3001)" -ForegroundColor Yellow
Write-Host ""

$openStudio = Read-Host "Open Android Studio now? (y/n)"
if ($openStudio -eq 'y' -or $openStudio -eq 'Y') {
    npx cap open android
}
