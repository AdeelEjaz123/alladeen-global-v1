@echo off
title AllahDeen Global - Stopper
cd /d "%~dp0"

echo ========================================================
echo       Stopping AllahDeen Global Web Application
echo ========================================================
echo.

echo [1/3] Terminating processes on port 3000 (Backend API)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3000" ^| findstr "LISTENING"') do (
    echo Stopping PID %%a on port 3000...
    taskkill /f /t /pid %%a >nul 2>&1
)

echo [2/3] Terminating processes on port 5173 (Frontend)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5173" ^| findstr "LISTENING"') do (
    echo Stopping PID %%a on port 5173...
    taskkill /f /t /pid %%a >nul 2>&1
)

echo [3/3] Closing any remaining services and launcher windows...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ports = @(3000, 5173); foreach ($p in $ports) { $conns = Get-NetTCPConnection -LocalPort $p -ErrorAction SilentlyContinue; if ($conns) { $conns | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue } } }" >nul 2>&1

taskkill /fi "WINDOWTITLE eq AllahDeen - Backend API*" /f /t >nul 2>&1
taskkill /fi "WINDOWTITLE eq AllahDeen - Frontend*" /f /t >nul 2>&1

echo.
echo ========================================================
echo   All AllahDeen services have been stopped successfully!
echo ========================================================
echo.
pause

