#!/bin/bash
# Fix better-sqlite3 installation issue

echo -e "\033[36m=== Fixing better-sqlite3 Installation ===\033[0m"
echo ""

# Find Node.js first
if ! command -v node &> /dev/null; then
    searchPaths=(
        "/c/Program Files/nodejs"
        "/c/Program Files (x86)/nodejs"
        "$HOME/AppData/Local/Programs/nodejs"
        "$HOME/AppData/Roaming/npm"
    )
    
    for path in "${searchPaths[@]}"; do
        if [ -f "$path/node.exe" ]; then
            export PATH="$path:$PATH"
            break
        fi
    done
fi

NODE_VERSION=$(node --version 2>/dev/null)
echo "Current Node.js version: $NODE_VERSION"
echo ""

# Check if Node version is > 22 (too new)
NODE_MAJOR=$(echo $NODE_VERSION | sed 's/v\([0-9]*\).*/\1/')

if [ "$NODE_MAJOR" -ge 23 ]; then
    echo -e "\033[33m⚠ Node.js v$NODE_MAJOR is very new and may not have prebuilt binaries.\033[0m"
    echo ""
    echo -e "\033[36mRecommended solutions:\033[0m"
    echo ""
    echo -e "\033[33m1. Install Windows Build Tools (requires Admin):\033[0m"
    echo "   npm install -g windows-build-tools"
    echo ""
    echo -e "\033[33m2. Install Visual Studio Build Tools:\033[0m"
    echo "   Download from: https://visualstudio.microsoft.com/downloads/"
    echo "   Select 'Desktop development with C++' workload"
    echo ""
    echo -e "\033[33m3. Use Node.js LTS (v20 or v22) instead:\033[0m"
    echo "   Download from: https://nodejs.org/"
    echo "   Install the LTS version"
    echo ""
    echo -e "\033[36mTrying alternative: Install just for backend folder...\033[0m"
fi

# Try to install with ignore-scripts flag for now
echo ""
echo -e "\033[36mAttempting to install backend dependencies with workaround...\033[0m"

cd backend

# Method 1: Try to use ignore-scripts and reinstall better-sqlite3 separately
echo "Trying method 1: Install without build scripts..."
npm install --ignore-scripts

if [ $? -eq 0 ]; then
    echo -e "\033[32m✓ Basic dependencies installed\033[0m"
    echo ""
    echo -e "\033[33mNote: better-sqlite3 may not work without proper build tools.\033[0m"
    echo -e "\033[33mIf you get database errors, please install Windows Build Tools.\033[0m"
    echo ""
    echo -e "\033[36mStarting backend anyway (it may work or may need build tools)...\033[0m"
    echo ""
    echo -e "\033[36mPress Ctrl+C if you want to install build tools first.\033[0m"
    read -p "Press Enter to start backend server..."
    npm run dev
else
    echo -e "\033[31m✗ Installation failed\033[0m"
    echo ""
    echo -e "\033[33mPlease install Windows Build Tools:\033[0m"
    echo "  1. Open PowerShell as Administrator"
    echo "  2. Run: npm install -g windows-build-tools"
    echo "  3. Wait for installation to complete (may take 10-30 minutes)"
    echo "  4. Close and reopen Git Bash"
    echo "  5. Run: ./setup-and-run.sh"
fi
