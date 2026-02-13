# PowerShell script to start backend, frontend, and AI service
# Usage: .\start_backend_frontend.ps1

Write-Host "[*] Starting Backend, Frontend, and AI Service..." -ForegroundColor Cyan
Write-Host ""

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

$backendDir = Join-Path $scriptDir "backendodlo\backend"
$frontendDir = Join-Path $scriptDir "frontendodlo\frontend"
$aiServiceDir = Join-Path $scriptDir "backendodlo\backend\backend-ai"

# Load environment variables from .env file (if exists)
$envFile = Join-Path $aiServiceDir ".env"
if (Test-Path $envFile) {
    Write-Host "[*] Loading environment variables from .env..." -ForegroundColor Cyan
    Get-Content $envFile | ForEach-Object {
        if ($_ -match "^\s*([^#][^=]+)=(.*)$") {
            [System.Environment]::SetEnvironmentVariable($matches[1], $matches[2])
        }
    }
}

# Check directories
if (-not (Test-Path $backendDir)) {
    Write-Host "[ERROR] Backend directory not found: $backendDir" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path $frontendDir)) {
    Write-Host "[ERROR] Frontend directory not found: $frontendDir" -ForegroundColor Red
    exit 1
}

$aiServiceAvailable = Test-Path $aiServiceDir

# Install dependencies if missing
if (-not (Test-Path (Join-Path $backendDir "node_modules"))) {
    Write-Host "[*] Installing Backend dependencies..." -ForegroundColor Yellow
    Set-Location $backendDir
    npm install
    Set-Location $scriptDir
}

if (-not (Test-Path (Join-Path $frontendDir "node_modules"))) {
    Write-Host "[*] Installing Frontend dependencies..." -ForegroundColor Yellow
    Set-Location $frontendDir
    npm install
    Set-Location $scriptDir
}

# Start Backend
Write-Host "[*] Starting Backend Server..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendDir'; npm start"

Start-Sleep -Seconds 2

# Start Frontend
Write-Host "[*] Starting Frontend Server..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontendDir'; npm start"

# Start AI Service
if ($aiServiceAvailable) {
    Start-Sleep -Seconds 2
    Write-Host "[*] Starting AI Service..." -ForegroundColor Green

    $venvUvicorn = Join-Path $aiServiceDir "venv\Scripts\uvicorn.exe"

    if (Test-Path $venvUvicorn) {
        $aiCommand = "cd '$aiServiceDir'; uvicorn main:app --reload --port 8001"
        Start-Process powershell -ArgumentList "-NoExit", "-Command", $aiCommand
    } else {
        Write-Host "[WARNING] Virtual environment not found. Create it using:" -ForegroundColor Yellow
        Write-Host "   python -m venv venv" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "[SUCCESS] Services starting..." -ForegroundColor Green