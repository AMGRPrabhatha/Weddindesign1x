#!/bin/zsh
set -e
cd "$(dirname "$0")"
if [ ! -f package.json ] || [ ! -d src ]; then echo "Wedding3d files not installed."; read -k 1; exit 1; fi
if ! command -v npm >/dev/null; then
  if [ -s "$HOME/.nvm/nvm.sh" ]; then source "$HOME/.nvm/nvm.sh"; nvm use --lts >/dev/null 2>&1 || nvm use default; fi
fi
if ! command -v npm >/dev/null; then echo "Node.js/npm is required."; read -k 1; exit 1; fi
if curl --silent --fail --max-time 2 http://127.0.0.1:4188/ >/dev/null; then
  echo "Port 4188 already responds. Existing preview opened; if it is the wrong app, stop the server that owns it first."
  open http://127.0.0.1:4188/
  exit 0
fi
if [ ! -d node_modules ]; then npm ci --no-audit --no-fund; fi
npm run build
echo "Wedding3d preview: http://127.0.0.1:4188/"
echo "Press Ctrl+C in this terminal to stop your preview."
(sleep 2; open http://127.0.0.1:4188/) &
exec npm run preview
