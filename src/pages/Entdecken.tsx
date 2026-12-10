import { ArrowRight, ExternalLink, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ZutatBild } from '../components/illustration/ZutatBild'
import { useOeffnen } from '../components/KonfigKarte'
import { AllergenDisclaimer, ArtikelAllergene, NaehrwertTabelleArtikel } from '../components/infos'
import { DiaetBadges, Hinweis, Leer, Schaerfe, Seitenkopf, VerfuegbarkeitBadge } from '../components/ui'
import { useApp } from '../context/AppContext'
import { useKatalog } from '../context/DatenContext'
import { GESCHMACK_ACHSEN, LEERE_KONFIG, PRODUKTART_LABEL, VERFUEGBARKEIT_LABEL, type Artikel } from '../data/typen'
import { euro } from '../lib/berechnung'
import { pruefeArtikel } from '../lib/filter'
import { signatureKonfig } from '../lib/quellenAuswahl'
import { datumDe } from '../lib/text'

/** Begriffe, die Einsteiger an der Theke hören. Eigene Erklärungen. */
export const BEGRIFFE: { begriff: string; erklaerung: string }[] = [
  { begriff: 'Sub', erklaerung: 'Kurz für „Submarine Sandwich“ – ein längliches Sandwich, das wie ein U-Boot aussieht. Bei Subway das Hauptprodukt.' },
  { begriff: '15 cm / 30 cm', erklaerung: 'Die zwei Sub-Größen. 30 cm (auch „Footlong“) ist genau doppelt so lang wie 15 cm – und hat doppelt so viel Belag.' },
  { begriff: 'Footlong', erklaerung: 'Englische Bezeichnung für den 30-cm-Sub (ein Fuß ≈ 30 cm).' },
  { begriff: 'Toasten', erklaerung: 'Der Sub wandert nach Brot, Hauptzutat und Käse kurz in einen Ofen. Brot wird knusprig, Käse schmilzt. Gemüse und Soßen kommen erst danach drauf.' },
  { begriff: 'Signature', erklaerung: 'Fertig zusammengestellte Subs von Subway mit fester Rezeptur – praktisch, wenn man nicht selbst wählen möchte.' },
  { begriff: 'Menü', erklaerung: 'Hauptprodukt plus Getränk plus Cookie oder Chips zu einem Aufpreis. Was genau dazugehört, kann je nach Filiale variieren.' },
  { begriff: 'Wrap', erklaerung: 'Statt Brot wird alles in einen Weizenfladen (Tortilla) gerollt. Meist nur in einer Größe erhältlich.' },
  { begriff: 'Salat (Bowl)', erklaerung: 'Alle Zutaten ohne Brot auf einer Salatbasis in der Schüssel.' },
  { begriff: 'Sandwich Artist', erklaerung: 'So nennt Subway die Mitarbeitenden, die deinen Sub zusammenbauen.' },
  { begriff: 'Extra / doppelt', erklaerung: 'Mehr von einer Zutat (z. B. doppelt Fleisch, Extra Käse) – kostet in der Regel Aufpreis.' },
  { begriff: 'Alles drauf', erklaerung: 'Gängige Antwort beim Gemüse, wenn man alles möchte. Wenn du etwas nicht magst: „Alles außer Oliven, bitte.“' },
  { begriff: 'Sub of the Day', erklaerung: 'Tagesangebote gibt es in manchen Filialen. Ob und welche, ist filialabhängig – in dieser App nicht abgebildet.' },
]


function preisText(a: Artikel): string | null {
  if (a.preise) {
    const p = a.preise
    const teile = [
      p.sub15?.wert != null ? `15 cm ca. ${euro(p.sub15.wert)}` : null,
      p.sub30?.wert != null ? `30 cm ca. ${euro(p.sub30.wert)}` : null,
      p.wrap?.wert != null ? `Wrap ca. ${euro(p.wrap.wert)}` : null,
      p.salat?.wert != null ? `Salat ca. ${euro(p.salat.wert)}` : null,
    ].filter(Boolean)
    const h = [p.sub15?.hinweis, p.sub30?.hinweis].filter(Boolean).join(' ')
    return teile.length ? teile.join(' · ') + (h ? ` – ${h}` : '') : null
  }
  if (a.aufpreis) {
    if (a.aufpreis.p15 === null && a.aufpreis.p30 === null) return 'Aufpreis unbekannt'
    return `Aufpreis ca. ${euro(a.aufpreis.p15)} (15 cm) / ${euro(a.aufpreis.p30)} (30 cm)`
  }
  if (a.preis) return a.preis.wert === null ? 'Preis unbekannt' : `ca. ${euro(a.preis.wert)}${a.preis.spanne ? ` (beobachtete Spanne ${euro(a.preis.spanne.min)}–${euro(a.preis.spanne.max)})` : ''}`
  if (['brot', 'kaese', 'gemuese', 'sauce', 'gewuerz'].includes(a.kategorie)) return 'Im Preis des Subs enthalten'
  return null
}

export default function Entdecken() {
  const kat = useKatalog()
  const { einschraenkungen } = useApp()
  const [suche, setSuche] = useState('')
  const [filter, setFilter] = useState<string>('alle')
  // Kategorien aus dem Datenbestand (umbenennbar, sortierbar, ausblendbar; eigene Kategorien nur, wenn sie Artikel haben)
  const tabs = useMemo(() => {
    const k = kat.kategorien().filter((x) => x.aktiv && (x.system || kat.daten.artikel.some((a) => a.aktiv && a.eigeneKategorie === x.id)))
    return ['alle', ...k.map((x) => x.id), 'begriffe']
  }, [kat])

  const alle = useMemo(
    () => kat.daten.artikel.filter((a) => a.aktiv && a.gruppe !== 'Bestandteil' && !a.id.startsWith('zutat-') && kat.kategorieAktiv(a.kategorie)),
    [kat],
  )
  const q = suche.trim().toLowerCase()
  const treffer = alle.filter(
    (a) =>
      (filter === 'alle' || a.kategorie === filter || a.eigeneKategorie === filter) &&
      (!q || [a.name, a.beschreibung, a.geschmack, a.gruppe ?? '', a.vergleich].join(' ').toLowerCase().includes(q)),
  )
  const begriffe = BEGRIFFE.filter((b) => !q || (b.begriff + b.erklaerung).toLowerCase().includes(q))

  return (
    <div className="space-y-4">
      <Seitenkopf titel="Subway entdecken" untertitel="Das Lexikon: alle Zutaten und Produkte – mit Geschmack, Nährwerten und Allergenen." emoji="🔎" />
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
        <input type="search" value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="Suchen, z. B. „Teriyaki“, „scharf“, „Footlong“ …" className="eingabe pl-10" aria-label="Lexikon durchsuchen" />
      </div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="tablist" aria-label="Kategorien">
        {tabs.map((k) => (
          <button key={k} type="button" role="tab" aria-selected={filter === k} onClick={() => setFilter(k)}
            className={`btn min-h-9 shrink-0 whitespace-nowrap px-3 py-1.5 text-sm ${filter === k ? 'bg-gruen-600 text-white' : 'bg-white ring-1 ring-stone-200'}`}>
            {k === 'alle' ? 'Alle' : k === 'begriffe' ? 'Begriffe' : kat.label(k)}
          </button>
        ))}
      </div>

      {(filter === 'alle' || filter === 'begriffe') && begriffe.length > 0 && (
        <section>
          {filter === 'alle' && <h2 className="mb-2 text-lg font-black">Begriffe an der Theke</h2>}
          <dl className="grid gap-2 sm:grid-cols-2">
            {(filter === 'alle' && !q ? begriffe.slice(0, 4) : begriffe).map((b) => (
              <div key={b.begriff} className="karte p-3">
                <dt className="font-black text-gruen-800">{b.begriff}</dt>
                <dd className="text-sm text-stone-700">{b.erklaerung}</dd>
              </div>
            ))}
          </dl>
          {filter === 'alle' && !q && <button type="button" className="mt-2 text-sm font-bold text-gruen-700 underline" onClick={() => setFilter('begriffe')}>Alle {BEGRIFFE.length} Begriffe anzeigen</button>}
        </section>
      )}

      {filter !== 'begriffe' && (
        treffer.length === 0 ? (
          <Leer titel="Nichts gefunden" text="Probier einen anderen Suchbegriff oder eine andere Kategorie." />
        ) : (
          <section>
            {filter === 'alle' && <h2 className="mb-2 text-lg font-black">Produkte & Zutaten ({treffer.length})</h2>}
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {treffer.map((a) => {
                const e = pruefeArtikel(a, einschraenkungen)
                return (
                  <li key={a.id}>
                    <Link to={`/entdecken/${a.id}`} className="karte flex h-full items-center gap-3 p-3 transition hover:ring-2 hover:ring-gruen-300">
                      <span className="grid h-16 w-16 sm:h-20 sm:w-20 shrink-0 place-items-center rounded-xl bg-creme"><ZutatBild dekorativ artikel={a} className="h-14 w-14 sm:h-[72px] sm:w-[72px]" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-1">
                          <span className="font-extrabold leading-tight">{a.name}</span>
                          <VerfuegbarkeitBadge a={a} />
                        </span>
                        <span className="block text-xs text-stone-500">{kat.label(a.eigeneKategorie && kat.kategorieAktiv(a.eigeneKategorie) ? a.eigeneKategorie : a.kategorie)}{a.gruppe ? ` · ${a.gruppe}` : ''}</span>
                        <span className="line-clamp-1 text-sm text-stone-600">{a.geschmack}</span>
                        {!e.geeignet && <span className="text-xs font-semibold text-red-700">Passt nicht zu deinem Profil</span>}
                        {e.geeignet && e.warnungen.length > 0 && <span className="text-xs font-semibold text-amber-700">Hinweis zu deinem Profil</span>}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      )}
    </div>
  )
}

export function ArtikelDetail() {
  const { id } = useParams()
  const kat = useKatalog()
  const { einschraenkungen } = useApp()
  const oeffnen = useOeffnen()
  const a = kat.get(id)
  if (!a || a.id.startsWith('zutat-')) {
    return <Leer titel="Artikel nicht gefunden" text="Diesen Eintrag gibt es (nicht mehr) im Lexikon." aktion={<Link to="/entdecken" className="btn-primaer">Zum Lexikon</Link>} />
  }
  const eignung = pruefeArtikel(a, einschraenkungen)
  const passt = a.passtZu.map((p) => kat.get(p)).filter((x): x is Artikel => Boolean(x && x.aktiv))
  const preis = preisText(a)
  const sigKonfig = a.kategorie === 'signature' ? signatureKonfig(a) : null

  const ausprobieren = () => {
    if (sigKonfig) return oeffnen(sigKonfig)
    if (a.kategorie === 'hauptzutat') {
      const art = a.produktarten?.[0] ?? 'sub'
      oeffnen({ ...LEERE_KONFIG, produktart: art, groesse: art === 'sub' ? 15 : null, hauptzutatId: a.id }, { schritt: art === 'sub' ? 'brot' : 'haupt' })
    }
  }

  return (
    <div className="space-y-4">
      <Seitenkopf titel={a.name} untertitel={`${kat.label(a.kategorie)}${a.gruppe ? ` · ${a.gruppe}` : ''}`} zurueck />
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div className="space-y-3">
          <div className="karte grid place-items-center bg-creme p-6">
            <ZutatBild artikel={a} className="h-40 w-40" />
            <p className="mt-2 text-[11px] text-stone-500">{a.bild.dataUrl ? 'Eigenes Bild (lokal hinterlegt)' : 'Illustration – keine echte Produktabbildung'}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <DiaetBadges vegetarisch={a.vegetarisch} vegan={a.vegan} />
            <Schaerfe wert={a.schaerfe} />
            <VerfuegbarkeitBadge a={a} />
          </div>
          {!eignung.geeignet && <Hinweis art="warnung" titel="Passt nicht zu deinem Profil">{eignung.gruende.join(' ')}</Hinweis>}
          {eignung.geeignet && eignung.warnungen.length > 0 && <Hinweis art="warnung">{eignung.warnungen.join(' ')}</Hinweis>}
          {(a.kategorie === 'hauptzutat' || sigKonfig) && (
            <button type="button" className="btn-primaer w-full" onClick={ausprobieren}>Im Konfigurator ausprobieren <ArrowRight className="h-4 w-4" /></button>
          )}
        </div>

        <div className="space-y-3">
          <section className="karte space-y-2 p-4">
            <p>{a.beschreibung}</p>
            <dl className="grid gap-2 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-4">
              <dt className="font-bold">Geschmack</dt><dd>{a.geschmack}</dd>
              <dt className="font-bold">Konsistenz</dt><dd>{a.konsistenz}</dd>
              <dt className="font-bold">Vergleichbar mit</dt><dd>{a.vergleich}</dd>
              {a.produktarten && <><dt className="font-bold">Erhältlich als</dt><dd>{a.produktarten.map((p) => PRODUKTART_LABEL[p]).join(', ')}</dd></>}
              {preis && <><dt className="font-bold">Preis (Richtwert)</dt><dd>{preis}</dd></>}
              <dt className="font-bold">Verfügbarkeit</dt><dd>{VERFUEGBARKEIT_LABEL[a.verfuegbarkeit]}</dd>
            </dl>
            {a.hinweis && <Hinweis>{a.hinweis}</Hinweis>}
            {a.pruefung && (
              <Hinweis titel={`Sortimentsprüfung vom ${datumDe(a.pruefung.datum)}`}>
                {a.pruefung.ergebnis} <span className="text-stone-500">Quelle: {a.pruefung.quelle}</span>
              </Hinweis>
            )}
            <p className="text-xs text-stone-500">Geschmack, Konsistenz und Vergleich sind subjektive Einschätzungen dieser App, keine Herstellerangaben. Preise sind geschätzte Richtwerte und können je nach Filiale abweichen.</p>
          </section>

          <section className="karte p-4">
            <h2 className="mb-2 font-black">Geschmacksprofil <span className="text-xs font-semibold text-stone-500">(eigene Einschätzung)</span></h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
              {GESCHMACK_ACHSEN.map(({ key, label }) => (
                <div key={key}>
                  <div className="flex justify-between"><span>{label}</span></div>
                  <div className="h-2 rounded-full bg-stone-100"><div className="h-2 rounded-full bg-gelb-500" style={{ width: `${(a.geschmacksprofil[key] / 3) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          </section>

          {passt.length > 0 && (
            <section className="karte p-4">
              <h2 className="mb-2 font-black">Passt gut zu</h2>
              <div className="flex flex-wrap gap-2">
                {passt.map((p) => <Link key={p.id} to={`/entdecken/${p.id}`} className="chip bg-gruen-50 py-1.5 text-gruen-800 ring-1 ring-gruen-200">{p.name}</Link>)}
              </div>
            </section>
          )}

          {a.kategorie === 'signature' && a.rezept && (
            <section className="karte p-4 text-sm">
              <h2 className="mb-1 font-black">Offizielle Zusammenstellung</h2>
              <p>{[a.rezept.hauptzutatId, ...(a.rezept.kaeseIds ?? []), ...(a.rezept.gemueseIds ?? []), ...(a.rezept.saucenIds ?? []), ...(a.rezept.extraIds ?? [])].map((x) => kat.get(x)?.name).filter(Boolean).join(', ') || 'Rezeptur nicht vollständig bekannt.'}</p>
            </section>
          )}

          <section className="karte p-4">
            <h2 className="mb-2 font-black">Nährwerte pro Portion</h2>
            <NaehrwertTabelleArtikel n={a.naehrwerte} />
            {a.einzelwertUnbekannt && <p className="mt-2 text-xs text-amber-700">Für diese Zutat gibt es keinen offiziellen Einzelwert. Berechnungen sind daher unvollständig.</p>}
            {a.referenz?.sub15 && (
              <details className="mt-3 text-sm">
                <summary className="cursor-pointer font-bold text-gruen-700">Offizieller Referenzwert 15-cm-Sub (Standard-Zusammenstellung)</summary>
                <div className="mt-2"><NaehrwertTabelleArtikel n={a.referenz.sub15} /></div>
              </details>
            )}
          </section>

          <section className="karte space-y-2 p-4">
            <h2 className="font-black">Allergene</h2>
            <ArtikelAllergene a={a} />
            <AllergenDisclaimer />
          </section>

          <section className="karte p-4 text-sm">
            <h2 className="mb-2 font-black">Quellen</h2>
            <ul className="space-y-1">
              {a.quellen.map((qid) => {
                const q = kat.quelle(qid)
                if (!q) return <li key={qid}>{qid}</li>
                return (
                  <li key={qid}>
                    <span className={`chip mr-1 ${q.art === 'offiziell' ? 'bg-gruen-100 text-gruen-800' : q.art === 'eigen' ? 'bg-stone-100 text-stone-700' : 'bg-gelb-100 text-stone-800'}`}>{q.art === 'offiziell' ? 'offiziell' : q.art === 'eigen' ? 'eigene Einschätzung' : 'Drittanbieter'}</span>
                    {q.url ? <a href={q.url} target="_blank" rel="noopener noreferrer" className="underline">{q.titel} <ExternalLink className="inline h-3 w-3" /></a> : q.titel} <span className="text-stone-500">(Stand {q.stand})</span>
                  </li>
                )
              })}
            </ul>
            <p className="mt-2 text-xs text-stone-500">Zuletzt geprüft: {datumDe(a.aktualisiert)}</p>
          </section>
        </div>
      </div>
    </div>
  )
}
