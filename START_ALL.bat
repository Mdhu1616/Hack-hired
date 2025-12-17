@echo off
REM Job Search Portal - Startup Script
REM This script starts MongoDB, Backend, and Frontend

setlocal enabledelayedexpansion

echo.
echo =====================================================
echo    Job Search Portal - Complete Startup
echo =====================================================
echo.

REM Check if MongoDB data directory exists, create if not
echo [1/3] Setting up MongoDB data directory...
if not exist "C:\data\db" (
    echo Creating MongoDB data directory at C:\data\db...
    mkdir C:\data\db
    if !errorlevel! equ 0 (
        echo ^✓ MongoDB data directory created
    ) else (
        echo ^✗ Failed to create MongoDB data directory
        echo Try running as Administrator
        pause
        exit /b 1
    )
)

REM Start MongoDB
echo.
echo [2/3] Starting MongoDB on port 27017...
start "MongoDB" cmd /k "mongod --dbpath C:\data\db"
echo Waiting 5 seconds for MongoDB to initialize...
timeout /t 5 /nobreak
echo ^✓ MongoDB started

REM Navigate to backend and start it
echo.
echo [3/3] Starting Backend Server on port 5001...
cd /d "%~dp0backend"
if not exist "node_modules" (
    echo Installing backend dependencies...
    call npm install
)
start "Backend - Port 5001" cmd /k "npm start"
timeout /t 3 /nobreak
echo ^✓ Backend started

REM Start Frontend
echo.
echo [4/4] Starting Frontend Server on port 5173...
cd /d "%~dp0frontend"
if not exist "node_modules" (
    echo Installing frontend dependencies...
    call npm install
)
start "Frontend - Port 5173" cmd /k "npm run dev -- --port 5173"
timeout /t 3 /nobreak
echo ^✓ Frontend started

REM Summary
echo.
echo =====================================================
echo    ^✅ All Services Started Successfully!
echo =====================================================
echo.
echo Access Points:
echo  * Frontend:  http://localhost:5173
echo  * Backend:   http://localhost:5001
echo  * API Test:  http://localhost:5001/health
echo  * MongoDB:   mongodb://127.0.0.1:27017
echo.
echo Tips:
echo  1. Wait 2-3 seconds for all services to fully start
echo  2. Keep all 3 terminal windows open
echo  3. If ERR_NETWORK appears, check MongoDB status
echo  4. To stop: Close each terminal window
echo.
pause
