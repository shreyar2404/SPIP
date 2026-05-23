#!/bin/bash
echo "============================================"
echo "  Smart Plot Investment Platform - SPIP"
echo "============================================"

# Check Java
if ! command -v java &> /dev/null; then
    echo "ERROR: Java not found. Install JDK 17+."
    exit 1
fi

# Check Node
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js not found. Install Node 18+."
    exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "[1/3] Starting Backend (Spring Boot)..."
cd "$SCRIPT_DIR/backend"
mvn spring-boot:run &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"

echo "Waiting 25s for Spring Boot to start..."
sleep 25

echo "[2/3] Installing Frontend dependencies..."
cd "$SCRIPT_DIR/frontend"
npm install

echo "[3/3] Starting Frontend (React)..."
npm start &
FRONTEND_PID=$!

echo ""
echo "============================================"
echo " Backend:  http://localhost:8080"
echo " Frontend: http://localhost:3000"
echo " Press Ctrl+C to stop both servers"
echo "============================================"

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID
