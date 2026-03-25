@echo off
echo Stopping any running Next.js processes...
taskkill /f /im node.exe 2>nul
timeout /t 2 /nobreak >nul
echo Starting Next.js app...
cd /d "%~dp0nextapp"
npm run dev
