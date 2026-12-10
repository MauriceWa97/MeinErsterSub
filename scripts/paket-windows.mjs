#!/usr/bin/env node
/**
 * Baut das Windows-Paket aus den fertigen Builds:
 *   dist/index.html        → app/Mein-erster-Sub.html  (öffentliche Version)
 *   dist-lokal/index.html  → app/Verwaltung.html       (mit Verwaltungsbereich)
 * und legt Start-Dateien, Anleitung und das Sortimentsprüf-Skript dazu.
 * Ergebnis: release/Mein-erster-Sub-Windows/ (+ ZIP, falls "zip" verfügbar ist)
 * Aufruf: npm run paket:windows
 */
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const wurzel = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const ziel = path.join(wurzel, 'release', 'Mein-erster-Sub-Windows')
for (const f of ['dist/index.html', 'dist-lokal/index.html']) {
  if (!existsSync(path.join(wurzel, f))) {
    console.error(`Fehlt: ${f} – bitte zuerst "npm run build:alle" ausführen.`)
    process.exit(1)
  }
}
rmSync(path.join(wurzel, 'release'), { recursive: true, force: true })
for (const d of ['app', 'werkzeuge']) mkdirSync(path.join(ziel, d), { recursive: true })

copyFileSync(path.join(wurzel, 'dist/index.html'), path.join(ziel, 'app/Mein-erster-Sub.html'))
copyFileSync(path.join(wurzel, 'dist-lokal/index.html'), path.join(ziel, 'app/Verwaltung.html'))
copyFileSync(path.join(wurzel, 'scripts/pruefe-sortiment.mjs'), path.join(ziel, 'werkzeuge/pruefe-sortiment.mjs'))
// Windows erwartet CRLF-Zeilenenden in .bat- und .txt-Dateien
for (const f of ['Mein-erster-Sub-starten.bat', 'Verwaltung-starten.bat', 'Sortiment-pruefen.bat', 'STARTANLEITUNG.txt']) {
  const text = readFileSync(path.join(wurzel, 'windows', f), 'utf8').replace(/\r?\n/g, '\r\n')
  writeFileSync(path.join(ziel, f), f.endsWith('.txt') ? '﻿' + text : text)
}
try {
  execFileSync('zip', ['-r', '-q', 'Mein-erster-Sub-Windows.zip', 'Mein-erster-Sub-Windows'], { cwd: path.join(wurzel, 'release') })
  console.log('ZIP erstellt: release/Mein-erster-Sub-Windows.zip')
} catch {
  console.log('Hinweis: "zip" nicht verfügbar – Ordner release/Mein-erster-Sub-Windows bitte selbst zippen.')
}
console.log('Windows-Paket fertig: release/Mein-erster-Sub-Windows/')
