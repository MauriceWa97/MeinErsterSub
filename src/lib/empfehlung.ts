import {
  GESCHMACK_ACHSEN,
  LEERE_KONFIG,
  UNSICHER_VERFUEGBAR,
  type Artikel,
  type Geschmacksprofil,
  type Produktart,
  type SubKonfig,
} from '../data/typen'
import { geschmackDerKonfig, preise } from './berechnung'
import { pruefeArtikel, type Einschraenkungen } from './filter'
import type { Katalog } from './katalog'
import { aufzaehlung, kurzname } from './text'

export interface Vorlieben {
  /** gewünschte Intensität je Geschmacksachse 0–3 */
  geschmack: Geschmacksprofil
  maxSchaerfe: number
  /** bevorzugte Gruppen der Hauptzutat, leer = alle */
  gruppen: string[]
  lieblings: string[]
  /** gewünschter Käse: Artikel-ID, 'kein' oder null (egal) */
  kaese: string | 'kein' | null
  toasten: boolean | null
  produktart: Produktart
  groesse: 15 | 30
}

export const NEUTRALE_VORLIEBEN: Vorlieben = {
  geschmack: { wuerzig: 1.5, suess: 1.5, cremig: 1.5, frisch: 1.5, herzhaft: 1.5, scharf: 0.5, rauchig: 1 },
  maxSchaerfe: 1,
  gruppen: [],
  lieblings: [],
  kaese: null,
  toasten: true,
  produktart: 'sub',
  groesse: 15,
}

export interface Empfehlung {
  titel: string
  konfig: SubKonfig
  begruendung: string[]
  geschmack: string
  ausgeschlossen: string[]
}

const NUR_REGULAER = (a: Artikel) => a.verfuegbarkeit === 'regulaer' || a.verfuegbarkeit === 'neu'

/** Passung eines Artikels zum Geschmacksprofil (höher = besser) */
export function geschmacksScore(a: Artikel, v: Vorlieben): number {
  let s = 0
  for (const { key } of GESCHMACK_ACHSEN) {
    const wunsch = v.geschmack[key] // 0..3
    const hat = a.geschmacksprofil[key] ?? 0
    s += (wunsch - 1.2) * hat
  }
  if (v.lieblings.includes(a.id)) s += 4
  return s
}

function paarScore(a: Artikel, b: Artikel | undefined): number {
  if (!b) return 0
  return (a.passtZu.includes(b.id) ? 2 : 0) + (b.passtZu.includes(a.id) ? 2 : 0)
}

export interface Kandidaten {
  haupt: Artikel[]
  brot: Artikel[]
  kaese: Artikel[]
  gemuese: Artikel[]
  saucen: Artikel[]
  ausgeschlossen: { artikel: Artikel; gruende: string[] }[]
}

/** Alle wählbaren Artikel, gefiltert nach Einschränkungen (mit Begründung für Ausschlüsse). */
export function kandidaten(kat: Katalog, e: Einschraenkungen, produktart: Produktart, maxSchaerfe = 3, nurRegulaer = true): Kandidaten {
  const ausgeschlossen: Kandidaten['ausgeschlossen'] = []
  const ok = (a: Artikel) => {
    const p = pruefeArtikel(a, e)
    if (!p.geeignet) ausgeschlossen.push({ artikel: a, gruende: p.gruende })
    return p.geeignet
  }
  const reg = (a: Artikel) => !UNSICHER_VERFUEGBAR.includes(a.verfuegbarkeit) && (!nurRegulaer || NUR_REGULAER(a))
  const scharfOk = (a: Artikel) => (a.schaerfe ?? 0) <= maxSchaerfe
  return {
    haupt: kat.liste('hauptzutat').filter((a) => a.produktarten?.includes(produktart) && reg(a) && ok(a) && scharfOk(a)),
    brot: kat.liste('brot').filter((a) => a.id !== 'brot-wrap' && reg(a) && ok(a)),
    kaese: kat.liste('kaese').filter((a) => a.id !== 'kaese-gouda' && reg(a) && ok(a)),
    gemuese: kat.liste('gemuese').filter((a) => reg(a) && ok(a) && scharfOk(a)),
    saucen: kat.liste('sauce').filter((a) => reg(a) && ok(a) && scharfOk(a)),
    ausgeschlossen,
  }
}

function besteNach<T>(liste: T[], score: (x: T) => number): T | undefined {
  return [...liste].sort((a, b) => score(b) - score(a))[0]
}

/** Baut eine vollständige Zusammenstellung um eine gegebene Hauptzutat herum. */
export function baueUm(haupt: Artikel, k: Kandidaten, v: Vorlieben, kat: Katalog): { konfig: SubKonfig; gruende: string[] } {
  const gruende: string[] = []
  const konfig: SubKonfig = { ...LEERE_KONFIG, produktart: v.produktart, hauptzutatId: haupt.id }
  if (v.produktart === 'sub') konfig.groesse = v.groesse

  // Brot
  if (v.produktart === 'sub') {
    const brot = besteNach(k.brot.filter((b) => b.id !== 'brot-glutenfrei' || k.brot.length === 1), (b) => paarScore(b, haupt) * 1.5 + geschmacksScore(b, v))
      ?? k.brot[0]
    konfig.brotId = brot?.id ?? null
    if (brot) {
      if (paarScore(brot, haupt) > 0) gruende.push(`${kurzname(brot.name)} harmoniert gut mit ${kurzname(haupt.name)}.`)
      else if (v.lieblings.includes(brot.id)) gruende.push(`${kurzname(brot.name)} ist eins deiner Lieblingsbrote.`)
    }
  }

  // Käse
  if (v.kaese === 'kein') {
    gruende.push('Ohne Käse – so wie du es magst.')
  } else {
    const wunsch = v.kaese ? k.kaese.find((x) => x.id === v.kaese) : undefined
    const kaese = wunsch ?? besteNach(k.kaese, (x) => paarScore(x, haupt) * 1.5 + geschmacksScore(x, v))
    if (kaese) {
      konfig.kaeseIds = [kaese.id]
      if (wunsch) gruende.push(`${kurzname(kaese.name)} – dein Lieblingskäse.`)
    }
  }

  // Toasten
  konfig.toasten = v.produktart === 'sub' || v.produktart === 'wrap' ? (v.toasten ?? true) : null

  // Gemüse
  const basis = ['gemuese-salat', 'gemuese-tomaten', 'gemuese-gurken']
  const gem = new Set<string>()
  for (const id of v.lieblings) if (k.gemuese.some((g) => g.id === id)) gem.add(id)
  for (const id of basis) if (k.gemuese.some((g) => g.id === id) && v.geschmack.frisch >= 1) gem.add(id)
  const weitere = [...k.gemuese]
    .filter((g) => !gem.has(g.id) && g.verfuegbarkeit === 'regulaer')
    .map((g) => ({ g, s: geschmacksScore(g, v) + paarScore(g, haupt) }))
    .sort((a, b) => b.s - a.s)
  for (const { g, s } of weitere) {
    if (gem.size >= (v.geschmack.frisch >= 2 ? 6 : 4)) break
    if (s > 0.5) gem.add(g.id)
  }
  if (gem.size === 0 && k.gemuese[0]) gem.add(k.gemuese[0].id)
  konfig.gemueseIds = k.gemuese.filter((g) => gem.has(g.id)).map((g) => g.id)
  const lieblingsGemuese = konfig.gemueseIds.filter((id) => v.lieblings.includes(id))
  if (lieblingsGemuese.length) gruende.push(`Mit deinem Lieblingsgemüse: ${aufzaehlung(lieblingsGemuese.map((id) => kurzname(kat.get(id)!.name)))}.`)

  // Soßen
  const saucen = [...k.saucen]
    .filter((s) => !['sauce-balsamico', 'sauce-olivenoel', 'sauce-ketchup', 'sauce-cranberry', 'sauce-doener'].includes(s.id) || v.lieblings.includes(s.id))
    .map((s) => ({ s, score: geschmacksScore(s, v) + paarScore(s, haupt) * 1.5 }))
    .sort((a, b) => b.score - a.score)
  const gewaehlt: Artikel[] = []
  if (haupt.standardBelag?.saucen) {
    for (const id of haupt.standardBelag.saucen) {
      const s = k.saucen.find((x) => x.id === id)
      if (s) gewaehlt.push(s)
    }
  }
  for (const { s } of saucen) {
    if (gewaehlt.length >= 2) break
    if (gewaehlt.some((g) => g.id === s.id)) continue
    // zweite Soße nur, wenn sie geschmacklich etwas anderes beiträgt
    if (gewaehlt.length === 1) {
      const a = gewaehlt[0].geschmacksprofil
      const b = s.geschmacksprofil
      const diff = GESCHMACK_ACHSEN.reduce((sum, { key }) => sum + Math.abs(a[key] - b[key]), 0)
      if (diff < 3) continue
    }
    gewaehlt.push(s)
  }
  konfig.saucenIds = gewaehlt.map((s) => s.id)
  if (gewaehlt[0] && paarScore(gewaehlt[0], haupt) > 0) {
    gruende.push(`${kurzname(gewaehlt[0].name)} ist ein bewährter Partner für ${kurzname(haupt.name)}.`)
  }

  // Gewürze: Salz & Pfeffer bei würzigem Profil
  if (v.geschmack.wuerzig >= 2) konfig.gewuerzIds = ['gewuerz-salz', 'gewuerz-pfeffer'].filter((id) => kat.get(id)?.aktiv)
  return { konfig, gruende }
}

/** Beschreibt den Geschmack einer Zusammenstellung in Worten. */
export function geschmacksbeschreibung(konfig: SubKonfig, kat: Katalog): string {
  const g = geschmackDerKonfig(konfig, kat)
  const top = GESCHMACK_ACHSEN.filter(({ key }) => g[key] >= 2)
    .sort((a, b) => g[b.key] - g[a.key])
    .slice(0, 3)
    .map((x) => x.label.toLowerCase())
  if (!top.length) return 'Mild und ausgewogen.'
  const s = aufzaehlung(top)
  return s.charAt(0).toUpperCase() + s.slice(1) + '.'
}

/** Drei unterschiedliche Empfehlungen aus Profil und Einschränkungen. */
export function dreiEmpfehlungen(kat: Katalog, v: Vorlieben, e: Einschraenkungen): Empfehlung[] {
  const k = kandidaten(kat, e, v.produktart, v.maxSchaerfe)
  const ausgeschlossen = [...new Set(k.ausgeschlossen.map((x) => `${kurzname(x.artikel.name)}: ${x.gruende.join(', ')}`))]
  let haupt = k.haupt
  if (v.gruppen.length) {
    const gefiltert = haupt.filter((h) => v.gruppen.includes(h.gruppe ?? '') || (h.id === 'haupt-veggie-delite' && v.gruppen.includes('Vegetarisch')))
    // Bevorzugte Gruppen zuerst; reichen sie nicht für drei Vorschläge, mit anderen geeigneten Hauptzutaten auffüllen
    if (gefiltert.length) haupt = gefiltert.length >= 3 ? gefiltert : [...gefiltert, ...haupt.filter((h) => !gefiltert.includes(h))]
  }
  if (!haupt.length) return []

  const score = (h: Artikel) => geschmacksScore(h, v) + (v.gruppen.includes(h.gruppe ?? '') ? 2 : 0)
  const sortiert = [...haupt].sort((a, b) => score(b) - score(a))
  const gewaehlt: { h: Artikel; titel: string; grund: string }[] = []

  const erst = sortiert[0]
  gewaehlt.push({ h: erst, titel: 'Dein Volltreffer', grund: `${kurzname(erst.name)} passt am besten zu deinem Geschmacksprofil.` })

  // Abwechslung: andere Gruppe oder deutlich anderes Profil
  const zweit =
    sortiert.find((h) => h.id !== erst.id && h.gruppe !== erst.gruppe) ?? sortiert.find((h) => h.id !== erst.id)
  if (zweit) gewaehlt.push({ h: zweit, titel: 'Die Alternative', grund: `${kurzname(zweit.name)} bringt Abwechslung und passt trotzdem zu dir.` })

  // Einsteiger-Klassiker bzw. Entdecker
  const klassiker = ['haupt-chicken-teriyaki', 'haupt-rotisserie', 'haupt-tuna', 'haupt-ham', 'haupt-veggie-delite', 'haupt-pb-chicken-teriyaki']
  const dritt =
    sortiert.find((h) => klassiker.includes(h.id) && !gewaehlt.some((g) => g.h.id === h.id)) ??
    sortiert.find((h) => !gewaehlt.some((g) => g.h.id === h.id))
  if (dritt) {
    const istKlassiker = klassiker.includes(dritt.id)
    gewaehlt.push({
      h: dritt,
      titel: istKlassiker ? 'Der sichere Klassiker' : 'Der Entdecker-Tipp',
      grund: istKlassiker
        ? `${kurzname(dritt.name)} gehört zu den beliebtesten Einsteiger-Subs – hier kann wenig schiefgehen.`
        : `${kurzname(dritt.name)} ist etwas für Neugierige.`,
    })
  }

  return gewaehlt.map(({ h, titel, grund }) => {
    const { konfig, gruende } = baueUm(h, k, v, kat)
    return { titel, konfig, begruendung: [grund, ...gruende], geschmack: geschmacksbeschreibung(konfig, kat), ausgeschlossen }
  })
}

// ---------------------------------------------------------------------------
// Zufallsgenerator
// ---------------------------------------------------------------------------

export interface ZufallsOptionen {
  einschraenkungen: Einschraenkungen
  vorlieben: Vorlieben | null
  maxPreis: number | null
  produktart: Produktart | 'egal'
  groesse: 15 | 30
}

export type ZufallsErgebnis =
  | { ok: true; konfig: SubKonfig; preis: number | null; versuche: number }
  | { ok: false; grund: string }

function gewichtet<T>(liste: T[], gewicht: (x: T) => number, rnd: () => number): T | undefined {
  if (!liste.length) return undefined
  const g = liste.map((x) => Math.max(0.15, gewicht(x)))
  const summe = g.reduce((a, b) => a + b, 0)
  let r = rnd() * summe
  for (let i = 0; i < liste.length; i++) {
    r -= g[i]
    if (r <= 0) return liste[i]
  }
  return liste[liste.length - 1]
}

function zufallsAuswahl<T>(liste: T[], min: number, max: number, rnd: () => number): T[] {
  const kopie = [...liste]
  const n = Math.min(kopie.length, min + Math.floor(rnd() * (max - min + 1)))
  const out: T[] = []
  while (out.length < n && kopie.length) out.push(kopie.splice(Math.floor(rnd() * kopie.length), 1)[0])
  return out
}

export function zufallsSub(kat: Katalog, o: ZufallsOptionen, rnd: () => number = Math.random): ZufallsErgebnis {
  const arten: Produktart[] = o.produktart === 'egal' ? ['sub', 'sub', 'wrap', 'salat'] : [o.produktart]
  const v = o.vorlieben
  const maxSchaerfe = v ? v.maxSchaerfe : 3
  let guenstigster: number | null = null
  let ausschluss: string[] = []

  for (let versuch = 1; versuch <= 400; versuch++) {
    const art = arten[Math.floor(rnd() * arten.length)]
    const k = kandidaten(kat, o.einschraenkungen, art, maxSchaerfe)
    ausschluss = k.ausgeschlossen.map((x) => kurzname(x.artikel.name))
    const w = (a: Artikel) => (v ? 1 + Math.max(0, geschmacksScore(a, v)) : 1)
    const haupt = gewichtet(k.haupt, w, rnd)
    if (!haupt) continue
    const konfig: SubKonfig = { ...LEERE_KONFIG, produktart: art, hauptzutatId: haupt.id }
    if (art === 'sub') {
      konfig.groesse = o.groesse
      const brote = k.brot.filter((b) => b.id !== 'brot-glutenfrei' || k.brot.length === 1)
      const brot = gewichtet(brote, w, rnd)
      if (!brot) continue
      konfig.brotId = brot.id
    }
    if (k.kaese.length && rnd() > 0.15) konfig.kaeseIds = [gewichtet(k.kaese, w, rnd)!.id]
    konfig.toasten = art === 'sub' || art === 'wrap' ? rnd() > 0.3 : null
    konfig.gemueseIds = zufallsAuswahl(k.gemuese.filter((g) => g.verfuegbarkeit === 'regulaer'), 2, 6, rnd).map((g) => g.id)
    const saucen = k.saucen.filter((s) => s.verfuegbarkeit === 'regulaer')
    konfig.saucenIds = zufallsAuswahl(saucen, 1, 2, rnd).map((s) => s.id)
    if (haupt.standardBelag?.saucen) konfig.saucenIds = haupt.standardBelag.saucen.filter((id) => saucen.some((s) => s.id === id))

    const p = preise(konfig, kat).gesamt
    if (p !== null) guenstigster = guenstigster === null ? p : Math.min(guenstigster, p)
    if (o.maxPreis === null || (p !== null && p <= o.maxPreis)) {
      return { ok: true, konfig, preis: p, versuche: versuch }
    }
  }

  // Keine Kombination gefunden → verständlich erklären
  const k = kandidaten(kat, o.einschraenkungen, arten[0], maxSchaerfe)
  if (!k.haupt.length) {
    return {
      ok: false,
      grund: `Mit deinen Einschränkungen bleibt leider keine Hauptzutat übrig. Ausgeschlossen wurden u. a.: ${aufzaehlung([...new Set(ausschluss)].slice(0, 8))}.`,
    }
  }
  const minBasis = Math.min(
    ...arten.flatMap((art) =>
      kandidaten(kat, o.einschraenkungen, art, maxSchaerfe).haupt.map((h) => {
        const key = art === 'sub' ? (o.groesse === 30 ? 'sub30' : 'sub15') : art
        return h.preise?.[key]?.wert ?? Infinity
      }),
    ),
  )
  return {
    ok: false,
    grund:
      o.maxPreis !== null
        ? `Innerhalb von ${o.maxPreis.toFixed(2).replace('.', ',')} € habe ich nichts Passendes gefunden. Die günstigste mögliche Basis kostet geschätzt ${Number.isFinite(minBasis) ? minBasis.toFixed(2).replace('.', ',') + ' €' : 'unbekannt'}${guenstigster !== null ? `, die günstigste gewürfelte Kombination ${guenstigster.toFixed(2).replace('.', ',')} €` : ''}. Tipp: Preislimit erhöhen, 15 cm wählen oder eine andere Produktart probieren.`
        : 'Es konnte keine passende Kombination erzeugt werden.',
  }
}
