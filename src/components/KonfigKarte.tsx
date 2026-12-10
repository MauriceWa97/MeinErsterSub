import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { useKatalog } from '../context/DatenContext'
import type { SubKonfig } from '../data/typen'
import { euro, labelGroesse, naehrwerte, preise } from '../lib/berechnung'
import type { Katalog } from '../lib/katalog'
import { kurzname } from '../lib/text'
import { SubVisual } from './illustration/SubVisual'

export function konfigTitel(k: SubKonfig, kat: Katalog): string {
  const sig = kat.get(k.signatureId)
  const h = kat.get(k.hauptzutatId)
  return `${sig ? sig.name : h ? kurzname(h.name).replace(' / Pulled Chicken Breast', '') : 'Unvollständig'} · ${labelGroesse(k)}`
}

export function konfigZutaten(k: SubKonfig, kat: Katalog): string {
  const n = (id: string | null) => (id ? kurzname(kat.get(id)?.name ?? '') : '')
  return [n(k.brotId), ...k.kaeseIds.map(n), ...k.gemueseIds.map(n), ...k.saucenIds.map(n), ...k.extraIds.map(n)].filter(Boolean).join(', ')
}

/** Öffnet eine Zusammenstellung im Konfigurator */
export function useOeffnen() {
  const { setKonfig, setHerkunft } = useApp()
  const nav = useNavigate()
  return (k: SubKonfig, opts?: { favoritId?: number; schritt?: string }) => {
    setKonfig({ ...k })
    setHerkunft(opts?.favoritId ? { favoritId: opts.favoritId } : null)
    nav(`/konfigurator?schritt=${opts?.schritt ?? 'uebersicht'}`)
  }
}

export function KonfigKarte({ konfig, oben, aktionen, children }: { konfig: SubKonfig; oben?: ReactNode; aktionen?: ReactNode; children?: ReactNode }) {
  const kat = useKatalog()
  const p = preise(konfig, kat)
  const n = naehrwerte(konfig, kat)
  return (
    <article className="karte flex flex-col overflow-hidden">
      <div className="bg-gradient-to-b from-gruen-50 to-white px-3 pt-2">
        <SubVisual konfig={konfig} kompakt className="mx-auto w-full max-w-xs" />
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4 pt-1">
        {oben}
        <h3 className="font-black leading-tight">{konfigTitel(konfig, kat)}</h3>
        <p className="line-clamp-2 text-sm text-stone-600">{konfigZutaten(konfig, kat) || '—'}</p>
        <p className="text-sm">
          <span className="font-black text-gruen-700">ca. {euro(p.gesamt)}</span>
          <span className="text-stone-500"> · {n.vollstaendig ? '' : 'mind. '}{Math.round(n.summe.kcal)} kcal</span>
        </p>
        {children}
        {aktionen && <div className="mt-auto flex flex-wrap gap-2 pt-3">{aktionen}</div>}
      </div>
    </article>
  )
}
