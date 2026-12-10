import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import { useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SubVisual } from '../../components/illustration/SubVisual'
import { PreisAnzeige } from '../../components/infos'
import { BestaetigenButton, Hinweis } from '../../components/ui'
import { useApp } from '../../context/AppContext'
import { useKatalog } from '../../context/DatenContext'
import { naehrwerte } from '../../lib/berechnung'
import { PFLICHT, SCHRITT_TITEL, ausgeblendeteSchritte, schritteFuer, schrittErledigt, type SchrittId } from '../../lib/schritte'
import { Bestelluebersicht } from './Bestelluebersicht'
import { Expertenansicht } from './Expertenansicht'
import { SchrittInhalt } from './SchrittInhalt'
import { SCHRITT_TEXTE } from './texte'

export default function Konfigurator() {
  const { konfig, modus, neueKonfig } = useApp()
  const kat = useKatalog()
  const [params, setParams] = useSearchParams()
  const schritte = useMemo(() => schritteFuer(konfig, ausgeblendeteSchritte((k) => kat.kategorieAktiv(k))), [konfig, kat])
  const aktuell = (params.get('schritt') as SchrittId | null) ?? 'produkt'
  const index = Math.max(0, schritte.indexOf(aktuell))
  const id = schritte[index]

  // Falls ein Schritt durch Produktwechsel wegfällt (z. B. Brot beim Salat), zum nächsten gültigen springen
  useEffect(() => {
    if (!schritte.includes(aktuell)) setParams({ schritt: schritte[Math.min(index, schritte.length - 1)] }, { replace: true })
  }, [schritte, aktuell, index, setParams])

  const geheZu = (s: SchrittId) => {
    setParams({ schritt: s })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  // erster offener Pflichtschritt vor dem Ziel
  const offenerPflicht = schritte.slice(0, index).find((s) => PFLICHT.includes(s) && !schrittErledigt(s, konfig))
  const weiterGesperrt = PFLICHT.includes(id) && !schrittErledigt(id, konfig)
  const kcal = naehrwerte(konfig, kat, true)

  if (modus === 'experte' && id !== 'uebersicht') {
    return <Expertenansicht onFertig={() => geheZu('uebersicht')} />
  }

  const texte = SCHRITT_TEXTE[id]
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0">
        {/* Fortschritt */}
        <nav aria-label="Bestellschritte" className="-mx-4 mb-4 overflow-x-auto px-4 pb-1">
          <ol className="flex min-w-max gap-1.5">
            {schritte.map((s, i) => {
              const fertig = schrittErledigt(s, konfig) && i < index
              return (
                <li key={s}>
                  <button type="button" onClick={() => geheZu(s)} aria-current={s === id ? 'step' : undefined}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${s === id ? 'bg-gruen-600 text-white' : fertig ? 'bg-gruen-100 text-gruen-800' : 'bg-white text-stone-500 ring-1 ring-stone-200'}`}>
                    {i + 1}. {SCHRITT_TITEL[s]}
                  </button>
                </li>
              )
            })}
          </ol>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-200">
            <div className="h-full rounded-full bg-gradient-to-r from-gruen-500 to-gelb-500 transition-all" style={{ width: `${((index + 1) / schritte.length) * 100}%` }} />
          </div>
        </nav>

        {id === 'uebersicht' ? (
          <Bestelluebersicht />
        ) : (
          <div key={id} className="einblenden">
            <p className="text-sm font-bold text-gruen-700">
              Schritt {index + 1} von {schritte.length}
              {schritte[index + 1] && <span className="font-semibold text-stone-500"> · danach: {SCHRITT_TITEL[schritte[index + 1]]}</span>}
              {!PFLICHT.includes(id) && <span className="font-semibold text-stone-500"> · darf leer bleiben</span>}
            </p>
            <h1 className="text-2xl font-black sm:text-3xl">{texte.frage}</h1>
            {modus === 'anfaenger' && (
              <div className="mt-2 space-y-2">
                <p className="text-stone-700">{texte.erklaerung}</p>
                {texte.tipp && <Hinweis art="tipp" titel="Tipp vom Sandwich-Coach">{texte.tipp}</Hinweis>}
              </div>
            )}
            {offenerPflicht && (
              <div className="mt-3">
                <Hinweis art="warnung">
                  Schritt „{SCHRITT_TITEL[offenerPflicht]}“ ist noch offen.{' '}
                  <button type="button" className="font-bold underline" onClick={() => geheZu(offenerPflicht)}>Jetzt auswählen</button>
                </Hinweis>
              </div>
            )}
            <div className="mt-5">
              <SchrittInhalt id={id} />
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="nicht-drucken sticky bottom-[68px] z-20 -mx-4 mt-6 flex items-center gap-2 border-t border-stone-900/5 bg-creme/95 px-4 py-3 backdrop-blur md:bottom-0">
          <button type="button" className="btn-sekundaer" disabled={index === 0} onClick={() => geheZu(schritte[index - 1])}>
            <ChevronLeft className="h-5 w-5" /> Zurück
          </button>
          <div className="flex-1 text-center lg:hidden">
            <PreisAnzeige konfig={konfig} kompakt />
          </div>
          <div className="hidden flex-1 lg:block" />
          {id !== 'uebersicht' ? (
            <button type="button" className="btn-primaer" disabled={weiterGesperrt} onClick={() => geheZu(schritte[index + 1])}>
              {weiterGesperrt ? 'Bitte auswählen' : index === schritte.length - 2 ? 'Zur Übersicht' : 'Weiter'} <ChevronRight className="h-5 w-5" />
            </button>
          ) : (
            <BestaetigenButton frage="Neu beginnen?" onBestaetigt={() => { neueKonfig(); geheZu('produkt') }}>
              <RotateCcw className="h-4 w-4" /> Neu
            </BestaetigenButton>
          )}
        </div>
      </div>

      {/* Live-Vorschau */}
      <aside className="order-first lg:order-none">
        <div className="karte sticky top-20 overflow-hidden">
          <div className="bg-gradient-to-b from-gruen-50 to-white p-3">
            <SubVisual konfig={konfig} className="mx-auto h-32 w-full max-w-sm sm:h-auto [@media(max-height:500px)]:!h-28" />
            <BisherGewaehlt />
          </div>
          <div className="hidden space-y-1 p-4 text-sm lg:block">
            <div className="flex items-baseline justify-between">
              <span className="font-bold">Geschätzter Preis</span>
              <span className="text-xl"><PreisAnzeige konfig={konfig} kompakt /></span>
            </div>
            <div className="flex items-baseline justify-between text-stone-600">
              <span>Kalorien (Hauptprodukt)</span>
              <span className="font-bold tabular-nums">{kcal.vollstaendig ? '' : 'mind. '}{Math.round(kcal.summe.kcal)} kcal</span>
            </div>
            {!kcal.vollstaendig && <p className="text-xs text-stone-500">„mind.“ = für einzelne Zutaten gibt es keinen offiziellen Wert, der echte Wert liegt also etwas höher.</p>}
            <p className="pt-1 text-xs text-stone-500">Richtwerte – tatsächliche Preise können je nach Filiale abweichen.</p>
          </div>
        </div>
      </aside>
    </div>
  )
}

/** Kurze Liste der bisherigen Auswahl unter der Vorschau */
function BisherGewaehlt() {
  const { konfig } = useApp()
  const kat = useKatalog()
  const n = (id: string | null) => kat.get(id)?.name.replace(/\s*\(.*\)/, '')
  const teile = [
    konfig.groesse ? `${konfig.groesse} cm` : null,
    n(konfig.brotId),
    n(konfig.hauptzutatId),
    ...konfig.kaeseIds.map(n),
    konfig.toasten === true ? 'getoastet' : null,
    konfig.gemueseIds.length ? `${konfig.gemueseIds.length}× Gemüse` : null,
    ...konfig.saucenIds.map(n),
  ].filter(Boolean)
  if (!teile.length) return <p className="mt-1 text-center text-xs text-stone-500">Noch leer – dein Sub entsteht hier Schicht für Schicht.</p>
  return <p className="mt-1 text-center text-xs text-stone-600"><span className="font-bold">Bisher:</span> {teile.join(' · ')}</p>
}
