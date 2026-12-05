@echo off
rem Kliknij dwukrotnie, zeby zainstalowac tarcze Trail na zegarku (Windows).
chcp 65001 >nul
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install\install.ps1"
echo.
pause
