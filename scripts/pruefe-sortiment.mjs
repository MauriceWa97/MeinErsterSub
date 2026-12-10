#!/usr/bin/env node
/**
 * Sortimentsprüfung für „Mein erster Sub“
 * --------------------------------------
 * Liest die öffentlichen Menüseiten von subway.com/de-de sowie die Nährwert-Seite
 * und schreibt einen Bericht (JSON), der im Verwaltungsbereich importiert und
 * dort MANUELL geprüft wird. Es wird nichts automatisch in die Produktdaten übernommen.
 *
 * Fair-Use-Regeln dieses Skripts:
 * - prüft vorher robots.txt und bricht bei Sperre ab
 * - höchstens eine Anfrage pro 2 Sekunden, eindeutiger User-Agent
 * - lädt nur öffentlich zugängliche HTML-Seiten; PDFs werden nur per HEAD abgefragt
 * - umgeht keine Schutzmaßnahmen (kein Login, keine Captchas, keine Proxys)
 * - für den privaten, nicht kommerziellen Gebrauch; nur Produktnamen/-beschreibungen
 *   werden zu Vergleichszwecken ausgewertet, keine Bilder übernommen
 *
 * Aufruf:  node scripts/pruefe-sortiment.mjs [--aus bericht.json]
 * Ergebnis: sortimentsbericht-JJJJ-MM-TT.json im aktuellen Ordner (oder --aus)
 * Voraussetzung: Node.js 18 oder neuer (eingebautes fetch). Kostenlos.
 */
import { writeFile } from 'node:fs/promises'

const BASIS = 'https://www.subway.com'
const KATEGORIEN = [
  { id: '934', titel: 'Subs' },
  { id: '840', titel: 'Wraps' },
  { id: '839', titel: 'Salate' },
  { id: '1065', titel: 'Beilagen & Snacks' },
  { id: '1319', titel: 'Cookies & Süßes' },
  { id: '1061', titel: 'Getränke' },
]
const NAEHRWERT_SEITE = '/de-de/menunutrition/nutrition'
const UA = 'MeinErsterSub-Sortimentspruefung/1.0 (privater, nicht kommerzieller Bestelltrainer; max. 1 Anfrage/2s)'
const PAUSE_MS = 2000

const args = process.argv.slice(2)
const ausIdx = args.indexOf('--aus')
const heute = new Date().toISOString().slice(0, 10)
const ziel = ausIdx >= 0 ? args[ausIdx + 1] : `sortimentsbericht-${heute}.json`

const schlafen = (ms) => new Promise((r) => setTimeout(r, ms))
let letzte = 0
async function hole(url, methode = 'GET') {
  const warten = letzte + PAUSE_MS - Date.now()
  if (warten > 0) await schlafen(warten)
  letzte = Date.now()
  const res = await fetch(url, { method: methode, headers: { 'User-Agent': UA, Accept: methode === 'HEAD' ? '*/*' : 'text/html' }, redirect: 'follow' })
  return res
}

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'" }
const dekodiere = (s) =>
  s
    .replace(/&(#\d+|#x[0-9a-f]+|\w+);/gi, (m, e) => {
      if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10))
      return entities[e] ?? m
    })
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()

/** robots.txt: einfache Prüfung der Regeln für User-agent: * */
async function erlaubt(pfade) {
  const res = await hole(`${BASIS}/robots.txt`)
  if (!res.ok) return true
  const zeilen = (await res.text()).split(/\r?\n/)
  let aktiv = false
  const verboten = []
  for (const z of zeilen) {
    const [k, ...rest] = z.split(':')
    const v = rest.join(':').trim()
    if (/^user-agent$/i.test(k.trim())) aktiv = v === '*'
    else if (aktiv && /^disallow$/i.test(k.trim()) && v) verboten.push(v)
  }
  return pfade.every((p) => !verboten.some((d) => p.startsWith(d)))
}

/** Extrahiert Produkte (Titel, Beschreibung, Untergruppe) aus einer Menü-Kategorieseite. */
export function parseKategorie(html) {
  const produkte = []
  const re = /<h2 class="category__title"[^>]*>([\s\S]*?)<\/h2>|<h2 class="card__title">([\s\S]*?)<\/h2>\s*<\/div>\s*(?:<p class="card__description">([\s\S]*?)<\/p>)?/g
  let gruppe = ''
  let m
  while ((m = re.exec(html))) {
    if (m[1] !== undefined) gruppe = dekodiere(m[1])
    else produkte.push({ name: dekodiere(m[2]), beschreibung: dekodiere(m[3] ?? ''), gruppe })
  }
  return produkte
}

export function parsePdfLinks(html) {
  const out = []
  const re = /<a[^>]+href="([^"]+\.pdf)"[^>]*>([\s\S]*?)<\/a>/gi
  let m
  while ((m = re.exec(html))) {
    const url = m[1].startsWith('http') ? m[1] : BASIS + m[1]
    if (!out.some((p) => p.url === url)) out.push({ url, text: dekodiere(m[2]).slice(0, 200) })
  }
  return out
}

async function main() {
  console.log('Sortimentsprüfung „Mein erster Sub“ – startet …')
  const pfade = [...KATEGORIEN.map((k) => `/de-de/menu/category/${k.id}`), NAEHRWERT_SEITE]
  if (!(await erlaubt(pfade))) {
    console.error('Abbruch: robots.txt von subway.com erlaubt den Abruf dieser Seiten nicht (mehr). Bitte manuell prüfen.')
    process.exit(2)
  }
  const bericht = {
    format: 'mein-erster-sub/sortimentsbericht',
    version: 1,
    erstellt: new Date().toISOString(),
    seiten: [],
    naehrwertSeite: { url: BASIS + NAEHRWERT_SEITE, ok: false, pdfs: [] },
    hinweise: [
      'Automatisch erzeugter Rohbericht. Ergebnisse müssen im Verwaltungsbereich manuell geprüft werden.',
      'Ändert Subway die Seitenstruktur, findet der Parser ggf. keine Produkte – dann erscheint ein Fehlerhinweis.',
    ],
  }
  for (const k of KATEGORIEN) {
    const url = `${BASIS}/de-de/menu/category/${k.id}`
    const seite = { kategorieId: k.id, titel: k.titel, url, ok: false, produkte: [] }
    try {
      const res = await hole(url)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      seite.produkte = parseKategorie(await res.text())
      seite.ok = seite.produkte.length > 0
      if (!seite.ok) seite.fehler = 'Keine Produkte erkannt – Seitenstruktur hat sich vermutlich geändert.'
    } catch (e) {
      seite.fehler = `Abruf fehlgeschlagen: ${e.message}`
    }
    console.log(`  ${k.titel.padEnd(20)} ${seite.ok ? `${seite.produkte.length} Produkte` : seite.fehler}`)
    bericht.seiten.push(seite)
  }
  try {
    const res = await hole(BASIS + NAEHRWERT_SEITE)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    bericht.naehrwertSeite.pdfs = parsePdfLinks(await res.text())
    bericht.naehrwertSeite.ok = bericht.naehrwertSeite.pdfs.length > 0
    if (!bericht.naehrwertSeite.ok) bericht.naehrwertSeite.fehler = 'Keine PDF-Links gefunden.'
    for (const pdf of bericht.naehrwertSeite.pdfs) {
      try {
        const h = await hole(pdf.url, 'HEAD')
        pdf.lastModified = h.headers.get('last-modified')
        const len = h.headers.get('content-length')
        pdf.groesse = len ? Number(len) : null
      } catch {
        pdf.lastModified = null
        pdf.groesse = null
      }
    }
    console.log(`  Nährwert-Seite        ${bericht.naehrwertSeite.pdfs.length} PDF-Links`)
  } catch (e) {
    bericht.naehrwertSeite.fehler = `Abruf fehlgeschlagen: ${e.message}`
    console.log(`  Nährwert-Seite        ${bericht.naehrwertSeite.fehler}`)
  }
  await writeFile(ziel, JSON.stringify(bericht, null, 2), 'utf8')
  // Kurzübersicht für GitHub Actions (nur wenn dort ausgeführt)
  if (process.env.GITHUB_STEP_SUMMARY) {
    const { appendFile } = await import('node:fs/promises')
    const zeilen = bericht.seiten.map((s) => `| ${s.titel ?? s.id} | ${s.ok ? `${s.produkte.length} Produkte` : `⚠ technischer Fehler: ${s.fehler}`} |`)
    await appendFile(process.env.GITHUB_STEP_SUMMARY, [
      '## Sortimentsprüfung',
      '',
      '| Seite | Ergebnis |', '|---|---|', ...zeilen,
      '',
      `Nährwert-Seite: ${bericht.naehrwertSeite?.ok ? `${bericht.naehrwertSeite.pdfs.length} PDF-Links` : `⚠ ${bericht.naehrwertSeite?.fehler}`}`,
      '',
      'Technische Fehler sind keine Sortimentsänderungen. Bericht (Artefakt „sortimentsbericht“) herunterladen und in der lokalen Verwaltung → Sortimentsprüfung importieren. Es wird nichts automatisch übernommen.',
      '',
    ].join('\n'))
  }
  console.log(`\nBericht gespeichert: ${ziel}`)
  console.log('Nächster Schritt: Verwaltungsbereich öffnen → „Sortimentsprüfung“ → Bericht importieren.')
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('pruefe-sortiment.mjs')) {
  main().catch((e) => {
    console.error('Fehler:', e)
    process.exit(1)
  })
}
