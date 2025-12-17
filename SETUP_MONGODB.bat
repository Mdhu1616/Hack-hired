@echo off
REM Setup MongoDB data directory for Windows
echo.
echo Setting up MongoDB...
echo Creating C:\data\db directory...
mkdir C:\data\db
if !errorlevel! equ 0 (
    echo ^✓ MongoDB data directory created successfully
    echo.
    echo Next step: Run START_ALL.bat to start all services
) else (
    echo ^✗ Failed to create directory
    echo Please make sure you run this as Administrator
)
echo.
pause
