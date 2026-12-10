import type { Artikel, Datenbestand } from '../data/typen'

export interface FeldAenderung {
  feld: string
  alt: string
  neu: string
}

export interface DatenDiff {
  neu: Artikel[]
  entfernt: Artikel[]
  geaendert: { id: string; name: string; felder: FeldAenderung[] }[]
  quellen: FeldAenderung[]
  menue: FeldAenderung[]
  /** v1.1: geänderte Kategorien bzw. Kombinationen (Anzahl Einträge) */
  kategorien: number
  kombinationen: number
  anzahlAenderungen: number
}

const kurz = (v: unknown): string => {
  if (v === undefined) return '—'
  if (v === null) return 'unbekannt'
  if (typeof v === 'string') return v.startsWith('data:image') ? `[Bild ${Math.round((v.length * 0.75) / 1024)} KB]` : v
  return JSON.stringify(v)
}

/** Flacht ein Objekt zu Pfad → Wert ab (für feldgenaue Vergleiche). */
function flach(o: unknown, pfad = '', out: Record<string, unknown> = {}): Record<string, unknown> {
  if (o && typeof o === 'object' && !Array.isArray(o)) {
    for (const [k, v] of Object.entries(o)) flach(v, pfad ? `${pfad}.${k}` : k, out)
  } else {
    out[pfad] = o
  }
  return out
}

export function vergleicheArtikel(a: Artikel, b: Artikel): FeldAenderung[] {
  const fa = flach(a)
  const fb = flach(b)
  const felder = new Set([...Object.keys(fa), ...Object.keys(fb)])
  const out: FeldAenderung[] = []
  for (const f of felder) {
    if (JSON.stringify(fa[f]) !== JSON.stringify(fb[f])) out.push({ feld: f, alt: kurz(fa[f]), neu: kurz(fb[f]) })
  }
  return out.sort((x, y) => x.feld.localeCompare(y.feld))
}

/** Vergleicht zwei Datenbestände (z. B. aktuell ↔ Import) */
export function vergleicheDaten(alt: Datenbestand, neu: Datenbestand): DatenDiff {
  const am = new Map(alt.artikel.map((a) => [a.id, a]))
  const nm = new Map(neu.artikel.map((a) => [a.id, a]))
  const d: DatenDiff = { neu: [], entfernt: [], geaendert: [], quellen: [], menue: [], kategorien: 0, kombinationen: 0, anzahlAenderungen: 0 }
  for (const a of neu.artikel) {
    const vorher = am.get(a.id)
    if (!vorher) d.neu.push(a)
    else {
      const felder = vergleicheArtikel(vorher, a)
      if (felder.length) d.geaendert.push({ id: a.id, name: a.name, felder })
    }
  }
  for (const a of alt.artikel) if (!nm.has(a.id)) d.entfernt.push(a)

  const qa = flach(Object.fromEntries(alt.quellen.map((q) => [q.id, q])))
  const qn = flach(Object.fromEntries(neu.quellen.map((q) => [q.id, q])))
  for (const f of new Set([...Object.keys(qa), ...Object.keys(qn)])) if (JSON.stringify(qa[f]) !== JSON.stringify(qn[f])) d.quellen.push({ feld: f, alt: kurz(qa[f]), neu: kurz(qn[f]) })
  const ma = flach(alt.menue)
  const mn = flach(neu.menue)
  for (const f of new Set([...Object.keys(ma), ...Object.keys(mn)])) if (JSON.stringify(ma[f]) !== JSON.stringify(mn[f])) d.menue.push({ feld: f, alt: kurz(ma[f]), neu: kurz(mn[f]) })

  const zaehle = <T extends { id: string }>(a: T[] = [], b: T[] = []) => {
    const ma = new Map(a.map((x) => [x.id, JSON.stringify(x)]))
    const mb = new Map(b.map((x) => [x.id, JSON.stringify(x)]))
    let n = 0
    for (const [id, j] of mb) if (ma.get(id) !== j) n++
    for (const id of ma.keys()) if (!mb.has(id)) n++
    return n
  }
  d.kategorien = zaehle(alt.kategorien, neu.kategorien)
  d.kombinationen = zaehle(alt.kombinationen, neu.kombinationen)
  d.anzahlAenderungen = d.neu.length + d.entfernt.length + d.geaendert.length + d.quellen.length + d.menue.length + d.kategorien + d.kombinationen
  return d
}
