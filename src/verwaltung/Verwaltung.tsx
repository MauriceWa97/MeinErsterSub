import { Download, FileUp, Pencil, Plus, RotateCcw, Save, Search, ShieldCheck, Undo2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ZutatBild } from '../components/illustration/ZutatBild'
import { BestaetigenButton, Hinweis, Seitenkopf } from '../components/ui'
import { useDaten } from '../context/DatenContext'
import { STANDARD_DATEN } from '../data/standard'
import { KATEGORIE_LABEL, VERFUEGBARKEIT_LABEL, type Artikel, type Datenbestand, type Kategorie, type Quelle } from '../data/typen'
import { vergleicheDaten, type DatenDiff } from '../lib/datenDiff'
import { jsonHerunterladen } from '../lib/export'
import { datumDe } from '../lib/text'
import { KATEGORIEN, leseJsonDatei, validiereDatenbestand, type ValidierungsErgebnis } from '../lib/validierung'
import { ArtikelEditor, neuerArtikel } from './ArtikelEditor'
import { Abschnitt, AuswahlFeld, TextFeld, ZahlFeld } from './felder'
import { KategorienTab, KombinationenTab, QualitaetTab } from './KategorienKombis'
import { Sortiment } from './Sortiment'

type Tab = 'uebersicht' | 'artikel' | 'kategorien' | 'kombinationen' | 'qualitaet' | 'preise' | 'quellen' | 'daten' | 'sortiment'
const TABS: [Tab, string][] = [
  ['uebersicht', 'Übersicht'],
  ['artikel', 'Produkte & Zutaten'],
  ['kategorien', 'Kategorien'],
  ['kombinationen', 'Kombinationen'],
  ['qualitaet', 'Datenqualität'],
  ['preise', 'Preise'],
  ['quellen', 'Quellen'],
  ['daten', 'Import / Export'],
  ['sortiment', 'Sortimentsprüfung'],
]

function DiffAnzeige({ diff }: { diff: DatenDiff }) {
  if (diff.anzahlAenderungen === 0) return <p className="text-sm text-stone-500">Keine Unterschiede.</p>
  return (
    <div className="space-y-2 text-sm">
      {diff.neu.length > 0 && <p><b className="text-gruen-700">Neu ({diff.neu.length}):</b> {diff.neu.map((a) => a.name).join(', ')}</p>}
      {diff.entfernt.length > 0 && <p><b className="text-red-700">Entfernt ({diff.entfernt.length}):</b> {diff.entfernt.map((a) => a.name).join(', ')}</p>}
      {diff.geaendert.length > 0 && (
        <details open={diff.geaendert.length <= 5}>
          <summary className="cursor-pointer font-bold">Geändert ({diff.geaendert.length})</summary>
          <ul className="mt-1 space-y-2">
            {diff.geaendert.map((g) => (
              <li key={g.id} className="rounded-xl bg-stone-50 p-2">
                <p className="font-bold">{g.name}</p>
                <table className="w-full text-xs"><tbody>
                  {g.felder.slice(0, 30).map((f) => (
                    <tr key={f.feld} className="border-t border-stone-200 align-top"><td className="w-1/4 py-0.5 font-mono">{f.feld}</td><td className="w-3/8 break-all py-0.5 text-red-700 line-through">{f.alt}</td><td className="w-3/8 break-all py-0.5 text-gruen-800">{f.neu}</td></tr>
                  ))}
                </tbody></table>
                {g.felder.length > 30 && <p className="text-xs text-stone-500">… und {g.felder.length - 30} weitere Felder</p>}
              </li>
            ))}
          </ul>
        </details>
      )}
      {diff.kategorien > 0 && <p><b>Kategorien geändert:</b> {diff.kategorien}</p>}
      {diff.kombinationen > 0 && <p><b>Kombinationen geändert:</b> {diff.kombinationen}</p>}
      {diff.quellen.length > 0 && <p><b>Quellen geändert:</b> {diff.quellen.length} Felder</p>}
      {diff.menue.length > 0 && <p><b>Menü-Regel geändert:</b> {diff.menue.map((m) => `${m.feld}: ${m.alt} → ${m.neu}`).join('; ')}</p>}
    </div>
  )
}

function ValidierungsAnzeige({ v }: { v: ValidierungsErgebnis }) {
  return (
    <div className="space-y-2">
      {v.ok ? <Hinweis art="erfolg">Datenbestand ist gültig.{v.warnungen.length ? ` ${v.warnungen.length} Hinweise zur Prüfung.` : ''}</Hinweis> : <Hinweis art="warnung" titel={`${v.fehler.length} Fehler gefunden`}><ul className="list-disc pl-4">{v.fehler.slice(0, 40).map((f) => <li key={f}>{f}</li>)}</ul></Hinweis>}
      {v.warnungen.length > 0 && (
        <details className="text-sm"><summary className="cursor-pointer font-bold">Hinweise anzeigen ({v.warnungen.length})</summary><ul className="mt-1 list-disc pl-5 text-stone-700">{v.warnungen.map((w) => <li key={w}>{w}</li>)}</ul></details>
      )}
    </div>
  )
}

export default function Verwaltung() {
  const { katalog, lokalGeaendert, setzeDaten } = useDaten()
  const aktuell = katalog.daten
  const [entwurf, setEntwurf] = useState<Datenbestand>(() => structuredClone(aktuell))
  const [tab, setTab] = useState<Tab>('uebersicht')
  const [bearbeiten, setBearbeiten] = useState<{ artikel: Artikel; neu: boolean } | null>(null)
  const [suche, setSuche] = useState('')
  const [kat, setKat] = useState<Kategorie | 'alle'>('alle')
  const [inaktive, setInaktive] = useState(true)
  const [meldung, setMeldung] = useState<{ art: 'erfolg' | 'warnung'; text: string } | null>(null)
  const [pruefung, setPruefung] = useState<ValidierungsErgebnis | null>(null)
  const [importVorschau, setImportVorschau] = useState<{ v: ValidierungsErgebnis; diff: DatenDiff | null; datei: string } | null>(null)

  const diff = useMemo(() => vergleicheDaten(aktuell, entwurf), [aktuell, entwurf])
  const ungespeichert = diff.anzahlAenderungen > 0

  const artikelSetzen = (a: Artikel, neu = false) => {
    setEntwurf((d) => ({ ...d, artikel: neu ? [...d.artikel, a] : d.artikel.map((x) => (x.id === a.id ? a : x)) }))
    setMeldung({ art: 'erfolg', text: `„${a.name}“ im Entwurf ${neu ? 'angelegt' : 'geändert'}. Zum Aktivieren oben „Änderungen lokal aktivieren“ wählen.` })
  }

  const aktivieren = async () => {
    const v = validiereDatenbestand({ ...entwurf, stand: new Date().toISOString().slice(0, 10) })
    setPruefung(v)
    if (!v.ok || !v.daten) {
      setMeldung({ art: 'warnung', text: 'Der Entwurf enthält Fehler und wurde nicht aktiviert. Details unter „Import / Export“.' })
      setTab('daten')
      return
    }
    await setzeDaten(v.daten)
    setEntwurf(structuredClone(v.daten))
    setMeldung({ art: 'erfolg', text: 'Änderungen sind jetzt auf diesem Gerät aktiv. Für andere Geräte: Datenbestand exportieren und veröffentlichen (siehe Anleitung).' })
  }

  const importieren = async (datei: File | undefined) => {
    if (!datei) return
    const r = await leseJsonDatei(datei)
    if (!r.ok) return setImportVorschau({ v: { ok: false, fehler: [r.fehler], warnungen: [], daten: null }, diff: null, datei: datei.name })
    const v = validiereDatenbestand(r.wert)
    setImportVorschau({ v, diff: v.daten ? vergleicheDaten(entwurf, v.daten) : null, datei: datei.name })
  }

  const liste = entwurf.artikel
    .filter((a) => (kat === 'alle' || a.kategorie === kat) && (inaktive || a.aktiv))
    .filter((a) => !suche || `${a.name} ${a.id}`.toLowerCase().includes(suche.toLowerCase()))

  if (bearbeiten) {
    return (
      <div className="space-y-4">
        <Seitenkopf titel={bearbeiten.neu ? 'Neuer Artikel' : `Bearbeiten: ${bearbeiten.artikel.name}`} untertitel="Änderungen landen zunächst im Entwurf." emoji="✏️" />
        <ArtikelEditor start={bearbeiten.artikel} daten={entwurf} istNeu={bearbeiten.neu} onAbbrechen={() => setBearbeiten(null)} onSpeichern={(a) => { artikelSetzen(a, bearbeiten.neu); setBearbeiten(null) }} />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <Seitenkopf titel="Verwaltung" untertitel="Produktdaten pflegen – lokal auf diesem Gerät." emoji="🛠️" />

      <div className={`sticky top-16 z-20 flex flex-wrap items-center gap-2 rounded-2xl p-3 text-sm shadow-sm ring-1 ${ungespeichert ? 'bg-gelb-100 ring-gelb-300' : 'bg-white ring-stone-200'}`}>
        <span className="font-bold">{ungespeichert ? `${diff.anzahlAenderungen} Änderung(en) im Entwurf` : 'Keine offenen Änderungen'}</span>
        <span className="text-stone-500">· aktiver Bestand: {lokalGeaendert ? 'lokal geändert' : 'Original der App'} (Stand {datumDe(aktuell.stand)})</span>
        <span className="flex-1" />
        <button type="button" className="btn-primaer min-h-10" disabled={!ungespeichert} onClick={aktivieren}><Save className="h-4 w-4" />Änderungen lokal aktivieren</button>
        {ungespeichert && <BestaetigenButton className="btn-leise min-h-10" frage="Entwurf verwerfen?" bestaetigenText="Verwerfen" onBestaetigt={() => setEntwurf(structuredClone(aktuell))}><Undo2 className="h-4 w-4" />Verwerfen</BestaetigenButton>}
      </div>
      {meldung && <Hinweis art={meldung.art}>{meldung.text}</Hinweis>}

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="tablist">
        {TABS.map(([t, l]) => <button key={t} role="tab" aria-selected={tab === t} type="button" onClick={() => setTab(t)} className={`btn min-h-10 shrink-0 px-3 py-1.5 text-sm ${tab === t ? 'bg-gruen-600 text-white' : 'bg-white ring-1 ring-stone-200'}`}>{l}</button>)}
      </div>

      {tab === 'uebersicht' && (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="karte p-4"><p className="text-sm text-stone-500">Artikel im Entwurf</p><p className="text-2xl font-black">{entwurf.artikel.length}</p><p className="text-xs text-stone-500">davon aktiv: {entwurf.artikel.filter((a) => a.aktiv).length}</p></div>
            <div className="karte p-4"><p className="text-sm text-stone-500">Quellen</p><p className="text-2xl font-black">{entwurf.quellen.length}</p></div>
            <div className="karte p-4"><p className="text-sm text-stone-500">Datenstand</p><p className="text-2xl font-black">{datumDe(entwurf.stand)}</p></div>
          </div>
          {lokalGeaendert && aktuell.version < STANDARD_DATEN.version && (
            <Hinweis art="warnung" titel="Lokaler Datenbestand ist älter als die App">
              Die App bringt eine neuere Datenversion mit (Stand {datumDe(STANDARD_DATEN.stand)}). Deine lokalen Änderungen überdecken diese. Tipp: Datenbestand exportieren (Sicherung), dann unter „Import / Export“ den ursprünglichen Bestand wiederherstellen und die eigenen Änderungen erneut eintragen.
            </Hinweis>
          )}
          {ungespeichert && <Abschnitt titel="Änderungen im Entwurf (gegenüber aktivem Bestand)"><DiffAnzeige diff={diff} /></Abschnitt>}
          <Hinweis titel="Ablauf für Aktualisierungen">
            <p>1. Hier Produkte, Preise, Nährwerte usw. bearbeiten (Entwurf).</p>
            <p>2. „Änderungen lokal aktivieren“ – die App auf diesem Gerät nutzt nun die neuen Daten.</p>
            <p>3. Unter „Import / Export“ den Datenbestand exportieren und die Datei als <code>src/data/produktdaten.json</code> ins Projekt übernehmen. Nach dem nächsten Build/Deployment sehen alle Nutzer die neuen Daten (siehe ADMIN-ANLEITUNG.md).</p>
          </Hinweis>
        </div>
      )}

      {tab === 'artikel' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <div className="relative min-w-56 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input className="eingabe pl-9" placeholder="Suchen (Name oder ID)" value={suche} onChange={(e) => setSuche(e.target.value)} />
            </div>
            <select className="eingabe w-auto" value={kat} onChange={(e) => setKat(e.target.value as Kategorie | 'alle')} aria-label="Kategorie">
              <option value="alle">Alle Kategorien</option>
              {KATEGORIEN.map((k) => <option key={k} value={k}>{KATEGORIE_LABEL[k]}</option>)}
            </select>
            <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="accent-gruen-600" checked={inaktive} onChange={(e) => setInaktive(e.target.checked)} />Inaktive zeigen</label>
            <button type="button" className="btn-primaer" onClick={() => setBearbeiten({ artikel: neuerArtikel(kat === 'alle' ? 'gemuese' : kat), neu: true })}><Plus className="h-4 w-4" />Neu</button>
          </div>
          <p className="text-sm text-stone-500">{liste.length} Einträge</p>
          <ul className="divide-y divide-stone-100 overflow-hidden rounded-2xl bg-white ring-1 ring-stone-200">
            {liste.map((a) => (
              <li key={a.id} className={`flex items-center gap-3 p-2.5 ${a.aktiv ? '' : 'bg-stone-50 text-stone-500'}`}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-creme"><ZutatBild dekorativ artikel={a} className="h-9 w-9" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold">{a.name}</span>
                  <span className="block truncate text-xs text-stone-500">{KATEGORIE_LABEL[a.kategorie]} · {VERFUEGBARKEIT_LABEL[a.verfuegbarkeit]} · {a.id} · geprüft {a.aktualisiert}</span>
                </span>
                <label className="flex items-center gap-1 text-xs font-semibold" title="Aktiv/Inaktiv"><input type="checkbox" className="h-4 w-4 accent-gruen-600" checked={a.aktiv} onChange={(e) => artikelSetzen({ ...a, aktiv: e.target.checked })} />aktiv</label>
                <button type="button" className="btn-leise min-h-9 px-2" onClick={() => setBearbeiten({ artikel: a, neu: false })} aria-label={`${a.name} bearbeiten`}><Pencil className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
          <p className="text-xs text-stone-500">Artikel werden nicht gelöscht, sondern deaktiviert – so bleiben Favoriten und Historie lesbar.</p>
        </div>
      )}

      {tab === 'kategorien' && <KategorienTab entwurf={entwurf} setEntwurf={setEntwurf} />}
      {tab === 'kombinationen' && <KombinationenTab entwurf={entwurf} setEntwurf={setEntwurf} />}
      {tab === 'qualitaet' && (
        <QualitaetTab entwurf={entwurf} onOeffnen={(id) => {
          const a = entwurf.artikel.find((x) => x.id === id)
          if (a) setBearbeiten({ artikel: a, neu: false })
          else setTab('kombinationen')
        }} />
      )}

      {tab === 'preise' && <PreisTabelle entwurf={entwurf} setEntwurf={setEntwurf} />}

      {tab === 'quellen' && <QuellenEditor entwurf={entwurf} setEntwurf={setEntwurf} />}

      {tab === 'daten' && (
        <div className="space-y-4">
          <Abschnitt titel="Exportieren">
            <p className="text-sm text-stone-600">Speichert den Entwurf als JSON-Datei. Diese Datei wird für die Veröffentlichung als <code>src/data/produktdaten.json</code> ins Projekt übernommen.</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-primaer" onClick={() => jsonHerunterladen({ ...entwurf, stand: new Date().toISOString().slice(0, 10) }, `produktdaten-${new Date().toISOString().slice(0, 10)}.json`)}><Download className="h-4 w-4" />Datenbestand exportieren</button>
            </div>
          </Abschnitt>
          <Abschnitt titel="Importieren">
            <p className="text-sm text-stone-600">Die Datei wird zuerst geprüft und mit dem Entwurf verglichen. Übernommen wird erst nach deiner Bestätigung.</p>
            <label className="btn-sekundaer w-fit cursor-pointer"><FileUp className="h-4 w-4" />JSON-Datei auswählen
              <input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => { importieren(e.target.files?.[0]); e.target.value = '' }} />
            </label>
            {importVorschau && (
              <div className="space-y-3 rounded-2xl bg-stone-50 p-3">
                <p className="text-sm font-bold">Datei: {importVorschau.datei}</p>
                <ValidierungsAnzeige v={importVorschau.v} />
                {importVorschau.diff && <><p className="text-sm font-bold">Unterschiede zum Entwurf:</p><DiffAnzeige diff={importVorschau.diff} /></>}
                <div className="flex flex-wrap gap-2">
                  {importVorschau.v.ok && importVorschau.v.daten && (
                    <button type="button" className="btn-primaer" onClick={() => { setEntwurf(structuredClone(importVorschau.v.daten!)); setImportVorschau(null); setMeldung({ art: 'erfolg', text: 'Import in den Entwurf übernommen. Prüfen und dann „Änderungen lokal aktivieren“.' }) }}>In Entwurf übernehmen</button>
                  )}
                  <button type="button" className="btn-leise" onClick={() => setImportVorschau(null)}>Verwerfen</button>
                </div>
              </div>
            )}
          </Abschnitt>
          <Abschnitt titel="Daten überprüfen">
            <button type="button" className="btn-sekundaer w-fit" onClick={() => setPruefung(validiereDatenbestand(entwurf))}><ShieldCheck className="h-4 w-4" />Entwurf validieren</button>
            {pruefung && <ValidierungsAnzeige v={pruefung} />}
          </Abschnitt>
          <Abschnitt titel="Ursprünglichen Datenbestand wiederherstellen">
            <p className="text-sm text-stone-600">Entfernt alle lokalen Änderungen auf diesem Gerät und stellt den mit der App ausgelieferten Datenbestand (Stand {datumDe(STANDARD_DATEN.stand)}) wieder her.</p>
            <BestaetigenButton className="btn bg-red-600 text-white w-fit" frage="Alle lokalen Datenänderungen verwerfen?" bestaetigenText="Wiederherstellen" onBestaetigt={async () => { await setzeDaten(null); setEntwurf(structuredClone(STANDARD_DATEN)); setMeldung({ art: 'erfolg', text: 'Ursprünglicher Datenbestand wiederhergestellt.' }) }}>
              <RotateCcw className="h-4 w-4" />Wiederherstellen
            </BestaetigenButton>
          </Abschnitt>
        </div>
      )}

      {tab === 'sortiment' && (
        <Sortiment entwurf={entwurf} onNeuerEntwurf={(a) => setBearbeiten({ artikel: a, neu: true })} onArtikelAendern={(a) => artikelSetzen(a)} />
      )}
    </div>
  )
}

function PreisTabelle({ entwurf, setEntwurf }: { entwurf: Datenbestand; setEntwurf: (f: (d: Datenbestand) => Datenbestand) => void }) {
  const aendern = (id: string, f: (a: Artikel) => Artikel) => setEntwurf((d) => ({ ...d, artikel: d.artikel.map((a) => (a.id === id ? { ...f(a), aktualisiert: new Date().toISOString().slice(0, 10) } : a)) }))
  const haupt = entwurf.artikel.filter((a) => a.kategorie === 'hauptzutat' && a.preise)
  const extras = entwurf.artikel.filter((a) => a.aufpreis)
  const einzeln = entwurf.artikel.filter((a) => a.preis && !a.id.startsWith('zutat-'))
  const m = entwurf.menue
  const setM = (k: keyof typeof m, v: number | null) => setEntwurf((d) => ({ ...d, menue: { ...d.menue, [k]: v } }))
  return (
    <div className="space-y-4">
      <Hinweis>Alle Preise sind Richtwerte in Euro. Leeres Feld = unbekannt.</Hinweis>
      <Abschnitt titel="Hauptprodukte">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead><tr className="text-left text-stone-500"><th>Hauptzutat</th><th>15 cm</th><th>30 cm</th><th>Wrap</th><th>Salat</th><th>Potato</th></tr></thead>
            <tbody>
              {haupt.map((a) => (
                <tr key={a.id} className="border-t border-stone-100">
                  <td className="py-1 pr-2 font-semibold">{a.name}</td>
                  {(['sub15', 'sub30', 'wrap', 'salat', 'potato'] as const).map((k) => (
                    <td key={k} className="px-1"><input type="number" step={0.01} min={0} className="eingabe min-h-9 w-24 px-2 py-1" placeholder="–" value={a.preise?.[k]?.wert ?? ''} aria-label={`${a.name} ${k}`}
                      onChange={(e) => aendern(a.id, (x) => ({ ...x, preise: { ...x.preise, [k]: { ...x.preise?.[k], wert: e.target.value === '' ? null : Number(e.target.value) } } }))} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Abschnitt>
      <Abschnitt titel="Aufpreise für Extras">
        {extras.map((a) => (
          <div key={a.id} className="grid grid-cols-[1fr_auto_auto] items-end gap-2">
            <span className="pb-3 text-sm font-semibold">{a.name}</span>
            <ZahlFeld label="15 cm" wert={a.aufpreis?.p15} onChange={(v) => aendern(a.id, (x) => ({ ...x, aufpreis: { ...x.aufpreis!, p15: v } }))} className="w-28" />
            <ZahlFeld label="30 cm" wert={a.aufpreis?.p30} onChange={(v) => aendern(a.id, (x) => ({ ...x, aufpreis: { ...x.aufpreis!, p30: v } }))} className="w-28" />
          </div>
        ))}
      </Abschnitt>
      <Abschnitt titel="Snacks, Cookies, Getränke & Signature">
        <div className="grid gap-2 sm:grid-cols-2">
          {einzeln.map((a) => (
            <div key={a.id} className="grid grid-cols-[1fr_auto] items-end gap-2">
              <span className="pb-3 text-sm font-semibold">{a.name}</span>
              <ZahlFeld label="Preis" wert={a.preis?.wert} onChange={(v) => aendern(a.id, (x) => ({ ...x, preis: { ...x.preis, wert: v } }))} className="w-28" />
            </div>
          ))}
        </div>
      </Abschnitt>
      <Abschnitt titel="Menü-Aufpreise">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <ZahlFeld label="15 cm" wert={m.aufpreis15} onChange={(v) => setM('aufpreis15', v)} />
          <ZahlFeld label="30 cm" wert={m.aufpreis30} onChange={(v) => setM('aufpreis30', v)} />
          <ZahlFeld label="Wrap" wert={m.aufpreisWrap} onChange={(v) => setM('aufpreisWrap', v)} />
          <ZahlFeld label="Salat" wert={m.aufpreisSalat} onChange={(v) => setM('aufpreisSalat', v)} />
          <ZahlFeld label="Potato" wert={m.aufpreisPotato} onChange={(v) => setM('aufpreisPotato', v)} />
        </div>
      </Abschnitt>
    </div>
  )
}

function QuellenEditor({ entwurf, setEntwurf }: { entwurf: Datenbestand; setEntwurf: (f: (d: Datenbestand) => Datenbestand) => void }) {
  const setQ = (i: number, q: Quelle) => setEntwurf((d) => ({ ...d, quellen: d.quellen.map((x, j) => (j === i ? q : x)) }))
  return (
    <div className="space-y-3">
      {entwurf.quellen.map((q, i) => (
        <Abschnitt key={i} titel={q.titel || 'Neue Quelle'}>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextFeld label="ID" wert={q.id} onChange={(v) => setQ(i, { ...q, id: v.toLowerCase().replace(/[^a-z0-9-]/g, '-') })} max={60} />
            <AuswahlFeld label="Art" wert={q.art} optionen={[['offiziell', 'Offiziell (Subway)'], ['drittanbieter', 'Drittanbieter'], ['eigen', 'Eigene Einschätzung']] as const} onChange={(v) => setQ(i, { ...q, art: v })} />
            <TextFeld label="Titel" wert={q.titel} onChange={(v) => setQ(i, { ...q, titel: v })} max={200} className="sm:col-span-2" />
            <TextFeld label="Link (https://…)" wert={q.url} onChange={(v) => setQ(i, { ...q, url: v.trim() })} max={500} className="sm:col-span-2" />
            <TextFeld label="Stand der Quelle" wert={q.stand} onChange={(v) => setQ(i, { ...q, stand: v })} max={40} />
            <TextFeld label="Abgerufen am" wert={q.abgerufen} onChange={(v) => setQ(i, { ...q, abgerufen: v })} max={40} />
            <TextFeld label="Hinweis" wert={q.hinweis ?? ''} onChange={(v) => setQ(i, { ...q, hinweis: v || undefined })} mehrzeilig max={600} className="sm:col-span-2" />
          </div>
        </Abschnitt>
      ))}
      <button type="button" className="btn-sekundaer" onClick={() => setEntwurf((d) => ({ ...d, quellen: [...d.quellen, { id: `quelle-${d.quellen.length + 1}`, titel: '', url: '', art: 'offiziell', stand: '', abgerufen: new Date().toISOString().slice(0, 10) }] }))}><Plus className="h-4 w-4" />Quelle hinzufügen</button>
    </div>
  )
}
