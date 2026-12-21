@echo off
rem Starts the Indian Day Trader website: the Python server in its own window, then the website.
cd /d "%~dp0"

rem The Python server lives with the trading tools, in ..\indian-day-trader-skill\backend
set "BACKEND=%~dp0..\indian-day-trader-skill\backend"
if not exist "%BACKEND%\server.py" (echo Cannot find %BACKEND%\server.py & pause & exit /b 1)

where python >nul 2>nul || (echo Python was not found. Install Python 3.8 or newer. & pause & exit /b 1)
where npm >nul 2>nul || (echo Node.js was not found. Install it from https://nodejs.org & pause & exit /b 1)

python -c "import psycopg" >nul 2>nul || (
  echo First run: installing the PostgreSQL driver for logins...
  python -m pip install -r "%BACKEND%\requirements.txt" || (pause & exit /b 1)
)

if not exist "frontend\node_modules" (
  echo First run: installing the website packages...
  pushd frontend
  call npm install || (popd & pause & exit /b 1)
  popd
)

start "Trader API (close this window to stop the server)" cmd /k python "%BACKEND%\server.py"

cd frontend
echo.
echo Website: http://localhost:5173   (press Ctrl+C here to stop it)
echo.
call npm run dev -- --open
