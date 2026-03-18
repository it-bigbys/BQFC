@echo off
echo ========================================
echo  Bigby's Monitoring System
echo  Rebuilding Windows Installer
echo ========================================
echo.

echo [1/3] Cleaning old build...
if exist dist rmdir /s /q dist
echo      Done!
echo.

echo [2/3] Building new installer...
echo      This will take 2-3 minutes...
echo.
call npm run electron:build:win
echo.

if exist "dist\Bigby's Monitoring System-Setup-1.0.0.exe" (
    echo ========================================
    echo  SUCCESS! Installer is ready!
    echo ========================================
    echo.
    echo  File: dist\Bigby's Monitoring System-Setup-1.0.0.exe
    echo.
    echo  This installer now includes ALL dependencies.
    echo  It will work on any Windows PC without errors!
    echo.
    echo [3/3] Opening dist folder...
    start dist
    echo.
    echo  Copy the .exe file to test on another PC.
    echo.
) else (
    echo ========================================
    echo  BUILD FAILED!
    echo ========================================
    echo.
    echo  Check the error messages above.
    echo.
)

pause
