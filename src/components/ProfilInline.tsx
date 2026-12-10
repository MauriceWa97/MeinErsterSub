import { UserPlus } from 'lucide-react'
import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { db } from '../lib/db'

/** Schnelles Anlegen eines lokalen Profils, wenn noch keins aktiv ist. */
export function ProfilInline({ onFertig, text = 'Zum Speichern brauchst du ein lokales Profil. Es bleibt nur auf diesem Gerät.' }: { onFertig?: (id: number) => void; text?: string }) {
  const { setAktivesProfil, profile } = useApp()
  const [name, setName] = useState('')
  const anlegen = async () => {
    const n = name.trim().slice(0, 40)
    if (!n) return
    const id = await db.profile.add({ name: n, erstellt: new Date().toISOString(), ernaehrung: 'alles', allergien: [], lieblingsZutaten: [], ungeliebteZutaten: [], geschmack: null, fuehrerschein: null })
    setAktivesProfil(id)
    onFertig?.(id)
  }
  return (
    <div className="rounded-2xl bg-gelb-100 p-3 ring-1 ring-gelb-300">
      <p className="text-sm font-semibold">{text}</p>
      {profile.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {profile.map((p) => (
            <button key={p.id} type="button" className="btn-sekundaer min-h-9 py-1 text-sm" onClick={() => { setAktivesProfil(p.id!); onFertig?.(p.id!) }}>
              Als {p.name} weiter
            </button>
          ))}
        </div>
      )}
      <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); void anlegen() }}>
        <input className="eingabe" placeholder="Dein Vorname" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} aria-label="Name für neues Profil" />
        <button type="submit" className="btn-primaer shrink-0" disabled={!name.trim()}><UserPlus className="h-4 w-4" />Anlegen</button>
      </form>
    </div>
  )
}
