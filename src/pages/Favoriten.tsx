import { useLiveQuery } from 'dexie-react-hooks'
import { Download, Eye, GitCompareArrows, Pencil, Trash2, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { KonfigKarte, konfigTitel, useOeffnen } from '../components/KonfigKarte'
import { ProfilInline } from '../components/ProfilInline'
import { BestaetigenButton, Hinweis, Leer, Seitenkopf } from '../components/ui'
import { useApp } from '../context/AppContext'
import { useKatalog } from '../context/DatenContext'
import { db, type Favorit } from '../lib/db'
import { bestellsatz } from '../lib/bestellsatz'
import { jsonHerunterladen } from '../lib/export'
import { bereinigeKonfig } from '../lib/konfigValidierung'
import { datumDe } from '../lib/text'

export default function Favoriten() {
  const { profil } = useApp()
  const kat = useKatalog()
  const oeffnen = useOeffnen()
  const nav = useNavigate()
  const [auswahl, setAuswahl] = useState<number[]>([])
  const [meldung, setMeldung] = useState<string | null>(null)
  const datei = useRef<HTMLInputElement>(null)
  const favoriten = useLiveQuery(() => (profil?.id ? db.favoriten.where('profilId').equals(profil.id).reverse().sortBy('geaendert') : Promise.resolve([] as Favorit[])), [profil?.id], [] as Favorit[])

  if (!profil) return (<div><Seitenkopf titel="Meine Favoriten" zurueck="/meins" emoji="❤️" /><ProfilInline text="Favoriten werden pro Profil gespeichert. Wähle oder lege ein Profil an." /></div>)

  const exportieren = () => {
    jsonHerunterladen({ typ: 'mein-erster-sub-favoriten', version: 1, exportiert: new Date().toISOString(), favoriten: favoriten.map((f) => ({ konfig: f.konfig, erstellt: f.erstellt })) }, `favoriten-${profil.name}.json`)
  }
  const alsText = async () => {
    const text = favoriten.map((f, i) => `${i + 1}. ${konfigTitel(f.konfig, kat)}\n„${bestellsatz(f.konfig, kat)}“`).join('\n\n')
    try { await navigator.clipboard.writeText(text); setMeldung('Alle Favoriten als Text kopiert ✔') } catch { setMeldung('Kopieren nicht möglich.') }
  }
  const importieren = async (f: File) => {
    try {
      if (f.size > 500_000) throw new Error('Datei zu groß')
      const roh = JSON.parse(await f.text())
      if (roh?.typ !== 'mein-erster-sub-favoriten' || !Array.isArray(roh.favoriten)) throw new Error('Keine Favoriten-Datei dieser App')
      const jetzt = new Date().toISOString()
      let n = 0
      for (const e of roh.favoriten.slice(0, 200)) {
        const k = bereinigeKonfig(e?.konfig, kat)
        if (k) { await db.favoriten.add({ profilId: profil.id!, konfig: k, erstellt: jetzt, geaendert: jetzt }); n++ }
      }
      setMeldung(`${n} Favoriten importiert ✔${n < roh.favoriten.length ? ` (${roh.favoriten.length - n} ungültige übersprungen)` : ''}`)
    } catch (e) {
      setMeldung(`Import fehlgeschlagen: ${(e as Error).message}`)
    }
  }

  return (
    <div className="space-y-4">
      <Seitenkopf titel="Meine Favoriten" untertitel={`Gespeichert für ${profil.name}.`} zurueck="/meins" emoji="❤️" />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-sekundaer min-h-10" disabled={auswahl.length !== 2} onClick={() => nav(`/vergleich?fa=${auswahl[0]}&fb=${auswahl[1]}`)}>
          <GitCompareArrows className="h-4 w-4" />Auswahl vergleichen ({auswahl.length}/2)
        </button>
        <button type="button" className="btn-sekundaer min-h-10" disabled={!favoriten.length} onClick={exportieren}><Download className="h-4 w-4" />Exportieren (Datei)</button>
        <button type="button" className="btn-sekundaer min-h-10" disabled={!favoriten.length} onClick={() => void alsText()}>Als Text kopieren</button>
        <button type="button" className="btn-leise min-h-10" onClick={() => datei.current?.click()}><Upload className="h-4 w-4" />Importieren</button>
        <input ref={datei} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void importieren(f); e.target.value = '' }} />
      </div>
      {meldung && <Hinweis art={meldung.includes('✔') ? 'erfolg' : 'warnung'}>{meldung}</Hinweis>}
      {favoriten.length === 0 ? (
        <Leer titel="Noch keine Favoriten" text="Stell einen Sub zusammen und tippe in der Übersicht auf „Als Favorit“." aktion={<Link to="/konfigurator" className="btn-primaer mt-2">Sub bauen</Link>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {favoriten.map((f) => (
            <KonfigKarte key={f.id} konfig={f.konfig}
              oben={
                <label className="flex items-center gap-2 text-xs font-bold text-stone-500">
                  <input type="checkbox" className="h-4 w-4 accent-gruen-600" checked={auswahl.includes(f.id!)}
                    onChange={(e) => setAuswahl((a) => (e.target.checked ? [...a.slice(-1), f.id!] : a.filter((x) => x !== f.id)))} />
                  zum Vergleich · gespeichert {datumDe(f.geaendert)}
                </label>
              }
              aktionen={
                <>
                  <button type="button" className="btn-primaer min-h-9 py-1 text-sm" onClick={() => oeffnen(f.konfig, { favoritId: f.id })}><Eye className="h-4 w-4" />Öffnen</button>
                  <button type="button" className="btn-sekundaer min-h-9 py-1 text-sm" onClick={() => oeffnen(f.konfig, { favoritId: f.id, schritt: 'produkt' })}><Pencil className="h-4 w-4" />Bearbeiten</button>
                  <BestaetigenButton className="btn-leise min-h-9 py-1 text-sm text-red-700" frage="Löschen?" onBestaetigt={() => void db.favoriten.delete(f.id!)}><Trash2 className="h-4 w-4" /></BestaetigenButton>
                </>
              } />
          ))}
        </div>
      )}
    </div>
  )
}
