@echo off
cd %~dp0
IF NOT EXIST node_modules (
  echo Installing dependencies...
  npm install
)
echo Starting PDF -> Voice Pro v2...
npm start
