@echo off
title IT Kingdom - Local Launcher
echo ===================================================
echo     IT KINGDOM BENGALURU - LOCAL DEV LAUNCHER
echo ===================================================
echo Starting Backend (Port 5000) and Frontend (Port 3000)...
echo.

start "IT Kingdom Backend (Port 5000)" cmd /k "cd backend && npm run dev"
timeout /t 3 /nobreak >nul
start "IT Kingdom Frontend (Port 3000)" cmd /k "cd frontend && npm run dev"

echo.
echo Both servers started in background windows!
echo - Frontend: http://localhost:3000
echo - Backend:  http://localhost:5000
echo ===================================================
pause
