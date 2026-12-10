import { useLiveQuery } from 'dexie-react-hooks'
import { Eye, Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { KonfigKarte, useOeffnen } from '../components/KonfigKarte'
import { ProfilInline } from '../components/ProfilInline'
import { BestaetigenButton, Leer, Seitenkopf } from '../components/ui'
import { useApp } from '../context/AppContext'
import { db, type HistorieEintrag } from '../lib/db'
import { euro } from '../lib/berechnung'

export default function Historie() {
  const { profil } = useApp()
  const oeffnen = useOeffnen()
  const eintraege = useLiveQuery(() => (profil?.id ? db.historie.where('profilId').equals(profil.id).reverse().sortBy('datum') : Promise.resolve([] as HistorieEintrag[])), [profil?.id], [] as HistorieEintrag[])
  if (!profil) return (<div><Seitenkopf titel="Bestellhistorie" zurueck="/meins" emoji="🕑" /><ProfilInline text="Die Historie wird pro Profil gespeichert." /></div>)
  return (
    <div className="space-y-4">
      <Seitenkopf titel="Bestellhistorie" untertitel="Bestellungen, die du in der Übersicht mit „Bestellt!“ markiert hast." zurueck="/meins" emoji="🕑"
        aktion={eintraege.length > 0 ? <BestaetigenButton frage="Ganze Historie löschen?" onBestaetigt={() => void db.historie.where('profilId').equals(profil.id!).delete()}><Trash2 className="h-4 w-4" />Leeren</BestaetigenButton> : undefined} />
      {eintraege.length === 0 ? (
        <Leer titel="Noch keine Bestellungen" text="Wenn du einen Sub bestellt hast, tippe in der Übersicht auf „Bestellt!“ – dann erscheint er hier." aktion={<Link to="/konfigurator" className="btn-primaer mt-2">Sub bauen</Link>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {eintraege.map((e) => (
            <KonfigKarte key={e.id} konfig={e.konfig}
              oben={<p className="text-xs font-bold text-stone-500">{new Date(e.datum).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' })} · damals ca. {euro(e.preis)}</p>}
              aktionen={
                <>
                  <button type="button" className="btn-primaer min-h-9 py-1 text-sm" onClick={() => oeffnen(e.konfig)}><Eye className="h-4 w-4" />Öffnen</button>
                  <button type="button" className="btn-sekundaer min-h-9 py-1 text-sm" onClick={() => oeffnen(e.konfig, { schritt: 'produkt' })}><Pencil className="h-4 w-4" />Anpassen</button>
                  <BestaetigenButton className="btn-leise min-h-9 py-1 text-sm text-red-700" frage="Entfernen?" onBestaetigt={() => void db.historie.delete(e.id!)}><Trash2 className="h-4 w-4" /></BestaetigenButton>
                </>
              } />
          ))}
        </div>
      )}
    </div>
  )
}
