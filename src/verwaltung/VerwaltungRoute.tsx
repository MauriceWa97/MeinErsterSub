import { Lock, ShieldAlert } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { Link } from 'react-router-dom'
import { Hinweis, Seitenkopf } from '../components/ui'

/**
 * Der Verwaltungsbereich ist nur in der LOKALEN Version enthalten (Build mit VITE_ADMIN=true).
 * In der öffentlichen Version wird der Code gar nicht mit ausgeliefert (Dead-Code-Elimination).
 */
const ADMIN = import.meta.env.VITE_ADMIN === 'true'
const Verwaltung = ADMIN ? lazy(() => import('./Verwaltung')) : null

export function VerwaltungRoute() {
  if (!Verwaltung) return <NichtEnthalten />
  return (
    <Schutz>
      <Suspense fallback={<p className="p-6 text-center text-stone-500">Verwaltung wird geladen …</p>}>
        <Verwaltung />
      </Suspense>
    </Schutz>
  )
}

function NichtEnthalten() {
  return (
    <div className="space-y-4">
      <Seitenkopf titel="Verwaltungsbereich" emoji="🛠️" zurueck="/" />
      <Hinweis titel="In der Online-Version nicht verfügbar">
        <p>Der Verwaltungsbereich zur Pflege der Produktdaten ist bewusst nur in der lokalen PC-Version enthalten („Verwaltung-starten.bat“). So gibt es keine öffentlich erreichbare Bearbeitungsfunktion.</p>
        <p>Aktualisierte Produktdaten werden über einen Export aus der lokalen Verwaltung in die Online-Version übernommen (siehe ADMIN-ANLEITUNG.md).</p>
      </Hinweis>
      <Link to="/" className="btn-primaer">Zur Startseite</Link>
    </div>
  )
}

/** Schutz vor VERSEHENTLICHER Nutzung – ausdrücklich keine Zugriffssicherung. */
function Schutz({ children }: { children: React.ReactNode }) {
  const [frei, setFrei] = useState(() => sessionStorage.getItem('mes.verwaltung') === '1')
  const [haken, setHaken] = useState(false)
  if (frei) return <>{children}</>
  return (
    <div className="mx-auto max-w-lg space-y-4">
      <Seitenkopf titel="Verwaltungsbereich" emoji="🛠️" zurueck="/" />
      <div className="karte space-y-3 p-5">
        <p className="flex items-center gap-2 font-black"><Lock className="h-5 w-5" />Nur für die Datenpflege</p>
        <p className="text-sm text-stone-700">Hier werden Produkte, Preise, Nährwerte und Allergene bearbeitet. Änderungen gelten nur in diesem Browser auf diesem Gerät, bis sie exportiert und veröffentlicht werden.</p>
        <Hinweis art="warnung"><p className="flex gap-1"><ShieldAlert className="h-4 w-4 shrink-0" />Diese Abfrage verhindert nur ein versehentliches Öffnen. Sie ist keine Zugriffssicherung – wer Zugriff auf dieses Gerät hat, kann die lokalen Daten ändern.</p></Hinweis>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" className="h-4 w-4 accent-gruen-600" checked={haken} onChange={(e) => setHaken(e.target.checked)} />
          Ich möchte die Produktdaten bewusst bearbeiten.
        </label>
        <button type="button" className="btn-primaer w-full" disabled={!haken} onClick={() => { sessionStorage.setItem('mes.verwaltung', '1'); setFrei(true) }}>Verwaltung öffnen</button>
      </div>
    </div>
  )
}
