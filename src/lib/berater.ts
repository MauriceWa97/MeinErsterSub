import type { Geschmacksprofil, Produktart } from '../data/typen'
import type { Ernaehrung, Profil } from './db'
import { NEUTRALE_VORLIEBEN, type Vorlieben } from './empfehlung'

export interface TestAntworten {
  ernaehrung: Ernaehrung
  gruppen: string[]
  schaerfe: number
  suess: number
  wuerzig: number
  cremig: number
  frisch: number
  rauchig: number
  herzhaft: number
  toasten: boolean | null
  lieblingsGemuese: string[]
  ungeliebt: string[]
  kaese: string | 'kein' | null
  produktart: Produktart
  groesse: 15 | 30
}

export const START_ANTWORTEN: TestAntworten = {
  ernaehrung: 'alles',
  gruppen: [],
  schaerfe: 1,
  suess: 1.5,
  wuerzig: 1.5,
  cremig: 1.5,
  frisch: 2,
  rauchig: 1,
  herzhaft: 1.5,
  toasten: true,
  lieblingsGemuese: [],
  ungeliebt: [],
  kaese: null,
  produktart: 'sub',
  groesse: 15,
}

export function geschmacksprofilAus(a: TestAntworten): Geschmacksprofil {
  return { wuerzig: a.wuerzig, suess: a.suess, cremig: a.cremig, frisch: a.frisch, herzhaft: a.herzhaft, scharf: a.schaerfe, rauchig: a.rauchig }
}

export function vorliebenAus(a: TestAntworten): Vorlieben {
  return {
    geschmack: geschmacksprofilAus(a),
    maxSchaerfe: a.schaerfe,
    gruppen: a.ernaehrung === 'vegan' ? ['Vegan'] : a.ernaehrung === 'vegetarisch' ? ['Vegetarisch', 'Vegan'] : a.gruppen,
    lieblings: a.lieblingsGemuese,
    kaese: a.kaese,
    toasten: a.toasten,
    produktart: a.produktart,
    groesse: a.groesse,
  }
}

/** Vorlieben aus einem gespeicherten Profil (oder neutral) */
export function vorliebenAusProfil(p: Profil | null): Vorlieben {
  const a = p?.testAntworten as TestAntworten | undefined
  if (a && typeof a === 'object' && 'schaerfe' in a) {
    const v = vorliebenAus({ ...START_ANTWORTEN, ...a })
    return { ...v, lieblings: [...new Set([...v.lieblings, ...(p?.lieblingsZutaten ?? [])])] }
  }
  return { ...NEUTRALE_VORLIEBEN, lieblings: p?.lieblingsZutaten ?? [] }
}

export function profilTyp(a: TestAntworten): { titel: string; text: string } {
  if (a.schaerfe >= 3) return { titel: 'Feuerprobe bestanden 🔥', text: 'Du liebst es scharf. Jalapeños und X-spicy Chipotle sind deine Freunde.' }
  if (a.suess >= 2.5 && a.cremig >= 2) return { titel: 'Süß-cremiger Genießer 🍯', text: 'Du magst es rund, süßlich und cremig – Sweet Onion und Honey Oat passen perfekt.' }
  if (a.rauchig >= 2.5) return { titel: 'Grillmeister 🔥🍖', text: 'Rauchige BBQ-Aromen sind genau dein Ding.' }
  if (a.frisch >= 2.5 && a.cremig < 2) return { titel: 'Frische-Fan 🥗', text: 'Knackiges Gemüse und leichte Soßen – frisch und unbeschwert.' }
  if (a.wuerzig >= 2.5 || a.herzhaft >= 2.5) return { titel: 'Würz-Profi 🌶️', text: 'Kräftig und herzhaft darf es sein – mit Charakter.' }
  return { titel: 'Entspannter Allrounder 😊', text: 'Du bist offen für vieles und magst es ausgewogen. Perfekt für den Einstieg!' }
}
