# Start Frontend Server
Write-Host "Starting Shareit Frontend..." -ForegroundColor Cyan

# Check if npm is available
$npmAvailable = $false
try {
    $null = npm --version 2>&1
    $npmAvailable = $true
} catch {}

if (-not $npmAvailable) {
    Write-Host ""
    Write-Host "ERROR: npm is not recognized" -ForegroundColor Red
    Write-Host "Node.js is not in your PATH." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Please run the setup script first:" -ForegroundColor Cyan
    Write-Host "  .\setup-and-run.ps1" -ForegroundColor White
    Write-Host ""
    Write-Host "Or manually add Node.js to PATH and reopen PowerShell." -ForegroundColor Yellow
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

# Detect if we're in the frontend folder or root
if (Test-Path ".\src\main.tsx") {
    # Already in frontend folder
    $frontendPath = Get-Location
} elseif (Test-Path ".\frontend\src\main.tsx") {
    # In root folder
    $frontendPath = Join-Path (Get-Location) "frontend"
} elseif (Test-Path "$PSScriptRoot\frontend\src\main.tsx") {
    # Use script location
    $frontendPath = Join-Path $PSScriptRoot "frontend"
} else {
    Write-Host "Error: Cannot find frontend folder. Run from shareit root directory." -ForegroundColor Red
    exit 1
}

Set-Location $frontendPath

if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    npm install
}

Write-Host ""
Write-Host "Frontend running on http://localhost:5173" -ForegroundColor Green
Write-Host "Press Ctrl+C to stop" -ForegroundColor Yellow
Write-Host ""

npm run dev
