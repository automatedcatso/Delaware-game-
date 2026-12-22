@echo off
setlocal
title Delavere - The Things We Leave Behind
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 22.12 or newer from https://nodejs.org and reopen this file.
  pause
  exit /b 1
)
if not exist "node_modules\vite\bin\vite.js" (
  echo Installing the game dependencies for the first launch...
  call npm.cmd ci --no-fund --no-audit
  if errorlevel 1 goto fail
)
node -e "fetch('http://127.0.0.1:5173/',{signal:AbortSignal.timeout(1000)}).then(r=>r.text()).then(t=>process.exit(t.includes('<title>Delavere')?0:1)).catch(()=>process.exit(1))"
if not errorlevel 1 (
  start "" "http://127.0.0.1:5173/"
  exit /b 0
)
echo Keep this window open while playing. Press Ctrl+C to stop.
node node_modules\vite\bin\vite.js --host 127.0.0.1 --port 5173 --strictPort --open
if errorlevel 1 goto fail
exit /b 0
:fail
echo Could not launch. Check the message above and make sure port 5173 is free.
pause
exit /b 1
