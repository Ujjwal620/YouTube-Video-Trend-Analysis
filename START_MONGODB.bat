@echo off
echo Starting MongoDB for YouTube Trend Analysis...
echo.

echo Creating data directories...
mkdir C:\data\db 2>nul
mkdir C:\data\log 2>nul

echo.
echo Starting MongoDB server...
echo ⚠️  Keep this window open while working on your project!
echo.

mongod --dbpath=C:\data\db --logpath=C:\data\log\mongod.log

if errorlevel 1 (
    echo.
    echo ❌ Failed to start MongoDB!
    echo.
    echo Possible solutions:
    echo 1. Install MongoDB from: https://mongodb.com
    echo 2. Run as Administrator
    echo 3. Check if port 27017 is already in use
    pause
)