@echo off
echo ========================================
echo  Bigby's Monitoring System
echo  Starting Server and App...
echo ========================================
echo.

echo [1/2] Starting backend server...
start /B node server.js
echo      Server starting on port 3000...
echo.

echo [2/2] Waiting for server to be ready...
timeout /t 3 /nobreak >nul
echo      Server ready!
echo.

echo [3/3] Launching app...
start "" "Bigby's Monitoring System.exe"
echo.

echo ========================================
echo  App is running!
echo ========================================
echo.
echo  To stop the server, close this window.
echo.
pause
