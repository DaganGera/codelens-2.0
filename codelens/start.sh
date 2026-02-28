#!/bin/bash
echo "=============================="
echo "  CodeLens Startup (Linux/Mac)"
echo "=============================="

# Start backend
echo "Starting backend on :8000..."
cd backend
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000 &
cd ..

# Start frontend
echo "Starting frontend on :5173..."
cd frontend
npm run dev
