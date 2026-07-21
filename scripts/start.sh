#!/bin/bash

# start.sh - Launch both the sensing server and the React dashboard

set -e

# Change to the directory where the script is located, then go to the repo root
cd "$(dirname "$0")/.."

echo "Starting RuView macOS Presence Sensing..."

# 1. Start the Rust sensing server in the background
echo "[1/2] Starting Rust sensing server..."
cd v2/crates/wifi-densepose-sensing-server
cargo run --release &
SERVER_PID=$!
cd ../../../

# Give the server a moment to start
sleep 2

# 2. Start the React dashboard
echo "[2/2] Starting React dashboard..."
cd custom-gui
npm run dev &
GUI_PID=$!

echo "======================================================="
echo "✅ Systems running!"
echo "Dashboard: http://localhost:5173"
echo "API:       http://localhost:8080"
echo "WebSocket: ws://localhost:3001/ws/sensing"
echo "======================================================="
echo "Press Ctrl+C to stop both services."

# Wait for Ctrl+C
trap "echo 'Stopping services...'; kill $SERVER_PID $GUI_PID; exit 0" SIGINT SIGTERM
wait
