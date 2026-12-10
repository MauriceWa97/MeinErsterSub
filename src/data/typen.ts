/**
 * Zentrale Datentypen für „Mein erster Sub“.
 *
 * Grundregel: Ein unbekannter Wert ist `null` – niemals 0.
 * 0 bedeutet „offiziell 0“ (z. B. 0 g Fett bei Wasser).
 */

export type Wert = number | null

export interface Naehrwerte {
  /** Portionsgröße in g, auf die sich die Werte beziehen */
  portionG: Wert
  kcal: Wert
  fett: Wert
  gesFett: Wert
  kh: Wert
  zucker: Wert
  eiweiss: Wert
  salz: Wert
}

export const NAEHRWERT_FELDER = ['kcal', 'eiweiss', 'kh', 'fett', 'gesFett', 'zucker', 'salz'] as const
export type NaehrwertFeld = (typeof NAEHRWERT_FELDER)[number]

export const NAEHRWERT_LABEL: Record<NaehrwertFeld, { name: string; einheit: string }> = {
  kcal: { name: 'Kalorien', einheit: 'kcal' },
  eiweiss: { name: 'Eiweiß', einheit: 'g' },
  kh: { name: 'Kohlenhydrate', einheit: 'g' },
  fett: { name: 'Fett', einheit: 'g' },
  gesFett: { name: 'davon gesättigte Fettsäuren', einheit: 'g' },
  zucker: { name: 'davon Zucker', einheit: 'g' },
  salz: { name: 'Salz', einheit: 'g' },
}

/** Die 14 nach EU-LMIV kennzeichnungspflichtigen Allergene */
export const ALLERGENE = [
  'gluten',
  'krebstiere',
  'eier',
  'fisch',
  'erdnuesse',
  'soja',
  'milch',
  'schalenfruechte',
  'sellerie',
  'senf',
  'sesam',
  'sulfite',
  'lupinen',
  'weichtiere',
] as const
export type Allergen = (typeof ALLERGENE)[number]

export const ALLERGEN_LABEL: Record<Allergen, string> = {
  gluten: 'Glutenhaltiges Getreide',
  krebstiere: 'Krebstiere',
  eier: 'Eier',
  fisch: 'Fisch',
  erdnuesse: 'Erdnüsse',
  soja: 'Soja',
  milch: 'Milch/Laktose',
  schalenfruechte: 'Schalenfrüchte (Nüsse)',
  sellerie: 'Sellerie',
  senf: 'Senf',
  sesam: 'Sesam',
  sulfite: 'Sulfite',
  lupinen: 'Lupinen',
  weichtiere: 'Weichtiere',
}

export interface AllergenInfo {
  /** „bekannt“ = in der offiziellen Allergenliste aufgeführt; „unbekannt“ = keine offizielle Angabe gefunden */
  status: 'bekannt' | 'unbekannt'
  enthalten: Allergen[]
  /** „Kann Spuren enthalten“ laut offizieller Liste */
  spuren: Allergen[]
  /** Freitext aus der Liste, z. B. „Weizen, Gerste“ */
  details?: string
  /** Verweis auf Quelle (Quellen-ID) */
  quelle?: string
}

export type JaNeinUnbekannt = 'ja' | 'nein' | 'unbekannt'

export type Verfuegbarkeit =
  | 'regulaer'
  | 'neu'
  | 'saisonal'
  | 'filialabhaengig'
  | 'nicht_mehr'
  | 'moeglicherweise_eingestellt'
  | 'unbekannt'

export const VERFUEGBARKEIT_LABEL: Record<Verfuegbarkeit, string> = {
  regulaer: 'Reguläres Sortiment',
  neu: 'Neu im Sortiment',
  saisonal: 'Saisonal / Aktion',
  filialabhaengig: 'Nicht in jeder Filiale',
  nicht_mehr: 'Nicht mehr im Sortiment',
  moeglicherweise_eingestellt: 'Möglicherweise nicht mehr erhältlich',
  unbekannt: 'Verfügbarkeit unklar',
}

export type Kategorie =
  | 'brot'
  | 'hauptzutat'
  | 'kaese'
  | 'gemuese'
  | 'sauce'
  | 'gewuerz'
  | 'extra'
  | 'snack'
  | 'cookie'
  | 'getraenk'
  | 'signature'

export const KATEGORIE_LABEL: Record<Kategorie, string> = {
  brot: 'Brot & Wrap',
  hauptzutat: 'Hauptzutaten',
  kaese: 'Käse',
  gemuese: 'Gemüse & Toppings',
  sauce: 'Soßen',
  gewuerz: 'Gewürze',
  extra: 'Extras',
  snack: 'Snacks & Beilagen',
  cookie: 'Cookies & Süßes',
  getraenk: 'Getränke',
  signature: 'Signature-Produkte',
}

export type Produktart = 'sub' | 'wrap' | 'salat' | 'potato'

export const PRODUKTART_LABEL: Record<Produktart, string> = {
  sub: 'Sub (Sandwich)',
  wrap: 'Wrap',
  salat: 'Salat',
  potato: 'Baked Potato',
}

/** Subjektive Geschmacksachsen 0–3 (von uns eingeschätzt, nicht offiziell) */
export interface Geschmacksprofil {
  wuerzig: number
  suess: number
  cremig: number
  frisch: number
  herzhaft: number
  scharf: number
  rauchig: number
}

export const GESCHMACK_ACHSEN: { key: keyof Geschmacksprofil; label: string }[] = [
  { key: 'wuerzig', label: 'Würzig' },
  { key: 'suess', label: 'Süßlich' },
  { key: 'cremig', label: 'Cremig' },
  { key: 'frisch', label: 'Frisch' },
  { key: 'herzhaft', label: 'Herzhaft' },
  { key: 'scharf', label: 'Scharf' },
  { key: 'rauchig', label: 'Rauchig' },
]

/** Steuerung der selbst gezeichneten Illustration */
export interface Bild {
  /** Motiv-Schlüssel, siehe components/illustration */
  motiv: string
  farbe: string
  farbe2?: string
  /** Optional: ersetzt die Illustration durch ein eigenes Bild (Data-URL), gesetzt im Verwaltungsbereich */
  dataUrl?: string
}

export interface Preis {
  /** geschätzter Richtwert in Euro, null = unbekannt */
  wert: Wert
  hinweis?: string
  /** Nur wenn mindestens zwei Preisquellen unterschiedliche Werte nennen */
  spanne?: { min: number; max: number; hinweis?: string }
}

export interface Artikel {
  id: string
  name: string
  kategorie: Kategorie
  /** z. B. „Hähnchen“, „Rind“, „Vegan“ bei Hauptzutaten */
  gruppe?: string
  beschreibung: string
  /** subjektive Geschmacksbeschreibung */
  geschmack: string
  konsistenz: string
  vergleich: string
  /** 0 = nicht scharf … 3 = sehr scharf; null = unbekannt */
  schaerfe: Wert
  geschmacksprofil: Geschmacksprofil
  passtZu: string[]
  /** geschätzter Einzelpreis (Snacks, Getränke) */
  preis?: Preis
  /** Aufpreis für Extras: 15 cm / 30 cm (bzw. Wrap/Salat = 15 cm) */
  aufpreis?: { p15: Wert; p30: Wert; hinweis?: string }
  /** offizielle Nährwerte pro Portion */
  naehrwerte: Naehrwerte | null
  allergene: AllergenInfo
  vegetarisch: JaNeinUnbekannt
  vegan: JaNeinUnbekannt
  verfuegbarkeit: Verfuegbarkeit
  quellen: string[]
  aktualisiert: string
  aktiv: boolean
  bild: Bild
  hinweis?: string
  // --- nur Hauptzutaten ---
  produktarten?: Produktart[]
  preise?: Partial<Record<'sub15' | 'sub30' | 'wrap' | 'salat' | 'potato', Preis>>
  /** offizielle Werte der Standard-Zusammenstellung (Referenz) */
  referenz?: Partial<Record<'sub15' | 'wrap' | 'salat' | 'potato', Naehrwerte>>
  /** Bestandteile, deren Einzel-Nährwerte summiert werden (z. B. Italian B.M.T.) */
  bestandteile?: string[]
  /** Wird automatisch mitgeliefert (z. B. Dölicious: doppelte Portion + feste Soße) */
  standardBelag?: { gemuese?: string[]; saucen?: string[]; kaese?: string[] }
  /** Nährwert-Komponente fehlt als Einzelwert */
  einzelwertUnbekannt?: boolean
  /** Signature: feste Rezeptur */
  rezept?: Partial<SubKonfig>
  /** Signature: Panini, Sub … */
  signatureTyp?: string
  /** Optionale eigene Kategorie (nur Lexikon-Gruppierung, siehe KategorieDef) */
  eigeneKategorie?: string
  /** Ergebnis der letzten manuellen Sortimentsprüfung */
  pruefung?: { datum: string; ergebnis: string; quelle: string }
}

/** Werden in Empfehlungen, Berater und Zufalls-Sub nicht vorgeschlagen. */
export const UNSICHER_VERFUEGBAR: Verfuegbarkeit[] = ['moeglicherweise_eingestellt', 'unbekannt']

export interface Quelle {
  id: string
  titel: string
  url: string
  art: 'offiziell' | 'drittanbieter' | 'eigen'
  stand: string
  abgerufen: string
  hinweis?: string
}

export interface MenueRegel {
  aufpreis15: Wert
  aufpreis30: Wert
  aufpreisWrap: Wert
  aufpreisSalat: Wert
  aufpreisPotato: Wert
  beschreibung: string
  /** IDs der wählbaren Menü-Getränke und -Beilagen */
  getraenke: string[]
  beilagen: string[]
  hinweis: string
}

/** Verwaltbare Kategorie (v1.1). System-Kategorien steuern die Bestelllogik und können nur umbenannt,
 *  sortiert und – wenn optional – ausgeblendet werden. Eigene Kategorien gruppieren Artikel nur im Lexikon. */
export interface KategorieDef {
  id: string
  label: string
  sortierung: number
  aktiv: boolean
  system: boolean
  /** Bei eigenen Kategorien: welche Rolle die Artikel im Konfigurator haben (z. B. „snack“) */
  basis: Kategorie
}

/** System-Kategorien, die ausgeblendet werden dürfen, ohne den Konfigurator zu beschädigen */
export const ABSCHALTBARE_KATEGORIEN: Kategorie[] = ['signature', 'extra', 'snack', 'cookie', 'getraenk', 'gewuerz']

/** Eigene Rezeptempfehlung der App (keine offizielle Subway-Rezeptur) */
export interface Kombination {
  id: string
  titel: string
  kategorien: string[]
  begruendung: string
  konfig: SubKonfig
  aktiv?: boolean
}

export interface Datenbestand {
  version: number
  stand: string
  name: string
  artikel: Artikel[]
  quellen: Quelle[]
  menue: MenueRegel
  /** Mengen-Hinweise für die Nährwertberechnung */
  hinweise: Record<string, string>
  /** v1.1: Bezeichnung, Reihenfolge, Sichtbarkeit der Kategorien (fehlt = Standard) */
  kategorien?: KategorieDef[]
  /** v1.1: eigene Kombinationsempfehlungen (fehlt = mitgelieferte Liste) */
  kombinationen?: Kombination[]
}

/** Eine (teilweise) Zusammenstellung */
export interface SubKonfig {
  produktart: Produktart | null
  groesse: 15 | 30 | null
  brotId: string | null
  hauptzutatId: string | null
  kaeseIds: string[]
  toasten: boolean | null
  gemueseIds: string[]
  saucenIds: string[]
  gewuerzIds: string[]
  extraIds: string[]
  snackIds: string[]
  getraenkIds: string[]
  menue: boolean
  menueGetraenkId: string | null
  menueBeilageId: string | null
  /** Optionaler Bezug auf ein Signature-Produkt */
  signatureId?: string | null
}

export const LEERE_KONFIG: SubKonfig = {
  produktart: null,
  groesse: null,
  brotId: null,
  hauptzutatId: null,
  kaeseIds: [],
  toasten: null,
  gemueseIds: [],
  saucenIds: [],
  gewuerzIds: [],
  extraIds: [],
  snackIds: [],
  getraenkIds: [],
  menue: false,
  menueGetraenkId: null,
  menueBeilageId: null,
  signatureId: null,
}
