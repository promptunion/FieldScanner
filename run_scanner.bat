@echo off
echo Complete IT/CCTV Portable Scanner
echo ================================
echo.

REM Check if Python is available
python --version >nul 2>&1
if errorlevel 1 (
    echo Python not found! Please install Python 3.7+ or use the portable version.
    echo Download from: https://www.python.org/downloads/
    pause
    exit /b 1
)

REM Install required packages if needed
echo Installing required packages...
pip install -q qrcode[pil] pillow

REM Run the scanner
echo.
echo Starting scanner...
python portable-scanner.py

pause