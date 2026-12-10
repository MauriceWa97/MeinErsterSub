import { forwardRef } from 'react'
import { useKatalog } from '../context/DatenContext'
import type { SubKonfig } from '../data/typen'
import { euro, labelGroesse, naehrwerte, preise } from '../lib/berechnung'
import { bestellsatz } from '../lib/bestellsatz'
import { kurzname } from '../lib/text'
import { SubVisual } from './illustration/SubVisual'
import { Logo } from './ui'

/** Optisch aufbereiteter Bestellzettel – gut auf dem Smartphone vorzeigbar, exportierbar als PNG/PDF. */
export const Bestellzettel = forwardRef<HTMLDivElement, { konfig: SubKonfig; name?: string }>(function Bestellzettel({ konfig, name }, ref) {
  const kat = useKatalog()
  const n = (id: string | null | undefined) => (id ? kurzname(kat.get(id)?.name ?? '') : '')
  const liste = (ids: string[]) => (ids.length ? ids.map(n).join(', ') : '—')
  const p = preise(konfig, kat)
  const nw = naehrwerte(konfig, kat)
  const zeilen: [string, string][] = [
    ['Produkt', labelGroesse(konfig)],
    ...(konfig.produktart === 'sub' ? ([['Brot', n(konfig.brotId)]] as [string, string][]) : []),
    ['Hauptzutat', n(konfig.hauptzutatId) + (konfig.signatureId ? ` (Signature: ${n(konfig.signatureId)})` : '')],
    ['Käse', konfig.kaeseIds.length ? liste(konfig.kaeseIds) : 'ohne'],
    ...(konfig.produktart === 'sub' || konfig.produktart === 'wrap'
      ? ([['Toasten', konfig.toasten === null ? '—' : konfig.toasten ? 'ja, getoastet' : 'nein']] as [string, string][])
      : []),
    ['Gemüse', liste(konfig.gemueseIds)],
    ['Soßen', liste(konfig.saucenIds)],
    ['Gewürze', liste(konfig.gewuerzIds)],
    ['Extras', liste(konfig.extraIds)],
    ['Snacks', liste(konfig.snackIds)],
    ['Getränke', liste(konfig.getraenkIds)],
    ['Menü', konfig.menue ? `ja – ${n(konfig.menueGetraenkId)} + ${n(konfig.menueBeilageId)}` : 'nein, einzeln'],
  ]
  return (
    <div ref={ref} className="mx-auto w-full max-w-md overflow-hidden rounded-[28px] bg-white text-stone-800 shadow-xl ring-1 ring-stone-900/10">
      <div className="flex items-center justify-between bg-gruen-600 px-5 py-3 text-white">
        <span className="[&_*]:!text-white"><Logo klein /></span>
        <span className="rounded-full bg-gelb-500 px-3 py-1 text-xs font-black text-gruen-900">Bestellzettel</span>
      </div>
      <div className="bg-gradient-to-b from-gruen-50 to-white px-4 pt-2">
        <SubVisual konfig={konfig} className="mx-auto w-full" />
      </div>
      <div className="px-5 pb-5">
        {name && <p className="text-center text-sm font-bold text-stone-500">für {name}</p>}
        <dl className="mt-2 divide-y divide-dashed divide-stone-200 text-sm">
          {zeilen.map(([k, v]) => (
            <div key={k} className="flex gap-3 py-1.5">
              <dt className="w-24 shrink-0 font-bold text-stone-500">{k}</dt>
              <dd className="min-w-0 flex-1 font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-3 rounded-2xl bg-gelb-100 p-3">
          <p className="text-xs font-black uppercase tracking-wider text-gruen-800">So bestellst du</p>
          <p className="mt-1 text-[15px] font-semibold leading-snug">„{bestellsatz(konfig, kat)}“</p>
        </div>
        <div className="mt-3 flex items-end justify-between">
          <div className="text-xs text-stone-500">
            {nw.vollstaendig ? `${Math.round(nw.summe.kcal)} kcal` : `mind. ${Math.round(nw.summe.kcal)} kcal (unvollständig)`}
          </div>
          <div className="text-right">
            <div className="text-xs font-bold text-stone-500">Geschätzter Gesamtpreis</div>
            <div className="text-2xl font-black text-gruen-700">{euro(p.gesamt)}</div>
          </div>
        </div>
        <p className="mt-3 text-[10px] leading-tight text-stone-400">
          Inoffizieller Bestelltrainer „Mein erster Sub“ – keine Verbindung zu Subway. Preise sind Richtwerte und können je nach Filiale abweichen. Abbildung ist eine Illustration.
        </p>
      </div>
    </div>
  )
})
