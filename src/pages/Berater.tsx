import { ChevronLeft, ChevronRight, RotateCcw, Save } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { EmpfehlungsKarte } from '../components/EmpfehlungsKarte'
import { ZutatBild } from '../components/illustration/ZutatBild'
import { ProfilInline } from '../components/ProfilInline'
import { Hinweis, Seitenkopf } from '../components/ui'
import { useApp } from '../context/AppContext'
import { useKatalog } from '../context/DatenContext'
import { GESCHMACK_ACHSEN } from '../data/typen'
import { geschmacksprofilAus, profilTyp, START_ANTWORTEN, vorliebenAus, type TestAntworten } from '../lib/berater'
import { db } from '../lib/db'
import { dreiEmpfehlungen } from '../lib/empfehlung'
import { kurzname } from '../lib/text'

type Frage = { id: string; titel: string; text?: string; inhalt: (a: TestAntworten, set: (p: Partial<TestAntworten>) => void) => ReactNode; nurWenn?: (a: TestAntworten) => boolean }

function Optionen<T extends string | number | boolean | null>({ optionen, wert, onWahl }: { optionen: { wert: T; label: string; emoji?: string; text?: string }[]; wert: T; onWahl: (w: T) => void }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {optionen.map((o) => (
        <button key={String(o.wert)} type="button" aria-pressed={wert === o.wert} onClick={() => onWahl(o.wert)}
          className={`flex items-center gap-3 rounded-2xl bg-white p-4 text-left ring-2 transition ${wert === o.wert ? 'ring-gruen-600 shadow-[0_0_0_4px_var(--color-gruen-100)]' : 'ring-stone-200 hover:ring-gruen-300'}`}>
          {o.emoji && <span className="text-3xl" aria-hidden>{o.emoji}</span>}
          <span><span className="block font-black">{o.label}</span>{o.text && <span className="block text-sm text-stone-600">{o.text}</span>}</span>
        </button>
      ))}
    </div>
  )
}

const INTENSITAET = (emojis: [string, string, string, string]) => [
  { wert: 0, label: 'Gar nicht', emoji: emojis[0] },
  { wert: 1, label: 'Ein bisschen', emoji: emojis[1] },
  { wert: 2, label: 'Gerne', emoji: emojis[2] },
  { wert: 3, label: 'Unbedingt!', emoji: emojis[3] },
]

export default function Berater() {
  const { profil, einschraenkungen } = useApp()
  const kat = useKatalog()
  const [a, setA] = useState<TestAntworten>(() => ({ ...START_ANTWORTEN, ernaehrung: profil?.ernaehrung ?? 'alles', ungeliebt: profil?.ungeliebteZutaten ?? [] }))
  const [schritt, setSchritt] = useState(0)
  const [gespeichert, setGespeichert] = useState(false)
  const set = (p: Partial<TestAntworten>) => setA((alt) => ({ ...alt, ...p }))

  const gemuese = kat.liste('gemuese')
  const fragen: Frage[] = [
    { id: 'ernaehrung', titel: 'Wie isst du?', inhalt: (a, set) => <Optionen wert={a.ernaehrung} onWahl={(w) => set({ ernaehrung: w })} optionen={[{ wert: 'alles', label: 'Ich esse alles', emoji: '🍗' }, { wert: 'vegetarisch', label: 'Vegetarisch', emoji: '🧀' }, { wert: 'vegan', label: 'Vegan', emoji: '🌱' }]} /> },
    {
      id: 'gruppen', titel: 'Welche Fleischsorten magst du?', text: 'Mehrfachauswahl möglich. Nichts gewählt = alles okay.', nurWenn: (a) => a.ernaehrung === 'alles',
      inhalt: (a, set) => (
        <div className="grid gap-2 sm:grid-cols-2">
          {[['Hähnchen', '🐔'], ['Rind', '🐄'], ['Schwein', '🐖'], ['Fisch', '🐟'], ['Vegetarisch', '🥕'], ['Vegan', '🌱']].map(([g, e]) => {
            const an = a.gruppen.includes(g)
            return (
              <button key={g} type="button" aria-pressed={an} onClick={() => set({ gruppen: an ? a.gruppen.filter((x) => x !== g) : [...a.gruppen, g] })}
                className={`flex items-center gap-3 rounded-2xl bg-white p-4 font-black ring-2 ${an ? 'ring-gruen-600' : 'ring-stone-200'}`}><span className="text-3xl">{e}</span>{g}</button>
            )
          })}
        </div>
      ),
    },
    { id: 'schaerfe', titel: 'Wie scharf darf es sein?', inhalt: (a, set) => <Optionen wert={a.schaerfe} onWahl={(w) => set({ schaerfe: w })} optionen={[{ wert: 0, label: 'Gar nicht scharf', emoji: '🧊' }, { wert: 1, label: 'Ein Hauch Würze', emoji: '🌶️' }, { wert: 2, label: 'Ruhig scharf', emoji: '🌶️🌶️' }, { wert: 3, label: 'Feuer frei!', emoji: '🔥' }]} /> },
    { id: 'suess', titel: 'Magst du es süßlich?', text: 'Zum Beispiel Teriyaki, Sweet Onion oder Honig.', inhalt: (a, set) => <Optionen wert={a.suess} onWahl={(w) => set({ suess: w })} optionen={INTENSITAET(['😐', '🙂', '😋', '🍯'])} /> },
    { id: 'wuerzig', titel: 'Wie wichtig ist dir kräftige Würze?', text: 'Zwiebeln, Gewürzmischungen, Knoblauch …', inhalt: (a, set) => <Optionen wert={a.wuerzig} onWahl={(w) => set({ wuerzig: w })} optionen={INTENSITAET(['😐', '🙂', '😋', '🧄'])} /> },
    { id: 'herzhaft', titel: 'Herzhaft und deftig?', text: 'Fleischig, käsig, sättigend.', inhalt: (a, set) => <Optionen wert={a.herzhaft} onWahl={(w) => set({ herzhaft: w })} optionen={INTENSITAET(['🥗', '🙂', '😋', '🥩'])} /> },
    { id: 'cremig', titel: 'Cremige Soßen?', text: 'Mayo-artig, Frischkäse, Guacamole …', inhalt: (a, set) => <Optionen wert={a.cremig} onWahl={(w) => set({ cremig: w })} optionen={INTENSITAET(['💧', '🙂', '😋', '🥑'])} /> },
    { id: 'frisch', titel: 'Frisch und knackig?', text: 'Viel Gemüse, leichte Soßen.', inhalt: (a, set) => <Optionen wert={a.frisch} onWahl={(w) => set({ frisch: w })} optionen={INTENSITAET(['🍞', '🙂', '🥒', '🥗'])} /> },
    { id: 'rauchig', titel: 'Rauchige BBQ-Aromen?', inhalt: (a, set) => <Optionen wert={a.rauchig} onWahl={(w) => set({ rauchig: w })} optionen={INTENSITAET(['😐', '🙂', '😋', '🔥'])} /> },
    { id: 'toasten', titel: 'Knusprig warm oder weich und kühl?', text: 'Das entscheidet, ob wir Toasten empfehlen.', inhalt: (a, set) => <Optionen wert={a.toasten} onWahl={(w) => set({ toasten: w })} optionen={[{ wert: true, label: 'Knusprig & warm', emoji: '🔥', text: 'Getoastet, Käse geschmolzen' }, { wert: false, label: 'Weich & kühl', emoji: '❄️', text: 'Nicht getoastet' }]} /> },
    {
      id: 'gemuese', titel: 'Welches Gemüse liebst du?', text: 'Mehrfachauswahl.',
      inhalt: (a, set) => (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {gemuese.map((g) => {
            const an = a.lieblingsGemuese.includes(g.id)
            return (
              <button key={g.id} type="button" aria-pressed={an} onClick={() => set({ lieblingsGemuese: an ? a.lieblingsGemuese.filter((x) => x !== g.id) : [...a.lieblingsGemuese, g.id], ungeliebt: a.ungeliebt.filter((x) => x !== g.id) })}
                className={`flex flex-col items-center rounded-2xl bg-white p-2 text-sm font-bold ring-2 ${an ? 'ring-gruen-600' : 'ring-stone-200'}`}>
                <ZutatBild dekorativ artikel={g} className="h-14 w-14" />{kurzname(g.name)}
              </button>
            )
          })}
        </div>
      ),
    },
    {
      id: 'ungeliebt', titel: 'Was magst du überhaupt nicht?', text: 'Diese Zutaten empfehlen wir dir nie.',
      inhalt: (a, set) => (
        <div className="flex flex-wrap gap-1.5">
          {[...gemuese, ...kat.liste('sauce'), ...kat.liste('kaese'), ...kat.liste('hauptzutat')].filter((x) => !a.lieblingsGemuese.includes(x.id)).map((x) => {
            const an = a.ungeliebt.includes(x.id)
            return (
              <button key={x.id} type="button" aria-pressed={an} onClick={() => set({ ungeliebt: an ? a.ungeliebt.filter((y) => y !== x.id) : [...a.ungeliebt, x.id] })}
                className={`rounded-full px-3 py-1.5 text-sm font-semibold ring-1 ${an ? 'bg-red-600 text-white ring-red-600' : 'bg-white ring-stone-200'}`}>{kurzname(x.name)}</button>
            )
          })}
        </div>
      ),
    },
    {
      id: 'kaese', titel: 'Dein Lieblingskäse?',
      inhalt: (a, set) => <Optionen wert={a.kaese} onWahl={(w) => set({ kaese: w })} optionen={[{ wert: null, label: 'Egal / überrasch mich', emoji: '🤷' }, { wert: 'kein', label: 'Lieber ohne Käse', emoji: '🚫' }, ...kat.liste('kaese').filter((k) => k.id !== 'kaese-gouda').map((k) => ({ wert: k.id, label: kurzname(k.name), emoji: '🧀' }))]} />,
    },
    {
      id: 'hunger', titel: 'Wie groß ist dein Hunger – und in welcher Form?',
      inhalt: (a, set) => (
        <div className="space-y-3">
          <Optionen wert={a.produktart} onWahl={(w) => set({ produktart: w })} optionen={[{ wert: 'sub', label: 'Sub (im Brot)', emoji: '🥖' }, { wert: 'wrap', label: 'Wrap', emoji: '🌯' }, { wert: 'salat', label: 'Salat', emoji: '🥗' }]} />
          {a.produktart === 'sub' && <Optionen wert={a.groesse} onWahl={(w) => set({ groesse: w })} optionen={[{ wert: 15, label: '15 cm – normaler Hunger', emoji: '🙂' }, { wert: 30, label: '30 cm – Bärenhunger', emoji: '🐻' }]} />}
        </div>
      ),
    },
  ]
  const aktiveFragen = fragen.filter((f) => !f.nurWenn || f.nurWenn(a))
  const fertig = schritt >= aktiveFragen.length
  const frage = aktiveFragen[Math.min(schritt, aktiveFragen.length - 1)]

  const einschr = useMemo(() => ({ ernaehrung: a.ernaehrung, allergien: einschraenkungen.allergien, ungeliebt: a.ungeliebt }), [a, einschraenkungen.allergien])
  const empfehlungen = useMemo(() => (fertig ? dreiEmpfehlungen(kat, vorliebenAus(a), einschr) : []), [fertig, kat, a, einschr])

  const speichern = async (profilId = profil?.id) => {
    if (!profilId) return
    await db.profile.update(profilId, { geschmack: geschmacksprofilAus(a), testAntworten: a as unknown as Record<string, unknown>, ernaehrung: a.ernaehrung, ungeliebteZutaten: a.ungeliebt, lieblingsZutaten: [...new Set([...(profil?.lieblingsZutaten ?? []), ...a.lieblingsGemuese])] })
    setGespeichert(true)
  }

  if (fertig) {
    const typ = profilTyp(a)
    const g = geschmacksprofilAus(a)
    return (
      <div className="space-y-6">
        <Seitenkopf titel="Dein Geschmacksprofil" emoji="🎯" />
        <section className="karte grid gap-4 p-5 md:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="text-2xl font-black text-gruen-700">{typ.titel}</p>
            <p className="mt-1 text-stone-600">{typ.text}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className="btn-sekundaer min-h-10" onClick={() => { setSchritt(0); setGespeichert(false) }}><RotateCcw className="h-4 w-4" />Test wiederholen</button>
              {profil && <button type="button" className="btn-primaer min-h-10" onClick={() => void speichern()} disabled={gespeichert}><Save className="h-4 w-4" />{gespeichert ? 'Im Profil gespeichert ✔' : `In Profil „${profil.name}“ speichern`}</button>}
            </div>
            {!profil && <div className="mt-3"><ProfilInline text="Profil anlegen, um dein Geschmacksprofil zu speichern:" onFertig={(id) => void speichern(id)} /></div>}
          </div>
          <div className="space-y-2">
            {GESCHMACK_ACHSEN.map(({ key, label }) => (
              <div key={key} className="grid grid-cols-[90px_1fr] items-center gap-2 text-sm">
                <span className="font-bold">{label}</span>
                <div className="h-3 rounded-full bg-stone-200"><div className="h-3 rounded-full bg-gradient-to-r from-gruen-500 to-gelb-500 transition-all" style={{ width: `${(g[key] / 3) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </section>
        <h2 className="text-xl font-black">Drei Vorschläge für dich</h2>
        {empfehlungen.length === 0 ? (
          <Hinweis art="warnung">Mit diesen Einschränkungen konnte ich leider keine passende Zusammenstellung finden. Versuch es mit weniger Ausschlüssen.</Hinweis>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {empfehlungen.map((e) => <EmpfehlungsKarte key={e.titel} titel={e.titel} konfig={e.konfig} geschmack={e.geschmack} begruendung={e.begruendung} />)}
          </div>
        )}
        {empfehlungen[0]?.ausgeschlossen.length > 0 && (
          <details className="karte p-4 text-sm">
            <summary className="cursor-pointer font-bold">Warum wurden manche Zutaten nicht berücksichtigt? ({empfehlungen[0].ausgeschlossen.length})</summary>
            <ul className="mt-2 list-disc pl-5 text-stone-600">{empfehlungen[0].ausgeschlossen.map((x) => <li key={x}>{x}</li>)}</ul>
          </details>
        )}
        <p className="text-xs text-stone-500">Die Empfehlungen basieren auf nachvollziehbaren Regeln: Geschmacksachsen deiner Antworten × unsere (subjektive) Geschmackseinschätzung der Zutaten, plus Kombinationsempfehlungen. Keine KI, keine Datenübertragung.</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Seitenkopf titel="Geschmacksberater" untertitel="Ein paar kurze Fragen – dann bekommst du drei passende Vorschläge." emoji="🧭" />
      <div className="h-2 overflow-hidden rounded-full bg-stone-200"><div className="h-full rounded-full bg-gradient-to-r from-gruen-500 to-gelb-500 transition-all" style={{ width: `${(schritt / aktiveFragen.length) * 100}%` }} /></div>
      <p className="text-sm font-bold text-stone-500">Frage {schritt + 1} von {aktiveFragen.length}</p>
      <section key={frage.id} className="einblenden space-y-4">
        <h2 className="text-2xl font-black">{frage.titel}</h2>
        {frage.text && <p className="text-stone-600">{frage.text}</p>}
        {frage.inhalt(a, set)}
      </section>
      <div className="flex justify-between gap-2">
        <button type="button" className="btn-sekundaer" disabled={schritt === 0} onClick={() => setSchritt((s) => s - 1)}><ChevronLeft className="h-5 w-5" />Zurück</button>
        <button type="button" className="btn-primaer" onClick={() => setSchritt((s) => s + 1)}>{schritt === aktiveFragen.length - 1 ? 'Auswerten' : 'Weiter'}<ChevronRight className="h-5 w-5" /></button>
      </div>
      {einschraenkungen.allergien.length > 0 && <Hinweis>Deine im Profil hinterlegten Allergien werden automatisch berücksichtigt.</Hinweis>}
    </div>
  )
}
