@echo off
chcp 65001 >nul
title Mein erster Sub - Verwaltung
rem Startet die lokale Version MIT Verwaltungsbereich (Produktdaten pflegen).
rem Aenderungen gelten nur in diesem Browser auf diesem PC, bis sie exportiert werden.
set "APP=%~dp0app\Verwaltung.html"
if not exist "%APP%" (
  echo Die Datei "app\Verwaltung.html" wurde nicht gefunden.
  pause
  exit /b 1
)
start "" "%APP%"
