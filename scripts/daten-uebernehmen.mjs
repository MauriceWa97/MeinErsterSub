#!/usr/bin/env node
/**
 * Übernimmt einen aus der Verwaltung exportierten Datenbestand in das Projekt (v1.1).
 *
 *   npm run daten:uebernehmen -- pfad/zu/produktdaten-JJJJ-MM-TT.json
 *
 * Ablauf: Datei lesen und grob prüfen → Sicherung der bisherigen Daten → Datei übernehmen →
 * vollständige Validierung (Unit-Test) → öffentliche Version bauen. Schlägt ein Schritt fehl,
 * wird die Sicherung zurückgespielt. Veröffentlicht wird NICHTS automatisch – am Ende stehen
 * die Git-Befehle, die du selbst ausführst.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const wurzel = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ziel = join(wurzel, 'src/data/produktdaten.json')
const datei = process.argv[2]
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx'

function stopp(text) {
  console.error(`\n✖ ${text}`)
  process.exit(1)
}

if (!datei) stopp('Bitte die exportierte JSON-Datei angeben, z. B.: npm run daten:uebernehmen -- C:\\Users\\Name\\Downloads\\produktdaten-2027-01-15.json')
if (!existsSync(datei)) stopp(`Datei nicht gefunden: ${datei}`)
if (statSync(datei).size > 15 * 1024 * 1024) stopp('Datei ist größer als 15 MB – das ist kein Export der Verwaltung.')

let d
try {
  d = JSON.parse(readFileSync(datei, 'utf8'))
} catch (e) {
  stopp(`Keine gültige JSON-Datei: ${e.message}`)
}
if (typeof d !== 'object' || !Array.isArray(d?.artikel) || !Array.isArray(d?.quellen) || typeof d?.version !== 'number') {
  stopp('Die Datei sieht nicht wie ein Datenbestand aus (artikel/quellen/version fehlen).')
}
const ids = new Set()
for (const a of d.artikel) {
  if (ids.has(a.id)) stopp(`Doppelte Artikel-ID: ${a.id}`)
  ids.add(a.id)
}
console.log(`✓ Datei gelesen: ${d.artikel.length} Artikel, ${d.quellen.length} Quellen, Stand ${d.stand}`)

const sicherungsOrdner = join(wurzel, 'daten-sicherungen')
mkdirSync(sicherungsOrdner, { recursive: true })
const sicherung = join(sicherungsOrdner, `produktdaten-vorher-${new Date().toISOString().replace(/[:.]/g, '-')}.json`)
copyFileSync(ziel, sicherung)
console.log(`✓ Sicherung: ${sicherung}`)

writeFileSync(ziel, JSON.stringify(d, null, 1) + '\n', 'utf8')
const lauf = (cmd, args, titel) => {
  console.log(`\n… ${titel}`)
  const r = spawnSync(cmd, args, { cwd: wurzel, stdio: 'inherit', shell: process.platform === 'win32' })
  if (r.status !== 0) {
    copyFileSync(sicherung, ziel)
    stopp(`${titel} fehlgeschlagen. Die bisherigen Daten wurden wiederhergestellt.`)
  }
  console.log(`✓ ${titel}`)
}
lauf(npx, ['vitest', 'run', 'tests/unit/daten.test.ts', 'tests/unit/verwaltung-v11.test.ts'], 'Vollständige Datenprüfung')
lauf(npm, ['run', 'build'], 'Öffentliche Version bauen (dist/index.html)')

console.log(`
✓ Fertig. Die neuen Daten stecken in src/data/produktdaten.json und dist/index.html.

Veröffentlichen (GitHub Pages aktualisiert sich nach dem Push automatisch):
  git add src/data/produktdaten.json
  git commit -m "Produktdaten aktualisiert (Stand ${d.stand})"
  git push

Rückgängig machen vor dem Commit:  git checkout -- src/data/produktdaten.json`)
