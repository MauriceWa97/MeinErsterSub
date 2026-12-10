import { ALLERGEN_LABEL, type Allergen, type Artikel } from '../data/typen'
import type { Ernaehrung } from './db'

export interface Einschraenkungen {
  ernaehrung: Ernaehrung
  allergien: Allergen[]
  ungeliebt: string[]
}

export const KEINE_EINSCHRAENKUNG: Einschraenkungen = { ernaehrung: 'alles', allergien: [], ungeliebt: [] }

export interface Eignung {
  /** false = darf nicht empfohlen werden */
  geeignet: boolean
  /** harte Ausschlussgründe */
  gruende: string[]
  /** weiche Hinweise (Spuren, unklarer Vegan-Status) */
  warnungen: string[]
}

/**
 * Prüft einen Artikel gegen die hinterlegten Einschränkungen.
 * Regeln:
 * - Ungeliebte Zutaten werden ausgeschlossen.
 * - Vegetarisch/vegan „nein“ → ausgeschlossen; „unbekannt“ → Warnhinweis.
 * - Allergen enthalten → ausgeschlossen; nur „Spuren“ → Warnhinweis.
 * - Allergenstatus unbekannt + hinterlegte Allergien → ausgeschlossen
 *   (unbekannt darf nie automatisch als geeignet gelten).
 */
export function pruefeArtikel(a: Artikel, e: Einschraenkungen): Eignung {
  const gruende: string[] = []
  const warnungen: string[] = []

  if (e.ungeliebt.includes(a.id)) gruende.push('steht auf deiner „Mag ich nicht“-Liste')

  if (e.ernaehrung === 'vegan') {
    if (a.vegan === 'nein') gruende.push('nicht vegan')
    else if (a.vegan === 'unbekannt') warnungen.push('nicht offiziell als vegan gekennzeichnet – bitte in der Filiale nachfragen')
  } else if (e.ernaehrung === 'vegetarisch') {
    if (a.vegetarisch === 'nein') gruende.push('nicht vegetarisch')
    else if (a.vegetarisch === 'unbekannt') warnungen.push('vegetarisch nicht offiziell bestätigt (z. B. Lab im Käse unbekannt)')
  }

  if (e.allergien.length) {
    if (a.allergene.status === 'unbekannt') {
      gruende.push('keine offiziellen Allergeninformationen vorhanden')
    } else {
      for (const al of e.allergien) {
        if (a.allergene.enthalten.includes(al)) gruende.push(`enthält ${ALLERGEN_LABEL[al]}`)
        else if (a.allergene.spuren.includes(al)) warnungen.push(`kann Spuren von ${ALLERGEN_LABEL[al]} enthalten`)
      }
    }
  }
  return { geeignet: gruende.length === 0, gruende, warnungen }
}

export function einschraenkungAktiv(e: Einschraenkungen): boolean {
  return e.ernaehrung !== 'alles' || e.allergien.length > 0 || e.ungeliebt.length > 0
}
