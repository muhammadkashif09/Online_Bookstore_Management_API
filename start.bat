@echo off
title Kash ^& Papers — Bookstore Server
cd /d "%~dp0"

echo Installing dependencies...
call npm install

echo.
echo Starting server...
echo Open http://localhost:3000 in your browser.
echo Press Ctrl+C to stop.
echo.

npm start
pause
