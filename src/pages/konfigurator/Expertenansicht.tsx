import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { SubVisual } from '../../components/illustration/SubVisual'
import { PreisAnzeige } from '../../components/infos'
import { useApp } from '../../context/AppContext'
import { useKatalog } from '../../context/DatenContext'
import { PRODUKTART_LABEL, type Artikel, type Produktart, type SubKonfig } from '../../data/typen'
import { euro, istVollstaendig, naehrwerte } from '../../lib/berechnung'
import { pruefeArtikel } from '../../lib/filter'
import { kurzname } from '../../lib/text'

type Liste = 'kaeseIds' | 'gemueseIds' | 'saucenIds' | 'gewuerzIds' | 'extraIds' | 'snackIds' | 'getraenkIds'

function Pille({ aktiv, onClick, children, warn }: { aktiv: boolean; onClick: () => void; children: ReactNode; warn?: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={aktiv} title={warn}
      className={`rounded-full px-3 py-1.5 text-sm font-bold ring-1 transition ${aktiv ? 'bg-gruen-600 text-white ring-gruen-600' : 'bg-white text-stone-700 ring-stone-200 hover:ring-gruen-400'} ${warn ? 'border-b-2 border-amber-400' : ''}`}>
      {children}
      {warn && <span className="ml-1 text-amber-500" aria-label={warn}>⚠</span>}
    </button>
  )
}

function Zeile({ titel, children }: { titel: string; children: ReactNode }) {
  return (
    <div className="grid gap-2 border-b border-stone-100 py-3 sm:grid-cols-[120px_1fr]">
      <h3 className="text-sm font-black uppercase tracking-wider text-gruen-700">{titel}</h3>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  )
}

export function Expertenansicht({ onFertig }: { onFertig: () => void }) {
  const { konfig, setKonfig, einschraenkungen } = useApp()
  const kat = useKatalog()
  const warn = (a: Artikel) => {
    const p = pruefeArtikel(a, einschraenkungen)
    return [...p.gruende, ...p.warnungen].join(', ') || undefined
  }
  const toggle = (feld: Liste, id: string, max?: number) =>
    setKonfig((k) => {
      const l = k[feld]
      if (l.includes(id)) return { ...k, [feld]: l.filter((x) => x !== id) }
      if (max && l.length >= max) return { ...k, [feld]: [...l.slice(1), id] }
      return { ...k, [feld]: [...l, id] }
    })
  const setArt = (p: Produktart) =>
    setKonfig((k) => ({
      ...k,
      produktart: p,
      signatureId: null,
      groesse: p === 'sub' ? (k.groesse ?? 15) : null,
      brotId: p === 'sub' ? (k.brotId === 'brot-wrap' ? null : k.brotId) : p === 'wrap' ? 'brot-wrap' : null,
      toasten: p === 'salat' || p === 'potato' ? null : k.toasten,
      saucenIds: p === 'potato' ? k.saucenIds.slice(0, 2) : k.saucenIds,
    }))
  const pillen = (liste: Artikel[], feld: Liste, max?: number) =>
    liste.map((a) => (
      <Pille key={a.id} aktiv={konfig[feld].includes(a.id)} onClick={() => toggle(feld, a.id, max)} warn={warn(a)}>
        {kurzname(a.name)}
      </Pille>
    ))
  const n = naehrwerte(konfig, kat, true)
  const m = kat.daten.menue

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="karte min-w-0 p-4">
        <h1 className="mb-1 text-2xl font-black">Schnell-Konfigurator</h1>
        <p className="mb-2 text-sm text-stone-500">Expertenmodus: alles auf einer Seite. Wechsel jederzeit oben zum Anfängermodus – deine Auswahl bleibt erhalten.</p>
        <Zeile titel="Produkt">
          {(Object.keys(PRODUKTART_LABEL) as Produktart[]).map((p) => (
            <Pille key={p} aktiv={konfig.produktart === p} onClick={() => setArt(p)}>{PRODUKTART_LABEL[p]}</Pille>
          ))}
        </Zeile>
        {konfig.produktart === 'sub' && (
          <>
            <Zeile titel="Größe">
              {([15, 30] as const).map((g) => <Pille key={g} aktiv={konfig.groesse === g} onClick={() => setKonfig((k) => ({ ...k, groesse: g }))}>{g} cm</Pille>)}
            </Zeile>
            <Zeile titel="Brot">
              {kat.liste('brot').filter((b) => b.id !== 'brot-wrap').map((b) => (
                <Pille key={b.id} aktiv={konfig.brotId === b.id} onClick={() => setKonfig((k) => ({ ...k, brotId: b.id }))} warn={warn(b)}>{kurzname(b.name)}</Pille>
              ))}
            </Zeile>
          </>
        )}
        <Zeile titel="Hauptzutat">
          {kat.liste('hauptzutat').filter((h) => !konfig.produktart || h.produktarten?.includes(konfig.produktart)).map((h) => (
            <Pille key={h.id} aktiv={konfig.hauptzutatId === h.id} warn={warn(h)}
              onClick={() => setKonfig((k): SubKonfig => ({ ...k, hauptzutatId: h.id, signatureId: null }))}>
              {kurzname(h.name)}
            </Pille>
          ))}
        </Zeile>
        <Zeile titel="Käse">
          <Pille aktiv={konfig.kaeseIds.length === 0} onClick={() => setKonfig((k) => ({ ...k, kaeseIds: [], extraIds: k.extraIds.filter((x) => x !== 'extra-kaese') }))}>ohne</Pille>
          {pillen(kat.liste('kaese').filter((k) => k.id !== 'kaese-gouda' || konfig.produktart === 'potato'), 'kaeseIds', 2)}
        </Zeile>
        {(konfig.produktart === 'sub' || konfig.produktart === 'wrap') && (
          <Zeile titel="Toasten">
            <Pille aktiv={konfig.toasten === true} onClick={() => setKonfig((k) => ({ ...k, toasten: true }))}>getoastet</Pille>
            <Pille aktiv={konfig.toasten === false} onClick={() => setKonfig((k) => ({ ...k, toasten: false }))}>kalt</Pille>
          </Zeile>
        )}
        <Zeile titel="Gemüse">{pillen(kat.liste('gemuese'), 'gemueseIds')}</Zeile>
        <Zeile titel="Soßen">{pillen(kat.liste('sauce'), 'saucenIds', konfig.produktart === 'potato' ? 2 : undefined)}</Zeile>
        <Zeile titel="Gewürze">{pillen(kat.liste('gewuerz'), 'gewuerzIds')}</Zeile>
        <Zeile titel="Extras">
          {kat.liste('extra').filter((e) => !(e.id === 'extra-kaese' && konfig.kaeseIds.length !== 1)).map((e) => (
            <Pille key={e.id} aktiv={konfig.extraIds.includes(e.id)} onClick={() => toggle('extraIds', e.id)} warn={warn(e)}>
              {kurzname(e.name)} <span className="opacity-70">+{euro(konfig.groesse === 30 ? e.aufpreis?.p30 ?? null : e.aufpreis?.p15 ?? null)}</span>
            </Pille>
          ))}
        </Zeile>
        <Zeile titel="Snacks">{pillen([...kat.liste('cookie'), ...kat.liste('snack')], 'snackIds')}</Zeile>
        <Zeile titel="Getränke">{pillen(kat.liste('getraenk'), 'getraenkIds')}</Zeile>
        <Zeile titel="Menü">
          <Pille aktiv={!konfig.menue} onClick={() => setKonfig((k) => ({ ...k, menue: false }))}>einzeln</Pille>
          <Pille aktiv={konfig.menue} onClick={() => setKonfig((k) => ({ ...k, menue: true, menueGetraenkId: k.menueGetraenkId ?? m.getraenke[0], menueBeilageId: k.menueBeilageId ?? m.beilagen[0] }))}>als Menü</Pille>
          {konfig.menue && (
            <div className="flex w-full flex-wrap gap-2 pt-1">
              <select className="eingabe max-w-xs" aria-label="Menü-Getränk" value={konfig.menueGetraenkId ?? ''} onChange={(e) => setKonfig((k) => ({ ...k, menueGetraenkId: e.target.value }))}>
                {m.getraenke.map((id) => <option key={id} value={id}>{kat.get(id)?.name}</option>)}
              </select>
              <select className="eingabe max-w-xs" aria-label="Menü-Beilage" value={konfig.menueBeilageId ?? ''} onChange={(e) => setKonfig((k) => ({ ...k, menueBeilageId: e.target.value }))}>
                {m.beilagen.map((id) => <option key={id} value={id}>{kat.get(id)?.name}</option>)}
              </select>
            </div>
          )}
        </Zeile>
        <div className="pt-4">
          <button type="button" className="btn-primaer w-full sm:w-auto" disabled={!istVollstaendig(konfig)} onClick={onFertig}>
            Zur Bestellübersicht <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
      <aside className="order-first lg:order-none">
        <div className="karte sticky top-20 p-3">
          <SubVisual konfig={konfig} className="w-full [@media(max-height:500px)]:!h-28" />
          <div className="mt-2 flex items-baseline justify-between px-1 text-sm">
            <span className="text-xl"><PreisAnzeige konfig={konfig} kompakt /></span>
            <span className="font-bold text-stone-600">{n.vollstaendig ? '' : 'mind. '}{Math.round(n.summe.kcal)} kcal</span>
          </div>
        </div>
      </aside>
    </div>
  )
}
