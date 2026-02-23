@echo off
REM ========================================
REM GOFaRm Auth Debugging & Setup Script
REM ========================================
setlocal enabledelayedexpansion

color 0A
title GOFaRm Development Setup

echo.
echo ====================================
echo     GOFaRm Development Setup
echo ====================================
echo.

REM Step 1: Check MongoDB
echo [1/4] Checking MongoDB...
netstat -ano | findstr ":27017" >nul 2>&1
if %errorlevel% equ 0 (
    echo ✓ MongoDB is running on port 27017
) else (
    echo ✗ MongoDB is NOT running on port 27017
    echo.
    echo Please start MongoDB:
    echo   - If installed as Windows Service: net start MongoDB
    echo   - Or start mongod directly
    echo.
    pause
)
echo.

REM Step 2: Check Node modules
echo [2/4] Checking dependencies...
if not exist "node_modules\" (
    echo ⚠ Node modules not found, installing...
    call npm install
) else (
    echo ✓ Node modules found
)

if not exist "client\node_modules\" (
    echo ⚠ Client node modules not found, installing...
    cd client
    call npm install
    cd ..
) else (
    echo ✓ Client node modules found
)
echo.

REM Step 3: Seed database
echo [3/4] Setting up test data...
echo Do you want to seed the database with test users? (Y/N)
set /p seed_choice=
if /i "%seed_choice%"=="Y" (
    echo Running seed script...
    call npm run seed
) else (
    echo Skipping seed...
)
echo.

REM Step 4: Start servers
echo [4/4] Starting development servers...
echo.
echo Starting Backend on port 5000...
start "GOFaRm Backend" cmd /k "color 0B & npm run dev"
timeout /t 3 /nobreak > nul

echo Starting Frontend on port 3000...
start "GOFaRm Frontend" cmd /k "color 0C & cd client && npm start"
timeout /t 3 /nobreak > nul

echo.
echo ====================================
echo     Development Servers Started
echo ====================================
echo.
echo Backend:  http://localhost:5000/api/health
echo Frontend: http://localhost:3000
echo.
echo Test Credentials (if seeded):
echo   Farmer:    farmer@demo.com / demo123
echo   Retailer:  retailer@demo.com / demo123
echo   Consumer:  consumer@demo.com / demo123
echo.
echo Debug Tips:
echo 1. Backend logs: Check the Backend window for console output
echo 2. Frontend logs: Press F12 in browser for console output
echo 3. Check AUTH_DEBUG_GUIDE.md for detailed troubleshooting
echo.
echo Close this window to continue...
pause

