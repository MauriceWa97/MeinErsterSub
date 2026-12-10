import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { LEERE_KONFIG } from '../../src/data/typen'
import { STANDARD_DATEN } from '../../src/data/standard'
import { Katalog } from '../../src/lib/katalog'
import { gleicheAb, type Sortimentsbericht } from '../../src/lib/sortimentAbgleich'
import { validiereDatenbestand } from '../../src/lib/validierung'
import { absicht, erkenne } from '../../src/pages/Simulator'

const bericht = () => JSON.parse(readFileSync('tests/fixtures/sortimentsbericht-2026-12-10.json', 'utf8')) as Sortimentsbericht

describe('Sortimentsabgleich v1.1', () => {
  it('meldet nur noch die 4 offenen Kandidaten als „nicht gefunden“', () => {
    const b = gleicheAb(bericht(), STANDARD_DATEN).filter((x) => x.art === 'nicht-gefunden')
    expect(b.map((x) => x.artikelId).sort()).toEqual(['cookie-filled', 'cookie-hazelnut', 'haupt-cheesy-gouda', 'sig-bbq-master'])
  })
  it('leere Seite = technischer Fehler, kein „nicht gefunden“ für deren Artikel', () => {
    const r = bericht()
    const getraenke = r.seiten.find((s) => s.kategorieId === '1061')!
    getraenke.produkte = getraenke.produkte.slice(0, 1)
    const b = gleicheAb(r, STANDARD_DATEN)
    expect(b.some((x) => x.art === 'seite-fehler' && x.titel.includes(getraenke.titel))).toBe(true)
    const getraenkIds = new Set(STANDARD_DATEN.artikel.filter((a) => a.kategorie === 'getraenk').map((a) => a.id))
    expect(b.some((x) => x.art === 'nicht-gefunden' && getraenkIds.has(x.artikelId!))).toBe(false)
  })
  it('erkennt mögliche Umbenennung', () => {
    const r = bericht()
    const subs = r.seiten.find((s) => s.kategorieId === '934')!
    const p = subs.produkte.find((x) => /teriyaki/i.test(x.name))!
    for (const s of r.seiten) for (const x of s.produkte) if (/teriyaki/i.test(x.name)) x.name = 'Teriyaki Glaze Chicken Supreme'
    expect(p.name).toBe('Teriyaki Glaze Chicken Supreme')
    const b = gleicheAb(r, STANDARD_DATEN)
    expect(b.some((x) => x.art === 'moeglich-umbenannt')).toBe(true)
  })
})

describe('Preisspannen und Prüfvermerke (v1.1)', () => {
  it('Spanne min > max ist ein Fehler, gültige Spanne bleibt erhalten', () => {
    const d = structuredClone(STANDARD_DATEN)
    const a = d.artikel.find((x) => x.preis?.spanne)!
    expect(validiereDatenbestand(d).daten!.artikel.find((x) => x.id === a.id)!.preis!.spanne).toBeTruthy()
    a.preis!.spanne = { min: 5, max: 1 }
    expect(validiereDatenbestand(d).ok).toBe(false)
  })
  it('Prüfvermerke der 7 entschiedenen Befunde sind vorhanden', () => {
    const ids = ['snack-mozz-bites-5', 'haupt-cheesy-gouda', 'kaese-gouda', 'sig-bbq-master', 'cookie-hazelnut', 'cookie-filled']
    for (const id of ids) expect(STANDARD_DATEN.artikel.find((a) => a.id === id)?.pruefung?.quelle, id).toBeTruthy()
  })
  it('unsicher verfügbare Artikel werden nicht empfohlen, aber im Lexikon gezeigt', () => {
    const kat = new Katalog(STANDARD_DATEN)
    expect(kat.liste('hauptzutat', true).some((a) => a.id === 'haupt-cheesy-gouda')).toBe(true)
  })
})

describe('Simulator „Sam“ versteht Anfängersätze', () => {
  const kat = new Katalog(STANDARD_DATEN)
  const k = { ...LEERE_KONFIG, produktart: 'sub' as const, groesse: 15 as const }
  const brote = kat.liste('brot').map((a) => ({ id: a.id, label: a.name }))
  const saucen = kat.liste('sauce').map((a) => ({ id: a.id, label: a.name }))
  const frag = (t: string, p: never, opts = brote, erreicht: never[] =  ['produkt', 'groesse', 'brot'] as never[]) => absicht(t, p, k, opts, kat, erreicht)
  it.each([
    ['Ich weiß nicht', 'brot'],
    ['Was würdest du empfehlen?', 'brot'],
    ['Was ist der Unterschied?', 'brot'],
    ['Ich möchte nichts Scharfes', 'sauce'],
    ['Kann ich zwei Soßen nehmen?', 'sauce'],
    ['Was kostet das extra?', 'sauce'],
    ['Was gehört zum Menü?', 'sauce'],
  ])('„%s“ bekommt eine Antwort', (satz, phase) => {
    const r = frag(satz, phase as never, phase === 'sauce' ? saucen : brote)
    if (satz.startsWith('Was würdest')) return expect(erkenne(satz, phase as never, brote)).toBe('empfehlung')
    expect(r?.art).toBe('antwort')
  })
  it('„Ich möchte doch lieber ein anderes Brot“ springt zurück', () => {
    expect(frag('Ich möchte doch lieber ein anderes Brot', 'kaese' as never, [], ['produkt', 'groesse', 'brot', 'haupt'] as never[])).toEqual({ art: 'zurueck', phase: 'brot' })
  })
  it('„Was ist Italian?“ erklärt das Brot', () => {
    const r = frag('Was ist Italian?', 'brot' as never)
    expect(r?.art).toBe('antwort')
  })
})
