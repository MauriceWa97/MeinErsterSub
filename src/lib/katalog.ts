import type { Artikel, Datenbestand, Kategorie } from '../data/typen'

/** Schneller Zugriff auf einen Datenbestand. */
export class Katalog {
  readonly daten: Datenbestand
  private map: Map<string, Artikel>

  constructor(daten: Datenbestand) {
    this.daten = daten
    this.map = new Map(daten.artikel.map((a) => [a.id, a]))
  }

  get(id: string | null | undefined): Artikel | undefined {
    return id ? this.map.get(id) : undefined
  }

  /** Aktive, direkt wählbare Artikel einer Kategorie (ohne interne Bestandteile). */
  liste(kat: Kategorie, inklInaktiv = false): Artikel[] {
    return this.daten.artikel.filter(
      (a) =>
        a.kategorie === kat &&
        (inklInaktiv || a.aktiv) &&
        a.gruppe !== 'Bestandteil' &&
        !a.id.startsWith('zutat-') &&
        a.verfuegbarkeit !== 'nicht_mehr',
    )
  }

  quelle(id: string) {
    return this.daten.quellen.find((q) => q.id === id)
  }
}
