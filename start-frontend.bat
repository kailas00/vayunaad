@echo off
title VayuNaad Frontend App
cd /d "%~dp0frontend"

echo ===================================================
echo   VayuNaad Smart City Web Platform Frontend
echo ===================================================
echo.

if not exist ".env" (
    if exist ".env.example" (
        echo [INFO] Creating .env from .env.example...
        copy ".env.example" ".env" >nul
    )
)

echo [INFO] Starting Frontend Dev Server on http://localhost:3000 ...
echo.

where yarn >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    yarn start
) else (
    npm start
)

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Frontend failed to start.
    echo [INFO] Try installing packages first with: cd frontend ^&^& npm install
    pause
)
