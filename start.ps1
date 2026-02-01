# ╔═══════════════════════════════════════════════════════════════════════════════╗
# ║  C.U.T.E - Council-based Unified Thinking Engine                              ║
# ║  Start Script for PowerShell                                                  ║
# ║  Created by: Mustafa Kemal Çıngıl                                            ║
# ╚═══════════════════════════════════════════════════════════════════════════════╝

$Host.UI.RawUI.WindowTitle = "C.U.T.E Launcher"

Write-Host ""
Write-Host "   ██████╗██╗   ██╗████████╗███████╗" -ForegroundColor Yellow
Write-Host "  ██╔════╝██║   ██║╚══██╔══╝██╔════╝" -ForegroundColor Yellow
Write-Host "  ██║     ██║   ██║   ██║   █████╗  " -ForegroundColor Yellow
Write-Host "  ██║     ██║   ██║   ██║   ██╔══╝  " -ForegroundColor Yellow
Write-Host "  ╚██████╗╚██████╔╝   ██║   ███████╗" -ForegroundColor Yellow
Write-Host "   ╚═════╝ ╚═════╝    ╚═╝   ╚══════╝" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Council-based Unified Thinking Engine" -ForegroundColor Cyan
Write-Host "  by Mustafa Kemal Cingil" -ForegroundColor White
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host ""

# Check .env
if (-not (Test-Path ".env")) {
    Write-Host "[WARNING] " -ForegroundColor Yellow -NoNewline
    Write-Host ".env file not found! Copying from .env.example..."
    Copy-Item ".env.example" ".env"
    Write-Host "[INFO] " -ForegroundColor Green -NoNewline
    Write-Host "Please edit .env file with your API keys!"
    Write-Host ""
}

# Start Backend
Write-Host "[1/4] " -ForegroundColor Blue -NoNewline
Write-Host "Starting Backend API Server (Port 4000)..."
Start-Process -FilePath "cmd" -ArgumentList "/k", "title C.U.T.E Backend && npm run dev" -WorkingDirectory $PSScriptRoot

# Wait
Write-Host "[2/4] " -ForegroundColor Blue -NoNewline
Write-Host "Waiting for backend to initialize..."
Start-Sleep -Seconds 3

# Start Web
Write-Host "[3/4] " -ForegroundColor Blue -NoNewline
Write-Host "Starting Web Dev Server (Port 3000)..."
Start-Process -FilePath "cmd" -ArgumentList "/k", "title C.U.T.E Web && npm run dev" -WorkingDirectory "$PSScriptRoot\web"

Write-Host "[4/4] " -ForegroundColor Blue -NoNewline
Write-Host "Done!" -ForegroundColor Green
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host ""
Write-Host "  Frontend: " -ForegroundColor Cyan -NoNewline
Write-Host "http://localhost:3000" -ForegroundColor White
Write-Host "  Backend:  " -ForegroundColor Cyan -NoNewline
Write-Host "http://localhost:4000" -ForegroundColor White
Write-Host "  Health:   " -ForegroundColor Cyan -NoNewline
Write-Host "http://localhost:4000/api/health" -ForegroundColor White
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host ""

# Open browser
$response = Read-Host "Open browser? (Y/n)"
if ($response -ne "n") {
    Start-Sleep -Seconds 2
    Start-Process "http://localhost:3000"
}
