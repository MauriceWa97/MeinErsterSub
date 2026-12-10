import { describe, expect, it } from 'vitest'
import { dreiEmpfehlungen, NEUTRALE_VORLIEBEN, type Vorlieben } from '../../src/lib/empfehlung'
import type { Einschraenkungen } from '../../src/lib/filter'
import { bestandteile } from '../../src/lib/berechnung'
import { kat } from './hilfe'

const N = NEUTRALE_VORLIEBEN
const g = (o: Partial<Vorlieben['geschmack']>) => ({ ...N.geschmack, ...o })
const offen: Einschraenkungen = { ernaehrung: 'alles', allergien: [], ungeliebt: [] }

const PROFILE: Record<string, [Vorlieben, Einschraenkungen]> = {
  'mag milde Hähnchengerichte': [{ ...N, gruppen: ['Hähnchen'], maxSchaerfe: 0, geschmack: g({ scharf: 0, wuerzig: 0.5 }) }, offen],
  'mag scharfes Essen': [{ ...N, maxSchaerfe: 3, geschmack: g({ scharf: 3, wuerzig: 3 }) }, offen],
  'mag cremige Soßen': [{ ...N, geschmack: g({ cremig: 3 }) }, offen],
  'mag süßliche Soßen': [{ ...N, geschmack: g({ suess: 3 }) }, offen],
  'isst vegetarisch': [{ ...N, gruppen: ['Vegetarisch', 'Vegan'] }, { ...offen, ernaehrung: 'vegetarisch' }],
  'isst vegan': [{ ...N, gruppen: ['Vegan'] }, { ...offen, ernaehrung: 'vegan' }],
  'mag keine Zwiebeln': [N, { ...offen, ungeliebt: ['gemuese-zwiebeln', 'gemuese-roestzwiebeln', 'sauce-sweet-onion'] }],
  'mag es herzhaft/proteinreich': [{ ...N, geschmack: g({ herzhaft: 3 }) }, offen],
  'hat mehrere Ausschlüsse': [N, { ...offen, allergien: ['milch', 'senf'], ungeliebt: ['gemuese-oliven', 'gemuese-jalapenos', 'gemuese-gurken', 'haupt-tuna'] }],
}

describe('Geschmacksberater: Profile aus dem Auftrag v1.1', () => {
  for (const [name, [v, e]] of Object.entries(PROFILE)) {
    it(`Person ${name}: drei unterschiedliche, passende Vorschläge`, () => {
      const r = dreiEmpfehlungen(kat, v, e)
      expect(r.length).toBeGreaterThanOrEqual(2)
      // keine drei nahezu identischen Subs: Hauptzutaten unterscheiden sich
      const haupt = r.map((x) => x.konfig.hauptzutatId)
      expect(new Set(haupt).size).toBe(haupt.length)
      for (const x of r) {
        const teile = bestandteile(x.konfig, kat).map((b) => b.artikel)
        // ungeliebte Zutaten tauchen nie auf
        for (const u of e.ungeliebt) expect(teile.map((a) => a.id)).not.toContain(u)
        // Allergien: keine enthaltenen Allergene, keine unbekannten Angaben
        if (e.allergien.length) for (const a of teile) {
          expect(a.allergene.status).toBe('bekannt')
          for (const al of e.allergien) expect(a.allergene.enthalten).not.toContain(al)
        }
        if (e.ernaehrung === 'vegan') for (const a of teile) expect(a.vegan).not.toBe('nein')
        if (e.ernaehrung === 'vegetarisch') for (const a of teile) expect(a.vegetarisch).not.toBe('nein')
        if (v.maxSchaerfe === 0) for (const a of teile) expect(a.schaerfe ?? 0).toBe(0)
        // unsichere Verfügbarkeit wird nie empfohlen
        for (const a of teile) expect(['moeglicherweise_eingestellt', 'unbekannt']).not.toContain(a.verfuegbarkeit)
      }
    })
  }

  it('scharfes Profil bekommt mindestens einen scharfen Vorschlag', () => {
    const [v, e] = PROFILE['mag scharfes Essen']
    const r = dreiEmpfehlungen(kat, v, e)
    expect(r.some((x) => bestandteile(x.konfig, kat).some((b) => (b.artikel.schaerfe ?? 0) >= 2))).toBe(true)
  })
})
