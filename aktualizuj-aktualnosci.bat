@echo off
chcp 65001 > nul
cd /d "%~dp0"
echo Generuje strony aktualnosci, liste linkow, sitemap.xml i robots.txt...
node aktualizuj-aktualnosci.mjs
pause
