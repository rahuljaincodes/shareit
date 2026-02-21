#!/bin/bash
# Start Frontend Server

echo -e "\033[36mStarting Shareit Frontend...\033[0m"

# Check if npm is available
if ! command -v npm &> /dev/null; then
    echo ""
    echo -e "\033[33mNode.js not in PATH. Searching...\033[0m"
    
    # Search for Node.js
    searchPaths=(
        "/c/Program Files/nodejs"
        "/c/Program Files (x86)/nodejs"
        "$HOME/AppData/Local/Programs/nodejs"
        "$HOME/AppData/Roaming/npm"
    )
    
    foundPath=""
    for path in "${searchPaths[@]}"; do
        if [ -f "$path/node.exe" ]; then
            foundPath="$path"
            export PATH="$foundPath:$PATH"
            echo -e "\033[32mFound and added Node.js to PATH\033[0m"
            break
        fi
    done
    
    if [ -z "$foundPath" ] || ! command -v npm &> /dev/null; then
        echo ""
        echo -e "\033[31mERROR: npm is not recognized\033[0m"
        echo -e "\033[33mNode.js is not in your PATH.\033[0m"
        echo ""
        echo -e "\033[36mPlease run the setup script first:\033[0m"
        echo "  ./setup-and-run.sh"
        echo ""
        echo -e "\033[33mOr install Node.js from https://nodejs.org/\033[0m"
        echo ""
        read -p "Press Enter to exit"
        exit 1
    fi
fi

# Get script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Detect if we're in the frontend folder or root
if [ -f "./src/main.tsx" ]; then
    # Already in frontend folder
    frontendPath="$(pwd)"
elif [ -f "./frontend/src/main.tsx" ]; then
    # In root folder
    frontendPath="$(pwd)/frontend"
elif [ -f "$SCRIPT_DIR/frontend/src/main.tsx" ]; then
    # Use script location
    frontendPath="$SCRIPT_DIR/frontend"
else
    echo -e "\033[31mError: Cannot find frontend folder. Run from shareit root directory.\033[0m"
    exit 1
fi

cd "$frontendPath"

if [ ! -d "node_modules" ]; then
    echo -e "\033[33mInstalling dependencies...\033[0m"
    npm install
fi

echo ""
echo -e "\033[32mFrontend running on http://localhost:5173\033[0m"
echo -e "\033[33mPress Ctrl+C to stop\033[0m"
echo ""

npm run dev
