#!/usr/bin/env bash
set -e

DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" >/dev/null 2>&1 && pwd )"
cd "$DIR/frontend"

echo "==================================================="
echo "  VayuNaad Smart City Web Platform Frontend"
echo "==================================================="
echo ""

if [ ! -f ".env" ] && [ -f ".env.example" ]; then
    echo "[INFO] Creating .env from .env.example..."
    cp .env.example .env
fi

echo "[INFO] Starting Frontend Dev Server on http://localhost:3000 ..."

if command -v yarn &> /dev/null; then
    yarn start
else
    npm start
fi
