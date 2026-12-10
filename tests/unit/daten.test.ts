import { describe, expect, it } from 'vitest'
import { STANDARD_DATEN } from '../../src/data/standard'
import { KOMBINATIONEN } from '../../src/data/kombinationen'
import { FRAGEN, BESTEHEN_AB, FRAGEN_PRO_TEST } from '../../src/data/fragen'
import { validiereDatenbestand } from '../../src/lib/validierung'
import { kat } from './hilfe'

describe('Produktdatenbestand', () => {
  const v = validiereDatenbestand(structuredClone(STANDARD_DATEN))
  it('besteht die eigene Validierung ohne Fehler', () => {
    expect(v.fehler).toEqual([])
    expect(v.ok).toBe(true)
  })
  it('enthält alle Pflichtkategorien', () => {
    for (const k of ['brot', 'hauptzutat', 'kaese', 'gemuese', 'sauce', 'extra', 'snack', 'cookie', 'getraenk'] as const) expect(kat.liste(k).length).toBeGreaterThan(0)
  })
  it('unbekannte Nährwerte sind null und niemals stillschweigend 0', () => {
    const brookie = STANDARD_DATEN.artikel.find((a) => a.id === 'cookie-brookie')
    expect(brookie?.naehrwerte?.salz).toBeNull()
  })
  it('Artikel ohne offizielle Allergenangaben sind als „unbekannt“ markiert', () => {
    const gouda = STANDARD_DATEN.artikel.find((a) => a.id === 'haupt-cheesy-gouda')!
    expect(gouda.allergene.status).toBe('unbekannt')
  })
  it('jeder Artikel hat mindestens eine Quelle', () => {
    expect(STANDARD_DATEN.artikel.filter((a) => a.aktiv && a.quellen.length === 0).map((a) => a.id)).toEqual([])
  })
  it('Kombinationen verweisen nur auf existierende, aktive Artikel', () => {
    for (const k of KOMBINATIONEN) {
      const ids = [k.konfig.brotId, k.konfig.hauptzutatId, ...k.konfig.kaeseIds, ...k.konfig.gemueseIds, ...k.konfig.saucenIds, ...k.konfig.extraIds].filter(Boolean) as string[]
      for (const id of ids) expect(kat.get(id)?.aktiv, `${k.id}: ${id}`).toBe(true)
    }
  })
  it('Führerschein: genügend Fragen, gültige Lösungen, dokumentierte Bestehensgrenze 75 %', () => {
    expect(FRAGEN.length).toBeGreaterThanOrEqual(FRAGEN_PRO_TEST * 2)
    for (const f of FRAGEN) expect(f.richtig).toBeLessThan(f.antworten.length)
    expect(new Set(FRAGEN.map((f) => f.id)).size).toBe(FRAGEN.length)
    expect(BESTEHEN_AB / FRAGEN_PRO_TEST).toBe(0.75)
  })
})
