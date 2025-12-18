@echo off
echo ============================================
echo   YouTube Trend Analysis - Setup Script
echo ============================================
echo.

echo Step 1: Checking Node.js...
node --version
if errorlevel 1 (
    echo ❌ Node.js is not installed!
    echo Please install Node.js from: https://nodejs.org
    pause
    exit /b 1
)

echo ✅ Node.js is installed
echo.

echo Step 2: Installing dependencies...
call npm install
if errorlevel 1 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo ✅ Dependencies installed
echo.

echo Step 3: Checking MongoDB...
echo.
echo IMPORTANT: Make sure MongoDB is running!
echo.
echo Option A: If MongoDB is installed as service:
echo   1. Press Windows + R
echo   2. Type: services.msc
echo   3. Find "MongoDB" and start it
echo.
echo Option B: Run MongoDB manually:
echo   1. Open new Command Prompt as Administrator
echo   2. Run: mongod --dbpath=C:\data\db
echo   3. Keep that window open
echo.
echo Option C: Install MongoDB now:
echo   1. Download from: https://www.mongodb.com/try/download/community
echo   2. Install with default settings
echo.

set /p mongoRunning=Is MongoDB running? (y/n): 
if /i "%mongoRunning%" neq "y" (
    echo ❌ Please start MongoDB first
    pause
    exit /b 1
)

echo.
echo Step 4: Generating sample data...
echo ⏳ This will take 1-2 minutes...
call npm run generate-data

echo.
echo Step 5: Starting the server...
echo 🚀 Server will start on: http://localhost:5000
echo 📊 MongoDB database: youtube_trends
echo.
call npm start