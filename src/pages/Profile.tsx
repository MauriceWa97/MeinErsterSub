import { useLiveQuery } from 'dexie-react-hooks'
import { Check, Trash2, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BestaetigenButton, Hinweis, Seitenkopf } from '../components/ui'
import { useApp } from '../context/AppContext'
import { useKatalog } from '../context/DatenContext'
import { ALLERGEN_LABEL, ALLERGENE, GESCHMACK_ACHSEN, type Allergen, type Kategorie } from '../data/typen'
import { allePersoenlichenDatenLoeschen, db, profilLoeschen, type Ernaehrung, type Profil } from '../lib/db'
import { datumDe, kurzname } from '../lib/text'

export default function Profile() {
  const { profile, profil, setAktivesProfil } = useApp()
  const [name, setName] = useState('')
  const anlegen = async () => {
    const n = name.trim().slice(0, 40)
    if (!n) return
    const id = await db.profile.add({ name: n, erstellt: new Date().toISOString(), ernaehrung: 'alles', allergien: [], lieblingsZutaten: [], ungeliebteZutaten: [], geschmack: null, fuehrerschein: null })
    setAktivesProfil(id)
    setName('')
  }
  return (
    <div className="space-y-6">
      <Seitenkopf titel="Profile" untertitel="Mehrere Personen können dieses Gerät nutzen. Alles bleibt lokal – keine Registrierung, keine Cloud." emoji="👤" zurueck="/meins" />

      <section className="karte p-4">
        <h2 className="mb-3 font-black">Wer bestellt?</h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setAktivesProfil(null)} className={`btn min-h-10 ${!profil ? 'bg-gruen-600 text-white' : 'bg-stone-100'}`}>Gast</button>
          {profile.map((p) => (
            <button key={p.id} type="button" onClick={() => setAktivesProfil(p.id!)} className={`btn min-h-10 ${profil?.id === p.id ? 'bg-gruen-600 text-white' : 'bg-stone-100'}`}>
              {profil?.id === p.id && <Check className="h-4 w-4" />}{p.name}
            </button>
          ))}
        </div>
        <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); void anlegen() }}>
          <input className="eingabe" placeholder="Name des neuen Profils" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} aria-label="Neues Profil" />
          <button type="submit" className="btn-primaer shrink-0" disabled={!name.trim()}><UserPlus className="h-4 w-4" />Anlegen</button>
        </form>
      </section>

      {profil ? <ProfilBearbeiten key={profil.id} profil={profil} /> : <Hinweis>Als Gast werden keine Favoriten oder Historie gespeichert. Lege ein Profil an, um alles zu nutzen.</Hinweis>}

      <section className="karte space-y-3 p-4">
        <h2 className="font-black">Datenschutz & Löschen</h2>
        <p className="text-sm text-stone-600">Alle Daten liegen nur im Browser dieses Geräts (IndexedDB/LocalStorage). Du kannst sie jederzeit vollständig löschen.</p>
        <BestaetigenButton className="btn bg-red-50 text-red-700 ring-1 ring-red-200" frage="Wirklich ALLE Profile, Favoriten, Historie und Gruppen löschen?" bestaetigenText="Alles löschen"
          onBestaetigt={() => { void allePersoenlichenDatenLoeschen().then(() => setAktivesProfil(null)) }}>
          <Trash2 className="h-4 w-4" />Alle persönlichen Daten löschen
        </BestaetigenButton>
        <p className="text-xs text-stone-500"><Link to="/datenschutz" className="underline">Datenschutzhinweis lesen</Link></p>
      </section>
    </div>
  )
}

function ZutatenWahl({ titel, ausgewaehlt, onChange, ausgeschlossen = [] }: { titel: string; ausgewaehlt: string[]; onChange: (ids: string[]) => void; ausgeschlossen?: string[] }) {
  const kat = useKatalog()
  const kategorien: Kategorie[] = ['brot', 'hauptzutat', 'kaese', 'gemuese', 'sauce', 'extra']
  return (
    <details className="rounded-2xl bg-stone-50 p-3">
      <summary className="cursor-pointer font-bold">{titel} <span className="font-normal text-stone-500">({ausgewaehlt.length} gewählt)</span></summary>
      <div className="mt-3 space-y-3">
        {kategorien.map((k) => (
          <div key={k}>
            <p className="mb-1 text-xs font-black uppercase tracking-wider text-stone-500">{k === 'hauptzutat' ? 'Hauptzutaten' : k === 'gemuese' ? 'Gemüse' : k === 'sauce' ? 'Soßen' : k === 'kaese' ? 'Käse' : k === 'brot' ? 'Brot' : 'Extras'}</p>
            <div className="flex flex-wrap gap-1.5">
              {kat.liste(k).filter((a) => !ausgeschlossen.includes(a.id)).map((a) => {
                const an = ausgewaehlt.includes(a.id)
                return (
                  <button key={a.id} type="button" aria-pressed={an} onClick={() => onChange(an ? ausgewaehlt.filter((x) => x !== a.id) : [...ausgewaehlt, a.id])}
                    className={`rounded-full px-2.5 py-1 text-sm font-semibold ring-1 ${an ? 'bg-gruen-600 text-white ring-gruen-600' : 'bg-white ring-stone-200'}`}>
                    {kurzname(a.name)}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </details>
  )
}

function ProfilBearbeiten({ profil }: { profil: Profil }) {
  const { setAktivesProfil } = useApp()
  const anzahl = useLiveQuery(async () => ({ fav: await db.favoriten.where('profilId').equals(profil.id!).count(), hist: await db.historie.where('profilId').equals(profil.id!).count() }), [profil.id])
  const upd = (p: Partial<Profil>) => db.profile.update(profil.id!, p)
  return (
    <section className="karte space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-black">Profil: {profil.name}</h2>
        <span className="text-xs text-stone-500">angelegt am {datumDe(profil.erstellt)} · {anzahl?.fav ?? 0} Favoriten · {anzahl?.hist ?? 0} Bestellungen</span>
      </div>
      <label className="block">
        <span className="label">Name</span>
        <input className="eingabe" defaultValue={profil.name} maxLength={40} onBlur={(e) => e.target.value.trim() && void upd({ name: e.target.value.trim() })} />
      </label>
      <div>
        <span className="label">Ernährungsweise</span>
        <div className="flex flex-wrap gap-2">
          {(['alles', 'vegetarisch', 'vegan'] as Ernaehrung[]).map((e) => (
            <button key={e} type="button" aria-pressed={profil.ernaehrung === e} onClick={() => void upd({ ernaehrung: e })}
              className={`btn min-h-10 ${profil.ernaehrung === e ? 'bg-gruen-600 text-white' : 'bg-stone-100'}`}>
              {e === 'alles' ? 'Ich esse alles' : e === 'vegetarisch' ? 'Vegetarisch' : 'Vegan'}
            </button>
          ))}
        </div>
      </div>
      <div>
        <span className="label">Allergien & Unverträglichkeiten (freiwillig)</span>
        <p className="mb-2 text-xs text-stone-500">Wird nur lokal gespeichert und nie übertragen. Hilft, Empfehlungen zu filtern. Keine Garantie für Allergensicherheit.</p>
        <div className="flex flex-wrap gap-1.5">
          {ALLERGENE.map((a: Allergen) => {
            const an = profil.allergien.includes(a)
            return (
              <button key={a} type="button" aria-pressed={an} onClick={() => void upd({ allergien: an ? profil.allergien.filter((x) => x !== a) : [...profil.allergien, a] })}
                className={`rounded-full px-2.5 py-1 text-sm font-semibold ring-1 ${an ? 'bg-red-600 text-white ring-red-600' : 'bg-white ring-stone-200'}`}>
                {ALLERGEN_LABEL[a]}
              </button>
            )
          })}
        </div>
        {profil.allergien.length > 0 && (
          <button type="button" className="mt-2 text-sm font-bold text-red-700 underline" onClick={() => void upd({ allergien: [] })}>Allergieangaben löschen</button>
        )}
      </div>
      <ZutatenWahl titel="❤️ Lieblingszutaten" ausgewaehlt={profil.lieblingsZutaten} ausgeschlossen={profil.ungeliebteZutaten} onChange={(ids) => void upd({ lieblingsZutaten: ids })} />
      <ZutatenWahl titel="🙅 Mag ich nicht" ausgewaehlt={profil.ungeliebteZutaten} ausgeschlossen={profil.lieblingsZutaten} onChange={(ids) => void upd({ ungeliebteZutaten: ids })} />
      <div className="rounded-2xl bg-stone-50 p-3">
        <p className="font-bold">Geschmacksprofil</p>
        {profil.geschmack ? (
          <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-4">
            {GESCHMACK_ACHSEN.map(({ key, label }) => (
              <div key={key} className="text-sm">
                <span className="text-stone-600">{label}</span>
                <div className="h-2 rounded-full bg-stone-200"><div className="h-2 rounded-full bg-gruen-500" style={{ width: `${(profil.geschmack![key] / 3) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-stone-600">Noch kein Geschmackstest gemacht. <Link to="/berater" className="font-bold text-gruen-700 underline">Jetzt starten</Link></p>
        )}
      </div>
      <p className="text-sm">
        <strong>Führerschein:</strong>{' '}
        {profil.fuehrerschein?.bestanden ? `bestanden am ${datumDe(profil.fuehrerschein.datum)} (${profil.fuehrerschein.punkte}/${profil.fuehrerschein.von})` : <Link to="/fuehrerschein" className="text-gruen-700 underline">noch nicht abgelegt</Link>}
      </p>
      <BestaetigenButton className="btn bg-red-50 text-red-700 ring-1 ring-red-200" frage={`Profil „${profil.name}“ mit Favoriten und Historie löschen?`} bestaetigenText="Löschen"
        onBestaetigt={() => { void profilLoeschen(profil.id!).then(() => setAktivesProfil(null)) }}>
        <Trash2 className="h-4 w-4" />Profil löschen
      </BestaetigenButton>
    </section>
  )
}
