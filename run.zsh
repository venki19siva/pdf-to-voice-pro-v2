#!/bin/zsh
cd "$(dirname "$0")"
if [[ ! -d "node_modules" ]]; then
  echo "📦 Installing dependencies..."
  npm install
fi
echo "🚀 Starting PDF → Voice Pro v2..."
npm start
