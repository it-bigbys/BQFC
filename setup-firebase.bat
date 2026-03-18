@echo off
echo ========================================
echo  Bigby's Management - Firebase Setup
echo ========================================
echo.

echo Checking for Firebase service account...
echo.

if exist firebase-service-account.json (
    echo [OK] firebase-service-account.json found!
    echo.
    echo Testing Firebase connection...
    echo.
    
    node -e "const {initializeFirebase} = require('./firebase-config'); if(initializeFirebase()) { console.log('SUCCESS: Firebase connected!'); } else { console.log('ERROR: Firebase connection failed'); }"
    
    echo.
    echo ========================================
    echo  Firebase is ready!
    echo ========================================
    echo.
    echo All installed apps will now connect to:
    echo   Project: bigbys-management
    echo   Database: Firebase Realtime Database
    echo.
    echo Next steps:
    echo   1. Run: npm run electron:build:win
    echo   2. Distribute the installer
    echo   3. All PCs will share the same data!
    echo.
) else (
    echo [ERROR] firebase-service-account.json NOT found!
    echo.
    echo ========================================
    echo  Setup Instructions:
    echo ========================================
    echo.
    echo 1. Go to: https://console.firebase.google.com/
    echo 2. Select project: bigbys-management
    echo 3. Click gear icon (settings)
    echo 4. Go to "Service accounts" tab
    echo 5. Click "Generate new private key"
    echo 6. Download the JSON file
    echo 7. Rename it to: firebase-service-account.json
    echo 8. Copy it to this folder
    echo 9. Run this script again
    echo.
)

pause
