import type { SubKonfig } from '../data/typen'

export type SchrittId =
  | 'produkt'
  | 'groesse'
  | 'brot'
  | 'haupt'
  | 'kaese'
  | 'toasten'
  | 'gemuese'
  | 'sauce'
  | 'gewuerz'
  | 'extras'
  | 'snacks'
  | 'getraenke'
  | 'menue'
  | 'uebersicht'

export const SCHRITT_TITEL: Record<SchrittId, string> = {
  produkt: 'Produkt',
  groesse: 'Größe',
  brot: 'Brot',
  haupt: 'Hauptzutat',
  kaese: 'Käse',
  toasten: 'Toasten',
  gemuese: 'Gemüse',
  sauce: 'Soßen',
  gewuerz: 'Gewürze',
  extras: 'Extras',
  snacks: 'Snacks',
  getraenke: 'Getränke',
  menue: 'Menü',
  uebersicht: 'Übersicht',
}

/** Die Schritte passen sich dynamisch an die gewählte Produktart an. */
export function schritteFuer(k: SubKonfig, ausgeblendet: SchrittId[] = []): SchrittId[] {
  const s: SchrittId[] = ['produkt']
  if (k.produktart === 'sub' || k.produktart === null) s.push('groesse', 'brot')
  s.push('haupt', 'kaese')
  if (k.produktart === 'sub' || k.produktart === 'wrap' || k.produktart === null) s.push('toasten')
  s.push('gemuese', 'sauce', 'gewuerz', 'extras', 'snacks', 'getraenke', 'menue', 'uebersicht')
  return s.filter((x) => !ausgeblendet.includes(x))
}

/** Optionale Schritte, deren Kategorien im Verwaltungsbereich ausgeblendet wurden */
export function ausgeblendeteSchritte(aktiv: (kat: string) => boolean): SchrittId[] {
  const aus: SchrittId[] = []
  if (!aktiv('gewuerz')) aus.push('gewuerz')
  if (!aktiv('extra')) aus.push('extras')
  if (!aktiv('snack') && !aktiv('cookie')) aus.push('snacks')
  if (!aktiv('getraenk')) aus.push('getraenke', 'menue')
  return aus
}

/** Ist ein Pflichtschritt erledigt? */
export function schrittErledigt(id: SchrittId, k: SubKonfig): boolean {
  switch (id) {
    case 'produkt':
      return k.produktart !== null
    case 'groesse':
      return k.groesse !== null
    case 'brot':
      return k.brotId !== null
    case 'haupt':
      return k.hauptzutatId !== null
    case 'toasten':
      return k.toasten !== null
    default:
      return true
  }
}

export const PFLICHT: SchrittId[] = ['produkt', 'groesse', 'brot', 'haupt']
