# Start Backend Server
Write-Host "Starting Shareit Backend Server..." -ForegroundColor Cyan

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

# Detect if we're in the backend folder or root
if (Test-Path ".\src\index.js") {
    # Already in backend folder
    $backendPath = Get-Location
} elseif (Test-Path ".\backend\src\index.js") {
    # In root folder
    $backendPath = Join-Path (Get-Location) "backend"
} elseif (Test-Path "$PSScriptRoot\backend\src\index.js") {
    # Use script location
    $backendPath = Join-Path $PSScriptRoot "backend"
} else {
    Write-Host "Error: Cannot find backend folder. Run from shareit root directory." -ForegroundColor Red
    exit 1
}

Set-Location $backendPath

if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    npm install
}

Write-Host ""
Write-Host "Backend running on http://localhost:3001" -ForegroundColor Green
Write-Host "Press Ctrl+C to stop" -ForegroundColor Yellow
Write-Host ""

npm run dev
