import { KOMBINATIONEN } from '../data/kombinationen'
import { ABSCHALTBARE_KATEGORIEN, KATEGORIE_LABEL, type Artikel, type Datenbestand, type Kategorie, type KategorieDef, type Kombination, UNSICHER_VERFUEGBAR } from '../data/typen'

/** Standard-Reihenfolge der System-Kategorien (wie im Lexikon v1.0) */
export const SYSTEM_KATEGORIEN: Kategorie[] = ['signature', 'hauptzutat', 'brot', 'kaese', 'gemuese', 'sauce', 'gewuerz', 'extra', 'snack', 'cookie', 'getraenk']

export function standardKategorien(): KategorieDef[] {
  return SYSTEM_KATEGORIEN.map((id, i) => ({ id, label: KATEGORIE_LABEL[id], sortierung: (i + 1) * 10, aktiv: true, system: true, basis: id }))
}

/** Schneller Zugriff auf einen Datenbestand. */
export class Katalog {
  readonly daten: Datenbestand
  private map: Map<string, Artikel>
  private kats: KategorieDef[]

  constructor(daten: Datenbestand) {
    this.daten = daten
    this.map = new Map(daten.artikel.map((a) => [a.id, a]))
    // Gespeicherte Einstellungen über die Standardliste legen – fehlende System-Kategorien ergänzen (ältere Daten)
    const eigene = daten.kategorien ?? []
    const system = standardKategorien().map((s) => {
      const o = eigene.find((k) => k.id === s.id)
      return o ? { ...s, label: o.label || s.label, sortierung: o.sortierung, aktiv: ABSCHALTBARE_KATEGORIEN.includes(s.id as Kategorie) ? o.aktiv : true } : s
    })
    this.kats = [...system, ...eigene.filter((k) => !k.system && !SYSTEM_KATEGORIEN.includes(k.id as Kategorie))].sort((a, b) => a.sortierung - b.sortierung)
  }

  get(id: string | null | undefined): Artikel | undefined {
    return id ? this.map.get(id) : undefined
  }

  /** Alle Kategorien in Anzeige-Reihenfolge (inkl. ausgeblendeter) */
  kategorien(): KategorieDef[] {
    return this.kats
  }

  label(id: string): string {
    return this.kats.find((k) => k.id === id)?.label ?? KATEGORIE_LABEL[id as Kategorie] ?? id
  }

  /** Ist eine System-Kategorie eingeblendet? */
  kategorieAktiv(kat: string): boolean {
    return this.kats.find((k) => k.id === kat)?.aktiv ?? true
  }

  /** Aktive, direkt wählbare Artikel einer Kategorie (ohne interne Bestandteile). */
  liste(kat: Kategorie, inklInaktiv = false): Artikel[] {
    if (!inklInaktiv && !this.kategorieAktiv(kat)) return []
    return this.daten.artikel.filter(
      (a) =>
        a.kategorie === kat &&
        (inklInaktiv || a.aktiv) &&
        a.gruppe !== 'Bestandteil' &&
        !a.id.startsWith('zutat-') &&
        a.verfuegbarkeit !== 'nicht_mehr',
    )
  }

  /** Eigene Kombinationsempfehlungen (aus dem Datenbestand, sonst die mitgelieferten) */
  kombinationen(inklInaktiv = false): Kombination[] {
    const alle = this.daten.kombinationen ?? KOMBINATIONEN
    return inklInaktiv ? alle : alle.filter((k) => k.aktiv !== false && this.kombiVerfuegbar(k))
  }

  /** Automatische Verfügbarkeitsprüfung: alle Zutaten aktiv und sicher erhältlich? */
  kombiVerfuegbar(k: Kombination): boolean {
    const c = k.konfig
    const ids = [c.brotId, c.hauptzutatId, ...c.kaeseIds, ...c.gemueseIds, ...c.saucenIds, ...c.gewuerzIds, ...c.extraIds].filter((x): x is string => Boolean(x))
    return ids.every((id) => {
      const a = this.map.get(id)
      return a !== undefined && a.aktiv && a.verfuegbarkeit !== 'nicht_mehr' && !UNSICHER_VERFUEGBAR.includes(a.verfuegbarkeit) && this.kategorieAktiv(a.kategorie)
    })
  }

  quelle(id: string) {
    return this.daten.quellen.find((q) => q.id === id)
  }
}
