import { CheckCircle2, ExternalLink, FileUp, PlusCircle, XCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Hinweis } from '../components/ui'
import type { Artikel, Datenbestand, Kategorie } from '../data/typen'
import { gleicheAb, istSortimentsbericht, type Befund, type Sortimentsbericht } from '../lib/sortimentAbgleich'
import { leseJsonDatei } from '../lib/validierung'
import { neuerArtikel } from './ArtikelEditor'

const ART_LABEL: Record<Befund['art'], { text: string; stil: string }> = {
  'neu-offiziell': { text: 'Neu', stil: 'bg-gelb-400 text-gruen-900' },
  'nicht-gefunden': { text: 'Nicht gefunden', stil: 'bg-stone-200 text-stone-700' },
  'beschreibung-geaendert': { text: 'Beschreibung', stil: 'bg-sky-100 text-sky-800' },
  'pdf-neu': { text: 'PDF', stil: 'bg-orange-100 text-orange-800' },
  'seite-fehler': { text: 'Technischer Fehler', stil: 'bg-red-100 text-red-800' },
  'moeglich-umbenannt': { text: 'Umbenannt?', stil: 'bg-sky-100 text-sky-800' },
}

const SEITE_ZU_KATEGORIE: Record<string, Kategorie> = { 'Beilagen & Snacks': 'snack', 'Cookies & Süßes': 'cookie', Getränke: 'getraenk' }

/**
 * Manuelle Sortimentsprüfung: Bericht importieren → Befunde ansehen → einzeln entscheiden.
 * Es wird nichts ohne ausdrücklichen Klick in den Entwurf übernommen.
 */
export function Sortiment({ entwurf, onNeuerEntwurf, onArtikelAendern }: { entwurf: Datenbestand; onNeuerEntwurf: (a: Artikel) => void; onArtikelAendern: (a: Artikel) => void }) {
  const [bericht, setBericht] = useState<Sortimentsbericht | null>(null)
  const [vorher, setVorher] = useState<Sortimentsbericht | null>(null)
  const [fehler, setFehler] = useState<string | null>(null)
  const [erledigt, setErledigt] = useState<Set<string>>(() => new Set(JSON.parse(localStorage.getItem('mes.sortiment.erledigt') ?? '[]') as string[]))
  const [filter, setFilter] = useState<Befund['art'] | 'alle'>('alle')

  const befunde = useMemo(() => (bericht ? gleicheAb(bericht, entwurf, vorher) : []), [bericht, entwurf, vorher])
  const sichtbar = befunde.filter((b) => filter === 'alle' || b.art === filter)
  const offen = befunde.filter((b) => !erledigt.has(b.schluessel)).length

  const markiere = (s: string) => {
    const n = new Set(erledigt)
    if (n.has(s)) n.delete(s)
    else n.add(s)
    setErledigt(n)
    localStorage.setItem('mes.sortiment.erledigt', JSON.stringify([...n]))
  }

  const laden = async (datei: File | undefined, ziel: 'aktuell' | 'vorher') => {
    if (!datei) return
    setFehler(null)
    const r = await leseJsonDatei(datei)
    if (!r.ok) return setFehler(r.fehler)
    if (!istSortimentsbericht(r.wert)) return setFehler('Das ist kein Sortimentsbericht von „pruefe-sortiment.mjs“.')
    if (ziel === 'aktuell') setBericht(r.wert)
    else setVorher(r.wert)
  }

  const entwurfAnlegen = (b: Befund) => {
    if (!b.produkt) return
    const seite = b.produkt.seite
    const kat: Kategorie = SEITE_ZU_KATEGORIE[seite] ?? 'hauptzutat'
    const id = `${kat === 'hauptzutat' ? 'haupt' : kat}-${b.produkt.name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}`
    onNeuerEntwurf({
      ...neuerArtikel(kat),
      id,
      name: b.produkt.name.replace(/®|™/g, '').trim(),
      beschreibung: b.produkt.beschreibung,
      quellen: entwurf.quellen.some((q) => q.id === 'subway-speisekarte-2026-12') ? ['subway-speisekarte-2026-12'] : [],
      hinweis: 'Aus der Sortimentsprüfung übernommen – Nährwerte, Allergene und Preise noch manuell ergänzen.',
    })
  }

  return (
    <div className="space-y-4">
      <Hinweis titel="So funktioniert die Sortimentsprüfung">
        <p>1. Auf dem PC <code className="rounded bg-white px-1">Sortiment-pruefen.bat</code> starten (oder <code className="rounded bg-white px-1">node scripts/pruefe-sortiment.mjs</code>). Das Skript liest die öffentlichen Menüseiten und die Nährwert-Seite von subway.com/de-de (robots.txt wird beachtet, max. 1 Anfrage alle 2 Sekunden) und speichert einen Bericht.</p>
        <p>2. Bericht hier importieren. Optional den vorherigen Bericht dazu laden, um geänderte Beschreibungen und PDFs zu erkennen.</p>
        <p>3. Jeden Befund prüfen und bewusst entscheiden. Es wird nichts automatisch übernommen.</p>
        <p className="text-xs">Eine Prüfung direkt im Browser ist nicht möglich: subway.com erlaubt keine Abrufe von fremden Webseiten (CORS), und eine öffentliche Schnittstelle gibt es nicht.</p>
      </Hinweis>

      <div className="flex flex-wrap gap-2">
        <label className="btn-primaer cursor-pointer"><FileUp className="h-4 w-4" />Aktuellen Bericht laden
          <input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => { laden(e.target.files?.[0], 'aktuell'); e.target.value = '' }} />
        </label>
        <label className="btn-sekundaer cursor-pointer"><FileUp className="h-4 w-4" />Vorherigen Bericht laden (optional)
          <input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => { laden(e.target.files?.[0], 'vorher'); e.target.value = '' }} />
        </label>
      </div>
      {fehler && <Hinweis art="warnung">{fehler}</Hinweis>}

      {bericht && (
        <div className="space-y-3">
          <p className="text-sm text-stone-600">
            Bericht vom {new Date(bericht.erstellt).toLocaleString('de-DE')} · {bericht.seiten.reduce((s, x) => s + x.produkte.length, 0)} offizielle Einträge · {bericht.naehrwertSeite.pdfs.length} PDF-Links
            {vorher && <> · verglichen mit Bericht vom {new Date(vorher.erstellt).toLocaleDateString('de-DE')}</>}
          </p>
          <div className="flex flex-wrap gap-2 text-sm">
            {(['alle', 'neu-offiziell', 'nicht-gefunden', 'moeglich-umbenannt', 'beschreibung-geaendert', 'pdf-neu', 'seite-fehler'] as const).map((f) => (
              <button key={f} type="button" onClick={() => setFilter(f)} className={`chip py-1.5 ${filter === f ? 'bg-gruen-600 text-white' : 'bg-white ring-1 ring-stone-200'}`}>
                {f === 'alle' ? `Alle (${befunde.length})` : `${ART_LABEL[f].text} (${befunde.filter((b) => b.art === f).length})`}
              </button>
            ))}
          </div>
          {befunde.length === 0 ? (
            <Hinweis art="erfolg">Keine Abweichungen gefunden. Der Datenbestand passt zu den geprüften offiziellen Seiten.</Hinweis>
          ) : (
            <p className="text-sm font-bold">{offen} von {befunde.length} Befunden noch nicht als geprüft markiert.</p>
          )}
          <ul className="space-y-2">
            {sichtbar.map((b) => {
              const ok = erledigt.has(b.schluessel)
              const art = b.artikelId ? entwurf.artikel.find((x) => x.id === b.artikelId) : undefined
              return (
                <li key={b.schluessel} className={`karte space-y-2 p-3 ${ok ? 'opacity-60' : ''}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`chip ${ART_LABEL[b.art].stil}`}>{ART_LABEL[b.art].text}</span>
                    <span className="font-bold">{b.titel}</span>
                  </div>
                  <p className="text-sm text-stone-700">{b.text}</p>
                  <div className="flex flex-wrap gap-2">
                    {b.url && <a href={b.url} target="_blank" rel="noopener noreferrer" className="btn-leise min-h-9 px-2 py-1 text-sm">Öffnen <ExternalLink className="h-3.5 w-3.5" /></a>}
                    {b.art === 'neu-offiziell' && <button type="button" className="btn-sekundaer min-h-9 px-3 py-1 text-sm" onClick={() => entwurfAnlegen(b)}><PlusCircle className="h-4 w-4" />Als inaktiven Entwurf anlegen</button>}
                    {b.art === 'nicht-gefunden' && art && (
                      <button type="button" className="btn-sekundaer min-h-9 px-3 py-1 text-sm" onClick={() => onArtikelAendern({ ...art, verfuegbarkeit: 'nicht_mehr', aktiv: false, aktualisiert: new Date().toISOString().slice(0, 10) })}>
                        <XCircle className="h-4 w-4" />Als „nicht mehr im Sortiment“ markieren
                      </button>
                    )}
                    {b.art === 'nicht-gefunden' && art && art.verfuegbarkeit !== 'moeglicherweise_eingestellt' && (
                      <button type="button" className="btn-leise min-h-9 px-2 py-1 text-sm" onClick={() => { const heute = new Date().toISOString().slice(0, 10); onArtikelAendern({ ...art, verfuegbarkeit: 'moeglicherweise_eingestellt', aktualisiert: heute, pruefung: { datum: heute, ergebnis: 'Möglicherweise eingestellt: bei der Sortimentsprüfung nicht auf der Online-Speisekarte gefunden.', quelle: 'Sortimentsbericht vom ' + bericht.erstellt.slice(0, 10) } }) }}>Als „möglicherweise eingestellt“ markieren</button>
                    )}
                    {b.art === 'nicht-gefunden' && art && art.verfuegbarkeit !== 'filialabhaengig' && (
                      <button type="button" className="btn-leise min-h-9 px-2 py-1 text-sm" onClick={() => onArtikelAendern({ ...art, verfuegbarkeit: 'filialabhaengig', aktualisiert: new Date().toISOString().slice(0, 10) })}>Als „filialabhängig“ markieren</button>
                    )}
                    <button type="button" className={`btn-leise min-h-9 px-2 py-1 text-sm ${ok ? 'text-gruen-700' : ''}`} onClick={() => markiere(b.schluessel)}><CheckCircle2 className="h-4 w-4" />{ok ? 'Geprüft' : 'Als geprüft markieren'}</button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <section className="karte p-4">
        <h3 className="mb-2 font-black">Manuelle Prüfung – offizielle Quellen</h3>
        <ul className="space-y-1 text-sm">
          {entwurf.quellen.filter((q) => q.art === 'offiziell' && q.url).map((q) => (
            <li key={q.id}><a href={q.url} target="_blank" rel="noopener noreferrer" className="underline">{q.titel}</a> <span className="text-stone-500">· Stand {q.stand} · zuletzt abgerufen {q.abgerufen}</span></li>
          ))}
          <li><a href="https://www.subway.com/de-de/menunutrition/nutrition" target="_blank" rel="noopener noreferrer" className="underline">Nährwert- und Allergen-Seite (Links zu den aktuellen PDFs)</a></li>
          <li><a href="https://www.subway.com/de-de/menunutrition/menu" target="_blank" rel="noopener noreferrer" className="underline">Offizielle Speisekarte</a></li>
        </ul>
      </section>
    </div>
  )
}
