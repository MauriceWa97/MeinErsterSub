import { useLiveQuery } from 'dexie-react-hooks'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { LEERE_KONFIG, type SubKonfig } from '../data/typen'
import { db, type Profil } from '../lib/db'
import { KEINE_EINSCHRAENKUNG, type Einschraenkungen } from '../lib/filter'

export type Modus = 'anfaenger' | 'experte'

interface AppCtx {
  modus: Modus
  setModus: (m: Modus) => void
  profil: Profil | null
  profile: Profil[]
  setAktivesProfil: (id: number | null) => void
  einschraenkungen: Einschraenkungen
  konfig: SubKonfig
  setKonfig: (k: SubKonfig | ((alt: SubKonfig) => SubKonfig)) => void
  neueKonfig: () => void
  /** Herkunft der aktuellen Konfig (z. B. Favorit-ID zum Überschreiben) */
  herkunft: { favoritId?: number } | null
  setHerkunft: (h: { favoritId?: number } | null) => void
}

const Ctx = createContext<AppCtx | null>(null)

function lade<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key)
    return v ? (JSON.parse(v) as T) : fallback
  } catch {
    return fallback
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [modus, setModusState] = useState<Modus>(() => lade<Modus>('mes.modus', 'anfaenger'))
  const [aktivId, setAktivId] = useState<number | null>(() => lade<number | null>('mes.aktivesProfil', null))
  const [konfig, setKonfigState] = useState<SubKonfig>(() => ({ ...LEERE_KONFIG, ...lade<Partial<SubKonfig>>('mes.entwurf', {}) }))
  const [herkunft, setHerkunft] = useState<{ favoritId?: number } | null>(null)

  const profile = useLiveQuery(() => db.profile.toArray(), [], [] as Profil[])
  const profil = profile.find((p) => p.id === aktivId) ?? null

  useEffect(() => {
    localStorage.setItem('mes.entwurf', JSON.stringify(konfig))
  }, [konfig])

  const setModus = useCallback((m: Modus) => {
    setModusState(m)
    localStorage.setItem('mes.modus', JSON.stringify(m))
  }, [])

  const setAktivesProfil = useCallback((id: number | null) => {
    setAktivId(id)
    if (id === null) localStorage.removeItem('mes.aktivesProfil')
    else localStorage.setItem('mes.aktivesProfil', JSON.stringify(id))
  }, [])

  const setKonfig = useCallback((k: SubKonfig | ((alt: SubKonfig) => SubKonfig)) => setKonfigState(k), [])
  const neueKonfig = useCallback(() => {
    setKonfigState({ ...LEERE_KONFIG })
    setHerkunft(null)
  }, [])

  const einschraenkungen = useMemo<Einschraenkungen>(
    () =>
      profil
        ? { ernaehrung: profil.ernaehrung, allergien: profil.allergien, ungeliebt: profil.ungeliebteZutaten }
        : KEINE_EINSCHRAENKUNG,
    [profil],
  )

  const wert: AppCtx = {
    modus,
    setModus,
    profil,
    profile,
    setAktivesProfil,
    einschraenkungen,
    konfig,
    setKonfig,
    neueKonfig,
    herkunft,
    setHerkunft,
  }
  return <Ctx.Provider value={wert}>{children}</Ctx.Provider>
}

export function useApp() {
  const c = useContext(Ctx)
  if (!c) throw new Error('AppProvider fehlt')
  return c
}
