import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { useKatalog } from '../context/DatenContext'
import type { SubKonfig } from '../data/typen'
import { bestandteile, ernaehrung, euro, naehrwerte, preise, schaerfe } from '../lib/berechnung'
import { kurzname } from '../lib/text'
import { SubVisual } from './illustration/SubVisual'
import { konfigTitel, useOeffnen } from './KonfigKarte'
import { DiaetBadges, Schaerfe } from './ui'

export function EmpfehlungsKarte({ titel, konfig, geschmack, begruendung, badge, zusatz }: { titel: string; konfig: SubKonfig; geschmack?: string; begruendung?: string[]; badge?: ReactNode; zusatz?: ReactNode }) {
  const kat = useKatalog()
  const oeffnen = useOeffnen()
  const p = preise(konfig, kat)
  const n = naehrwerte(konfig, kat, true)
  const d = ernaehrung(konfig, kat)
  const zutaten = bestandteile(konfig, kat)
    .filter((b) => b.imHauptprodukt && b.rolle !== 'extra' && !b.artikel.id.startsWith('zutat-'))
    .map((b) => kurzname(b.artikel.name))
  const extras = konfig.extraIds.map((id) => kurzname(kat.get(id)?.name ?? ''))
  return (
    <article className="karte einblenden flex flex-col overflow-hidden">
      <div className="bg-gradient-to-b from-gelb-100 to-white px-3 pt-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <span className="chip bg-gruen-600 text-white">{titel}</span>
          {badge}
        </div>
        <SubVisual konfig={konfig} kompakt className="mx-auto w-full max-w-xs" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4 pt-1">
        <h3 className="text-lg font-black leading-tight">{konfigTitel(konfig, kat)}</h3>
        <div className="flex flex-wrap items-center gap-2"><DiaetBadges {...d} /><Schaerfe wert={schaerfe(konfig, kat)} /></div>
        <p className="text-sm"><span className="font-bold">Zutaten:</span> {[...zutaten, ...extras.map((e) => `${e} (extra)`)].join(', ')}{konfig.toasten ? ', getoastet' : ''}</p>
        {geschmack && <p className="text-sm"><span className="font-bold">Geschmack:</span> {geschmack}</p>}
        <p className="text-sm">
          <span className="font-black text-gruen-700">ca. {euro(p.gesamt)}</span>
          <span className="text-stone-500"> · {n.vollstaendig ? '' : 'mind. '}{Math.round(n.summe.kcal)} kcal · {n.vollstaendig ? '' : 'mind. '}{Math.round(n.summe.eiweiss)} g Eiweiß</span>
          {!n.vollstaendig && <span className="block text-xs text-amber-700">Nährwerte unvollständig ({n.fehlend.slice(0, 2).join(', ')})</span>}
        </p>
        {begruendung && begruendung.length > 0 && (
          <div className="rounded-2xl bg-gruen-50 p-3 text-sm">
            <p className="font-bold text-gruen-800">Warum das zu dir passt</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-4">{begruendung.map((b) => <li key={b}>{b}</li>)}</ul>
          </div>
        )}
        {zusatz}
        <button type="button" className="btn-primaer mt-auto" onClick={() => oeffnen(konfig)}>Übernehmen & anpassen <ArrowRight className="h-4 w-4" /></button>
      </div>
    </article>
  )
}
