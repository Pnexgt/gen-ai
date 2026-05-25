@echo off
echo ========================================
echo   Starting AI Agent Application
echo ========================================
echo.

REM Kill any existing processes on ports 8000 and 8081
echo Cleaning up old processes...
taskkill /F /IM python.exe 2>nul
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak >nul

echo.
echo Starting Backend (FastAPI)...
start "AI Agent Backend" cmd /k "cd backend && python -m uvicorn app.main:app --reload"

timeout /t 3 /nobreak >nul

echo Starting Frontend (Vite + React)...
start "AI Agent Frontend" cmd /k "npm run dev"

timeout /t 5 /nobreak >nul

echo.
echo ========================================
echo   Application Started!
echo ========================================
echo.
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:8081
echo.
echo Open your browser to http://localhost:8081
echo.
echo Press any key to close this window...
pause >nul
