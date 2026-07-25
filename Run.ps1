# ============================================================
#  AI Citizen Assistant — Quick Start Script
#  Usage: just type  .\Run.ps1  in the project root
# ============================================================

$ProjectRoot = $PSScriptRoot

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "   AI Citizen Assistant — Starting Up   " -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# ── Backend ─────────────────────────────────────────────────
Write-Host "[1/2] Starting Backend (FastAPI)..." -ForegroundColor Yellow

$BackendDir  = Join-Path $ProjectRoot "backend"
$PythonExe   = Join-Path $BackendDir ".venv\Scripts\python.exe"

if (-not (Test-Path $PythonExe)) {
    Write-Host "      Virtual-env not found at $PythonExe" -ForegroundColor Red
    Write-Host "      Run:  cd backend && python -m venv .venv && .venv\Scripts\pip install -r requirements.txt" -ForegroundColor Red
    exit 1
}

$BackendProc = Start-Process -FilePath $PythonExe `
    -ArgumentList "-m", "uvicorn", "app.main:app", "--reload", "--host", "0.0.0.0", "--port", "8000" `
    -WorkingDirectory $BackendDir `
    -PassThru `
    -NoNewWindow:$false

Write-Host "      Backend PID: $($BackendProc.Id)  → http://localhost:8000" -ForegroundColor Green

# ── Wait for backend to be ready ────────────────────────────
Write-Host "      Waiting for backend to be ready..." -ForegroundColor DarkYellow
$maxWait = 30  # seconds
$waited = 0
do {
    Start-Sleep -Seconds 1
    $waited++
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:8000/api/health" -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
        if ($response.StatusCode -eq 200) { break }
    } catch { }
} while ($waited -lt $maxWait)

if ($waited -ge $maxWait) {
    Write-Host "      WARNING: Backend did not respond after ${maxWait}s. Starting frontend anyway." -ForegroundColor Red
} else {
    Write-Host "      Backend ready after ${waited}s!" -ForegroundColor Green
}

# ── Frontend ────────────────────────────────────────────────
Write-Host "[2/2] Starting Frontend (Vite)..." -ForegroundColor Yellow

$FrontendDir = Join-Path $ProjectRoot "frontend"

$FrontendProc = Start-Process -FilePath "cmd.exe" `
    -ArgumentList "/c", "npm run dev" `
    -WorkingDirectory $FrontendDir `
    -PassThru `
    -NoNewWindow:$false

Write-Host "      Frontend PID: $($FrontendProc.Id)  → http://localhost:5173" -ForegroundColor Green

Write-Host ""
Write-Host "  Both servers are running in separate windows." -ForegroundColor Cyan
Write-Host "  Press ENTER here to shut everything down cleanly." -ForegroundColor Cyan
Write-Host ""

Read-Host | Out-Null

# ── Cleanup ──────────────────────────────────────────────────
Write-Host "Stopping servers..." -ForegroundColor Yellow

if (-not $BackendProc.HasExited)  { Stop-Process -Id $BackendProc.Id  -Force -ErrorAction SilentlyContinue }
if (-not $FrontendProc.HasExited) { Stop-Process -Id $FrontendProc.Id -Force -ErrorAction SilentlyContinue }

Write-Host "All stopped. Goodbye!" -ForegroundColor Cyan
Write-Host ""
