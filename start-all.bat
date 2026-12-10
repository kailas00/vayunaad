@echo off
title VayuNaad System Launcher
cd /d "%~dp0"

echo =========================================================
echo       VayuNaad — Urban Environmental Intelligence
echo       Starting Full-Stack System (Backend + Frontend)
echo =========================================================
echo.

echo [1/2] Launching Backend on http://localhost:8000 ...
start "VayuNaad Backend" cmd /k "start-backend.bat"

timeout /t 2 >nul

echo [2/2] Launching Frontend on http://localhost:3000 ...
start "VayuNaad Frontend" cmd /k "start-frontend.bat"

echo.
echo =========================================================
echo  Both services are starting in separate windows!
echo  - Backend API: http://localhost:8000
echo  - Frontend UI: http://localhost:3000
echo =========================================================
echo.
timeout /t 5 >nul
