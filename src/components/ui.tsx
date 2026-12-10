import { AlertTriangle, Check, ChevronLeft, Flame, Info, Leaf, Sprout } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { VERFUEGBARKEIT_LABEL, type Artikel, type JaNeinUnbekannt } from '../data/typen'
import { ZutatBild } from './illustration/ZutatBild'

export function Logo({ klein = false }: { klein?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg viewBox="0 0 48 48" className={`shrink-0 ${klein ? 'h-8 w-8' : 'h-10 w-10'}`} aria-hidden>
        <rect width="48" height="48" rx="14" fill="#0b8a3e" />
        <path d="M 8 28 Q 8 14 24 13 Q 40 14 40 28 Z" fill="#ffc72c" />
        <path d="M 8 28 q 3 -4 6 0 q 3 -4 6 0 q 3 -4 6 0 q 3 -4 6 0 q 3 -4 6 0 q 2 -3 2 0" fill="#9be15d" />
        <rect x="8" y="29" width="32" height="7" rx="3.5" fill="#ffc72c" />
        <circle cx="18" cy="20" r="1.4" fill="#fff6d1" />
        <circle cx="26" cy="18" r="1.4" fill="#fff6d1" />
        <circle cx="32" cy="22" r="1.4" fill="#fff6d1" />
      </svg>
      <span className="leading-none">
        <span className={`whitespace-nowrap font-black tracking-tight text-gruen-800 ${klein ? 'hidden text-lg min-[480px]:block' : 'block text-xl'}`}>Mein erster Sub</span>
        {!klein && <span className="block text-[11px] font-semibold text-stone-500">Inoffizieller Bestelltrainer</span>}
      </span>
    </span>
  )
}

export function Seitenkopf({ titel, untertitel, zurueck, aktion, emoji }: { titel: string; untertitel?: ReactNode; zurueck?: string | true; aktion?: ReactNode; emoji?: string }) {
  const nav = useNavigate()
  return (
    <header className="mb-5 flex items-start gap-3">
      {zurueck && (
        <button type="button" onClick={() => (zurueck === true ? nav(-1) : nav(zurueck))} className="btn-leise -ml-2 mt-0.5 px-2" aria-label="Zurück">
          <ChevronLeft className="h-6 w-6" />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
          {emoji && <span className="mr-2" aria-hidden>{emoji}</span>}
          {titel}
        </h1>
        {untertitel && <p className="mt-1 text-stone-600">{untertitel}</p>}
      </div>
      {aktion}
    </header>
  )
}

export function Hinweis({ art = 'info', titel, children }: { art?: 'info' | 'warnung' | 'tipp' | 'erfolg'; titel?: string; children: ReactNode }) {
  const stil = {
    info: 'bg-sky-50 text-sky-900 ring-sky-200',
    warnung: 'bg-amber-50 text-amber-900 ring-amber-200',
    tipp: 'bg-gelb-100 text-stone-800 ring-gelb-300',
    erfolg: 'bg-gruen-50 text-gruen-900 ring-gruen-200',
  }[art]
  const Icon = art === 'warnung' ? AlertTriangle : art === 'erfolg' ? Check : Info
  return (
    <div className={`flex gap-3 rounded-2xl p-3.5 text-sm ring-1 ${stil}`} role={art === 'warnung' ? 'alert' : undefined}>
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
      <div className="min-w-0">
        {titel && <p className="font-bold">{titel}</p>}
        <div className="[&_p+p]:mt-1.5">{children}</div>
      </div>
    </div>
  )
}

export function Schaerfe({ wert }: { wert: number | null }) {
  if (wert === null) return <span className="text-xs text-stone-500">Schärfe unbekannt</span>
  const text = ['nicht scharf', 'leicht scharf', 'scharf', 'sehr scharf'][wert] ?? ''
  return (
    <span className="inline-flex items-center gap-0.5" title={`Schärfe: ${text}`} aria-label={`Schärfe: ${text}`}>
      {[1, 2, 3].map((i) => (
        <Flame key={i} className={`h-4 w-4 ${i <= wert ? 'fill-red-500 text-red-500' : 'text-stone-300'}`} aria-hidden />
      ))}
    </span>
  )
}

export function DiaetBadges({ vegetarisch, vegan }: { vegetarisch: JaNeinUnbekannt; vegan: JaNeinUnbekannt }) {
  return (
    <span className="inline-flex flex-wrap gap-1">
      {vegan === 'ja' && (
        <span className="chip bg-gruen-100 text-gruen-800"><Sprout className="h-3 w-3" />vegan</span>
      )}
      {vegan !== 'ja' && vegetarisch === 'ja' && (
        <span className="chip bg-lime-100 text-lime-800"><Leaf className="h-3 w-3" />vegetarisch</span>
      )}
      {vegan === 'unbekannt' && vegetarisch !== 'nein' && (
        <span className="chip bg-stone-100 text-stone-600" title="Vegan-Status nicht offiziell angegeben">vegan?</span>
      )}
    </span>
  )
}

export function VerfuegbarkeitBadge({ a }: { a: Artikel }) {
  if (a.verfuegbarkeit === 'regulaer') return null
  const stil = a.verfuegbarkeit === 'neu' ? 'bg-gelb-400 text-gruen-900' : a.verfuegbarkeit === 'saisonal' ? 'bg-orange-100 text-orange-800' : a.verfuegbarkeit === 'moeglicherweise_eingestellt' || a.verfuegbarkeit === 'unbekannt' ? 'bg-red-50 text-red-800' : 'bg-stone-200 text-stone-700'
  return <span className={`chip ${stil}`}>{a.verfuegbarkeit === 'neu' ? 'Neu' : VERFUEGBARKEIT_LABEL[a.verfuegbarkeit]}</span>
}

/** Große, antippbare Auswahlkarte für Zutaten */
export function Auswahlkarte({
  artikel,
  gewaehlt,
  onClick,
  untertitel,
  zusatz,
  deaktiviert,
  warnung,
  kompakt,
  empfohlen,
}: {
  artikel: Artikel
  gewaehlt: boolean
  onClick: () => void
  untertitel?: ReactNode
  zusatz?: ReactNode
  deaktiviert?: string
  warnung?: string
  kompakt?: boolean
  empfohlen?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={gewaehlt}
      disabled={Boolean(deaktiviert)}
      title={deaktiviert}
      className={`group relative flex w-full items-center gap-3 rounded-2xl bg-white p-2.5 text-left ring-2 transition ${
        gewaehlt ? 'ring-gruen-600 shadow-[0_0_0_4px_var(--color-gruen-100)]' : 'ring-stone-200 hover:ring-gruen-300'
      } ${deaktiviert ? 'opacity-45' : ''} ${kompakt ? '' : 'sm:flex-col sm:items-stretch sm:p-3'}`}
    >
      <div className={`grid shrink-0 place-items-center rounded-xl bg-creme ${kompakt ? 'h-12 w-12' : 'h-20 w-20 sm:h-28 sm:w-full'}`}>
        <ZutatBild dekorativ artikel={artikel} className={kompakt ? 'h-11 w-11' : 'h-[76px] w-[76px] sm:h-24 sm:w-24'} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-extrabold leading-tight text-stone-900">{artikel.name}</span>
          <VerfuegbarkeitBadge a={artikel} />
          {empfohlen && <span className="chip bg-gelb-400 text-gruen-900">★ passt gut</span>}
        </div>
        {untertitel && <div className="mt-0.5 text-sm text-stone-600">{untertitel}</div>}
        {zusatz}
        {warnung && <p className="mt-1 flex items-start gap-1 text-xs font-semibold text-amber-700"><AlertTriangle className="mt-px h-3.5 w-3.5 shrink-0" />{warnung}</p>}
        {deaktiviert && <p className="mt-1 text-xs font-semibold text-red-700">{deaktiviert}</p>}
      </div>
      <span
        className={`absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full transition ${gewaehlt ? 'bg-gruen-600 text-white' : 'bg-stone-100 text-transparent group-hover:text-stone-300'}`}
        aria-hidden
      >
        <Check className="h-4 w-4" strokeWidth={3} />
      </span>
    </button>
  )
}

export function Kachel({ to, titel, text, icon, farbe = 'gruen' }: { to: string; titel: string; text: string; icon: ReactNode; farbe?: 'gruen' | 'gelb' | 'weiss' }) {
  const stil = {
    gruen: 'bg-gruen-600 text-white',
    gelb: 'bg-gelb-500 text-gruen-900',
    weiss: 'bg-white text-stone-800 ring-1 ring-stone-900/5',
  }[farbe]
  return (
    <Link to={to} className={`group flex items-center gap-3 rounded-3xl p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${stil}`}>
      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${farbe === 'weiss' ? 'bg-gruen-50 text-gruen-700' : 'bg-white/20'}`}>{icon}</span>
      <span className="min-w-0">
        <span className="block font-black leading-tight">{titel}</span>
        <span className={`block text-sm ${farbe === 'weiss' ? 'text-stone-500' : 'opacity-90'}`}>{text}</span>
      </span>
    </Link>
  )
}

export function Leer({ titel, text, aktion }: { titel: string; text: string; aktion?: ReactNode }) {
  return (
    <div className="karte grid place-items-center gap-2 p-8 text-center">
      <div className="text-5xl" aria-hidden>🥪</div>
      <p className="text-lg font-black">{titel}</p>
      <p className="max-w-md text-stone-600">{text}</p>
      {aktion}
    </div>
  )
}

/** Zweistufiger Button statt Browser-Dialog: erst klicken, dann bestätigen. */
export function BestaetigenButton({ children, frage, onBestaetigt, className = 'btn-leise', bestaetigenText = 'Ja' }: { children: ReactNode; frage: string; onBestaetigt: () => void; className?: string; bestaetigenText?: string }) {
  const [offen, setOffen] = useState(false)
  if (!offen) return <button type="button" className={className} onClick={() => setOffen(true)}>{children}</button>
  return (
    <span className="inline-flex flex-wrap items-center gap-2 rounded-2xl bg-amber-50 px-3 py-1.5 text-sm ring-1 ring-amber-200" role="alertdialog" aria-label={frage}>
      <span className="font-semibold text-amber-900">{frage}</span>
      <button type="button" className="rounded-lg bg-red-600 px-3 py-1 font-bold text-white" onClick={() => { setOffen(false); onBestaetigt() }}>{bestaetigenText}</button>
      <button type="button" className="rounded-lg px-2 py-1 font-bold text-stone-600" onClick={() => setOffen(false)}>Abbrechen</button>
    </span>
  )
}
