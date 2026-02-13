# PowerShell script to start AI Service (Secure Version)
# Usage: .\start_ai_service.ps1

Write-Host "[*] Starting AI Service..." -ForegroundColor Green
Write-Host "[*] Service will run on: http://localhost:8001" -ForegroundColor Cyan
Write-Host ""

# Get script directory
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

# Load environment variables from .env (if exists)
$envFile = Join-Path $scriptDir ".env"

if (Test-Path $envFile) {
    Write-Host "[*] Loading environment variables from .env..." -ForegroundColor Cyan
    Get-Content $envFile | ForEach-Object {
        if ($_ -match "^\s*([^#][^=]+)=(.*)$") {
            [System.Environment]::SetEnvironmentVariable($matches[1], $matches[2])
        }
    }
} else {
    Write-Host "[WARNING] .env file not found!" -ForegroundColor Yellow
    Write-Host "Create a .env file with your OPENAI_API_KEY." -ForegroundColor Yellow
}

# Check if API key exists
if (-not $env:OPENAI_API_KEY) {
    Write-Host "[ERROR] OPENAI_API_KEY not set!" -ForegroundColor Red
    Write-Host "Add it to your .env file like this:" -ForegroundColor Yellow
    Write-Host "OPENAI_API_KEY=your_real_key_here" -ForegroundColor White
    exit 1
}

$venvUvicorn = Join-Path $scriptDir "venv\Scripts\uvicorn.exe"
$venvActivate = Join-Path $scriptDir "venv\Scripts\Activate.ps1"

if (Test-Path $venvUvicorn) {
    Write-Host "[*] Using uvicorn from virtual environment..." -ForegroundColor Green
    & $venvUvicorn main:app --reload --port 8001
}
elseif (Test-Path $venvActivate) {
    Write-Host "[*] Activating virtual environment..." -ForegroundColor Green
    & $venvActivate
    uvicorn main:app --reload --port 8001
}
else {
    Write-Host "[ERROR] Virtual environment not found!" -ForegroundColor Red
    Write-Host "Run: python -m venv venv" -ForegroundColor Yellow
    Write-Host "Then: .\venv\Scripts\pip.exe install -r requirements.txt" -ForegroundColor Yellow
    exit 1
}