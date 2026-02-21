#!/bin/bash
# Check Node.js version and location

echo "=== Checking Node.js in Git Bash ==="
echo ""

echo "1. Checking if 'node' command is available:"
if command -v node &> /dev/null; then
    NODE_PATH=$(which node)
    NODE_VERSION=$(node --version)
    echo "   ✓ Found: $NODE_PATH"
    echo "   ✓ Version: $NODE_VERSION"
else
    echo "   ✗ 'node' command not found in PATH"
fi

echo ""
echo "2. Searching for node.exe in common locations:"
searchPaths=(
    "/c/Program Files/nodejs"
    "/c/Program Files (x86)/nodejs"
    "$HOME/AppData/Local/Programs/nodejs"
    "$APPDATA/npm"
)

found=false
for path in "${searchPaths[@]}"; do
    if [ -f "$path/node.exe" ]; then
        echo "   ✓ Found: $path/node.exe"
        VERSION=$("$path/node.exe" --version 2>/dev/null)
        echo "     Version: $VERSION"
        found=true
    fi
done

if [ "$found" = false ]; then
    echo "   ✗ No node.exe found in standard locations"
    echo ""
    echo "Node.js may not be installed. Download from:"
    echo "https://nodejs.org/"
fi

echo ""
echo "Current PATH:"
echo "$PATH"
