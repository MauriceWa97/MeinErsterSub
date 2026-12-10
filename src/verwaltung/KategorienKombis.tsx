import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { SubVisual } from '../components/illustration/SubVisual'
import { BestaetigenButton, Hinweis } from '../components/ui'
import { KOMBI_KATEGORIEN } from '../data/kombinationen'
import { ABSCHALTBARE_KATEGORIEN, KATEGORIE_LABEL, LEERE_KONFIG, type Datenbestand, type Kategorie, type KategorieDef, type Kombination } from '../data/typen'
import { pruefeDatenqualitaet } from '../lib/datenqualitaet'
import { Katalog } from '../lib/katalog'
import { Abschnitt, AuswahlFeld, TextFeld } from './felder'
import { nichtVerfuegbar, RezeptEditor } from './RezeptEditor'

type Setter = (f: (d: Datenbestand) => Datenbestand) => void
const slug = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)

/** Kategorien umbenennen, sortieren, ausblenden; eigene Lexikon-Kategorien anlegen (v1.1) */
export function KategorienTab({ entwurf, setEntwurf }: { entwurf: Datenbestand; setEntwurf: Setter }) {
  const liste = useMemo(() => new Katalog(entwurf).kategorien(), [entwurf])
  const [neu, setNeu] = useState('')
  const [basis, setBasis] = useState<Kategorie>('snack')
  const speichern = (l: KategorieDef[]) => setEntwurf((d) => ({ ...d, kategorien: l.map((k, i) => ({ ...k, sortierung: (i + 1) * 10 })) }))
  const aendern = (id: string, f: (k: KategorieDef) => KategorieDef) => speichern(liste.map((k) => (k.id === id ? f(k) : k)))
  const schieben = (i: number, r: -1 | 1) => {
    const l = [...liste]
    ;[l[i], l[i + r]] = [l[i + r], l[i]]
    speichern(l)
  }
  const anzahl = (k: KategorieDef) => entwurf.artikel.filter((a) => (k.system ? a.kategorie === k.id : a.eigeneKategorie === k.id)).length
  const neueId = `eigen-${slug(neu)}`
  return (
    <div className="space-y-3">
      <Hinweis>
        Die 11 Grundkategorien steuern den Bestellablauf. Sie lassen sich umbenennen und sortieren; ausblenden geht nur bei optionalen Bereichen (Signature, Extras, Snacks, Cookies, Getränke, Gewürze) – der Schritt verschwindet dann auch im Konfigurator.
        Eigene Kategorien gruppieren Artikel zusätzlich im Lexikon (Zuordnung im Artikel unter „Eigene Kategorie“).
      </Hinweis>
      <ul className="divide-y divide-stone-100 overflow-hidden rounded-2xl bg-white ring-1 ring-stone-200">
        {liste.map((k, i) => {
          const abschaltbar = !k.system || ABSCHALTBARE_KATEGORIEN.includes(k.id as Kategorie)
          const n = anzahl(k)
          return (
            <li key={k.id} className={`flex flex-wrap items-center gap-2 p-2.5 ${k.aktiv ? '' : 'bg-stone-50 text-stone-500'}`}>
              <span className="flex flex-col">
                <button type="button" className="btn-leise min-h-7 px-1.5 py-0" disabled={i === 0} onClick={() => schieben(i, -1)} aria-label={`${k.label} nach oben`}><ArrowUp className="h-4 w-4" /></button>
                <button type="button" className="btn-leise min-h-7 px-1.5 py-0" disabled={i === liste.length - 1} onClick={() => schieben(i, 1)} aria-label={`${k.label} nach unten`}><ArrowDown className="h-4 w-4" /></button>
              </span>
              <input className="eingabe min-h-10 w-56 flex-1 py-1" value={k.label} maxLength={60} aria-label={`Bezeichnung ${k.id}`} onChange={(e) => aendern(k.id, (x) => ({ ...x, label: e.target.value }))} />
              <span className="text-xs text-stone-500">{k.system ? 'Grundkategorie' : `eigene · wie ${KATEGORIE_LABEL[k.basis]}`} · {n} Artikel</span>
              <label className={`flex items-center gap-1 text-xs font-semibold ${abschaltbar ? '' : 'opacity-40'}`} title={abschaltbar ? 'Sichtbar' : 'Pflichtbereich – kann nicht ausgeblendet werden'}>
                <input type="checkbox" className="h-4 w-4 accent-gruen-600" disabled={!abschaltbar} checked={k.aktiv} onChange={(e) => aendern(k.id, (x) => ({ ...x, aktiv: e.target.checked }))} />sichtbar
              </label>
              {!k.system && (n === 0
                ? <button type="button" className="btn-leise min-h-9 px-2" onClick={() => speichern(liste.filter((x) => x.id !== k.id))} aria-label={`${k.label} löschen`}><Trash2 className="h-4 w-4" /></button>
                : <span className="text-xs text-stone-400" title="Erst alle Artikel einer anderen Kategorie zuordnen">nicht löschbar</span>)}
            </li>
          )
        })}
      </ul>
      <Abschnitt titel="Eigene Kategorie anlegen">
        <div className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <TextFeld label="Bezeichnung" wert={neu} onChange={setNeu} max={60} hilfe={neu ? `ID: ${neueId}` : 'z. B. „Herbst-Aktion“'} />
          <AuswahlFeld label="Verhält sich wie" wert={basis} optionen={(Object.keys(KATEGORIE_LABEL) as Kategorie[]).map((k) => [k, KATEGORIE_LABEL[k]] as const)} onChange={setBasis} />
          <button type="button" className="btn-primaer" disabled={!slug(neu) || liste.some((k) => k.id === neueId)}
            onClick={() => { speichern([...liste, { id: neueId, label: neu.trim(), sortierung: 999, aktiv: true, system: false, basis }]); setNeu('') }}>
            <Plus className="h-4 w-4" />Anlegen
          </button>
        </div>
      </Abschnitt>
    </div>
  )
}

/** Eigene Kombinationsempfehlungen anlegen, bearbeiten, deaktivieren (v1.1) */
export function KombinationenTab({ entwurf, setEntwurf }: { entwurf: Datenbestand; setEntwurf: Setter }) {
  const liste = useMemo(() => new Katalog(entwurf).kombinationen(true), [entwurf])
  const [edit, setEdit] = useState<Kombination | null>(null)
  const speichern = (l: Kombination[]) => setEntwurf((d) => ({ ...d, kombinationen: l }))
  const setzen = (k: Kombination) => speichern(liste.some((x) => x.id === k.id) ? liste.map((x) => (x.id === k.id ? k : x)) : [...liste, k])

  if (edit) {
    const fehlend = nichtVerfuegbar(edit.konfig, entwurf)
    const ok = edit.titel.trim() && edit.konfig.hauptzutatId && (edit.konfig.produktart !== 'sub' || edit.konfig.brotId)
    return (
      <div className="space-y-3">
        <Abschnitt titel={liste.some((x) => x.id === edit.id) ? `Kombination bearbeiten` : 'Neue Kombination'}>
          <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
            <div className="space-y-3">
              <TextFeld label="Titel" wert={edit.titel} onChange={(v) => setEdit({ ...edit, titel: v })} max={80} />
              <TextFeld label="Warum passt das? (kurz)" wert={edit.begruendung} onChange={(v) => setEdit({ ...edit, begruendung: v })} mehrzeilig max={400} />
            </div>
            <div className="grid place-items-center rounded-2xl bg-creme p-2"><SubVisual konfig={edit.konfig} kompakt dekorativ className="h-36 w-full" /></div>
          </div>
          <fieldset>
            <legend className="label">Kategorien</legend>
            <div className="flex flex-wrap gap-1.5">
              {KOMBI_KATEGORIEN.map((c) => {
                const an = edit.kategorien.includes(c)
                return <button key={c} type="button" aria-pressed={an} onClick={() => setEdit({ ...edit, kategorien: an ? edit.kategorien.filter((x) => x !== c) : [...edit.kategorien, c] })} className={`rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${an ? 'bg-gruen-600 text-white ring-gruen-600' : 'bg-white ring-stone-300'}`}>{c}</button>
              })}
            </div>
          </fieldset>
        </Abschnitt>
        <Abschnitt titel="Zutaten">
          <RezeptEditor wert={edit.konfig} daten={entwurf} onChange={(k) => setEdit({ ...edit, konfig: { ...LEERE_KONFIG, ...k } })} />
        </Abschnitt>
        {fehlend.length > 0 && <Hinweis art="warnung" titel="Nicht sicher verfügbar">{fehlend.map((a) => a.name).join(', ')} – bitte austauschen, sonst wird die Kombination in der App ausgeblendet.</Hinweis>}
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primaer" disabled={!ok} onClick={() => { setzen({ ...edit, titel: edit.titel.trim() }); setEdit(null) }}>Im Entwurf speichern</button>
          <button type="button" className="btn-leise" onClick={() => setEdit(null)}>Abbrechen</button>
          {!ok && <span className="self-center text-xs text-stone-500">Titel, Hauptzutat und (bei Subs) Brot sind Pflicht.</span>}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <Hinweis>Kombinationen sind Vorschläge der App (Empfehlungen, Geschmacksberater, Vergleich). Enthält eine Kombination eine nicht verfügbare Zutat, wird sie in der App automatisch ausgeblendet.</Hinweis>
      <button type="button" className="btn-primaer" onClick={() => setEdit({ id: `k-eigen-${Date.now().toString(36)}`, titel: '', kategorien: [], begruendung: '', aktiv: true, konfig: { ...LEERE_KONFIG, produktart: 'sub', groesse: 15, toasten: true } })}><Plus className="h-4 w-4" />Neue Kombination</button>
      <ul className="divide-y divide-stone-100 overflow-hidden rounded-2xl bg-white ring-1 ring-stone-200">
        {liste.map((k) => {
          const fehlend = nichtVerfuegbar(k.konfig, entwurf)
          const aktiv = k.aktiv !== false
          return (
            <li key={k.id} className={`flex flex-wrap items-center gap-2 p-2.5 ${aktiv ? '' : 'bg-stone-50 text-stone-500'}`}>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{k.titel}</span>
                <span className="block text-xs text-stone-500">{k.kategorien.join(', ') || 'ohne Kategorie'}</span>
                {fehlend.length > 0 && <span className="block text-xs font-semibold text-red-700">⚠ nicht verfügbar: {fehlend.map((a) => a.name).join(', ')}</span>}
              </span>
              <label className="flex items-center gap-1 text-xs font-semibold"><input type="checkbox" className="h-4 w-4 accent-gruen-600" checked={aktiv} onChange={(e) => setzen({ ...k, aktiv: e.target.checked })} />aktiv</label>
              <button type="button" className="btn-leise min-h-9 px-2" onClick={() => setEdit(structuredClone(k))} aria-label={`${k.titel} bearbeiten`}><Pencil className="h-4 w-4" /></button>
              <BestaetigenButton className="btn-leise min-h-9 px-2" frage={`„${k.titel}“ löschen?`} bestaetigenText="Löschen" onBestaetigt={() => speichern(liste.filter((x) => x.id !== k.id))}><Trash2 className="h-4 w-4" /></BestaetigenButton>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** Datenqualität auf einen Blick (v1.1) */
export function QualitaetTab({ entwurf, onOeffnen }: { entwurf: Datenbestand; onOeffnen: (id: string) => void }) {
  const punkte = useMemo(() => pruefeDatenqualitaet(entwurf), [entwurf])
  return (
    <div className="space-y-3">
      <Hinweis>Bezieht sich auf aktive Artikel im Entwurf. „Zur Info“ = bekannte Lücke ohne offizielle Quelle; „Prüfen“ = sollte angesehen werden.</Hinweis>
      <div className="grid gap-2 sm:grid-cols-2">
        {punkte.map((p) => (
          <details key={p.id} className="karte p-3">
            <summary className="flex cursor-pointer items-center gap-2">
              <span className={`grid h-9 min-w-9 place-items-center rounded-xl px-2 text-lg font-black ${p.eintraege.length === 0 ? 'bg-gruen-100 text-gruen-800' : p.stufe === 'pruefen' ? 'bg-gelb-100 text-stone-900' : 'bg-stone-100 text-stone-700'}`}>{p.eintraege.length}</span>
              <span className="flex-1 font-bold">{p.titel}</span>
              <span className="text-xs text-stone-500">{p.eintraege.length === 0 ? 'ok' : p.stufe === 'pruefen' ? 'Prüfen' : 'Zur Info'}</span>
            </summary>
            <p className="mt-2 text-sm text-stone-600">{p.erklaerung}</p>
            {p.eintraege.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {p.eintraege.map((x) => (
                  <button key={x.id} type="button" className="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-semibold hover:bg-gruen-100" onClick={() => onOeffnen(x.id)}>{x.name}</button>
                ))}
              </div>
            )}
          </details>
        ))}
      </div>
    </div>
  )
}
