import { useLiveQuery } from 'dexie-react-hooks'
import { Copy, FileText, Plus, Trash2, Users } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SubVisual } from '../components/illustration/SubVisual'
import { konfigTitel } from '../components/KonfigKarte'
import { BestaetigenButton, Hinweis, Leer, Logo, Seitenkopf } from '../components/ui'
import { useApp } from '../context/AppContext'
import { useKatalog } from '../context/DatenContext'
import { KOMBINATIONEN } from '../data/kombinationen'
import type { SubKonfig } from '../data/typen'
import { euro, istVollstaendig, preise } from '../lib/berechnung'
import { bestellsatz } from '../lib/bestellsatz'
import { db, type GruppenBestellung } from '../lib/db'
import { pdfErstellen } from '../lib/export'

export default function Gruppe() {
  const { konfig, profil } = useApp()
  const [params, setParams] = useSearchParams()
  const gruppen = useLiveQuery(() => db.gruppen.orderBy('erstellt').reverse().toArray(), [], [] as GruppenBestellung[])
  const [aktivId, setAktivId] = useState<number | null>(null)
  const aktiv = gruppen.find((g) => g.id === aktivId) ?? gruppen[0]

  // Aus der Übersicht: aktuelle Zusammenstellung direkt hinzufügen
  useEffect(() => {
    if (params.get('neu') !== 'aktuell' || !istVollstaendig(konfig)) return
    setParams({}, { replace: true })
    void (async () => {
      let ziel = aktiv
      if (!ziel) {
        const id = await db.gruppen.add({ name: 'Gemeinsame Bestellung', erstellt: new Date().toISOString(), eintraege: [] })
        ziel = (await db.gruppen.get(id))!
      }
      await db.gruppen.update(ziel.id!, { eintraege: [...ziel.eintraege, { person: profil?.name ?? 'Ich', konfig }] })
      setAktivId(ziel.id!)
    })()
  }, [params, konfig, aktiv, profil, setParams])

  const neueGruppe = async () => {
    const id = await db.gruppen.add({ name: `Bestellung vom ${new Date().toLocaleDateString('de-DE')}`, erstellt: new Date().toISOString(), eintraege: [] })
    setAktivId(id)
  }

  return (
    <div className="space-y-5">
      <Seitenkopf titel="Gemeinsame Bestellung" untertitel="Mehrere Bestellungen auf einem Gerät sammeln – z. B. für die Mittagspause mit Kolleginnen." zurueck="/meins" emoji="👥"
        aktion={<button type="button" className="btn-primaer" onClick={() => void neueGruppe()}><Plus className="h-4 w-4" />Neu</button>} />
      {gruppen.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {gruppen.map((g) => (
            <button key={g.id} type="button" onClick={() => setAktivId(g.id!)} className={`btn min-h-9 py-1 text-sm ${aktiv?.id === g.id ? 'bg-gruen-600 text-white' : 'bg-white ring-1 ring-stone-200'}`}>{g.name}</button>
          ))}
        </div>
      )}
      {aktiv ? <GruppenDetail key={aktiv.id} gruppe={aktiv} /> : (
        <Leer titel="Noch keine gemeinsame Bestellung" text="Leg eine an und füge für jede Person eine Zusammenstellung hinzu." aktion={<button type="button" className="btn-primaer mt-2" onClick={() => void neueGruppe()}><Users className="h-4 w-4" />Gemeinsame Bestellung starten</button>} />
      )}
    </div>
  )
}

function GruppenDetail({ gruppe }: { gruppe: GruppenBestellung }) {
  const { konfig, profile } = useApp()
  const kat = useKatalog()
  const ref = useRef<HTMLDivElement>(null)
  const [person, setPerson] = useState('')
  const [quelle, setQuelle] = useState('aktuell')
  const [meldung, setMeldung] = useState<string | null>(null)
  const alleFavoriten = useLiveQuery(() => db.favoriten.toArray(), [], [])

  const optionen: { key: string; label: string; konfig: SubKonfig }[] = []
  if (istVollstaendig(konfig)) optionen.push({ key: 'aktuell', label: `Aktuelle Zusammenstellung – ${konfigTitel(konfig, kat)}`, konfig })
  alleFavoriten.forEach((f) => optionen.push({ key: `fav:${f.id}`, label: `❤️ ${profile.find((p) => p.id === f.profilId)?.name ?? '?'}: ${konfigTitel(f.konfig, kat)}`, konfig: f.konfig }))
  KOMBINATIONEN.forEach((k) => optionen.push({ key: `kombi:${k.id}`, label: `💡 ${k.titel}`, konfig: k.konfig }))

  const hinzufuegen = async () => {
    const o = optionen.find((x) => x.key === quelle) ?? optionen[0]
    if (!o || !person.trim()) return
    await db.gruppen.update(gruppe.id!, { eintraege: [...gruppe.eintraege, { person: person.trim().slice(0, 40), konfig: o.konfig }] })
    setPerson('')
  }
  const summen = gruppe.eintraege.map((e) => preise(e.konfig, kat).gesamt)
  const gesamt = summen.some((s) => s === null) ? null : summen.reduce<number>((a, b) => a + (b ?? 0), 0)
  const text = gruppe.eintraege.map((e, i) => `${e.person} (ca. ${euro(summen[i])}):\n„${bestellsatz(e.konfig, kat)}“`).join('\n\n') + `\n\nGeschätzte Gesamtsumme: ${euro(gesamt)}`

  return (
    <div className="space-y-4">
      <div className="karte space-y-3 p-4">
        <label className="block">
          <span className="label">Name der Bestellung</span>
          <input className="eingabe" defaultValue={gruppe.name} maxLength={60} onBlur={(e) => e.target.value.trim() && void db.gruppen.update(gruppe.id!, { name: e.target.value.trim() })} />
        </label>
        <div className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
          <input className="eingabe" placeholder="Name der Person" value={person} onChange={(e) => setPerson(e.target.value)} maxLength={40} aria-label="Name der Person" list="profilnamen" />
          <datalist id="profilnamen">{profile.map((p) => <option key={p.id} value={p.name} />)}</datalist>
          <select className="eingabe" value={quelle} onChange={(e) => setQuelle(e.target.value)} aria-label="Zusammenstellung">
            {optionen.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
          </select>
          <button type="button" className="btn-primaer" disabled={!person.trim() || !optionen.length} onClick={() => void hinzufuegen()}><Plus className="h-4 w-4" />Hinzufügen</button>
        </div>
        {!optionen.length && <Hinweis>Stell zuerst einen Sub zusammen oder speichere Favoriten.</Hinweis>}
      </div>

      {gruppe.eintraege.length > 0 && (
        <>
          <div ref={ref} className="karte space-y-3 bg-white p-4">
            <div className="flex items-center justify-between"><Logo klein /><span className="text-sm font-bold text-stone-500">{gruppe.name}</span></div>
            {gruppe.eintraege.map((e, i) => (
              <div key={i} className="flex gap-3 border-t border-stone-100 pt-3">
                <SubVisual konfig={e.konfig} kompakt className="w-28 shrink-0 sm:w-40" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-black">{e.person}</p>
                    <p className="font-black text-gruen-700">ca. {euro(summen[i])}</p>
                  </div>
                  <p className="text-sm font-semibold">{konfigTitel(e.konfig, kat)}</p>
                  <p className="text-sm text-stone-600">„{bestellsatz(e.konfig, kat)}“</p>
                  <button type="button" className="nicht-drucken mt-1 text-xs font-bold text-red-700 underline" data-html2canvas-ignore
                    onClick={() => void db.gruppen.update(gruppe.id!, { eintraege: gruppe.eintraege.filter((_, j) => j !== i) })}>entfernen</button>
                </div>
              </div>
            ))}
            <div className="flex items-baseline justify-between border-t-2 border-gruen-600 pt-3">
              <span className="font-black">Gemeinsame Gesamtsumme ({gruppe.eintraege.length} Personen)</span>
              <span className="text-2xl font-black text-gruen-700">{euro(gesamt)}</span>
            </div>
            <p className="text-xs text-stone-500">Alle Preise sind geschätzte Richtwerte und können je nach Filiale abweichen.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-sekundaer" onClick={() => void navigator.clipboard.writeText(text).then(() => setMeldung('Als Text kopiert ✔'), () => setMeldung('Kopieren nicht möglich'))}><Copy className="h-4 w-4" />Als Text kopieren</button>
            <button type="button" className="btn-sekundaer" onClick={() => void pdfErstellen(ref.current!, 'gemeinsame-bestellung.pdf').then(() => setMeldung('PDF erstellt ✔'))}><FileText className="h-4 w-4" />PDF</button>
            <BestaetigenButton className="btn-leise text-red-700" frage="Diese gemeinsame Bestellung löschen?" onBestaetigt={() => void db.gruppen.delete(gruppe.id!)}><Trash2 className="h-4 w-4" />Löschen</BestaetigenButton>
          </div>
          {meldung && <Hinweis art="erfolg">{meldung}</Hinweis>}
        </>
      )}
    </div>
  )
}
