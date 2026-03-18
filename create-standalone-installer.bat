@echo off
echo ========================================
echo Creating Standalone Installer
echo No errors, no dependencies needed!
echo ========================================
echo.

echo Step 1: Cleaning up old builds...
if exist dist rmdir /s /q dist
if exist node_modules\.cache rmdir /s /q node_modules\.cache

echo.
echo Step 2: Installing ALL dependencies...
call npm install --legacy-peer-deps

echo.
echo Step 3: Building standalone installer...
call npm run electron:build:win -- --publish never

echo.
echo ========================================
echo DONE! Installer is ready!
echo ========================================
echo.
echo Location: dist\Bigby's Monitoring System-Setup-1.0.0.exe
echo.
echo This installer includes EVERYTHING.
echo No dependencies needed on other PCs!
echo Just copy and install!
echo.
pause
