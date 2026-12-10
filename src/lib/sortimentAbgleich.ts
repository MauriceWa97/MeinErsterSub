import type { Artikel, Datenbestand, Kategorie } from '../data/typen'

/**
 * Abgleich eines Sortimentsberichts (erzeugt von scripts/pruefe-sortiment.mjs)
 * mit dem Datenbestand. Ergebnis sind ausschließlich Hinweise zur manuellen Prüfung –
 * es wird nichts automatisch übernommen.
 */

export interface BerichtProdukt { name: string; beschreibung: string; gruppe: string }
export interface BerichtSeite { kategorieId: string; titel: string; url: string; ok: boolean; fehler?: string; produkte: BerichtProdukt[] }
export interface BerichtPdf { url: string; text: string; lastModified?: string | null; groesse?: number | null }
export interface Sortimentsbericht {
  format: 'mein-erster-sub/sortimentsbericht'
  version: 1
  erstellt: string
  seiten: BerichtSeite[]
  naehrwertSeite: { url: string; ok: boolean; fehler?: string; pdfs: BerichtPdf[] }
  hinweise: string[]
}

export type BefundArt = 'neu-offiziell' | 'nicht-gefunden' | 'moeglich-umbenannt' | 'beschreibung-geaendert' | 'pdf-neu' | 'seite-fehler'
export interface Befund {
  schluessel: string
  art: BefundArt
  titel: string
  text: string
  artikelId?: string
  produkt?: BerichtProdukt & { seite: string }
  url?: string
}

const STOPP = /\b(sub|wrap|salat|salad|bowl|baked potato|classic|menu|footlong|einweg|medium|large|wasser|cookies?|und|and|mit|with)\b/g
/** Normalisiert Produktnamen: Größen-, Mengen- und Füllwörter entfernen, nur a–z/0–9 */
export const normName = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/®|™/g, '')
    .replace(/\(.*?\)/g, ' ')
    .replace(/\b\d+([.,]\d+)?\s?(l|ml|g)\b/g, ' ')
    .replace(/\b\d+\s?(x|pcs|er|stuck|stueck)\b/g, ' ')
    .replace(/-\s*\d+\s*stuck/g, ' ')
    .replace(/\b(and|und|mit|with)\s+(caramel\s+)?dips?\b/g, ' ')
    .replace(/\bmozarella\b/g, 'mozzarella')
    .replace(/\bchilli\b/g, 'chili')
    .replace(/&/g, ' ')
    .replace(/caramel/g, 'karamell')
    .replace(/ice\s?tea/g, 'icetea')
    .replace(STOPP, ' ')
    .replace(/[^a-z0-9]/g, '')

function levenshtein(a: string, b: string): number {
  const m = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) m[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return m[a.length][b.length]
}

/** Passt ein offizieller Produktname zu einem Artikel? (tolerant gegenüber Zusätzen und Tippvarianten) */
export function namePasst(offiziell: string, artikel: Artikel): boolean {
  const o = normName(offiziell)
  if (!o) return false
  const varianten = artikel.name.split('/').map(normName).concat(normName(artikel.name)).filter(Boolean)
  return varianten.some((v) => v === o || (v.length >= 5 && o.includes(v)) || (o.length >= 5 && v.includes(o)) || (Math.min(v.length, o.length) >= 6 && levenshtein(v, o) <= Math.max(2, Math.floor(Math.min(v.length, o.length) * 0.1))))
}

/** Kategorien, deren Artikel auf den offiziellen Menüseiten einzeln erscheinen – und auf welcher Seite (Kategorie-ID) */
const SEITE_FUER: Partial<Record<Kategorie, string[]>> = { hauptzutat: ['934', '840', '839'], signature: ['934'], snack: ['1065'], cookie: ['1319'], getraenk: ['1061'] }
const GEPRUEFTE_KATEGORIEN = Object.keys(SEITE_FUER) as Kategorie[]
/** Weniger Produkte auf einer Seite gelten als Hinweis auf einen geänderten Seitenaufbau (technischer Fehler, kein Sortimentsbefund). */
export const MIN_PRODUKTE_PRO_SEITE = 3

/** Wortähnlichkeit zweier Namen (Anteil gemeinsamer Wörter) – für „möglicherweise umbenannt“ */
function wortAehnlichkeit(a: string, b: string): number {
  const w = (x: string) => new Set(x.toLowerCase().replace(/[^a-zäöüß0-9 ]/g, ' ').split(/\s+/).filter((t) => t.length > 2 && !['the', 'sub', 'mit', 'und', 'and'].includes(t)))
  const A = w(a), B = w(b)
  if (!A.size || !B.size) return 0
  let gemeinsam = 0
  for (const t of A) if (B.has(t)) gemeinsam++
  return gemeinsam / Math.min(A.size, B.size)
}

export function istSortimentsbericht(x: unknown): x is Sortimentsbericht {
  return typeof x === 'object' && x !== null && (x as Sortimentsbericht).format === 'mein-erster-sub/sortimentsbericht' && Array.isArray((x as Sortimentsbericht).seiten)
}

export function gleicheAb(bericht: Sortimentsbericht, daten: Datenbestand, vorher?: Sortimentsbericht | null): Befund[] {
  const befunde: Befund[] = []
  const artikel = daten.artikel.filter((a) => GEPRUEFTE_KATEGORIEN.includes(a.kategorie) && a.gruppe !== 'Bestandteil' && !a.id.startsWith('zutat-') && a.verfuegbarkeit !== 'nicht_mehr')
  const brauchbar = (x: BerichtSeite) => x.ok && x.produkte.length >= MIN_PRODUKTE_PRO_SEITE
  const alleProdukte = bericht.seiten.filter(brauchbar).flatMap((s) => s.produkte.map((p) => ({ ...p, seite: s.titel })))
  const unbrauchbar = new Set(bericht.seiten.filter((x) => !brauchbar(x)).map((x) => x.kategorieId))

  for (const s of bericht.seiten.filter((x) => !brauchbar(x))) {
    const text = !s.ok
      ? `${s.fehler ?? 'Unbekannter Fehler'}. Technischer Fehler beim Abruf – das ist kein Sortimentsbefund. Artikel dieser Seite werden diesmal nicht als „nicht gefunden“ gemeldet.`
      : `Nur ${s.produkte.length} Produkt(e) erkannt. Vermutlich wurde der Seitenaufbau geändert (Parser anpassen) – das ist kein Sortimentsbefund. Artikel dieser Seite werden diesmal nicht als „nicht gefunden“ gemeldet.`
    befunde.push({ schluessel: `fehler-${s.kategorieId}`, art: 'seite-fehler', titel: `Technischer Fehler: Seite „${s.titel}“ nicht auswertbar`, text, url: s.url })
  }

  // Offiziell gelistet, aber nicht im Datenbestand
  const gesehen = new Set<string>()
  for (const p of alleProdukte) {
    const k = normName(p.name)
    if (gesehen.has(k)) continue
    gesehen.add(k)
    if (!daten.artikel.some((a) => namePasst(p.name, a))) {
      befunde.push({ schluessel: `neu-${k}`, art: 'neu-offiziell', titel: `Neu auf der offiziellen Seite: ${p.name}`, text: `Bereich „${p.seite}“${p.gruppe ? ` / ${p.gruppe}` : ''}: ${p.beschreibung || '(ohne Beschreibung)'}`, produkt: p })
    }
  }

  // Im Datenbestand, aber auf keiner (erfolgreich geladenen) offiziellen Seite gefunden
  if (alleProdukte.length > 0) {
    const neuBefunde = befunde.filter((b) => b.art === 'neu-offiziell')
    for (const a of artikel) {
      if ((SEITE_FUER[a.kategorie] ?? []).some((id) => unbrauchbar.has(id))) continue
      if (!alleProdukte.some((p) => namePasst(p.name, a))) {
        const schon = a.verfuegbarkeit === 'moeglicherweise_eingestellt' ? ' Der Artikel ist bereits als „möglicherweise eingestellt“ markiert.' : ''
        befunde.push({ schluessel: `fehlt-${a.id}`, art: 'nicht-gefunden', titel: `Nicht gefunden: ${a.name}`, text: `Dieser Artikel taucht auf den geprüften offiziellen Menüseiten nicht (mehr) auf. Das allein beweist nicht, dass er eingestellt ist: Er kann saisonal pausieren, nur in einzelnen Filialen geführt werden oder umbenannt worden sein. Bitte vor einer Änderung manuell prüfen.${schon}`, artikelId: a.id })
        const kandidat = neuBefunde.map((n) => ({ n, w: wortAehnlichkeit(a.name, n.produkt!.name) })).filter((x) => x.w >= 0.5).sort((x, y) => y.w - x.w)[0]
        if (kandidat) {
          befunde.push({ schluessel: `umbenannt-${a.id}`, art: 'moeglich-umbenannt', titel: `Möglicherweise umbenannt: ${a.name} → ${kandidat.n.produkt!.name}`, text: 'Ein Artikel fehlt und ein ähnlich benanntes Produkt ist neu. Vielleicht wurde nur der Name geändert – dann reicht es, den Namen im Artikel anzupassen.', artikelId: a.id, produkt: kandidat.n.produkt })
        }
      }
    }
  }

  // Beschreibungsänderungen gegenüber dem vorherigen Bericht
  if (vorher) {
    const alt = new Map(vorher.seiten.flatMap((s) => s.produkte).map((p) => [normName(p.name) + '|' + p.gruppe, p.beschreibung]))
    for (const p of alleProdukte) {
      const b = alt.get(normName(p.name) + '|' + p.gruppe)
      if (b !== undefined && b !== p.beschreibung) {
        befunde.push({ schluessel: `beschr-${normName(p.name)}-${p.gruppe}`, art: 'beschreibung-geaendert', titel: `Beschreibung geändert: ${p.name}`, text: `Vorher: „${b}“ → Jetzt: „${p.beschreibung}“`, produkt: p })
      }
    }
  }

  // Neue Nährwert-/Allergen-PDFs
  const bekannteUrls = new Set(daten.quellen.map((q) => q.url))
  const vorherPdfs = new Map((vorher?.naehrwertSeite.pdfs ?? []).map((p) => [p.url, p]))
  if (!bericht.naehrwertSeite.ok) {
    befunde.push({ schluessel: 'fehler-naehrwerte', art: 'seite-fehler', titel: 'Nährwert-Seite nicht auswertbar', text: bericht.naehrwertSeite.fehler ?? 'Bitte manuell prüfen.', url: bericht.naehrwertSeite.url })
  }
  for (const pdf of bericht.naehrwertSeite.pdfs) {
    const v = vorherPdfs.get(pdf.url)
    const geaendert = v && ((v.lastModified && pdf.lastModified && v.lastModified !== pdf.lastModified) || (v.groesse && pdf.groesse && v.groesse !== pdf.groesse))
    if (!bekannteUrls.has(pdf.url) || geaendert) {
      befunde.push({ schluessel: `pdf-${pdf.url}`, art: 'pdf-neu', titel: geaendert ? `PDF geändert: ${pdf.text || 'Dokument'}` : `Neue oder unbekannte PDF-Datei: ${pdf.text || 'Dokument'}`, text: `Möglicherweise neue Nährwert- oder Allergeninformationen. Bitte öffnen, mit dem Datenbestand vergleichen und betroffene Werte manuell anpassen.${pdf.lastModified ? ` (zuletzt geändert laut Server: ${pdf.lastModified})` : ''}`, url: pdf.url })
    }
  }
  return befunde
}
