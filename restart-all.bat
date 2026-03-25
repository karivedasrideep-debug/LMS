@echo off
echo Stopping any running Node.js processes...
taskkill /f /im node.exe 2>nul
timeout /t 2 /nobreak >nul

echo Starting Next.js app...
start "LMS Next" cmd /k "cd /d "%~dp0nextapp" && npm run dev"

echo Done.
