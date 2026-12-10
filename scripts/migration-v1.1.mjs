// Einmalige Datenpflege für v1.1.0 (Sortimentsprüfung 10.12.2026). Idempotent.
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const pfad = new URL('../src/data/produktdaten.json', import.meta.url)
const d = JSON.parse(readFileSync(pfad, 'utf8'))
const HEUTE = '2026-12-10'
const get = (id) => d.artikel.find((a) => a.id === id)
const KARTE = 'Online-Speisekarte subway.com/de-de (abgerufen 10.12.2026)'
const NW = 'Nährwert-PDF 11/2026 (subway.com)'

// 1) Entscheidungen zu den offenen Befunden
const entscheid = {
  'snack-mozz-bites-5': ['filialabhaengig', 'Bestätigt verfügbar: auf der Speisekarte als „Mozarella and Cheddar bites“ (Schreibweise) – der Parser hatte den Namen nicht erkannt.', KARTE],
  'haupt-cheesy-gouda': ['moeglicherweise_eingestellt', 'Möglicherweise eingestellt: nicht mehr auf der Speisekarte, aber noch im Nährwert-PDF 11/2026.', `${KARTE}; ${NW}`],
  'kaese-gouda': ['moeglicherweise_eingestellt', 'Möglicherweise eingestellt: gehörte zum Cheesy Gouda Chicken, nicht mehr auf der Speisekarte, aber noch im Nährwert-PDF.', `${KARTE}; ${NW}`],
  'sig-bbq-master': ['moeglicherweise_eingestellt', 'Möglicherweise eingestellt: nicht mehr auf der Speisekarte, aber noch im Nährwert-PDF 11/2026.', `${KARTE}; ${NW}`],
  'cookie-hazelnut': ['moeglicherweise_eingestellt', 'Möglicherweise eingestellt (vermutlich saisonal beendet): nicht auf der Speisekarte, aber im Nährwert- und Allergen-PDF.', `${KARTE}; ${NW}`],
  'cookie-filled': ['moeglicherweise_eingestellt', 'Möglicherweise eingestellt (vermutlich saisonal beendet): nicht auf der Speisekarte, aber im Nährwert- und Allergen-PDF.', `${KARTE}; ${NW}`],
}
for (const [id, [v, ergebnis, quelle]] of Object.entries(entscheid)) {
  const a = get(id)
  if (!a) throw new Error(id)
  a.verfuegbarkeit = v
  a.pruefung = { datum: HEUTE, ergebnis, quelle }
  a.aktualisiert = HEUTE
}

// 2) Neue Produkte (bestätigt neu)
const basis = (o) => ({
  passtZu: [], quellen: ['subway-speisekarte-2026-12'], aktualisiert: HEUTE, aktiv: true, verfuegbarkeit: 'neu', schaerfe: 0,
  geschmacksprofil: { wuerzig: 0, suess: 0, cremig: 0, frisch: 0, herzhaft: 0, scharf: 0, rauchig: 0 },
  vegetarisch: 'unbekannt', vegan: 'unbekannt', ...o,
})
const plus = (teile) => {
  const s = {}
  for (const id of teile) for (const [k, v] of Object.entries(get(id).naehrwerte)) s[k] = Math.round(((s[k] ?? 0) + v) * 10) / 10
  return s
}
const allergenUnion = (teile) => {
  const e = new Set(), sp = new Set()
  for (const id of teile) { const a = get(id).allergene; a.enthalten.forEach((x) => e.add(x)); a.spuren.forEach((x) => sp.add(x)) }
  return { status: 'bekannt', enthalten: [...e], spuren: [...sp].filter((x) => !e.has(x)), quelle: 'subway-allergene-2026-10', details: 'Aus den enthaltenen Cookie-Sorten zusammengefasst' }
}
const pack6 = ['cookie-double-chocolate', 'cookie-macadamia', 'cookie-macadamia', 'cookie-chocolate-chunk', 'cookie-rainbow', 'cookie-rainbow']
const pack12 = [...Array(3).fill('cookie-double-chocolate'), ...Array(3).fill('cookie-macadamia'), ...Array(3).fill('cookie-chocolate-chunk'), ...Array(3).fill('cookie-rainbow')]
const neu = [
  basis({
    id: 'snack-sauce-dip', name: 'Sauce Dip (Schälchen)', kategorie: 'snack',
    beschreibung: 'Eine Soße deiner Wahl im kleinen Schälchen – zum Dippen von Waffle Fries, Bites oder Dippern.',
    geschmack: 'Je nach Soße', konsistenz: 'Dickflüssig', vergleich: 'Wie ein Ketchup- oder Mayo-Schälchen bei Pommes',
    naehrwerte: null, allergene: { status: 'unbekannt', enthalten: [], spuren: [], details: 'Hängt von der gewählten Soße ab – siehe Soßen' },
    bild: { motiv: 'sauce', farbe: '#E8A23A' }, hinweis: 'Nährwerte und Allergene wie die gewählte Soße (Portionsgröße unbekannt).',
    pruefung: { datum: HEUTE, ergebnis: 'Bestätigt neu: auf der Speisekarte unter „Beilagen & Snacks“.', quelle: KARTE },
  }),
  basis({
    id: 'cookie-pack-6', name: '6er Cookie Pack', kategorie: 'cookie',
    beschreibung: 'Sechs Cookies im Paket: 1× Double Chocolate (vegan), 2× White Chip Macadamia, 1× Chocolate Chunk, 2× Rainbow Candy.',
    geschmack: 'Süß, gemischt', konsistenz: 'Weich mit Stückchen', vergleich: 'Wie eine gemischte Keksdose für die Runde',
    geschmacksprofil: { wuerzig: 0, suess: 3, cremig: 0, frisch: 0, herzhaft: 0, scharf: 0, rauchig: 0 },
    naehrwerte: plus(pack6), allergene: allergenUnion(pack6), vegan: 'nein', quellen: ['subway-speisekarte-2026-12', 'subway-naehrwerte-2026-11', 'subway-allergene-2026-10'],
    bild: { motiv: 'cookie', farbe: '#D9A35E', farbe2: '#4E2A12' }, hinweis: 'Nährwerte = Summe der sechs enthaltenen Cookies (offizielle Einzelwerte).',
    pruefung: { datum: HEUTE, ergebnis: 'Bestätigt neu: auf der Speisekarte unter „Cookies & Süßes“ (inkl. Zusammensetzung).', quelle: KARTE },
  }),
  basis({
    id: 'cookie-pack-12', name: '12er Cookie Pack', kategorie: 'cookie',
    beschreibung: 'Zwölf Cookies im Paket: je 3× Double Chocolate (vegan), White Chip Macadamia, Chocolate Chunk und Rainbow Candy.',
    geschmack: 'Süß, gemischt', konsistenz: 'Weich mit Stückchen', vergleich: 'Wie eine Keksdose fürs ganze Büro',
    geschmacksprofil: { wuerzig: 0, suess: 3, cremig: 0, frisch: 0, herzhaft: 0, scharf: 0, rauchig: 0 },
    naehrwerte: plus(pack12), allergene: allergenUnion(pack12), vegan: 'nein', quellen: ['subway-speisekarte-2026-12', 'subway-naehrwerte-2026-11', 'subway-allergene-2026-10'],
    bild: { motiv: 'cookie', farbe: '#C98F4E', farbe2: '#3B1F0C' }, hinweis: 'Nährwerte = Summe der zwölf enthaltenen Cookies (offizielle Einzelwerte).',
    pruefung: { datum: HEUTE, ergebnis: 'Bestätigt neu: auf der Speisekarte unter „Cookies & Süßes“ (inkl. Zusammensetzung).', quelle: KARTE },
  }),
]
for (const n of neu) {
  const i = d.artikel.findIndex((a) => a.id === n.id)
  if (i >= 0) d.artikel[i] = n
  else d.artikel.push(n)
}

// 3) Fehlende Geschmacksbeschreibungen (eigene Einschätzung, für Anfänger)
const texte = {
  'drink-pepsi': ['Süß, Cola', 'Kohlensäurehaltig', 'Klassische Cola'],
  'drink-pepsi-zero': ['Cola ohne Zucker', 'Kohlensäurehaltig', 'Wie Cola light'],
  'drink-schwip-schwap': ['Cola + Orange', 'Kohlensäurehaltig', 'Wie Spezi bzw. Mezzo Mix'],
  'drink-schwip-schwap-zero': ['Cola + Orange ohne Zucker', 'Kohlensäurehaltig', 'Wie Spezi zuckerfrei'],
  'drink-7up-zero': ['Zitrone-Limette ohne Zucker', 'Kohlensäurehaltig', 'Wie Sprite Zero'],
  'drink-eistee-pfirsich': ['Süß, Pfirsich', 'Still', 'Klassischer Eistee Pfirsich'],
  'drink-eistee-zitrone': ['Süß-säuerlich, Zitrone', 'Still', 'Klassischer Eistee Zitrone'],
  'drink-mountain-dew': ['Sehr süß, Zitrus', 'Kohlensäurehaltig', 'Wie eine knallige Zitronenlimo'],
  'drink-wasser-classic': ['Neutral', 'Mit Kohlensäure', 'Sprudelwasser'],
  'drink-wasser-still': ['Neutral', 'Still', 'Stilles Wasser'],
  'drink-capri-sun': ['Süß, fruchtig', 'Still', 'Der Trinkbeutel aus der Schulzeit'],
  'drink-kaffee': ['Kräftig, bitter', 'Heiß', 'Filterkaffee'],
  'drink-cappuccino': ['Mild, milchig', 'Heiß mit Milchschaum', 'Cappuccino wie im Café'],
  'drink-latte': ['Sehr mild, milchig', 'Heiß, viel Milch', 'Latte Macchiato wie im Café'],
  'drink-kakao': ['Süß, schokoladig', 'Heiß', 'Heiße Schokolade'],
  'drink-tee': ['Je nach Sorte', 'Heiß', 'Teebeutel mit heißem Wasser'],
  'sig-fiesta-fajita': ['Würzig, käsig, leicht scharf', 'Saftig mit knusprigen Nachos', 'Wie ein mexikanischer Burrito im Brot'],
  'sig-furious-chicken': ['Scharf, knoblauchig', 'Saftig mit Pommes im Brot', 'Hähnchen-Sandwich mit Pommes und ordentlich Schärfe'],
  'sig-tasty-tandoori': ['Würzig nach Curry, süßlich', 'Saftig, cremig', 'Wie ein Curry-Hähnchen-Sandwich'],
  'sig-beef-texicana': ['Rauchig, scharf, käsig', 'Saftig, herzhaft', 'Wie ein Tex-Mex-Cheesesteak'],
  'sig-philly-boss': ['Herzhaft, käsig, leicht rauchig', 'Saftig mit frischem Rucola', 'Wie ein amerikanisches Cheesesteak'],
  'sig-bbq-master': ['Rauchig-süß (Rezept unbekannt)', 'Unbekannt', 'BBQ-Sandwich'],
  'sig-chick-n-garlic': ['Knoblauchig, käsig', 'Gepresst und knusprig (Panini)', 'Wie ein Hähnchen-Käse-Toast mit Knoblauch'],
  'sig-philly-supreme': ['Herzhaft, sehr käsig, leicht scharf', 'Gepresst und knusprig (Panini)', 'Wie ein Cheesesteak-Toast'],
  'sig-smoky-beast': ['Rauchig, süßlich, herzhaft', 'Gepresst und knusprig (Panini), cremig', 'Wie ein BBQ-Hähnchen-Toast mit Bacon'],
}
for (const [id, [g, k, v]] of Object.entries(texte)) {
  const a = get(id)
  if (!a) throw new Error(id)
  if (!a.geschmack) a.geschmack = g
  if (!a.konsistenz) a.konsistenz = k
  if (!a.vergleich) a.vergleich = v
  if (!a.quellen.includes('eigene-einschaetzung')) a.quellen.push('eigene-einschaetzung')
}

// 4) Werbliche oder veraltete Beschreibungen verständlicher formulieren
const besser = {
  'haupt-cheesy-gouda': { beschreibung: 'Hähnchen mit einer großen Portion geschmolzenem Gouda. Zuletzt nicht mehr auf der Speisekarte – vorher fragen.' },
  'haupt-bbq-rib': { vergleich: 'Wie ein gegrilltes Rippchen-Patty mit BBQ-Soße' },
  'haupt-spicy-vegan-patty': { beschreibung: 'Würziges Gemüse-Patty (vegan) mit leichter Schärfe – fester Biss, ähnlich wie ein Gemüsebratling.' },
  'haupt-beef-chili': { beschreibung: 'Würziges Rinder-Chili, ähnlich wie Chili con Carne – im Sub, Wrap, Salat oder in der Ofenkartoffel.' },
  'sauce-lite-mayo': { beschreibung: 'Leichte Mayonnaise – cremig und mild, passt zu fast allem.' },
  'sauce-chipotle': { beschreibung: 'Cremige Soße mit rauchigem Chili – leicht scharf, eher würzig als feurig.' },
}
for (const [id, felder] of Object.entries(besser)) Object.assign(get(id), felder)

// 5) Preise: dritte Online-Preisliste (fastfoodsmenu.com, Stand 08/2026) zum Abgleich
const FFM = 'preise-fastfoodsmenu-2026-08'
if (!d.quellen.some((q) => q.id === FFM)) {
  d.quellen.push({ id: FFM, titel: 'fastfoodsmenu.com – Subway Menüpreise Deutschland (Drittanbieter)', url: 'https://fastfoodsmenu.com/subway-menu-preise-deutschland/', art: 'drittanbieter', stand: '08/2026', abgerufen: HEUTE, hinweis: 'Circa-Preise, Werte für Subs/Wraps/Salate identisch mit subwaypreise.de; nur für Preisspannen bei Snacks, Cookies und Getränken genutzt.' })
}
const ffm = {
  'snack-lays-salted': 1.9, 'snack-lays-paprika': 1.9, 'snack-doritos-nacho': 1.9, 'snack-doritos-chili': 1.9, 'snack-waffle-fries': 3.9, 'snack-nacho-bites-6': 5.8, 'snack-buddyfruits': 1.1,
  'cookie-chocolate-chunk': 1.7, 'cookie-double-chocolate': 1.7, 'cookie-rainbow': 1.7, 'cookie-macadamia': 1.7,
  'drink-pepsi': 3.7, 'drink-pepsi-zero': 3.7, 'drink-schwip-schwap': 3.7, 'drink-schwip-schwap-zero': 3.7, 'drink-7up-zero': 3.7, 'drink-eistee-pfirsich': 3.7, 'drink-eistee-zitrone': 3.7, 'drink-mountain-dew': 3.7, 'drink-wasser-classic': 3.7, 'drink-wasser-still': 3.7, 'drink-capri-sun': 2.0,
}
for (const [id, wert] of Object.entries(ffm)) {
  const a = get(id)
  if (!a?.preis || a.preis.wert == null) continue
  const min = Math.min(a.preis.wert, wert), max = Math.max(a.preis.wert, wert)
  if (min !== max) a.preis.spanne = { min, max, hinweis: 'Beobachtete Spanne in zwei Online-Preislisten (essenspreise.de 10/2026, fastfoodsmenu.com 08/2026)' }
  if (!a.quellen.includes(FFM)) a.quellen.push(FFM)
}
const neuPreis = { 'snack-sauce-dip': [0.7, 'Laut fastfoodsmenu.com (08/2026)'], 'cookie-pack-6': [9.9, 'Laut fastfoodsmenu.com (08/2026)'], 'cookie-pack-12': [15.6, 'Laut fastfoodsmenu.com (08/2026)'] }
for (const [id, [wert, hinweis]] of Object.entries(neuPreis)) { const a = get(id); a.preis = { wert, hinweis }; if (!a.quellen.includes(FFM)) a.quellen.push(FFM) }
for (const id of ['haupt-chicken-teriyaki', 'haupt-pb-chicken-teriyaki']) {
  get(id).preise.sub30.hinweis = 'Wert aus den Preislisten wirkt hoch – andere Hähnchen-Subs (30 cm) liegen bei ca. 13,70–13,90 €.'
}

// 6) Kategorien und Kombinationen in den Datenbestand übernehmen (damit im Verwaltungsbereich bearbeitbar)
if (!d.kategorien) {
  const sys = [['signature', 'Signature-Produkte'], ['hauptzutat', 'Hauptzutaten'], ['brot', 'Brot & Wrap'], ['kaese', 'Käse'], ['gemuese', 'Gemüse & Toppings'], ['sauce', 'Soßen'], ['gewuerz', 'Gewürze'], ['extra', 'Extras'], ['snack', 'Snacks & Beilagen'], ['cookie', 'Cookies & Süßes'], ['getraenk', 'Getränke']]
  d.kategorien = sys.map(([id, label], i) => ({ id, label, sortierung: (i + 1) * 10, aktiv: true, system: true, basis: id }))
}
if (!d.kombinationen) {
  const ziel = join(tmpdir(), 'mes-kombi.mjs')
  execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['rolldown', 'src/data/kombinationen.ts', '--format', 'esm', '--file', ziel], { stdio: 'ignore', shell: process.platform === 'win32' })
  const { KOMBINATIONEN } = await import('file://' + ziel)
  d.kombinationen = KOMBINATIONEN.map((k) => ({ ...k, aktiv: true }))
}
if (!d.kombinationen.some((k) => k.id === 'k-veggie-mediterran')) {
  d.kombinationen.push({
    id: 'k-veggie-mediterran', titel: 'Mediterraner Veggie', kategorien: ['Vegetarisch', 'Frisch', 'Würzig'], aktiv: true,
    begruendung: 'Ohne Fleisch, aber mit Charakter: Frischkäse macht es cremig, Oliven und Rucola bringen Würze, Balsamico und Olivenöl sorgen für Urlaubsgefühl.',
    konfig: { produktart: 'sub', groesse: 15, brotId: 'brot-cheese-oregano', hauptzutatId: 'haupt-veggie-delite', kaeseIds: ['kaese-frischkaese'], toasten: true, gemueseIds: ['gemuese-salat', 'gemuese-tomaten', 'gemuese-gurken', 'gemuese-oliven', 'gemuese-rucola', 'gemuese-zwiebeln'], saucenIds: ['sauce-balsamico', 'sauce-olivenoel'], gewuerzIds: ['gewuerz-pfeffer'], extraIds: [], snackIds: [], getraenkIds: [], menue: false, menueGetraenkId: null, menueBeilageId: null, signatureId: null },
  })
}

d.version = Math.max(d.version, 2)
d.stand = HEUTE
writeFileSync(pfad, JSON.stringify(d, null, 1) + '\n')
console.log('Artikel:', d.artikel.length)
