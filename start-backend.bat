@echo off
title VayuNaad Backend Server
cd /d "%~dp0backend"

echo ===================================================
echo   VayuNaad Environmental Intelligence Backend
echo ===================================================
echo.

if not exist ".env" (
    if exist ".env.example" (
        echo [INFO] Creating .env from .env.example...
        copy ".env.example" ".env" >nul
    )
)

echo [INFO] Starting Backend Server on http://localhost:8000 ...
echo [INFO] (Press Ctrl+C to stop)
echo.

python main.py

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Backend failed to start.
    echo [INFO] Make sure Python is installed and requirements are installed via:
    echo        cd backend ^&^& pip install -r requirements.txt
    pause
)
