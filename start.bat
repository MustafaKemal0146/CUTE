@echo off
REM ╔═══════════════════════════════════════════════════════════════════════════════╗
REM ║  C.U.T.E - Council-based Unified Thinking Engine                              ║
REM ║  Start Script for Windows                                                     ║
REM ║  Created by: Mustafa Kemal Çıngıl                                            ║
REM ╚═══════════════════════════════════════════════════════════════════════════════╝

title C.U.T.E Launcher
color 0E

echo.
echo   ██████╗██╗   ██╗████████╗███████╗
echo  ██╔════╝██║   ██║╚══██╔══╝██╔════╝
echo  ██║     ██║   ██║   ██║   █████╗  
echo  ██║     ██║   ██║   ██║   ██╔══╝  
echo  ╚██████╗╚██████╔╝   ██║   ███████╗
echo   ╚═════╝ ╚═════╝    ╚═╝   ╚══════╝
echo.
echo  Council-based Unified Thinking Engine
echo  by Mustafa Kemal Cingil
echo.
echo ═══════════════════════════════════════════════════════════════════════════════
echo.

REM Check if .env exists
if not exist ".env" (
    echo [WARNING] .env file not found! Copying from .env.example...
    copy .env.example .env
    echo [INFO] Please edit .env file with your API keys!
    echo.
)

echo [1/4] Starting Backend API Server (Port 4000)...
start "C.U.T.E Backend" cmd /k "cd /d %~dp0 && npm run dev"

echo [2/4] Waiting for backend to initialize...
timeout /t 3 /nobreak > nul

echo [3/4] Starting Web Dev Server (Port 3000)...
start "C.U.T.E Web" cmd /k "cd /d %~dp0web && npm run dev"

echo [4/4] Done!
echo.
echo ═══════════════════════════════════════════════════════════════════════════════
echo.
echo   Frontend: http://localhost:3000
echo   Backend:  http://localhost:4000
echo   API Docs: http://localhost:4000/api/health
echo.
echo   Press any key to open frontend in browser...
echo ═══════════════════════════════════════════════════════════════════════════════

pause > nul
start http://localhost:3000
