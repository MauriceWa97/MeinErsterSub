@echo off
rem Ziehe die exportierte produktdaten-....json einfach auf diese Datei.
chcp 65001 >nul
cd /d "%~dp0"
if "%~1"=="" (
  echo Bitte die exportierte JSON-Datei auf diese .bat-Datei ziehen.
  pause
  exit /b 1
)
call npm run daten:uebernehmen -- "%~1"
pause
