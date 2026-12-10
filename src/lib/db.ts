import Dexie, { type Table } from 'dexie'
import type { Allergen, Datenbestand, Geschmacksprofil, SubKonfig } from '../data/typen'

export type Ernaehrung = 'alles' | 'vegetarisch' | 'vegan'

export interface Profil {
  id?: number
  name: string
  erstellt: string
  ernaehrung: Ernaehrung
  /** freiwillig – jederzeit löschbar */
  allergien: Allergen[]
  /** Artikel-IDs */
  lieblingsZutaten: string[]
  ungeliebteZutaten: string[]
  geschmack: Geschmacksprofil | null
  /** Ergebnis des Geschmackstests (Rohantworten) */
  testAntworten?: Record<string, unknown>
  fuehrerschein?: { bestanden: boolean; datum: string; punkte: number; von: number; titel: string } | null
}

export interface Favorit {
  id?: number
  profilId: number
  erstellt: string
  geaendert: string
  konfig: SubKonfig
  notiz?: string
}

export interface HistorieEintrag {
  id?: number
  profilId: number
  datum: string
  konfig: SubKonfig
  preis: number | null
  kcal: number | null
  kcalVollstaendig: boolean
}

export interface GruppenBestellung {
  id?: number
  name: string
  erstellt: string
  eintraege: { person: string; konfig: SubKonfig }[]
}

export interface DatenOverride {
  id: 'aktiv'
  daten: Datenbestand
  geaendert: string
}

class SubDB extends Dexie {
  profile!: Table<Profil, number>
  favoriten!: Table<Favorit, number>
  historie!: Table<HistorieEintrag, number>
  gruppen!: Table<GruppenBestellung, number>
  datenOverride!: Table<DatenOverride, string>

  constructor() {
    super('mein-erster-sub')
    this.version(1).stores({
      profile: '++id, name',
      favoriten: '++id, profilId, erstellt',
      historie: '++id, profilId, datum',
      gruppen: '++id, erstellt',
      datenOverride: 'id',
    })
  }
}

export const db = new SubDB()

/** Löscht alle persönlichen Daten (Profile, Favoriten, Historie, Gruppen). */
export async function allePersoenlichenDatenLoeschen() {
  await db.transaction('rw', [db.profile, db.favoriten, db.historie, db.gruppen], async () => {
    await db.profile.clear()
    await db.favoriten.clear()
    await db.historie.clear()
    await db.gruppen.clear()
  })
  localStorage.removeItem('mes.aktivesProfil')
  localStorage.removeItem('mes.entwurf')
}

export async function profilLoeschen(id: number) {
  await db.transaction('rw', [db.profile, db.favoriten, db.historie], async () => {
    await db.favoriten.where('profilId').equals(id).delete()
    await db.historie.where('profilId').equals(id).delete()
    await db.profile.delete(id)
  })
}
