import { BookOpen, Home, Sandwich, Star, UserRound } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { useDaten } from '../context/DatenContext'
import { Logo } from './ui'

const NAV = [
  { to: '/', label: 'Start', icon: Home, ende: true },
  { to: '/konfigurator', label: 'Mein Sub', icon: Sandwich },
  { to: '/lernen', label: 'Lernen', icon: BookOpen },
  { to: '/meins', label: 'Meins', icon: Star },
]

export function Layout({ children }: { children: ReactNode }) {
  const { modus, setModus, profil } = useApp()
  const { lokalGeaendert } = useDaten()
  const loc = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [loc.pathname])

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
      <header className="nicht-drucken sticky top-0 z-30 border-b border-stone-900/5 bg-creme/90 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
          <Link to="/" aria-label="Zur Startseite">
            <Logo klein />
          </Link>
          <nav className="ml-6 hidden gap-1 md:flex" aria-label="Hauptnavigation">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.ende}
                className={({ isActive }) => `rounded-xl px-3 py-2 text-sm font-bold ${isActive ? 'bg-gruen-600 text-white' : 'text-stone-700 hover:bg-stone-100'}`}>
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <div className="flex rounded-full bg-stone-200/70 p-0.5 text-xs font-bold" role="group" aria-label="Modus">
              {(['anfaenger', 'experte'] as const).map((m) => (
                <button key={m} type="button" onClick={() => setModus(m)} aria-pressed={modus === m}
                  className={`rounded-full px-2.5 py-1.5 transition ${modus === m ? 'bg-white text-gruen-800 shadow' : 'text-stone-600'}`}>
                  {m === 'anfaenger' ? 'Anfänger' : 'Experte'}
                </button>
              ))}
            </div>
            <Link to="/profile" className="flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1.5 text-sm font-bold ring-1 ring-stone-200" title="Profil wechseln">
              <UserRound className="h-4 w-4 text-gruen-700" />
              <span className="hidden max-w-24 truncate min-[380px]:inline">{profil?.name ?? 'Gast'}</span>
            </Link>
          </div>
        </div>
        {lokalGeaendert && (
          <div className="bg-amber-100 px-4 py-1 text-center text-xs font-semibold text-amber-900">
            Lokal geänderte Produktdaten aktiv (nur auf diesem Gerät). <Link to="/verwaltung" className="underline">Verwaltung</Link>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-5 md:pb-10">{children}</main>

      <footer className="nicht-drucken mx-auto mb-24 w-full max-w-6xl px-4 pb-6 text-xs text-stone-500 md:mb-0">
        <p>
          <strong>Inoffizieller Bestelltrainer</strong> – kein Angebot von Subway. Subway® ist eine eingetragene Marke der Subway IP LLC; diese App steht in keiner
          Verbindung zu Subway. Alle Preise sind geschätzte Richtwerte, Produktabbildungen sind Illustrationen.{' '}
          <Link to="/datenschutz" className="underline">Datenschutz</Link> · <Link to="/quellen" className="underline">Quellen & Datenstand</Link>
        </p>
      </footer>

      <nav className="nicht-drucken fixed inset-x-0 bottom-0 z-30 border-t border-stone-900/10 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden" aria-label="Hauptnavigation mobil">
        <div className="mx-auto grid max-w-md grid-cols-4">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.ende}
              className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 text-[11px] font-bold ${isActive ? 'text-gruen-700' : 'text-stone-500'}`}>
              {({ isActive }) => (
                <>
                  <span className={`grid h-8 w-12 place-items-center rounded-full transition ${isActive ? 'bg-gruen-100' : ''}`}>
                    <n.icon className="h-5 w-5" />
                  </span>
                  {n.label}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
