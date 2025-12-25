@echo off
cd /d "%~dp0"

start cmd /k "node app.js"

timeout /t 3 /nobreak > nul

start chrome http://localhost:3000
