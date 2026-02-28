@echo off
echo ==============================
echo   CodeLens Startup (Windows)
echo ==============================

:: Start backend
echo Starting backend on :8000...
start /B cmd /c "cd backend && python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000"

:: Start frontend
echo Starting frontend on :5173...
cd frontend
npm run dev
