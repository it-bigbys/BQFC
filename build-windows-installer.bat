@echo off
echo ========================================
echo Building Windows Installer (.exe)
echo ========================================
echo.

echo Step 1: Checking dependencies...
call npm list electron electron-builder >nul 2>&1
if errorlevel 1 (
    echo Installing required packages...
    call npm install --save-dev electron electron-builder
    call npm install electron-store electron-updater
)

echo.
echo Step 2: Building Windows installer...
echo This may take 2-5 minutes...
echo.

call npm run electron:build:win

echo.
echo ========================================
echo Build Complete!
echo ========================================
echo.
echo Your installer is located at:
echo dist\Bigby's Monitoring System-Setup-1.0.0.exe
echo.
echo You can now:
echo 1. Run the installer to test it
echo 2. Distribute it to users
echo 3. Upload it to your website
echo.
pause
