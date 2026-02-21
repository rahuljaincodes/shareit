# Shareit Setup and Run Script
# Run this in PowerShell: .\setup-and-run.ps1

Write-Host "=== Shareit Setup Script ===" -ForegroundColor Cyan
Write-Host ""

# Step 1: Check if node/npm are in PATH
Write-Host "Step 1: Checking if Node.js is accessible..." -ForegroundColor Yellow
$nodeFound = $false
$npmFound = $false

try {
    $nodeVer = node --version 2>$null
    if ($nodeVer) {
        Write-Host "✓ Node.js found: $nodeVer" -ForegroundColor Green
        $nodeFound = $true
    }
} catch {}

try {
    $npmVer = npm --version 2>$null
    if ($npmVer) {
        Write-Host "✓ npm found: $npmVer" -ForegroundColor Green
        $npmFound = $true
    }
} catch {}

# Step 2: If not found, search for node.exe
if (-not $nodeFound) {
    Write-Host "✗ Node.js not in PATH. Searching for installation..." -ForegroundColor Red
    Write-Host ""
    
    $searchPaths = @(
        "$env:ProgramFiles\nodejs",
        "$env:ProgramFiles(x86)\nodejs",
        "C:\Program Files\nodejs",
        "C:\Program Files (x86)\nodejs",
        "$env:LOCALAPPDATA\Programs\nodejs",
        "$env:APPDATA\npm",
        "$env:USERPROFILE\.nvm"
    )
    
    $foundPaths = @()
    foreach ($path in $searchPaths) {
        if (Test-Path "$path\node.exe") {
            $foundPaths += $path
            Write-Host "Found: $path\node.exe" -ForegroundColor Green
        }
    }
    
    if ($foundPaths.Count -eq 0) {
        Write-Host ""
        Write-Host "=== NODE.JS NOT FOUND ===" -ForegroundColor Red
        Write-Host "Node.js is not installed on this system." -ForegroundColor Yellow
        Write-Host ""
        Write-Host "To install Node.js:" -ForegroundColor Cyan
        Write-Host "1. Go to https://nodejs.org/"
        Write-Host "2. Download the LTS (Long Term Support) version"
        Write-Host "3. Run the installer (accept all defaults)"
        Write-Host "4. Close and reopen PowerShell"
        Write-Host "5. Run this script again"
        Write-Host ""
        Read-Host "Press Enter to exit"
        exit 1
    }
    
    # Found node.exe, add to PATH
    $nodePath = $foundPaths[0]
    Write-Host ""
    Write-Host "Adding $nodePath to PATH..." -ForegroundColor Yellow
    
    # Add to current session
    $env:PATH = "$nodePath;$env:PATH"
    
    # Add to user PATH permanently
    $userPath = [Environment]::GetEnvironmentVariable("Path", "User")
    if ($userPath -notlike "*$nodePath*") {
        [Environment]::SetEnvironmentVariable("Path", "$userPath;$nodePath", "User")
        Write-Host "✓ Added to user PATH (permanent)" -ForegroundColor Green
    }
    
    # Verify
    try {
        $nodeVer = node --version 2>$null
        if ($nodeVer) {
            Write-Host "✓ Node.js now accessible: $nodeVer" -ForegroundColor Green
            $nodeFound = $true
        }
    } catch {
        Write-Host "✗ Still can't access node. Try closing and reopening PowerShell." -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
}

Write-Host ""
Write-Host "Step 2: Installing dependencies..." -ForegroundColor Yellow

# Backend dependencies
Write-Host ""
Write-Host "Installing backend dependencies..." -ForegroundColor Cyan
Set-Location "$PSScriptRoot\backend"
if (-not (Test-Path "node_modules")) {
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "✗ Backend npm install failed" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
} else {
    Write-Host "✓ Backend dependencies already installed" -ForegroundColor Green
}

# Frontend dependencies
Write-Host ""
Write-Host "Installing frontend dependencies..." -ForegroundColor Cyan
Set-Location "$PSScriptRoot\frontend"
if (-not (Test-Path "node_modules")) {
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "✗ Frontend npm install failed" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
} else {
    Write-Host "✓ Frontend dependencies already installed" -ForegroundColor Green
}

Write-Host ""
Write-Host "=== Setup Complete! ===" -ForegroundColor Green
Write-Host ""
Write-Host "To start the application, you need TWO terminal windows:" -ForegroundColor Cyan
Write-Host ""
Write-Host "Terminal 1 (Backend):" -ForegroundColor Yellow
Write-Host "  cd $PSScriptRoot\backend"
Write-Host "  npm run dev"
Write-Host ""
Write-Host "Terminal 2 (Frontend):" -ForegroundColor Yellow
Write-Host "  cd $PSScriptRoot\frontend"
Write-Host "  npm run dev"
Write-Host ""
Write-Host "Then open: http://localhost:5173" -ForegroundColor Green
Write-Host ""
Write-Host "Would you like to start the backend now? (Frontend must be started separately)" -ForegroundColor Cyan
$start = Read-Host "Start backend? (y/n)"

if ($start -eq 'y' -or $start -eq 'Y') {
    Write-Host ""
    Write-Host "Starting backend server..." -ForegroundColor Green
    Write-Host "Open another PowerShell window and run:" -ForegroundColor Yellow
    Write-Host "  cd $PSScriptRoot\frontend"
    Write-Host "  npm run dev"
    Write-Host ""
    Set-Location "$PSScriptRoot\backend"
    npm run dev
}
