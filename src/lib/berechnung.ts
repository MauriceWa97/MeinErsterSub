import {
  ALLERGENE,
  NAEHRWERT_FELDER,
  type Allergen,
  type Artikel,
  type JaNeinUnbekannt,
  type Naehrwerte,
  type NaehrwertFeld,
  type SubKonfig,
} from '../data/typen'
import type { Katalog } from './katalog'

// ---------------------------------------------------------------------------
// Bestandteile einer Zusammenstellung
// ---------------------------------------------------------------------------

export interface Bestandteil {
  artikel: Artikel
  /** Multiplikator für Nährwerte (z. B. 2 bei 30 cm) */
  faktor: number
  rolle:
    | 'brot'
    | 'haupt'
    | 'kaese'
    | 'gemuese'
    | 'sauce'
    | 'gewuerz'
    | 'extra'
    | 'snack'
    | 'getraenk'
    | 'menue-getraenk'
    | 'menue-beilage'
  /** gehört zum Hauptprodukt (Sub/Wrap/Salat/Potato) */
  imHauptprodukt: boolean
  hinweis?: string
}

/** Liefert alle Bestandteile inkl. impliziter (Wrap-Tortilla, Kartoffel, doppelte Portionen). */
export function bestandteile(k: SubKonfig, kat: Katalog): Bestandteil[] {
  const out: Bestandteil[] = []
  const f = k.produktart === 'sub' && k.groesse === 30 ? 2 : 1
  const push = (id: string | null | undefined, rolle: Bestandteil['rolle'], faktor: number, imHaupt = true, hinweis?: string) => {
    const a = kat.get(id)
    if (a) out.push({ artikel: a, faktor, rolle, imHauptprodukt: imHaupt, hinweis })
  }

  if (k.produktart === 'sub') push(k.brotId, 'brot', f)
  if (k.produktart === 'wrap') push('brot-wrap', 'brot', 1)
  if (k.produktart === 'potato') {
    push('zutat-kartoffel', 'brot', 1)
    push('zutat-butter', 'extra', 1, true, 'Butter laut Speisekarte')
  }

  const haupt = kat.get(k.hauptzutatId)
  if (haupt && haupt.id !== 'haupt-veggie-delite') {
    // Dölicious: offiziell doppelte Portion
    const doppeltStandard = haupt.id.includes('doelicious') ? 2 : 1
    out.push({ artikel: haupt, faktor: f * doppeltStandard, rolle: 'haupt', imHauptprodukt: true })
    if (k.extraIds.includes('extra-doppelt-fleisch')) {
      out.push({ artikel: haupt, faktor: f * doppeltStandard, rolle: 'extra', imHauptprodukt: true, hinweis: 'Doppelte Portion' })
    }
  }

  const kaeseFaktor = k.produktart === 'potato' ? 2 : 1 // Potato: doppelte Portion Käse laut Speisekarte
  k.kaeseIds.forEach((id) => push(id, 'kaese', f * kaeseFaktor))
  if (k.extraIds.includes('extra-kaese') && k.kaeseIds[0]) push(k.kaeseIds[0], 'extra', f, true, 'Extra Käse')

  k.gemueseIds.forEach((id) => push(id, 'gemuese', f))
  k.saucenIds.forEach((id) => push(id, 'sauce', f))
  k.gewuerzIds.forEach((id) => push(id, 'gewuerz', f))
  k.extraIds
    .filter((id) => id !== 'extra-doppelt-fleisch' && id !== 'extra-kaese')
    .forEach((id) => push(id, 'extra', f))

  k.snackIds.forEach((id) => push(id, 'snack', 1, false))
  k.getraenkIds.forEach((id) => push(id, 'getraenk', 1, false))
  if (k.menue) {
    push(k.menueGetraenkId, 'menue-getraenk', 1, false)
    push(k.menueBeilageId, 'menue-beilage', 1, false)
  }
  return out
}

// ---------------------------------------------------------------------------
// Nährwerte
// ---------------------------------------------------------------------------

export interface NaehrwertErgebnis {
  /** Summe aller bekannten Werte */
  summe: Record<NaehrwertFeld, number>
  /** true nur, wenn wirklich alle Bestandteile vollständige Werte haben */
  vollstaendig: boolean
  /** Namen der Bestandteile ohne (vollständige) Werte */
  fehlend: string[]
  /** zusätzliche Hinweise (z. B. Salatbasis) */
  hinweise: string[]
}

function leereSumme(): Record<NaehrwertFeld, number> {
  return { kcal: 0, eiweiss: 0, kh: 0, fett: 0, gesFett: 0, zucker: 0, salz: 0 }
}

export function naehrwerte(k: SubKonfig, kat: Katalog, nurHauptprodukt = false): NaehrwertErgebnis {
  const summe = leereSumme()
  const fehlend: string[] = []
  const hinweise: string[] = []
  let vollstaendig = true

  const teile = bestandteile(k, kat)
    .filter((b) => !nurHauptprodukt || b.imHauptprodukt)
    // Zusammengesetzte Hauptzutaten (z. B. Italian B.M.T.): Nährwerte aus den offiziellen
    // Einzelbestandteilen summieren – das Gesamtprodukt selbst wird nicht zusätzlich gezählt.
    .flatMap((b) =>
      b.artikel.bestandteile?.length
        ? b.artikel.bestandteile.map((id) => kat.get(id)).filter((x): x is NonNullable<typeof x> => Boolean(x)).map((a) => ({ ...b, artikel: a }))
        : [b],
    )
  for (const b of teile) {
    const n = b.artikel.naehrwerte
    const unbekannt = !n || b.artikel.einzelwertUnbekannt
    if (unbekannt) {
      vollstaendig = false
      fehlend.push(b.artikel.name)
      continue
    }
    for (const feld of NAEHRWERT_FELDER) {
      const v = n[feld]
      if (v === null || v === undefined) {
        vollstaendig = false
        if (!fehlend.includes(b.artikel.name)) fehlend.push(`${b.artikel.name} (${feld})`)
      } else {
        summe[feld] += v * b.faktor
      }
    }
  }

  if (k.produktart === 'salat') {
    vollstaendig = false
    fehlend.push('Salatbasis (Menge offiziell nicht angegeben)')
    hinweise.push('Für Salate gibt es keinen Einzelwert für die Salatbasis – nutze den offiziellen Referenzwert als Orientierung.')
  }
  if (k.produktart === 'potato' && k.kaeseIds.length === 0) {
    hinweise.push('Laut Speisekarte gehört eine doppelte Portion Käse zur Baked Potato.')
  }
  for (const f of NAEHRWERT_FELDER) summe[f] = Math.round(summe[f] * 10) / 10
  return { summe, vollstaendig, fehlend: [...new Set(fehlend)], hinweise }
}

/** Offizieller Referenzwert der Standard-Zusammenstellung für die gewählte Hauptzutat/Produktart. */
export function referenzwert(k: SubKonfig, kat: Katalog): { werte: Naehrwerte; faktor: number; text: string } | null {
  const sig = kat.get(k.signatureId)
  if (sig?.naehrwerte && k.produktart === 'sub') {
    const faktor = k.groesse === 30 ? 2 : 1
    return { werte: sig.naehrwerte, faktor, text: `Offizieller Wert „${sig.name}“ (15 cm${faktor === 2 ? ', verdoppelt für 30 cm' : ''})` }
  }
  const h = kat.get(k.hauptzutatId)
  if (!h?.referenz || !k.produktart) return null
  const key = k.produktart === 'sub' ? 'sub15' : k.produktart
  const w = h.referenz[key]
  if (!w) return null
  const faktor = k.produktart === 'sub' && k.groesse === 30 ? 2 : 1
  const art = { sub: 'Sub 15 cm', wrap: 'Wrap', salat: 'Salat', potato: 'Baked Potato' }[k.produktart]
  return {
    werte: w,
    faktor,
    text: `Offizieller Wert ${h.name} – ${art}, Standard-Zusammenstellung${faktor === 2 ? ' (verdoppelt für 30 cm)' : ''}`,
  }
}

// ---------------------------------------------------------------------------
// Preise
// ---------------------------------------------------------------------------

export interface PreisPosten {
  name: string
  betrag: number | null
  art: 'basis' | 'extra' | 'snack' | 'getraenk' | 'menue'
}

export interface PreisErgebnis {
  posten: PreisPosten[]
  /** Gesamtpreis der gewählten Variante (Menü oder einzeln) */
  gesamt: number | null
  /** Vergleich: alles einzeln gekauft (inkl. Menü-Getränk/-Beilage einzeln) */
  einzelGesamt: number | null
  /** Vergleich: als Menü */
  menueGesamt: number | null
  ersparnisMenue: number | null
  unbekannt: string[]
}

export function basisPreisSchluessel(k: SubKonfig): 'sub15' | 'sub30' | 'wrap' | 'salat' | 'potato' | null {
  if (k.produktart === 'sub') return k.groesse === 30 ? 'sub30' : 'sub15'
  return k.produktart
}

export function menueAufpreis(k: SubKonfig, kat: Katalog): number | null {
  const m = kat.daten.menue
  switch (k.produktart) {
    case 'sub':
      return k.groesse === 30 ? m.aufpreis30 : m.aufpreis15
    case 'wrap':
      return m.aufpreisWrap
    case 'salat':
      return m.aufpreisSalat
    case 'potato':
      return m.aufpreisPotato
    default:
      return null
  }
}

const runde = (x: number) => Math.round(x * 100) / 100

export function preise(k: SubKonfig, kat: Katalog): PreisErgebnis {
  const posten: PreisPosten[] = []
  const unbekannt: string[] = []
  const key = basisPreisSchluessel(k)
  const haupt = kat.get(k.hauptzutatId)
  const sig = kat.get(k.signatureId)

  // Basis
  if (haupt && key) {
    const sigPreis = sig?.preise?.[key]?.wert
    const p = sigPreis ?? haupt.preise?.[key]?.wert ?? null
    const name = sig && sigPreis != null ? `${sig.name} (Signature)` : `${haupt.name} – ${labelGroesse(k)}`
    posten.push({ name, betrag: p, art: 'basis' })
    if (p === null) unbekannt.push(name)
  }

  // Extras (bei Signature sind die Rezept-Extras im Preis enthalten)
  const sigExtras = new Set(sig?.rezept?.extraIds ?? [])
  const gross = k.produktart === 'sub' && k.groesse === 30
  for (const id of k.extraIds) {
    const a = kat.get(id)
    if (!a) continue
    if (sigExtras.has(id) && k.signatureId) continue
    const p = a.aufpreis ? (gross ? a.aufpreis.p30 : a.aufpreis.p15) : null
    posten.push({ name: a.name, betrag: p, art: 'extra' })
    if (p === null) unbekannt.push(a.name)
  }
  // Zweite Käsesorte zählt als Extra-Käse (außer im Signature-Rezept enthalten)
  if (k.kaeseIds.length > 1 && !(k.signatureId && (sig?.rezept?.kaeseIds?.length ?? 0) > 1)) {
    const ek = kat.get('extra-kaese')
    const p = ek?.aufpreis ? (gross ? ek.aufpreis.p30 : ek.aufpreis.p15) : null
    posten.push({ name: 'Zweite Käsesorte (zählt als Extra Käse)', betrag: p, art: 'extra' })
  }

  const preisVon = (id: string | null | undefined, art: PreisPosten['art']) => {
    const a = kat.get(id)
    if (!a) return null
    const p = a.preis?.wert ?? null
    posten.push({ name: a.name, betrag: p, art })
    if (p === null) unbekannt.push(a.name)
    return p
  }
  k.snackIds.forEach((id) => preisVon(id, 'snack'))
  k.getraenkIds.forEach((id) => preisVon(id, 'getraenk'))

  const summe = (ps: PreisPosten[]) =>
    ps.some((p) => p.betrag === null) ? null : runde(ps.reduce((s, p) => s + (p.betrag ?? 0), 0))

  const ohneMenue = summe(posten)
  const aufpreis = menueAufpreis(k, kat)
  const pw = (id: string | null | undefined) => kat.get(id)?.preis?.wert ?? null

  let gesamt: number | null
  let einzelGesamt: number | null
  let menueGesamt: number | null
  let vergleichMoeglich = false

  if (k.menue) {
    const mg = kat.get(k.menueGetraenkId)
    const mb = kat.get(k.menueBeilageId)
    posten.push({ name: 'Menü-Aufpreis (Getränk + Cookie/Chips)', betrag: aufpreis, art: 'menue' })
    if (aufpreis === null) unbekannt.push('Menü-Aufpreis')
    if (mg) posten.push({ name: `↳ Menü-Getränk: ${mg.name}`, betrag: 0, art: 'menue' })
    if (mb) posten.push({ name: `↳ Menü-Beilage: ${mb.name}`, betrag: 0, art: 'menue' })
    menueGesamt = ohneMenue === null || aufpreis === null ? null : runde(ohneMenue + aufpreis)
    gesamt = menueGesamt
    const pg = mg ? pw(mg.id) : null
    const pb = mb ? pw(mb.id) : null
    vergleichMoeglich = Boolean(mg && mb)
    einzelGesamt = ohneMenue === null || pg === null || pb === null ? null : runde(ohneMenue + pg + pb)
  } else {
    gesamt = ohneMenue
    einzelGesamt = ohneMenue
    // Vergleich: Wäre ein Menü günstiger? Ein menüfähiges Getränk + eine menüfähige Beilage würden ersetzt.
    const m = kat.daten.menue
    const g = k.getraenkIds.find((id) => m.getraenke.includes(id))
    const b = k.snackIds.find((id) => m.beilagen.includes(id))
    if (ohneMenue !== null && aufpreis !== null && g && b && pw(g) !== null && pw(b) !== null) {
      vergleichMoeglich = true
      menueGesamt = runde(ohneMenue - (pw(g) ?? 0) - (pw(b) ?? 0) + aufpreis)
    } else {
      menueGesamt = null
    }
  }

  const ersparnisMenue = vergleichMoeglich && einzelGesamt !== null && menueGesamt !== null ? runde(einzelGesamt - menueGesamt) : null
  return { posten, gesamt, einzelGesamt, menueGesamt, ersparnisMenue, unbekannt }
}

export function labelGroesse(k: SubKonfig): string {
  switch (k.produktart) {
    case 'sub':
      return k.groesse ? `Sub ${k.groesse} cm` : 'Sub'
    case 'wrap':
      return 'Wrap'
    case 'salat':
      return 'Salat'
    case 'potato':
      return 'Baked Potato'
    default:
      return ''
  }
}

export function euro(x: number | null | undefined): string {
  if (x === null || x === undefined) return 'unbekannt'
  return x.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })
}

// ---------------------------------------------------------------------------
// Allergene & Ernährung
// ---------------------------------------------------------------------------

export interface AllergenErgebnis {
  enthalten: Allergen[]
  spuren: Allergen[]
  /** Bestandteile ohne offizielle Allergenangabe */
  unbekannt: string[]
  /** Allergen → Bestandteile, die es enthalten */
  quellen: Partial<Record<Allergen, string[]>>
}

export function allergene(k: SubKonfig, kat: Katalog, nurHauptprodukt = false): AllergenErgebnis {
  const enthalten = new Set<Allergen>()
  const spuren = new Set<Allergen>()
  const unbekannt: string[] = []
  const quellen: Partial<Record<Allergen, string[]>> = {}
  for (const b of bestandteile(k, kat)) {
    if (nurHauptprodukt && !b.imHauptprodukt) continue
    const a = b.artikel.allergene
    if (a.status === 'unbekannt') {
      if (!unbekannt.includes(b.artikel.name)) unbekannt.push(b.artikel.name)
      continue
    }
    a.enthalten.forEach((x) => {
      enthalten.add(x)
      const liste = (quellen[x] ??= [])
      if (!liste.includes(b.artikel.name)) liste.push(b.artikel.name)
    })
    a.spuren.forEach((x) => spuren.add(x))
  }
  const sort = (s: Set<Allergen>) => ALLERGENE.filter((x) => s.has(x))
  return { enthalten: sort(enthalten), spuren: sort(spuren).filter((x) => !enthalten.has(x)), unbekannt, quellen }
}

export function ernaehrung(k: SubKonfig, kat: Katalog): { vegetarisch: JaNeinUnbekannt; vegan: JaNeinUnbekannt } {
  const teile = bestandteile(k, kat).filter((b) => b.imHauptprodukt)
  const fold = (feld: 'vegetarisch' | 'vegan'): JaNeinUnbekannt => {
    if (teile.length === 0) return 'unbekannt'
    if (teile.some((t) => t.artikel[feld] === 'nein')) return 'nein'
    if (teile.every((t) => t.artikel[feld] === 'ja')) return 'ja'
    return 'unbekannt'
  }
  return { vegetarisch: fold('vegetarisch'), vegan: fold('vegan') }
}

/** Gesamtschärfe 0–3 (höchster Einzelwert) */
export function schaerfe(k: SubKonfig, kat: Katalog): number {
  return Math.max(0, ...bestandteile(k, kat).filter((b) => b.imHauptprodukt).map((b) => b.artikel.schaerfe ?? 0))
}

/** Durchschnittliches Geschmacksprofil des Hauptprodukts */
export function geschmackDerKonfig(k: SubKonfig, kat: Katalog) {
  const teile = bestandteile(k, kat).filter((b) => b.imHauptprodukt && b.rolle !== 'brot')
  const acc = { wuerzig: 0, suess: 0, cremig: 0, frisch: 0, herzhaft: 0, scharf: 0, rauchig: 0 }
  if (!teile.length) return acc
  for (const t of teile) {
    for (const key of Object.keys(acc) as (keyof typeof acc)[]) acc[key] = Math.max(acc[key], t.artikel.geschmacksprofil[key] ?? 0)
  }
  return acc
}

export function istVollstaendig(k: SubKonfig): boolean {
  if (!k.produktart || !k.hauptzutatId) return false
  if (k.produktart === 'sub' && (!k.groesse || !k.brotId)) return false
  return true
}
