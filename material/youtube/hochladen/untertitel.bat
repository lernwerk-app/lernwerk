@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js fehlt: https://nodejs.org installieren & pause & exit /b)
set START=
if not exist stand.json set /p START=Erster Sonntag JJJJ-MM-TT, Enter = naechster Sonntag: 
if defined START (node lernwerk-youtube.mjs --start %START% --untertitel) else (node lernwerk-youtube.mjs --untertitel)
pause
