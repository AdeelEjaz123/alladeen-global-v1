@echo off
title AllahDeen Global - Launcher
cd /d "%~dp0"

echo ========================================================
echo       Starting AllahDeen Global Web Application
echo ========================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not found in your PATH!
    echo Please install Node.js from https://nodejs.org/ and try again.
    pause
    exit /b 1
)

echo [1/2] Starting Backend API on http://127.0.0.1:3000...
start "AllahDeen - Backend API" cmd.exe /k "title AllahDeen - Backend API && npm.cmd run dev:api"

echo [2/2] Starting Frontend on http://localhost:5173...
start "AllahDeen - Frontend" cmd.exe /k "title AllahDeen - Frontend && npm.cmd run dev"

echo.
echo Waiting for services to start...
timeout /t 3 /nobreak >nul

echo Opening application in your browser...
start http://localhost:5173

echo.
echo ========================================================
echo   Both services are now running!
echo   - Frontend: http://localhost:5173
echo   - Backend:  http://127.0.0.1:3000
echo.
echo   To stop all services, run 'stop.bat'.
echo ========================================================
echo.
pause

