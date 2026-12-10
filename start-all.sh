#!/usr/bin/env bash

DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" >/dev/null 2>&1 && pwd )"

echo "========================================================="
echo "      VayuNaad — Urban Environmental Intelligence"
echo "      Starting Full-Stack System (Backend + Frontend)"
echo "========================================================="
echo ""

bash "$DIR/start-backend.sh" &
BACKEND_PID=$!

sleep 2

bash "$DIR/start-frontend.sh" &
FRONTEND_PID=$!

trap "kill $BACKEND_PID $FRONTEND_PID" EXIT
wait
