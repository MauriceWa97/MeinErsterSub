import { useId, type JSX } from 'react'
import { useKatalog } from '../../context/DatenContext'
import type { Artikel, SubKonfig } from '../../data/typen'
import { brotBelag } from './nahaufnahme'
import { belagSchicht, sauceLinie } from './schichten'
import { dunkler, heller, mische, seeded } from './zufall'

interface Props {
  konfig: SubKonfig
  className?: string
  /** kleine Darstellung ohne Beschriftung */
  kompakt?: boolean
  /** für Screenreader ausblenden (Bild steht neben einem Namen) */
  dekorativ?: boolean
}

/**
 * Wiederverwendbare, selbst gezeichnete Illustration einer Zusammenstellung.
 * Die Schichten bauen sich je nach Auswahl dynamisch auf.
 */
export function SubVisual({ konfig, className = '', kompakt = false, dekorativ = false }: Props) {
  const kat = useKatalog()
  const art = konfig.produktart ?? 'sub'
  const label = kompakt ? null : (
    <text x="200" y="242" textAnchor="middle" fontSize="10" fill="#6b7280" fontFamily="system-ui">
      Beispielhafte Illustration – keine echte Produktabbildung
    </text>
  )
  let inhalt: JSX.Element
  if (art === 'wrap') inhalt = <WrapAnsicht konfig={konfig} />
  else if (art === 'salat') inhalt = <SalatAnsicht konfig={konfig} />
  else if (art === 'potato') inhalt = <PotatoAnsicht konfig={konfig} />
  else inhalt = <SubAnsicht konfig={konfig} lineal={!kompakt} />
  return (
    <svg viewBox={kompakt ? (art === 'sub' && konfig.groesse !== 30 ? '92 60 216 160' : '20 40 360 190') : '0 0 400 244'} className={className} {...(dekorativ ? { 'aria-hidden': true } : { role: 'img', 'aria-label': `Illustration deiner Zusammenstellung (${kat.get(konfig.hauptzutatId)?.name ?? 'noch leer'})` })}>
      <ellipse cx="200" cy="214" rx={art === 'sub' && konfig.groesse !== 30 ? 105 : 175} ry="9" fill="#000" opacity="0.07" />
      {inhalt}
      {label}
    </svg>
  )
}

function useBelaege(k: SubKonfig) {
  const kat = useKatalog()
  const get = (id: string | null | undefined) => kat.get(id)
  const haupt = get(k.hauptzutatId)
  const kaese = k.kaeseIds.map(get).filter(Boolean) as Artikel[]
  const gemuese = k.gemueseIds.map(get).filter(Boolean) as Artikel[]
  const saucen = k.saucenIds.map(get).filter(Boolean) as Artikel[]
  const extras = k.extraIds.map(get).filter((a): a is Artikel => Boolean(a?.naehrwerte && a.bild.motiv !== 'plus'))
  return { kat, haupt, kaese, gemuese, saucen, extras, brot: get(k.brotId) }
}

/** Reihenfolge der Gemüseschichten wie an der Theke: Salat zuerst */
const GEMUESE_ORDNUNG = ['salat', 'rucola', 'tomate', 'gurke', 'paprika', 'zwiebel', 'gewuerzgurke', 'jalapeno', 'olive', 'mais', 'karotte', 'roestzwiebel']

function SubAnsicht({ konfig, lineal }: { konfig: SubKonfig; lineal: boolean }) {
  const gid = useId().replace(/:/g, '')
  const { haupt, kaese, gemuese, saucen, extras, brot } = useBelaege(konfig)
  const lang = konfig.groesse === 30
  const x0 = lang ? 30 : 110
  const x1 = lang ? 370 : 290
  const brotFarbe = brot?.bild.farbe ?? '#EBCB95'
  const toast = konfig.toasten === true
  const krume = brot?.bild.farbe2 ?? heller(brotFarbe, 0.5)
  const els: JSX.Element[] = []
  let y = 205

  // untere Brothälfte
  els.push(
    <g key="unten" className="schicht">
      <path d={`M ${x0} ${y - 26} L ${x1} ${y - 26} Q ${x1 + 6} ${y - 4} ${x1 - 12} ${y} L ${x0 + 12} ${y} Q ${x0 - 6} ${y - 4} ${x0} ${y - 26} Z`}
        fill={`url(#${gid}-unten)`} stroke={dunkler(brotFarbe, 0.7)} strokeWidth={1.5} />
      <rect x={x0 + 2} y={y - 28} width={x1 - x0 - 4} height={6} rx={3} fill={heller(krume, 0.4)} />
      {[0.15, 0.35, 0.55, 0.75, 0.9].map((t) => <circle key={t} cx={x0 + (x1 - x0) * t} cy={y - 25} r={1} fill={dunkler(krume, 0.85)} />)}
    </g>,
  )
  y -= 27

  const stapel = (a: Artikel, key: string) => {
    const s = belagSchicht(a, x0, x1, y, key)
    if (s.hoehe) {
      els.push(s.el)
      y -= s.hoehe * 0.85
    }
  }
  if (haupt && haupt.bild.motiv !== 'leer') {
    stapel(haupt, 'haupt')
    if (konfig.extraIds.includes('extra-doppelt-fleisch') || haupt.id.includes('doelicious')) stapel(haupt, 'haupt2')
  }
  kaese.forEach((k, i) => stapel(k, 'kaese' + i))
  if (konfig.extraIds.includes('extra-kaese') && kaese[0]) stapel(kaese[0], 'kaese-extra')
  extras.forEach((e, i) => stapel(e, 'extra' + i))
  ;[...gemuese]
    .sort((a, b) => GEMUESE_ORDNUNG.indexOf(a.bild.motiv) - GEMUESE_ORDNUNG.indexOf(b.bild.motiv))
    .forEach((g) => stapel(g, g.id))
  saucen.forEach((s, i) => els.push(sauceLinie(s, x0, x1, y + 2, 'sauce' + s.id, i)))
  y -= saucen.length ? 4 : 0

  // obere Brothälfte (aufklappbare Kuppel)
  const oben = Math.min(y, 150)
  const r = seeded((brot?.id ?? 'x') + (lang ? 'l' : 'k'))
  const mitteX = (x0 + x1) / 2
  const punkte = brot ? brotBelag(brot.id, x0 + 6, x1 - 6, (px) => oben - 4 - Math.sin(((px - x0) / (x1 - x0)) * Math.PI) * 40, r, lang ? 60 : 30) : []
  els.push(
    <g key="oben" className="schicht">
      <path d={`M ${x0 - 2} ${oben} Q ${x0 - 4} ${oben - 44} ${(x0 + x1) / 2} ${oben - 46} Q ${x1 + 4} ${oben - 44} ${x1 + 2} ${oben} Z`}
        fill={`url(#${gid}-oben)`} stroke={dunkler(brotFarbe, 0.7)} strokeWidth={1.5} />
      <path d={`M ${x0 + 12} ${oben - 20} Q ${(x0 + x1) / 2} ${oben - 44} ${x1 - 12} ${oben - 20}`} fill="none" stroke={heller(brotFarbe, 0.45)} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
      {toast &&
        [0.25, 0.45, 0.65].map((t) => (
          <line key={t} x1={x0 + (x1 - x0) * t} y1={oben - 32} x2={x0 + (x1 - x0) * t + 26} y2={oben - 12} stroke={dunkler(brotFarbe, 0.6)} strokeWidth={3} strokeLinecap="round" opacity={0.55} />
        ))}
      {punkte}
      <rect x={x0} y={oben - 2} width={x1 - x0} height={4} rx={2} fill={heller(krume, 0.4)} />
    </g>,
  )
  const kruste = toast ? mische(brotFarbe, '#A0601F', 0.4) : brotFarbe
  els.unshift(
    <defs key="defs">
      <linearGradient id={`${gid}-oben`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={dunkler(kruste, toast ? 0.8 : 0.88)} />
        <stop offset="0.55" stopColor={kruste} />
        <stop offset="1" stopColor={heller(kruste, 0.2)} />
      </linearGradient>
      <linearGradient id={`${gid}-unten`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={heller(kruste, 0.15)} />
        <stop offset="1" stopColor={dunkler(kruste, 0.82)} />
      </linearGradient>
    </defs>,
  )
  if (lineal && (brot || haupt)) {
    els.push(
      <g key="lineal" fontFamily="system-ui" fontSize="10" fill="#6b7280">
        <path d={`M ${x0} 222 V 228 M ${x0} 225 H ${x1} M ${x1} 222 V 228`} stroke="#9ca3af" strokeWidth={1} fill="none" />
        <rect x={mitteX - 17} y={219} width={34} height={12} rx={6} fill="#FAF7F0" />
        <text x={mitteX} y={228.5} textAnchor="middle" fontWeight="700">{lang ? '30 cm' : '15 cm'}</text>
      </g>,
    )
  }
  if (!brot && !haupt) {
    return (
      <g opacity={0.35}>
        {els}
      </g>
    )
  }
  return <g>{els}</g>
}

function querschnittPunkte(belaege: Artikel[], cx: number, cy: number, rx: number, ry: number, seed: string) {
  const r = seeded(seed)
  const out: JSX.Element[] = []
  belaege.forEach((a, idx) => {
    const n = a.kategorie === 'hauptzutat' ? 14 : a.kategorie === 'sauce' ? 6 : 7
    for (let i = 0; i < n; i++) {
      const ang = r() * Math.PI * 2
      const dist = Math.sqrt(r()) * 0.85
      const x = cx + Math.cos(ang) * rx * dist
      const y = cy + Math.sin(ang) * ry * dist
      const gr = a.kategorie === 'hauptzutat' ? 7 : 4.5
      out.push(
        a.kategorie === 'sauce' ? (
          <path key={`${idx}-${i}`} d={`M ${x - 6} ${y} q 3 -4 6 0 q 3 4 6 0`} stroke={a.bild.farbe} strokeWidth={2.5} fill="none" strokeLinecap="round" />
        ) : (
          <ellipse key={`${idx}-${i}`} cx={x} cy={y} rx={gr} ry={gr * 0.7} fill={i % 2 ? a.bild.farbe : (a.bild.farbe2 ?? a.bild.farbe)} transform={`rotate(${r() * 180} ${x} ${y})`} />
        ),
      )
    }
  })
  return out
}

function WrapAnsicht({ konfig }: { konfig: SubKonfig }) {
  const { haupt, kaese, gemuese, saucen, extras } = useBelaege(konfig)
  const toast = konfig.toasten === true
  const t = toast ? '#E2BD7A' : '#F1D9A6'
  const belaege = [haupt, ...kaese, ...extras, ...gemuese, ...saucen].filter((a): a is Artikel => Boolean(a && a.bild.motiv !== 'leer'))
  return (
    <g>
      {/* hintere Hälfte */}
      <g transform="rotate(-8 230 140)">
        <rect x="150" y="96" width="210" height="84" rx="42" fill={t} stroke={dunkler('#E2BD7A', 0.75)} strokeWidth={1.5} />
        <path d="M 200 100 q 60 30 140 4" fill="none" stroke={dunkler('#E2BD7A', 0.8)} strokeWidth={1.5} opacity={0.6} />
      </g>
      {/* vordere Hälfte mit Querschnitt */}
      <g transform="rotate(8 150 160)">
        <rect x="40" y="118" width="180" height="84" rx="42" fill={t} stroke={dunkler('#E2BD7A', 0.75)} strokeWidth={1.5} />
        <ellipse cx="205" cy="160" rx="34" ry="42" fill={heller('#F1D9A6', 0.3)} stroke={dunkler('#E2BD7A', 0.7)} strokeWidth={3} />
        <ellipse cx="205" cy="160" rx="27" ry="34" fill="#FFF8E6" />
        {querschnittPunkte(belaege, 205, 160, 25, 32, 'wrap' + belaege.map((b) => b.id).join())}
        {toast && [80, 120, 160].map((x) => <line key={x} x1={x} y1={128} x2={x + 20} y2={192} stroke="#B98A45" strokeWidth={3} opacity={0.5} />)}
      </g>
    </g>
  )
}

function SalatAnsicht({ konfig }: { konfig: SubKonfig }) {
  const { haupt, kaese, gemuese, saucen, extras } = useBelaege(konfig)
  const r = seeded('salat' + konfig.gemueseIds.join())
  const belaege = [...gemuese.filter((g) => g.bild.motiv !== 'salat'), haupt, ...kaese, ...extras].filter((a): a is Artikel => Boolean(a && a.bild.motiv !== 'leer'))
  const blaetter: JSX.Element[] = []
  for (let i = 0; i < 26; i++) {
    const x = 90 + r() * 220
    const y = 112 + r() * 26
    blaetter.push(<path key={i} d={`M ${x} ${y} q 12 -22 26 -6 q -10 12 -26 6`} fill={i % 2 ? '#7CC243' : '#5A9E2F'} transform={`rotate(${r() * 60 - 30} ${x} ${y})`} />)
  }
  const stuecke: JSX.Element[] = []
  belaege.forEach((a, idx) => {
    const n = a.kategorie === 'hauptzutat' ? 9 : 6
    for (let i = 0; i < n; i++) {
      const x = 105 + r() * 190
      const y = 104 + r() * 30
      stuecke.push(<ellipse key={`${idx}-${i}`} cx={x} cy={y} rx={a.kategorie === 'hauptzutat' ? 10 : 6} ry={a.kategorie === 'hauptzutat' ? 6 : 4} fill={i % 2 ? a.bild.farbe : (a.bild.farbe2 ?? a.bild.farbe)} transform={`rotate(${r() * 180} ${x} ${y})`} />)
    }
  })
  return (
    <g>
      {blaetter}
      <g className="schicht">{stuecke}</g>
      {saucen.map((s, i) => (
        <path key={s.id} className="schicht" d={`M ${120 + i * 12} ${108 + i * 6} q 40 -14 80 0 t 80 0`} fill="none" stroke={s.bild.farbe} strokeWidth={4} strokeLinecap="round" />
      ))}
      <path d="M 60 130 Q 200 135 340 130 Q 330 205 200 208 Q 70 205 60 130 Z" fill="#FFFFFF" stroke="#D7DDD2" strokeWidth={2} />
      <path d="M 70 140 Q 200 146 330 140" fill="none" stroke="#00843D" strokeWidth={5} opacity={0.85} />
      <path d="M 78 152 Q 200 158 322 152" fill="none" stroke="#F4C300" strokeWidth={3} opacity={0.85} />
    </g>
  )
}

function PotatoAnsicht({ konfig }: { konfig: SubKonfig }) {
  const { haupt, kaese, gemuese, saucen } = useBelaege(konfig)
  const belaege = [haupt, ...kaese, ...gemuese].filter((a): a is Artikel => Boolean(a && a.bild.motiv !== 'leer'))
  return (
    <g>
      <ellipse cx="200" cy="165" rx="140" ry="44" fill="#B98552" stroke="#7A5230" strokeWidth={2} />
      <ellipse cx="200" cy="150" rx="118" ry="30" fill="#F5E6C4" />
      <g className="schicht">{querschnittPunkte(belaege, 200, 142, 104, 22, 'potato' + belaege.map((b) => b.id).join())}</g>
      {saucen.map((s, i) => (
        <path key={s.id} className="schicht" d={`M ${110 + i * 10} ${140 + i * 6} q 30 -12 60 0 t 60 0 t 60 0`} fill="none" stroke={s.bild.farbe} strokeWidth={4} strokeLinecap="round" />
      ))}
    </g>
  )
}
