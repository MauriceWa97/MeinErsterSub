import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { STANDARD_DATEN } from '../../src/data/standard'
import { vergleicheDaten } from '../../src/lib/datenDiff'
import { gleicheAb, istSortimentsbericht, namePasst, type Sortimentsbericht } from '../../src/lib/sortimentAbgleich'
import { validiereDatenbestand } from '../../src/lib/validierung'

const basis = () => structuredClone(STANDARD_DATEN)

describe('Import-Validierung (Sicherheit)', () => {
  it('lehnt Nicht-Objekte und fehlende Artikelliste ab', () => {
    expect(validiereDatenbestand(null).ok).toBe(false)
    expect(validiereDatenbestand([]).ok).toBe(false)
    expect(validiereDatenbestand({ foo: 1 }).ok).toBe(false)
  })
  it('lehnt javascript:-Links ab', () => {
    const d = basis()
    d.quellen[0].url = 'javascript:alert(1)'
    const v = validiereDatenbestand(d)
    expect(v.ok).toBe(false)
    expect(v.fehler.join()).toMatch(/https/)
  })
  it('lehnt SVG-Bilder ab (könnten Skripte enthalten)', () => {
    const d = basis()
    d.artikel[0].bild.dataUrl = 'data:image/svg+xml;base64,PHN2Zz48c2NyaXB0Lz48L3N2Zz4='
    expect(validiereDatenbestand(d).ok).toBe(false)
  })
  it('entfernt unbekannte Felder (Whitelist)', () => {
    const d = basis() as unknown as Record<string, unknown> & { artikel: Record<string, unknown>[] }
    d.artikel[0].boeseFeld = '<img onerror=alert(1)>'
    d.extra = 1
    const v = validiereDatenbestand(d)
    expect(v.ok).toBe(true)
    expect((v.daten!.artikel[0] as unknown as Record<string, unknown>).boeseFeld).toBeUndefined()
  })
  it('erkennt doppelte IDs und kaputte Referenzen', () => {
    const d = basis()
    d.artikel.push({ ...d.artikel[0] })
    d.artikel[1].passtZu = ['gibt-es-nicht']
    const v = validiereDatenbestand(d)
    expect(v.fehler.join()).toMatch(/doppelt/)
    expect(v.fehler.join()).toMatch(/unbekannten Artikel/)
  })
  it('Text statt Zahl bei Nährwerten ist ein Fehler, leer = unbekannt (null)', () => {
    const d = basis() as unknown as { artikel: { naehrwerte: Record<string, unknown> | null }[] }
    const i = d.artikel.findIndex((a) => a.naehrwerte)
    d.artikel[i].naehrwerte!.kcal = 'viel'
    expect(validiereDatenbestand(d).ok).toBe(false)
    d.artikel[i].naehrwerte!.kcal = null
    expect(validiereDatenbestand(d).ok).toBe(true)
  })
})

describe('Änderungsvergleich', () => {
  it('findet neue, entfernte und geänderte Artikel feldgenau', () => {
    const neu = basis()
    neu.artikel[0] = { ...neu.artikel[0], name: 'Umbenannt' }
    const entfernt = neu.artikel.splice(1, 1)[0]
    neu.artikel.push({ ...neu.artikel[2], id: 'ganz-neu' })
    const d = vergleicheDaten(STANDARD_DATEN, neu)
    expect(d.neu.map((a) => a.id)).toEqual(['ganz-neu'])
    expect(d.entfernt.map((a) => a.id)).toEqual([entfernt.id])
    expect(d.geaendert[0].felder.find((f) => f.feld === 'name')?.neu).toBe('Umbenannt')
  })
})

describe('Sortimentsabgleich', () => {
  const bericht = JSON.parse(readFileSync('tests/fixtures/sortimentsbericht-2026-12-10.json', 'utf8')) as Sortimentsbericht
  it('erkennt das Berichtsformat', () => {
    expect(istSortimentsbericht(bericht)).toBe(true)
    expect(istSortimentsbericht({})).toBe(false)
  })
  it('Namensabgleich toleriert Zusätze und Schreibvarianten', () => {
    const a = (name: string) => ({ ...STANDARD_DATEN.artikel[0], name })
    expect(namePasst('Nacho Chicken Classic', a('Nacho Chicken'))).toBe(true)
    expect(namePasst('Beef Chilli', a('Beef Chili'))).toBe(true)
    expect(namePasst('Pepsi® Regular 0,5L Einweg', a('Pepsi® Regular 0,5 l'))).toBe(true)
    expect(namePasst('Rotisserie-Style Chicken', a('Rotisserie-Style Chicken / Pulled Chicken Breast'))).toBe(true)
    expect(namePasst('Chicken Teriyaki', a('Tuna'))).toBe(false)
  })
  it('liefert nur Prüfhinweise; bekannte PDFs werden nicht als neu gemeldet', () => {
    const b = gleicheAb(bericht, STANDARD_DATEN)
    expect(b.filter((x) => x.art === 'pdf-neu')).toEqual([])
    // Hinweise sind möglich (z. B. neue Getränke), aber Hauptprodukte wie Chicken Teriyaki gelten als gefunden
    expect(b.some((x) => x.titel.includes('Chicken Teriyaki'))).toBe(false)
  })
  it('meldet neue PDF-Links und geänderte Beschreibungen gegenüber vorherigem Bericht', () => {
    const neu = structuredClone(bericht)
    neu.naehrwertSeite.pdfs.push({ url: 'https://media.subway.com/neu.pdf', text: 'Neu' })
    neu.seiten[0].produkte[1].beschreibung = 'Geänderter Text'
    const b = gleicheAb(neu, STANDARD_DATEN, bericht)
    expect(b.some((x) => x.art === 'pdf-neu')).toBe(true)
    expect(b.some((x) => x.art === 'beschreibung-geaendert')).toBe(true)
  })
})
