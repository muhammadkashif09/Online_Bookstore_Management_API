@echo off
title Kash ^& Papers — Dev Server (nodemon)
cd /d "%~dp0"

echo Installing dependencies...
call npm install

echo.
echo Starting dev server (auto-restarts on changes)...
echo Open http://localhost:3000 in your browser.
echo Press Ctrl+C to stop.
echo.

npm run dev
pause
