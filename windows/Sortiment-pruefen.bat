@echo off
chcp 65001 >nul
title Mein erster Sub - Sortimentspruefung
rem Liest die oeffentlichen Menueseiten von subway.com/de-de und erstellt einen Bericht.
rem Voraussetzung: Node.js 18 oder neuer (kostenlos: https://nodejs.org).
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js wurde nicht gefunden.
  echo Bitte Node.js ^(LTS^) kostenlos von https://nodejs.org installieren und erneut starten.
  pause
  exit /b 1
)
if not exist "%~dp0berichte" mkdir "%~dp0berichte"
pushd "%~dp0berichte"
node "%~dp0werkzeuge\pruefe-sortiment.mjs"
popd
echo.
echo Der Bericht liegt im Ordner "berichte". Jetzt in der Verwaltung unter
echo "Sortimentspruefung" importieren und die Befunde pruefen.
start "" "%~dp0berichte"
pause
