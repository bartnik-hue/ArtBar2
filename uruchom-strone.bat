@echo off
chcp 65001 > nul
cd /d "%~dp0"
echo Art Bar Solutions - lokalny serwer strony
echo Adres: http://localhost:8080/
echo Zamknij to okno, aby zatrzymac serwer.
echo.
start "" cmd /c "timeout /t 2 /nobreak >nul & start "" http://localhost:8080/"
where node >nul 2>nul
if %errorlevel%==0 (
  node server-3d.js
) else (
  python -m http.server 8080
)
pause
