# Fixing better-sqlite3 Build Error on Windows

## Problem
The `better-sqlite3` package requires native compilation on Windows, but your Node.js version (v24) doesn't have prebuilt binaries available yet, and you don't have Visual Studio Build Tools installed.

## Solutions (Choose ONE)

### Option 1: Install Windows Build Tools (Easiest)
1. **Open PowerShell as Administrator**
   - Press Windows key
   - Type "PowerShell"
   - Right-click "Windows PowerShell"
   - Select "Run as administrator"

2. **Run this command:**
   ```powershell
   npm install -g windows-build-tools
   ```

3. **Wait for installation** (10-30 minutes)
   - This installs Python and Visual Studio Build Tools automatically

4. **Close and reopen Git Bash**, then run:
   ```bash
   cd c:/Users/RBACH19/Vibecoding/shareit
   ./setup-and-run.sh
   ```

---

### Option 2: Downgrade to Node.js LTS (Recommended)
1. **Uninstall current Node.js**
   - Go to Windows Settings > Apps
   - Find "Node.js" and uninstall

2. **Download Node.js LTS**
   - Go to https://nodejs.org/
   - Download the **LTS version** (v20.x or v22.x)
   - These have prebuilt binaries for better-sqlite3

3. **Install and restart**
   - Run the installer
   - Accept all defaults
   - Close and reopen Git Bash

4. **Run setup again:**
   ```bash
   cd c:/Users/RBACH19/Vibecoding/shareit
   ./setup-and-run.sh
   ```

---

### Option 3: Install Visual Studio Build Tools Manually
1. **Download Visual Studio Build Tools**
   - Go to: https://visualstudio.microsoft.com/downloads/
   - Scroll to "Tools for Visual Studio"
   - Download "Build Tools for Visual Studio 2022"

2. **Run installer and select:**
   - ✅ "Desktop development with C++"
   - Install (requires ~6GB disk space)

3. **Restart your computer**

4. **Run setup again:**
   ```bash
   cd c:/Users/RBACH19/Vibecoding/shareit
   ./setup-and-run.sh
   ```

---

## Quick Test (Try First)
Try running with ignored scripts (database might not work):
```bash
cd c:/Users/RBACH19/Vibecoding/shareit
./fix-sqlite.sh
```

---

## Which Option to Choose?
- **Just want it to work?** → **Option 2** (Downgrade to Node LTS)
- **Want to keep Node v24?** → **Option 1** (Install build tools)
- **Already have VS installed?** → **Option 3** (Add C++ workload)
