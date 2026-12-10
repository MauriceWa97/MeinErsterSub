import { describe, expect, it } from 'vitest'
import { bestellsatz } from '../../src/lib/bestellsatz'
import { pruefeArtikel, KEINE_EINSCHRAENKUNG } from '../../src/lib/filter'
import { dreiEmpfehlungen, NEUTRALE_VORLIEBEN, zufallsSub } from '../../src/lib/empfehlung'
import { preise } from '../../src/lib/berechnung'
import { bereinigeKonfig } from '../../src/lib/konfigValidierung'
import { schritteFuer } from '../../src/lib/schritte'
import { kat, seeded, sub } from './hilfe'

describe('Bestellsatz', () => {
  it('entsteht dynamisch aus der Zusammenstellung', () => {
    const s = bestellsatz(sub({ groesse: 30 }), kat)
    expect(s).toMatch(/30-cm-Sub mit Chicken Teriyaki/)
    expect(s).toMatch(/getoastet/)
    expect(s).toMatch(/Sweet-Onion-Soße/)
  })
  it('ohne Käse wird erwähnt', () => {
    expect(bestellsatz(sub({ kaeseIds: [] }), kat)).toMatch(/ohne Käse/i)
  })
})

describe('Dynamische Schritte', () => {
  it('Salat ohne Größe, Brot und Toasten', () => {
    const s = schritteFuer(sub({ produktart: 'salat' }))
    expect(s).not.toContain('groesse')
    expect(s).not.toContain('brot')
    expect(s).not.toContain('toasten')
  })
  it('Wrap ohne Größe/Brot, aber mit Toasten', () => {
    const s = schritteFuer(sub({ produktart: 'wrap' }))
    expect(s).toContain('toasten')
    expect(s).not.toContain('brot')
  })
})

describe('Ernährungs- und Allergenfilter', () => {
  const tuna = kat.get('haupt-tuna')!
  it('Allergen enthalten → ausgeschlossen mit Begründung', () => {
    const e = pruefeArtikel(tuna, { ...KEINE_EINSCHRAENKUNG, allergien: ['fisch'] })
    expect(e.geeignet).toBe(false)
    expect(e.gruende.join()).toMatch(/Fisch/)
  })
  it('unbekannter Allergenstatus gilt bei Allergien NIE als geeignet', () => {
    const e = pruefeArtikel(kat.get('haupt-cheesy-gouda')!, { ...KEINE_EINSCHRAENKUNG, allergien: ['senf'] })
    expect(e.geeignet).toBe(false)
  })
  it('vegan: Fleisch ausgeschlossen, unbekannter Status nur Warnung', () => {
    expect(pruefeArtikel(kat.get('haupt-chicken-teriyaki')!, { ...KEINE_EINSCHRAENKUNG, ernaehrung: 'vegan' }).geeignet).toBe(false)
    const unbekannt = kat.daten.artikel.find((a) => a.vegan === 'unbekannt' && a.vegetarisch !== 'nein')
    if (unbekannt) expect(pruefeArtikel(unbekannt, { ...KEINE_EINSCHRAENKUNG, ernaehrung: 'vegan' }).warnungen.length).toBeGreaterThan(0)
  })
  it('„Mag ich nicht“ schließt aus', () => {
    expect(pruefeArtikel(tuna, { ...KEINE_EINSCHRAENKUNG, ungeliebt: ['haupt-tuna'] }).geeignet).toBe(false)
  })
})

describe('Empfehlungen & Zufallsgenerator', () => {
  it('liefert drei unterschiedliche, vollständige Empfehlungen', () => {
    const e = dreiEmpfehlungen(kat, NEUTRALE_VORLIEBEN, KEINE_EINSCHRAENKUNG)
    expect(e.length).toBe(3)
    expect(new Set(e.map((x) => x.konfig.hauptzutatId)).size).toBe(3)
    for (const x of e) expect(x.konfig.hauptzutatId).toBeTruthy()
  })
  it('Empfehlungen respektieren Allergien', () => {
    const e = dreiEmpfehlungen(kat, NEUTRALE_VORLIEBEN, { ...KEINE_EINSCHRAENKUNG, allergien: ['fisch', 'milch'] })
    for (const x of e) {
      const ids = [x.konfig.hauptzutatId, x.konfig.brotId, ...x.konfig.kaeseIds, ...x.konfig.saucenIds, ...x.konfig.gemueseIds].filter(Boolean) as string[]
      for (const id of ids) expect(pruefeArtikel(kat.get(id)!, { ...KEINE_EINSCHRAENKUNG, allergien: ['fisch', 'milch'] }).geeignet, id).toBe(true)
    }
  })
  it('Zufalls-Sub hält das Preislimit ein', () => {
    for (let s = 1; s <= 20; s++) {
      const r = zufallsSub(kat, { einschraenkungen: KEINE_EINSCHRAENKUNG, vorlieben: null, maxPreis: 8.5, produktart: 'sub', groesse: 15 }, seeded(s))
      if (r.ok) expect(preise(r.konfig, kat).gesamt!).toBeLessThanOrEqual(8.5)
    }
  })
  it('unerfüllbares Preislimit wird verständlich erklärt', () => {
    const r = zufallsSub(kat, { einschraenkungen: KEINE_EINSCHRAENKUNG, vorlieben: null, maxPreis: 2, produktart: 'sub', groesse: 30 }, seeded(1))
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.grund).toMatch(/€|Preis/)
  })
  it('Zufalls-Sub empfiehlt keine ausgeschlossenen Zutaten', () => {
    const e = { ...KEINE_EINSCHRAENKUNG, ernaehrung: 'vegetarisch' as const }
    for (let s = 1; s <= 20; s++) {
      const r = zufallsSub(kat, { einschraenkungen: e, vorlieben: null, maxPreis: null, produktart: 'egal', groesse: 15 }, seeded(s))
      if (r.ok) expect(kat.get(r.konfig.hauptzutatId)!.vegetarisch).not.toBe('nein')
    }
  })
})

describe('Import von Zusammenstellungen', () => {
  it('verwirft unbekannte IDs und Felder', () => {
    const k = bereinigeKonfig({ produktart: 'sub', groesse: 15, hauptzutatId: 'haupt-tuna', gemueseIds: ['gemuese-salat', '<script>', 'gibts-nicht'], __proto__: { boese: 1 }, extra: 'x' }, kat)
    expect(k?.gemueseIds).toEqual(['gemuese-salat'])
    expect((k as unknown as Record<string, unknown>).extra).toBeUndefined()
  })
  it('ohne Produktart/Hauptzutat → abgelehnt', () => {
    expect(bereinigeKonfig({ brotId: 'brot-italian' }, kat)).toBeNull()
    expect(bereinigeKonfig('kaputt', kat)).toBeNull()
  })
})
