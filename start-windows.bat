@echo off
echo ============================================
echo   Smart Plot Investment Platform - SPIP
echo ============================================
echo.

echo [1/3] Starting MySQL check...
mysql --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: MySQL not found. Please install MySQL 8+ and add to PATH.
    pause
    exit /b 1
)

echo [2/3] Starting Backend (Spring Boot)...
cd /d "%~dp0backend"
start "SPIP Backend" cmd /k "mvn spring-boot:run"

echo Waiting 20 seconds for backend to start...
timeout /t 20 /nobreak >nul

echo [3/3] Starting Frontend (React)...
cd /d "%~dp0frontend"
call npm install
start "SPIP Frontend" cmd /k "npm start"

echo.
echo ============================================
echo  Backend:  http://localhost:8080
echo  Frontend: http://localhost:3000
echo ============================================
pause
