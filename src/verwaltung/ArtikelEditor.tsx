import { ImagePlus, RotateCcw, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ZutatBild } from '../components/illustration/ZutatBild'
import { Hinweis } from '../components/ui'
import { STANDARD_DATEN } from '../data/standard'
import { Katalog } from '../lib/katalog'
import { nichtVerfuegbar, RezeptEditor } from './RezeptEditor'
import {
  ALLERGEN_LABEL,
  ALLERGENE,
  GESCHMACK_ACHSEN,
  KATEGORIE_LABEL,
  NAEHRWERT_FELDER,
  NAEHRWERT_LABEL,
  PRODUKTART_LABEL,
  VERFUEGBARKEIT_LABEL,
  type Allergen,
  type Artikel,
  type Datenbestand,
  type Kategorie,
  type Naehrwerte,
  type Produktart,
  type Verfuegbarkeit,
} from '../data/typen'
import { KATEGORIEN, MAX_BILD_BYTES, validiereDatenbestand } from '../lib/validierung'
import { Abschnitt, AuswahlFeld, Feld, TextFeld, ZahlFeld } from './felder'

export const MOTIVE = ['streifen', 'scheiben', 'patty', 'creme', 'stuecke', 'bites', 'doener', 'chili', 'brot', 'wrap', 'kartoffel', 'kaese-creme', 'kaese-dreiecke', 'kaese-gerieben', 'salat', 'tomate', 'gurke', 'gewuerzgurke', 'paprika', 'zwiebel', 'rucola', 'jalapeno', 'olive', 'mais', 'karotte', 'roestzwiebel', 'bacon', 'nachos', 'sauce', 'salz', 'pfeffer', 'cookie', 'chips', 'fries', 'becher', 'flasche', 'pouch', 'sub', 'plus', 'leer']

const LEERE_NAEHRWERTE: Naehrwerte = { portionG: null, kcal: null, fett: null, gesFett: null, kh: null, zucker: null, eiweiss: null, salz: null }

export function neuerArtikel(kategorie: Kategorie = 'gemuese'): Artikel {
  return {
    id: '',
    name: '',
    kategorie,
    beschreibung: '',
    geschmack: '',
    konsistenz: '',
    vergleich: '',
    schaerfe: null,
    geschmacksprofil: { wuerzig: 0, suess: 0, cremig: 0, frisch: 0, herzhaft: 0, scharf: 0, rauchig: 0 },
    passtZu: [],
    naehrwerte: null,
    allergene: { status: 'unbekannt', enthalten: [], spuren: [] },
    vegetarisch: 'unbekannt',
    vegan: 'unbekannt',
    verfuegbarkeit: 'neu',
    quellen: [],
    aktualisiert: new Date().toISOString().slice(0, 10),
    aktiv: false,
    bild: { motiv: 'stuecke', farbe: '#9CA3AF' },
  }
}

/** Verkleinert ein hochgeladenes Bild per Canvas und liefert eine WebP/PNG-Data-URL. */
async function bildVerkleinern(datei: File): Promise<string> {
  if (!/^image\/(png|jpeg|webp)$/.test(datei.type)) throw new Error('Nur PNG, JPEG oder WebP erlaubt (kein SVG).')
  if (datei.size > 10 * 1024 * 1024) throw new Error('Datei ist größer als 10 MB.')
  const url = URL.createObjectURL(datei)
  try {
    const img = new Image()
    await new Promise<void>((res, rej) => {
      img.onload = () => res()
      img.onerror = () => rej(new Error('Bild konnte nicht gelesen werden.'))
      img.src = url
    })
    const max = 360
    const f = Math.min(1, max / Math.max(img.width, img.height))
    const c = document.createElement('canvas')
    c.width = Math.round(img.width * f)
    c.height = Math.round(img.height * f)
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    let d = c.toDataURL('image/webp', 0.85)
    if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/png')
    if (d.length * 0.75 > MAX_BILD_BYTES) throw new Error(`Bild ist auch verkleinert noch größer als ${Math.round(MAX_BILD_BYTES / 1024)} KB.`)
    return d
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function ArtikelEditor({ start, daten, istNeu, onSpeichern, onAbbrechen }: { start: Artikel; daten: Datenbestand; istNeu: boolean; onSpeichern: (a: Artikel) => void; onAbbrechen: () => void }) {
  const [a, setA] = useState<Artikel>(() => structuredClone(start))
  const [fehler, setFehler] = useState<string[]>([])
  const [warnungen, setWarnungen] = useState<string[]>([])
  const [bildFehler, setBildFehler] = useState<string | null>(null)
  const [passtKat, setPasstKat] = useState<Kategorie>('sauce')
  const set = <K extends keyof Artikel>(k: K, v: Artikel[K]) => setA((x) => ({ ...x, [k]: v }))
  const nw = a.naehrwerte
  const eigeneKats = new Katalog(daten).kategorien().filter((k) => !k.system)
  const original = STANDARD_DATEN.artikel.find((x) => x.id === start.id)

  const speichern = () => {
    const andere = daten.artikel.filter((x) => x.id !== start.id || istNeu)
    if (istNeu && daten.artikel.some((x) => x.id === a.id)) {
      setFehler([`Die ID „${a.id}“ ist bereits vergeben.`])
      return
    }
    const r = validiereDatenbestand({ ...daten, artikel: [...andere, a] })
    const eigene = (l: string[]) => l.filter((f) => f.includes(`„${a.id}“`) || f.startsWith('Artikel ') || f.startsWith('Datenbestand'))
    const fe = r.ok ? [] : eigene(r.fehler).length ? eigene(r.fehler) : r.fehler.slice(0, 10)
    setFehler(fe)
    setWarnungen(eigene(r.warnungen))
    if (fe.length === 0) onSpeichern({ ...a, aktualisiert: a.aktualisiert || new Date().toISOString().slice(0, 10) })
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const toggle = <T,>(liste: T[], x: T) => (liste.includes(x) ? liste.filter((y) => y !== x) : [...liste, x])
  const istHaupt = a.kategorie === 'hauptzutat'
  const istExtra = a.kategorie === 'extra'
  const hatEinzelpreis = ['snack', 'cookie', 'getraenk', 'signature'].includes(a.kategorie)

  return (
    <div className="space-y-4">
      {fehler.length > 0 && <Hinweis art="warnung" titel="Bitte korrigieren"><ul className="list-disc pl-4">{fehler.map((f) => <li key={f}>{f}</li>)}</ul></Hinweis>}
      {warnungen.length > 0 && fehler.length === 0 && <Hinweis titel="Hinweise (Speichern trotzdem möglich)"><ul className="list-disc pl-4">{warnungen.map((f) => <li key={f}>{f}</li>)}</ul></Hinweis>}

      <Abschnitt titel="Grunddaten">
        <div className="grid gap-3 sm:grid-cols-2">
          <TextFeld label="ID (eindeutig, nur a–z, 0–9, -)" wert={a.id} onChange={(v) => set('id', v.toLowerCase().replace(/[^a-z0-9-]/g, '-'))} hilfe={istNeu ? 'z. B. sauce-honig-senf. Später nicht mehr änderbar.' : 'Die ID kann nicht geändert werden.'} max={60} />
          <TextFeld label="Name (deutsch)" wert={a.name} onChange={(v) => set('name', v)} max={120} />
          <AuswahlFeld label="Kategorie" wert={a.kategorie} optionen={KATEGORIEN.map((k) => [k, KATEGORIE_LABEL[k]] as const)} onChange={(v) => set('kategorie', v)} />
          <TextFeld label="Gruppe (optional)" wert={a.gruppe ?? ''} onChange={(v) => set('gruppe', v || undefined)} hilfe={istHaupt ? 'Hähnchen, Rind, Schwein, Fisch, Vegetarisch oder Vegan' : 'z. B. Untergruppe im Lexikon'} max={40} />
          <AuswahlFeld label="Verfügbarkeit" wert={a.verfuegbarkeit} optionen={(Object.keys(VERFUEGBARKEIT_LABEL) as Verfuegbarkeit[]).map((v) => [v, VERFUEGBARKEIT_LABEL[v]] as const)} onChange={(v) => set('verfuegbarkeit', v)} />
          <Feld label="Status">
            <label className="flex min-h-11 items-center gap-2 font-semibold"><input type="checkbox" className="h-5 w-5 accent-gruen-600" checked={a.aktiv} onChange={(e) => set('aktiv', e.target.checked)} />Aktiv (in der App sichtbar)</label>
          </Feld>
          <TextFeld label="Sortimentsprüfung: Datum (JJJJ-MM-TT)" wert={a.pruefung?.datum ?? ''} onChange={(v) => set('pruefung', { datum: v, ergebnis: a.pruefung?.ergebnis ?? '', quelle: a.pruefung?.quelle ?? '' })} max={30} />
          <TextFeld label="Sortimentsprüfung: Quelle" wert={a.pruefung?.quelle ?? ''} onChange={(v) => set('pruefung', { datum: a.pruefung?.datum ?? '', ergebnis: a.pruefung?.ergebnis ?? '', quelle: v })} max={300} />
          <TextFeld className="sm:col-span-2" label="Sortimentsprüfung: Ergebnis" wert={a.pruefung?.ergebnis ?? ''} onChange={(v) => set('pruefung', { datum: a.pruefung?.datum ?? '', ergebnis: v, quelle: a.pruefung?.quelle ?? '' })} hilfe="Wird im Lexikon beim Produkt angezeigt, z. B. „Möglicherweise eingestellt: nicht mehr auf der Speisekarte“." max={600} />
        </div>
        {eigeneKats.length > 0 && (
          <AuswahlFeld label="Eigene Kategorie (nur Lexikon)" wert={a.eigeneKategorie ?? ''} optionen={[['', '– keine –'] as const, ...eigeneKats.map((k) => [k.id, k.label] as const)]} onChange={(v) => set('eigeneKategorie', v || undefined)} />
        )}
        {istHaupt && (
          <Feld label="Erhältlich als">
            <div className="flex flex-wrap gap-3">
              {(Object.keys(PRODUKTART_LABEL) as Produktart[]).map((p) => (
                <label key={p} className="flex items-center gap-1.5 text-sm"><input type="checkbox" className="accent-gruen-600" checked={a.produktarten?.includes(p) ?? false} onChange={() => set('produktarten', toggle(a.produktarten ?? [], p))} />{PRODUKTART_LABEL[p]}</label>
              ))}
            </div>
          </Feld>
        )}
      </Abschnitt>

      <Abschnitt titel="Beschreibung & Geschmack">
        <TextFeld label="Beschreibung" wert={a.beschreibung} onChange={(v) => set('beschreibung', v)} mehrzeilig />
        <div className="grid gap-3 sm:grid-cols-3">
          <TextFeld label="Geschmack (subjektiv)" wert={a.geschmack} onChange={(v) => set('geschmack', v)} max={400} />
          <TextFeld label="Konsistenz" wert={a.konsistenz} onChange={(v) => set('konsistenz', v)} max={400} />
          <TextFeld label="Vergleichbar mit" wert={a.vergleich} onChange={(v) => set('vergleich', v)} max={400} />
        </div>
        <AuswahlFeld label="Schärfe" wert={String(a.schaerfe ?? 'x')} optionen={[['x', 'unbekannt'], ['0', '0 – nicht scharf'], ['1', '1 – leicht'], ['2', '2 – scharf'], ['3', '3 – sehr scharf']] as const} onChange={(v) => set('schaerfe', v === 'x' ? null : Number(v))} className="sm:w-1/3" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {GESCHMACK_ACHSEN.map(({ key, label }) => (
            <Feld key={key} label={`${label}: ${a.geschmacksprofil[key]}`}>
              <input type="range" min={0} max={3} step={1} className="w-full accent-gruen-600" value={a.geschmacksprofil[key]} onChange={(e) => set('geschmacksprofil', { ...a.geschmacksprofil, [key]: Number(e.target.value) })} />
            </Feld>
          ))}
        </div>
        <TextFeld label="Hinweis (optional, wird im Lexikon angezeigt)" wert={a.hinweis ?? ''} onChange={(v) => set('hinweis', v || undefined)} mehrzeilig max={600} />
      </Abschnitt>

      <Abschnitt titel="Preise (geschätzte Richtwerte in €)">
        {istHaupt && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {(['sub15', 'sub30', 'wrap', 'salat', 'potato'] as const).map((k) => (
              <ZahlFeld key={k} label={{ sub15: 'Sub 15 cm', sub30: 'Sub 30 cm', wrap: 'Wrap', salat: 'Salat', potato: 'Baked Potato' }[k]} wert={a.preise?.[k]?.wert} onChange={(v) => set('preise', { ...a.preise, [k]: { ...a.preise?.[k], wert: v } })} />
            ))}
          </div>
        )}
        {(istExtra || a.aufpreis) && (
          <div className="grid grid-cols-2 gap-3">
            <ZahlFeld label="Aufpreis 15 cm / Wrap / Salat" wert={a.aufpreis?.p15} onChange={(v) => set('aufpreis', { p15: v, p30: a.aufpreis?.p30 ?? null, hinweis: a.aufpreis?.hinweis })} />
            <ZahlFeld label="Aufpreis 30 cm" wert={a.aufpreis?.p30} onChange={(v) => set('aufpreis', { p15: a.aufpreis?.p15 ?? null, p30: v, hinweis: a.aufpreis?.hinweis })} />
          </div>
        )}
        {(hatEinzelpreis || a.preis) && <ZahlFeld label="Einzelpreis" wert={a.preis?.wert} onChange={(v) => set('preis', { ...a.preis, wert: v })} className="sm:w-1/3" />}
        {!istHaupt && !istExtra && !hatEinzelpreis && !a.preis && <p className="text-sm text-stone-500">Für diese Kategorie ist der Preis im Hauptprodukt enthalten.</p>}
        <p className="text-xs text-stone-500">Leeres Feld = unbekannt. Preise werden in der App immer als Richtwert gekennzeichnet.</p>
      </Abschnitt>

      <Abschnitt titel="Nährwerte pro Portion (offizielle Angaben)">
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" className="h-4 w-4 accent-gruen-600" checked={nw !== null} onChange={(e) => set('naehrwerte', e.target.checked ? { ...LEERE_NAEHRWERTE } : null)} />Nährwerte vorhanden
        </label>
        {nw && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <ZahlFeld label="Portion (g)" wert={nw.portionG} onChange={(v) => set('naehrwerte', { ...nw, portionG: v })} schritt={1} />
            {NAEHRWERT_FELDER.map((f) => (
              <ZahlFeld key={f} label={`${NAEHRWERT_LABEL[f].name} (${NAEHRWERT_LABEL[f].einheit})`} wert={nw[f]} onChange={(v) => set('naehrwerte', { ...nw, [f]: v })} schritt={f === 'kcal' ? 1 : 0.1} />
            ))}
          </div>
        )}
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-gruen-600" checked={a.einzelwertUnbekannt ?? false} onChange={(e) => set('einzelwertUnbekannt', e.target.checked || undefined)} />Kein offizieller Einzelwert (Berechnungen als unvollständig markieren)</label>
        <p className="text-xs text-stone-500">Nur offizielle Werte eintragen. Unbekannte Felder leer lassen – sie werden nie als 0 gerechnet.</p>
      </Abschnitt>

      <Abschnitt titel="Allergene & Ernährung">
        <AuswahlFeld label="Allergeninformationen" wert={a.allergene.status} optionen={[['bekannt', 'Offiziell bekannt'], ['unbekannt', 'Keine offizielle Angabe']] as const} onChange={(v) => set('allergene', { ...a.allergene, status: v })} className="sm:w-1/2" />
        {a.allergene.status === 'bekannt' && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-stone-500"><th className="py-1">Allergen</th><th className="px-2">enthalten</th><th className="px-2">Spuren</th></tr></thead>
              <tbody>
                {ALLERGENE.map((al: Allergen) => (
                  <tr key={al} className="border-t border-stone-100">
                    <td className="py-1">{ALLERGEN_LABEL[al]}</td>
                    <td className="px-2"><input type="checkbox" className="accent-red-600" checked={a.allergene.enthalten.includes(al)} onChange={() => set('allergene', { ...a.allergene, enthalten: toggle(a.allergene.enthalten, al) })} aria-label={`${ALLERGEN_LABEL[al]} enthalten`} /></td>
                    <td className="px-2"><input type="checkbox" className="accent-amber-500" checked={a.allergene.spuren.includes(al)} onChange={() => set('allergene', { ...a.allergene, spuren: toggle(a.allergene.spuren, al) })} aria-label={`${ALLERGEN_LABEL[al]} Spuren`} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <TextFeld label="Details (z. B. „Weizen, Gerste“)" wert={a.allergene.details ?? ''} onChange={(v) => set('allergene', { ...a.allergene, details: v || undefined })} max={300} />
        <div className="grid grid-cols-2 gap-3">
          <AuswahlFeld label="Vegetarisch" wert={a.vegetarisch} optionen={[['ja', 'ja'], ['nein', 'nein'], ['unbekannt', 'unbekannt']] as const} onChange={(v) => set('vegetarisch', v)} />
          <AuswahlFeld label="Vegan" wert={a.vegan} optionen={[['ja', 'ja'], ['nein', 'nein'], ['unbekannt', 'unbekannt']] as const} onChange={(v) => set('vegan', v)} />
        </div>
      </Abschnitt>

      <Abschnitt titel="Bild">
        <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
          <div className="grid h-28 w-28 place-items-center rounded-2xl bg-creme"><ZutatBild artikel={a} className="h-24 w-24" /></div>
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <AuswahlFeld label="Illustration" wert={a.bild.motiv} optionen={MOTIVE.map((m) => [m, m] as const)} onChange={(v) => set('bild', { ...a.bild, motiv: v })} />
              <Feld label="Farbe"><input type="color" className="h-11 w-full rounded-xl" value={a.bild.farbe.length === 7 ? a.bild.farbe : '#999999'} onChange={(e) => set('bild', { ...a.bild, farbe: e.target.value })} /></Feld>
              <Feld label="Farbe 2"><input type="color" className="h-11 w-full rounded-xl" value={a.bild.farbe2?.length === 7 ? a.bild.farbe2 : '#666666'} onChange={(e) => set('bild', { ...a.bild, farbe2: e.target.value })} /></Feld>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="btn-sekundaer cursor-pointer"><ImagePlus className="h-4 w-4" />Eigenes Bild hochladen
                <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={async (e) => {
                  const f = e.target.files?.[0]
                  e.target.value = ''
                  if (!f) return
                  try { setBildFehler(null); set('bild', { ...a.bild, dataUrl: await bildVerkleinern(f) }) } catch (err) { setBildFehler((err as Error).message) }
                }} />
              </label>
              {a.bild.dataUrl && <button type="button" className="btn-leise" onClick={() => set('bild', { ...a.bild, dataUrl: undefined })}><Trash2 className="h-4 w-4" />Eigenes Bild entfernen</button>}
              {original && JSON.stringify(original.bild) !== JSON.stringify(a.bild) && (
                <button type="button" className="btn-leise" onClick={() => set('bild', structuredClone(original.bild))}><RotateCcw className="h-4 w-4" />Originalbild wiederherstellen</button>
              )}
            </div>
            {a.bild.dataUrl && <p className="text-xs text-stone-600">Eigenes Bild: {a.bild.dataUrl.slice(5, a.bild.dataUrl.indexOf(';'))}, ca. {Math.round((a.bild.dataUrl.length * 0.75) / 1024)} KB (max. {Math.round(MAX_BILD_BYTES / 1024)} KB).</p>}
            {bildFehler && <p className="text-sm font-semibold text-red-700">{bildFehler}</p>}
            <p className="text-xs text-stone-500">Nur Bilder verwenden, an denen du die Nutzungsrechte hast (z. B. eigene Fotos). Keine Produktfotos von Subway oder Dritten. Das Bild wird verkleinert (max. 360 px) und im Datenbestand gespeichert.</p>
          </div>
        </div>
      </Abschnitt>

      {a.kategorie === 'signature' && (
        <Abschnitt titel="Rezept (Zutaten & Größe)">
          <p className="text-sm text-stone-600">Damit kann das Signature-Produkt im Konfigurator übernommen und angepasst werden.</p>
          <RezeptEditor wert={a.rezept ?? { produktart: 'sub', groesse: 15 }} daten={daten} onChange={(k) => set('rezept', k)} />
          {a.rezept && nichtVerfuegbar(a.rezept, daten).length > 0 && <Hinweis art="warnung">Nicht sicher verfügbar: {nichtVerfuegbar(a.rezept, daten).map((x) => x.name).join(', ')}</Hinweis>}
        </Abschnitt>
      )}

      <Abschnitt titel="Kombinationsempfehlungen („passt gut zu“)">
        <div className="flex flex-wrap gap-1.5">
          {a.passtZu.map((id) => <button key={id} type="button" className="chip bg-gruen-100 py-1 text-gruen-800" onClick={() => set('passtZu', a.passtZu.filter((x) => x !== id))} title="Entfernen">{daten.artikel.find((x) => x.id === id)?.name ?? id} ✕</button>)}
          {a.passtZu.length === 0 && <span className="text-sm text-stone-500">Noch keine Empfehlungen.</span>}
        </div>
        <div className="grid gap-2 sm:grid-cols-[200px_1fr]">
          <AuswahlFeld label="Kategorie" wert={passtKat} optionen={KATEGORIEN.map((k) => [k, KATEGORIE_LABEL[k]] as const)} onChange={setPasstKat} />
          <Feld label="Hinzufügen">
            <select className="eingabe" value="" onChange={(e) => e.target.value && set('passtZu', [...a.passtZu, e.target.value])}>
              <option value="">– auswählen –</option>
              {daten.artikel.filter((x) => x.kategorie === passtKat && x.id !== a.id && !a.passtZu.includes(x.id) && !x.id.startsWith('zutat-')).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </Feld>
        </div>
      </Abschnitt>

      <Abschnitt titel="Quellen & Aktualität">
        <div className="space-y-1">
          {daten.quellen.map((q) => (
            <label key={q.id} className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1 accent-gruen-600" checked={a.quellen.includes(q.id)} onChange={() => set('quellen', toggle(a.quellen, q.id))} /><span><b>{q.titel}</b> <span className="text-stone-500">({q.art}, Stand {q.stand})</span></span></label>
          ))}
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <Feld label="Zuletzt geprüft"><input type="date" className="eingabe" value={a.aktualisiert.slice(0, 10)} onChange={(e) => set('aktualisiert', e.target.value)} /></Feld>
          <button type="button" className="btn-leise" onClick={() => set('aktualisiert', new Date().toISOString().slice(0, 10))}>Heute</button>
        </div>
      </Abschnitt>

      <div className="sticky bottom-20 z-10 flex flex-wrap gap-2 rounded-2xl bg-white/95 p-3 shadow-lg ring-1 ring-stone-200 md:bottom-4">
        <button type="button" className="btn-primaer" onClick={speichern}>Übernehmen</button>
        <button type="button" className="btn-leise" onClick={onAbbrechen}>Abbrechen</button>
        <span className="self-center text-xs text-stone-500">„Übernehmen“ ändert den Entwurf. Aktiv wird er erst mit „Änderungen lokal aktivieren“.</span>
      </div>
    </div>
  )
}
