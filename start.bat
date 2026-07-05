@echo off
setlocal
cd /d "%~dp0"
start "AI Service" cmd /k "python -m uvicorn app.main:app --app-dir ai-service --host 127.0.0.1 --port 8001"
start "Backend API" cmd /k "npm run dev --workspace backend"
start "Frontend" cmd /k "npm run dev --workspace frontend"
echo All services started.
echo Frontend: http://localhost:5173/
echo Backend: http://localhost:4000/api/health
echo AI Service: http://localhost:8001/health
pause
