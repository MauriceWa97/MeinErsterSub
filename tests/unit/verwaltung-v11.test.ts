import { describe, expect, it } from 'vitest'
import { STANDARD_DATEN } from '../../src/data/standard'
import { pruefeDatenqualitaet } from '../../src/lib/datenqualitaet'
import { Katalog } from '../../src/lib/katalog'
import { validiereDatenbestand } from '../../src/lib/validierung'

const kopie = () => structuredClone(STANDARD_DATEN)

describe('Kategorien (v1.1)', () => {
  it('liefert 11 Systemkategorien in Standardreihenfolge', () => {
    const k = new Katalog(kopie()).kategorien()
    expect(k.filter((x) => x.system)).toHaveLength(11)
    expect(k[0].id).toBe('signature')
  })
  it('Umbenennen und Sortieren wirkt, Pflichtkategorien bleiben aktiv', () => {
    const d = kopie()
    d.kategorien = new Katalog(d).kategorien().map((k) => (k.id === 'brot' ? { ...k, label: 'Brote', sortierung: 1, aktiv: false } : k.id === 'snack' ? { ...k, aktiv: false } : k))
    const kat = new Katalog(d)
    expect(kat.kategorien()[0].id).toBe('brot')
    expect(kat.label('brot')).toBe('Brote')
    expect(kat.kategorieAktiv('brot')).toBe(true)
    expect(kat.kategorieAktiv('snack')).toBe(false)
    expect(kat.liste('snack')).toHaveLength(0)
    expect(kat.liste('brot').length).toBeGreaterThan(0)
  })
  it('eigene Kategorie wird validiert, unbekannte Zuordnung ist ein Hinweis', () => {
    const d = kopie()
    d.kategorien = [...new Katalog(d).kategorien(), { id: 'eigen-aktion', label: 'Aktion', sortierung: 999, aktiv: true, system: false, basis: 'snack' }]
    d.artikel[0] = { ...d.artikel[0], eigeneKategorie: 'gibt-es-nicht' }
    const v = validiereDatenbestand(d)
    expect(v.ok).toBe(true)
    expect(v.warnungen.some((w) => w.includes('gibt-es-nicht'))).toBe(true)
    expect(v.daten?.kategorien?.some((k) => k.id === 'eigen-aktion')).toBe(true)
  })
})

describe('Kombinationen (v1.1)', () => {
  it('Standarddaten enthalten 23 gültige Kombinationen', () => {
    const v = validiereDatenbestand(kopie())
    expect(v.ok).toBe(true)
    expect(v.daten?.kombinationen).toHaveLength(23)
  })
  it('blendet Kombinationen mit nicht verfügbarer Zutat automatisch aus', () => {
    const d = kopie()
    const k = new Katalog(d).kombinationen()[0]
    const vorher = new Katalog(d).kombinationen().length
    d.artikel = d.artikel.map((a) => (a.id === k.konfig.hauptzutatId ? { ...a, verfuegbarkeit: 'moeglicherweise_eingestellt' } : a))
    const kat = new Katalog(d)
    expect(kat.kombinationen().some((x) => x.id === k.id)).toBe(false)
    expect(kat.kombinationen().length).toBeLessThan(vorher)
    expect(kat.kombinationen(true).some((x) => x.id === k.id)).toBe(true)
  })
  it('deaktivierte Kombination erscheint nicht', () => {
    const d = kopie()
    d.kombinationen = d.kombinationen!.map((k, i) => (i === 0 ? { ...k, aktiv: false } : k))
    expect(new Katalog(d).kombinationen().some((k) => k.id === d.kombinationen![0].id)).toBe(false)
  })
  it('Kombination ohne Hauptzutat ist ein Fehler', () => {
    const d = kopie()
    d.kombinationen = [{ ...d.kombinationen![0], konfig: { ...d.kombinationen![0].konfig, hauptzutatId: null } }]
    expect(validiereDatenbestand(d).ok).toBe(false)
  })
})

describe('Datenqualität (v1.1)', () => {
  it('liefert alle Prüfpunkte und zählt bekannte Lücken', () => {
    const p = pruefeDatenqualitaet(kopie(), new Date('2026-12-10'))
    const nach = Object.fromEntries(p.map((x) => [x.id, x.eintraege.length]))
    expect(Object.keys(nach)).toEqual(expect.arrayContaining(['verfuegbarkeit', 'preis', 'naehrwerte', 'allergene', 'vegan', 'quelle', 'alt', 'kombis', 'signatures']))
    expect(nach.verfuegbarkeit).toBeGreaterThanOrEqual(5)
    expect(nach.quelle).toBe(0)
    // 3 Panini (dreifach Käse, nicht im Konfigurator abbildbar) + BBQ Master (Zusammensetzung unbekannt)
    expect(nach.signatures).toBe(4)
  })
})
