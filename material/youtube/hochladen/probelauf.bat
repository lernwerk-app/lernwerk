@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js fehlt: https://nodejs.org installieren & pause & exit /b)
node lernwerk-youtube.mjs --probe
pause
