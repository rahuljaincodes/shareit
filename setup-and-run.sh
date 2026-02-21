#!/bin/bash
# Shareit Setup and Run Script
# Run this in Git Bash: ./setup-and-run.sh

echo -e "\033[36m=== Shareit Setup Script ===\033[0m"
echo ""

# Step 1: Check if node/npm are available
echo -e "\033[33mStep 1: Checking if Node.js is accessible...\033[0m"
nodeFound=false
npmFound=false

if command -v node &> /dev/null; then
    nodeVer=$(node --version)
    echo -e "\033[32m✓ Node.js found: $nodeVer\033[0m"
    nodeFound=true
else
    echo -e "\033[31m✗ Node.js not found in PATH\033[0m"
fi

if command -v npm &> /dev/null; then
    npmVer=$(npm --version)
    echo -e "\033[32m✓ npm found: $npmVer\033[0m"
    npmFound=true
else
    echo -e "\033[31m✗ npm not found in PATH\033[0m"
fi

# If not found, search for Node.js installation
if [ "$nodeFound" = false ] || [ "$npmFound" = false ]; then
    echo ""
    echo -e "\033[33mSearching for Node.js installation...\033[0m"
    
    # Common Windows installation paths (converted to Git Bash format)
    searchPaths=(
        "/c/Program Files/nodejs"
        "/c/Program Files (x86)/nodejs"
        "/c/Program Files/nodejs/node_modules/npm/bin"
        "$LOCALAPPDATA/Programs/nodejs"
        "$HOME/AppData/Local/Programs/nodejs"
        "$HOME/AppData/Roaming/npm"
    )
    
    foundPath=""
    for path in "${searchPaths[@]}"; do
        if [ -f "$path/node.exe" ]; then
            foundPath="$path"
            echo -e "\033[32mFound Node.js at: $path\033[0m"
            break
        fi
    done
    
    if [ -z "$foundPath" ]; then
        echo ""
        echo -e "\033[31m=== NODE.JS NOT FOUND ===\033[0m"
        echo -e "\033[33mNode.js is not installed on this system.\033[0m"
        echo ""
        echo -e "\033[36mTo install Node.js:\033[0m"
        echo "1. Go to https://nodejs.org/"
        echo "2. Download the LTS (Long Term Support) version"
        echo "3. Run the installer (accept all defaults)"
        echo "4. Close and reopen Git Bash"
        echo "5. Run this script again"
        echo ""
        read -p "Press Enter to exit"
        exit 1
    fi
    
    # Add to PATH for current session
    echo -e "\033[33mAdding Node.js to PATH for this session...\033[0m"
    export PATH="$foundPath:$PATH"
    
    # Verify it works now
    if command -v node &> /dev/null; then
        nodeVer=$(node --version)
        echo -e "\033[32m✓ Node.js now accessible: $nodeVer\033[0m"
        nodeFound=true
    fi
    
    if command -v npm &> /dev/null; then
        npmVer=$(npm --version)
        echo -e "\033[32m✓ npm now accessible: $npmVer\033[0m"
        npmFound=true
    fi
    
    if [ "$nodeFound" = false ] || [ "$npmFound" = false ]; then
        echo -e "\033[31m✗ Still can't access Node.js. Please restart Git Bash.\033[0m"
        read -p "Press Enter to exit"
        exit 1
    fi
    
    echo ""
    echo -e "\033[33mNote: You may need to add Node.js to your permanent PATH.\033[0m"
    echo -e "\033[33mFor now, it's available for this session.\033[0m"
fi

echo ""
echo -e "\033[33mStep 2: Installing dependencies...\033[0m"

# Get script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Backend dependencies
echo ""
echo -e "\033[36mInstalling backend dependencies...\033[0m"
cd "$SCRIPT_DIR/backend"

# Check Node version
NODE_MAJOR=$(node --version | sed 's/v\([0-9]*\).*/\1/')

if [ ! -d "node_modules" ]; then
    # Try regular install first
    npm install
    
    if [ $? -ne 0 ]; then
        echo ""
        echo -e "\033[33m⚠ Regular npm install failed. Trying workaround...\033[0m"
        
        if [ "$NODE_MAJOR" -ge 23 ]; then
            echo -e "\033[33mNode v$NODE_MAJOR detected - may not have prebuilt binaries\033[0m"
            echo ""
            echo -e "\033[36mTrying to install with ignore-scripts...\033[0m"
            npm install --ignore-scripts
            
            if [ $? -eq 0 ]; then
                echo -e "\033[33m⚠ Installed with workaround - database may not work properly\033[0m"
                echo -e "\033[33m  For full functionality, see WINDOWS-BUILD-TOOLS.md\033[0m"
                echo ""
                echo -e "\033[36mRecommended: Downgrade to Node.js LTS (v20 or v22)\033[0m"
                echo "  Download from: https://nodejs.org/"
            else
                echo -e "\033[31m✗ Backend npm install failed\033[0m"
                echo ""
                echo -e "\033[36mSee WINDOWS-BUILD-TOOLS.md for solutions\033[0m"
                read -p "Press Enter to exit"
                exit 1
            fi
        else
            echo -e "\033[31m✗ Backend npm install failed\033[0m"
            read -p "Press Enter to exit"
            exit 1
        fi
    fi
else
    echo -e "\033[32m✓ Backend dependencies already installed\033[0m"
fi

# Frontend dependencies
echo ""
echo -e "\033[36mInstalling frontend dependencies...\033[0m"
cd "$SCRIPT_DIR/frontend"
if [ ! -d "node_modules" ]; then
    npm install
    if [ $? -ne 0 ]; then
        echo -e "\033[31m✗ Frontend npm install failed\033[0m"
        read -p "Press Enter to exit"
        exit 1
    fi
else
    echo -e "\033[32m✓ Frontend dependencies already installed\033[0m"
fi

echo ""
echo -e "\033[32m=== Setup Complete! ===\033[0m"
echo ""
echo -e "\033[36mTo start the application, you need TWO terminal windows:\033[0m"
echo ""
echo -e "\033[33mTerminal 1 (Backend):\033[0m"
echo "  cd $SCRIPT_DIR/backend"
echo "  npm run dev"
echo ""
echo -e "\033[33mTerminal 2 (Frontend):\033[0m"
echo "  cd $SCRIPT_DIR/frontend"
echo "  npm run dev"
echo ""
echo -e "\033[32mThen open: http://localhost:5173\033[0m"
echo ""
echo -e "\033[36mWould you like to start the backend now? (Frontend must be started separately)\033[0m"
read -p "Start backend? (y/n): " start

if [ "$start" = "y" ] || [ "$start" = "Y" ]; then
    echo ""
    echo -e "\033[32mStarting backend server...\033[0m"
    echo -e "\033[33mOpen another Git Bash window and run:\033[0m"
    echo "  cd $SCRIPT_DIR/frontend"
    echo "  npm run dev"
    echo ""
    cd "$SCRIPT_DIR/backend"
    npm run dev
fi
