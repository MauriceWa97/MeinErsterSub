import { ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Hinweis, Seitenkopf } from '../components/ui'
import { useDaten } from '../context/DatenContext'
import { KATEGORIE_LABEL, VERFUEGBARKEIT_LABEL, type Kategorie, type Verfuegbarkeit } from '../data/typen'
import { datumDe } from '../lib/text'

const ART_LABEL = { offiziell: 'Offizielle Subway-Quelle', drittanbieter: 'Drittanbieter (Preisrichtwerte)', eigen: 'Eigene Einschätzung' } as const

export default function Quellen() {
  const { katalog, lokalGeaendert } = useDaten()
  const d = katalog.daten
  const sichtbar = d.artikel.filter((a) => !a.id.startsWith('zutat-') && a.gruppe !== 'Bestandteil')
  const proKat = sichtbar.reduce<Record<string, number>>((m, a) => ({ ...m, [a.kategorie]: (m[a.kategorie] ?? 0) + 1 }), {})
  const proVerf = sichtbar.reduce<Record<string, number>>((m, a) => ({ ...m, [a.verfuegbarkeit]: (m[a.verfuegbarkeit] ?? 0) + 1 }), {})
  const ohneNaehr = sichtbar.filter((a) => !a.naehrwerte || a.einzelwertUnbekannt).length
  const ohneAllergen = sichtbar.filter((a) => a.allergene.status === 'unbekannt').length

  return (
    <div className="space-y-4">
      <Seitenkopf titel="Quellen & Datenstand" untertitel="Woher die Produktinformationen stammen – und wie verlässlich sie sind." emoji="📚" zurueck />
      {lokalGeaendert && <Hinweis art="warnung">Auf diesem Gerät ist ein lokal geänderter Datenbestand aktiv (Verwaltungsbereich). Die Angaben unten beziehen sich auf diesen Bestand.</Hinweis>}
      <div className="karte grid gap-3 p-5 sm:grid-cols-3">
        <div><p className="text-sm text-stone-500">Datenstand</p><p className="text-xl font-black">{datumDe(d.stand)}</p></div>
        <div><p className="text-sm text-stone-500">Produkte & Zutaten</p><p className="text-xl font-black">{sichtbar.length}</p></div>
        <div><p className="text-sm text-stone-500">Währung</p><p className="text-xl font-black">Euro (Richtwerte)</p></div>
      </div>

      <section className="karte p-5">
        <h2 className="mb-2 font-black">Verwendete Quellen</h2>
        <ul className="space-y-3">
          {d.quellen.map((q) => (
            <li key={q.id} className="text-sm">
              <span className={`chip mb-1 ${q.art === 'offiziell' ? 'bg-gruen-100 text-gruen-800' : q.art === 'eigen' ? 'bg-stone-100 text-stone-700' : 'bg-gelb-100 text-stone-800'}`}>{ART_LABEL[q.art]}</span>
              <p className="font-bold">{q.url ? <a className="underline" href={q.url} target="_blank" rel="noopener noreferrer">{q.titel} <ExternalLink className="inline h-3 w-3" /></a> : q.titel}</p>
              <p className="text-stone-600">Stand: {q.stand} · abgerufen: {q.abgerufen}</p>
              {q.hinweis && <p className="text-stone-600">{q.hinweis}</p>}
            </li>
          ))}
        </ul>
      </section>

      <section className="karte grid gap-4 p-5 md:grid-cols-2">
        <div>
          <h2 className="mb-2 font-black">Umfang je Kategorie</h2>
          <ul className="text-sm">{Object.entries(proKat).map(([k, n]) => <li key={k} className="flex justify-between border-b border-stone-100 py-1"><span>{KATEGORIE_LABEL[k as Kategorie]}</span><b>{n}</b></li>)}</ul>
        </div>
        <div>
          <h2 className="mb-2 font-black">Verfügbarkeit</h2>
          <ul className="text-sm">{Object.entries(proVerf).map(([k, n]) => <li key={k} className="flex justify-between border-b border-stone-100 py-1"><span>{VERFUEGBARKEIT_LABEL[k as Verfuegbarkeit]}</span><b>{n}</b></li>)}</ul>
          <ul className="mt-3 text-sm">
            <li className="flex justify-between border-b border-stone-100 py-1"><span>ohne vollständige Nährwerte</span><b>{ohneNaehr}</b></li>
            <li className="flex justify-between border-b border-stone-100 py-1"><span>ohne offizielle Allergenangabe</span><b>{ohneAllergen}</b></li>
          </ul>
        </div>
      </section>

      <Hinweis titel="So sind die Angaben zu verstehen">
        <p><b>Nährwerte und Allergene</b> stammen aus den offiziellen deutschen Subway-Listen. Fehlt ein Wert, zeigt die App „unbekannt“ – nie automatisch 0.</p>
        <p><b>Preise</b> sind geschätzte Richtwerte aus öffentlich einsehbaren Drittanbieter-Preislisten und eigenen Ableitungen. Jede Filiale legt ihre Preise selbst fest.</p>
        <p><b>Geschmack, Konsistenz, Vergleiche und Schärfe</b> sind subjektive Einschätzungen dieser App.</p>
        <p><b>Sortiment:</b> Nicht jede Filiale führt alle Produkte. Regionale Unterschiede, Aktionen und saisonale Produkte sind möglich.</p>
      </Hinweis>
      <p className="text-sm text-stone-500">Mehr zum Umgang mit deinen Daten: <Link to="/datenschutz" className="underline">Datenschutz</Link></p>
    </div>
  )
}
