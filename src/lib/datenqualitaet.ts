import { UNSICHER_VERFUEGBAR, type Artikel, type Datenbestand } from '../data/typen'
import { Katalog } from './katalog'

export interface QualitaetsPunkt {
  id: string
  titel: string
  erklaerung: string
  /** 'info' = bekannt und akzeptiert (z. B. offizielle Quelle fehlt), 'pruefen' = sollte angesehen werden */
  stufe: 'info' | 'pruefen'
  eintraege: { id: string; name: string }[]
}

const TAGE = 24 * 3600 * 1000
const relevant = (a: Artikel) => a.aktiv && a.gruppe !== 'Bestandteil' && !a.id.startsWith('zutat-')
const hatPreis = (a: Artikel) =>
  a.kategorie === 'hauptzutat' ? Object.values(a.preise ?? {}).some((p) => p?.wert != null)
    : a.kategorie === 'extra' ? a.aufpreis?.p15 != null
      : ['snack', 'cookie', 'getraenk', 'signature'].includes(a.kategorie) ? a.preis?.wert != null : true

/** Übersicht über Lücken und Auffälligkeiten im Datenbestand (Verwaltung → Datenqualität). */
export function pruefeDatenqualitaet(d: Datenbestand, heute = new Date(), maxAlterTage = 120): QualitaetsPunkt[] {
  const kat = new Katalog(d)
  const art = d.artikel.filter(relevant)
  const e = (l: Artikel[]) => l.map((a) => ({ id: a.id, name: a.name }))
  const alt = (a: Artikel) => {
    const t = Date.parse(a.aktualisiert)
    return Number.isNaN(t) || heute.getTime() - t > maxAlterTage * TAGE
  }
  const punkte: QualitaetsPunkt[] = [
    { id: 'verfuegbarkeit', titel: 'Verfügbarkeit unsicher', stufe: 'pruefen', erklaerung: 'Möglicherweise eingestellt oder unklar – bei der nächsten Sortimentsprüfung oder im Restaurant klären.', eintraege: e(art.filter((a) => UNSICHER_VERFUEGBAR.includes(a.verfuegbarkeit))) },
    { id: 'preis', titel: 'Kein Preis hinterlegt', stufe: 'pruefen', erklaerung: 'Ohne Preis zeigt die App „Preis unbekannt“.', eintraege: e(art.filter((a) => !hatPreis(a))) },
    { id: 'beschreibung', titel: 'Keine oder sehr kurze Beschreibung', stufe: 'pruefen', erklaerung: 'Unter 20 Zeichen – Einsteigerinnen fehlt dann die Orientierung.', eintraege: e(art.filter((a) => (a.beschreibung ?? '').trim().length < 20)) },
    { id: 'naehrwerte', titel: 'Nährwerte fehlen', stufe: 'info', erklaerung: 'Keine offiziellen Angaben vorhanden. Die App rechnet nicht mit 0, sondern weist die Summe als unvollständig aus.', eintraege: e(art.filter((a) => !a.naehrwerte || a.naehrwerte.kcal == null)) },
    { id: 'allergene', titel: 'Allergene unbekannt', stufe: 'info', erklaerung: 'Keine offizielle Allergenangabe gefunden. Die App zeigt „unbekannt“, niemals „frei von“.', eintraege: e(art.filter((a) => a.allergene.status === 'unbekannt')) },
    { id: 'vegan', titel: 'Vegan-Status unbekannt', stufe: 'info', erklaerung: 'Die offizielle Allergenliste hat keine Vegan-Spalte; nur eindeutige Fälle sind gesetzt.', eintraege: e(art.filter((a) => a.vegan === 'unbekannt')) },
    { id: 'quelle', titel: 'Keine Quelle angegeben', stufe: 'pruefen', erklaerung: 'Jeder Eintrag sollte mindestens eine Quelle haben.', eintraege: e(art.filter((a) => a.quellen.length === 0 || a.quellen.some((q) => !kat.quelle(q)))) },
    { id: 'alt', titel: `Länger als ${maxAlterTage} Tage nicht geprüft`, stufe: 'pruefen', erklaerung: 'Feld „Zuletzt geprüft“ ist älter – bei Gelegenheit gegen die Speisekarte prüfen.', eintraege: e(art.filter(alt)) },
    { id: 'bild', titel: 'Ohne eigenes Bild (nur Illustration)', stufe: 'info', erklaerung: 'Alle Produkte haben eine Illustration. Eigene Bilder sind optional (nur mit Nutzungsrechten).', eintraege: e(art.filter((a) => !a.bild.dataUrl)) },
    {
      id: 'kombis', titel: 'Kombinationen mit nicht verfügbaren Zutaten', stufe: 'pruefen',
      erklaerung: 'Diese Kombinationen werden in der App automatisch ausgeblendet, bis die Zutat ersetzt ist.',
      eintraege: kat.kombinationen(true).filter((k) => k.aktiv !== false && !kat.kombiVerfuegbar(k)).map((k) => ({ id: k.id, name: k.titel })),
    },
    {
      id: 'signatures', titel: 'Signature ohne Rezept', stufe: 'pruefen', erklaerung: 'Ohne Rezept kann das Produkt nicht in den Konfigurator übernommen werden.',
      eintraege: e(art.filter((a) => a.kategorie === 'signature' && !a.rezept?.hauptzutatId)),
    },
  ]
  return punkte
}
