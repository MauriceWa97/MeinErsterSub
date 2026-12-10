@echo off
chcp 65001 >nul
title Mein erster Sub
rem Startet den inoffiziellen Subway-Bestelltrainer im Standardbrowser.
rem Es wird kein Server und keine Installation benoetigt.
set "APP=%~dp0app\Mein-erster-Sub.html"
if not exist "%APP%" (
  echo Die Datei "app\Mein-erster-Sub.html" wurde nicht gefunden.
  echo Bitte den kompletten Ordner entpacken und erneut versuchen.
  pause
  exit /b 1
)
start "" "%APP%"
