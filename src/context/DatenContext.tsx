import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { STANDARD_DATEN } from '../data/standard'
import type { Datenbestand } from '../data/typen'
import { db } from '../lib/db'
import { Katalog } from '../lib/katalog'

interface DatenCtx {
  katalog: Katalog
  /** true, wenn lokale (im Verwaltungsbereich geänderte) Daten aktiv sind */
  lokalGeaendert: boolean
  setzeDaten: (d: Datenbestand | null) => Promise<void>
}

const Ctx = createContext<DatenCtx | null>(null)

export function DatenProvider({ children }: { children: ReactNode }) {
  const [override, setOverride] = useState<Datenbestand | null>(null)

  useEffect(() => {
    db.datenOverride
      .get('aktiv')
      .then((o) => setOverride(o?.daten ?? null))
      .catch(() => setOverride(null))
  }, [])

  const wert = useMemo<DatenCtx>(
    () => ({
      katalog: new Katalog(override ?? STANDARD_DATEN),
      lokalGeaendert: override !== null,
      setzeDaten: async (d) => {
        if (d) await db.datenOverride.put({ id: 'aktiv', daten: d, geaendert: new Date().toISOString() })
        else await db.datenOverride.delete('aktiv')
        setOverride(d)
      },
    }),
    [override],
  )

  return <Ctx.Provider value={wert}>{children}</Ctx.Provider>
}

export function useDaten() {
  const c = useContext(Ctx)
  if (!c) throw new Error('DatenProvider fehlt')
  return c
}

export function useKatalog() {
  return useDaten().katalog
}
