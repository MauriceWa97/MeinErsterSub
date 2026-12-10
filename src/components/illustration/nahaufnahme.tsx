import type { JSX } from 'react'
import type { Artikel } from '../../data/typen'
import { dunkler, heller, seeded } from './zufall'

/**
 * Detailliertere Einzel-Illustrationen (v1.1) für Brot, Hauptzutaten/Beläge und Soßen.
 * Wiederverwendbare Bausteine: Glanzlicht, Schatten, Streifen, Scheiben, Nuggets.
 * Alle Motive sind eigene, vereinfachte Zeichnungen – keine Produktfotos.
 */

type R = () => number

/** Weiches Glanzlicht – macht Oberflächen „saftig“. */
export function Glanz({ d, deckkraft = 0.35 }: { d: string; deckkraft?: number }) {
  return <path d={d} fill="#FFFFFF" opacity={deckkraft} />
}

/** Bodenschatten unter einem Motiv */
export const Schatten = ({ cx = 60, cy = 100, rx = 46, ry = 6 }: { cx?: number; cy?: number; rx?: number; ry?: number }) => <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#000" opacity={0.1} />

/** Gegrillter Fleisch-/Hähnchenstreifen (Draufsicht) */
export function stueckStreifen(x: number, y: number, len: number, b: number, rot: number, f: string, f2: string, key: string | number, r: R) {
  return (
    <g key={key} transform={`rotate(${rot} ${x + len / 2} ${y + b / 2})`}>
      <rect x={x} y={y + 1.2} width={len} height={b} rx={b / 2} fill={dunkler(f, 0.6)} opacity={0.35} />
      <rect x={x} y={y} width={len} height={b} rx={b / 2} fill={f} />
      {[0.22, 0.48, 0.74].map((t) => (
        <path key={t} d={`M ${x + len * t} ${y + 1.5} l ${b * 0.5} ${b - 3}`} stroke={f2} strokeWidth={b * 0.22} strokeLinecap="round" opacity={0.75 + r() * 0.2} />
      ))}
      <path d={`M ${x + b * 0.6} ${y + b * 0.3} H ${x + len - b * 0.6}`} stroke="#FFFFFF" strokeWidth={b * 0.16} strokeLinecap="round" opacity={0.35} />
    </g>
  )
}

/** Wurst- oder Schinkenscheibe (Draufsicht) */
export function stueckScheibe(cx: number, cy: number, rad: number, f: string, f2: string, art: 'salami' | 'schinken', key: string | number, r: R) {
  const flecken: JSX.Element[] = []
  if (art === 'salami') for (let i = 0; i < 9; i++) {
    const w = r() * Math.PI * 2
    const d = Math.sqrt(r()) * rad * 0.75
    flecken.push(<ellipse key={i} cx={cx + Math.cos(w) * d} cy={cy + Math.sin(w) * d} rx={rad * 0.11} ry={rad * 0.08} fill={f2} opacity={0.9} />)
  }
  return (
    <g key={key}>
      <circle cx={cx} cy={cy + 1.5} r={rad} fill="#000" opacity={0.12} />
      <circle cx={cx} cy={cy} r={rad} fill={f} stroke={art === 'schinken' ? f2 : dunkler(f, 0.7)} strokeWidth={art === 'schinken' ? rad * 0.16 : 1.2} />
      {art === 'schinken' && <path d={`M ${cx - rad * 0.5} ${cy - rad * 0.1} q ${rad * 0.5} ${-rad * 0.35} ${rad} 0`} fill="none" stroke={heller(f, 0.35)} strokeWidth={rad * 0.1} strokeLinecap="round" />}
      {flecken}
      <Glanz d={`M ${cx - rad * 0.6} ${cy - rad * 0.35} q ${rad * 0.4} ${-rad * 0.45} ${rad * 0.9} ${-rad * 0.35} q ${-rad * 0.5} ${rad * 0.05} ${-rad * 0.9} ${rad * 0.35} Z`} deckkraft={0.3} />
    </g>
  )
}

/** Panierter Nugget / Bite */
export function stueckNugget(cx: number, cy: number, rx: number, ry: number, f: string, f2: string, key: string | number, r: R) {
  const kruste: JSX.Element[] = []
  for (let i = 0; i < 7; i++) kruste.push(<circle key={i} cx={cx - rx * 0.7 + r() * rx * 1.4} cy={cy - ry * 0.6 + r() * ry * 1.2} r={0.9 + r() * 0.9} fill={f2} opacity={0.7} />)
  return (
    <g key={key}>
      <ellipse cx={cx} cy={cy + 1.5} rx={rx} ry={ry} fill="#000" opacity={0.12} />
      <path d={`M ${cx - rx} ${cy} q ${-1} ${-ry} ${rx * 0.6} ${-ry} q ${rx * 1.5} ${-1} ${rx * 1.4} ${ry * 0.8} q ${-0.2} ${ry * 1.1} ${-rx} ${ry * 1.15} q ${-rx * 1.1} ${0} ${-rx * 1.0} ${-ry * 0.95} Z`} fill={f} stroke={dunkler(f, 0.8)} strokeWidth={0.8} />
      {kruste}
      <Glanz d={`M ${cx - rx * 0.5} ${cy - ry * 0.4} q ${rx * 0.4} ${-ry * 0.5} ${rx * 0.9} ${-ry * 0.3}`} deckkraft={0.4} />
    </g>
  )
}

/** Gezupftes Hähnchen (Pulled) */
export function stueckGezupft(cx: number, cy: number, f: string, f2: string, key: string | number, r: R) {
  const fasern: JSX.Element[] = []
  for (let i = 0; i < 5; i++) {
    const y = cy - 6 + i * 3
    fasern.push(<path key={i} d={`M ${cx - 12 + r() * 3} ${y} q 6 ${-2 - r() * 2} 12 0 t 12 0`} fill="none" stroke={i % 2 ? f : f2} strokeWidth={3.4} strokeLinecap="round" />)
  }
  return <g key={key}>{fasern}</g>
}

/** Rinder-/Gyros-Streifen (gewellt) */
export function stueckWelle(x: number, y: number, len: number, f: string, f2: string, key: string | number, r: R) {
  let d = `M ${x} ${y}`
  for (let i = 0; i < len; i += 8) d += ` q 4 ${-4 - r() * 3} 8 0`
  return (
    <g key={key}>
      <path d={d} fill="none" stroke={dunkler(f, 0.7)} strokeWidth={6} strokeLinecap="round" opacity={0.35} transform="translate(0 1.5)" />
      <path d={d} fill="none" stroke={f} strokeWidth={5.5} strokeLinecap="round" />
      <path d={d} fill="none" stroke={f2} strokeWidth={1.4} strokeLinecap="round" opacity={0.7} transform="translate(0 -1.2)" />
    </g>
  )
}

/** Teller-Draufsicht für Hauptzutaten und Beläge */
export function BelagTeller({ a }: { a: Artikel }) {
  const f = a.bild.farbe
  const f2 = a.bild.farbe2 ?? heller(f, 0.35)
  const r = seeded(a.id + 'teller')
  const teile: JSX.Element[] = []
  switch (a.bild.motiv) {
    case 'streifen': {
      const beef = a.id.includes('philly')
      for (let i = 0; i < 7; i++) {
        const x = 22 + (i % 3) * 22 + r() * 6
        const y = 40 + Math.floor(i / 3) * 14 + r() * 4
        teile.push(beef ? stueckWelle(x - 4, y + 6, 40, f, heller(f, 0.3), i, r) : stueckStreifen(x, y, 34, 11, -25 + r() * 50, f, f2, i, r))
      }
      if (beef) for (let i = 0; i < 6; i++) teile.push(<path key={'p' + i} d={`M ${34 + r() * 50} ${44 + r() * 30} q 5 -5 10 0`} fill="none" stroke={f2} strokeWidth={3} strokeLinecap="round" />)
      if (a.id.includes('teriyaki')) teile.push(<g key="sesam">{[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={34 + r() * 52} cy={46 + r() * 28} rx={1.6} ry={1} fill="#FFF3D6" />)}</g>)
      break
    }
    case 'scheiben': {
      const art = a.id.includes('ham') ? 'schinken' : 'salami'
      if (a.id.includes('bmt')) {
        // B.M.T.: Salami, Peperoni und Schinken gemischt
        const pos = [[38, 52, 'salami', '#B23A3A', '#F0A8A8'], [62, 46, 'schinken', '#E59AA0', '#F7C9CC'], [84, 56, 'salami', '#C2402E', '#F0A08A'], [50, 72, 'schinken', '#E59AA0', '#F7C9CC'], [76, 76, 'salami', '#B23A3A', '#F0A8A8']] as const
        pos.forEach(([x, y, t, c1, c2], i) => teile.push(stueckScheibe(x, y, 15, c1, c2, t, i, r)))
      } else {
        ;[[40, 50], [66, 46], [86, 60], [50, 72], [74, 76]].forEach(([x, y], i) => teile.push(stueckScheibe(x, y, art === 'schinken' ? 17 : 15, f, f2, art, i, r)))
      }
      break
    }
    case 'bites':
      ;[[40, 52], [64, 46], [86, 56], [50, 72], [76, 74]].forEach(([x, y], i) => teile.push(stueckNugget(x, y, 12, 9, f, f2, i, r)))
      break
    case 'stuecke':
      ;[[46, 52], [72, 48], [56, 68], [80, 70], [38, 70]].forEach(([x, y], i) => teile.push(stueckGezupft(x, y, f, f2, i, r)))
      if (a.id.includes('gouda')) teile.push(<path key="k" d="M 34 60 q 26 -10 54 4 q -4 10 -24 8 q -20 -2 -30 -12 Z" fill={f2} opacity={0.85} />)
      break
    case 'doener':
      for (let i = 0; i < 6; i++) teile.push(stueckWelle(26 + r() * 10, 44 + i * 6, 56 + r() * 10, i % 2 ? f : dunkler(f, 0.9), f2, i, r))
      break
    case 'patty':
      teile.push(
        <g key="p">
          <ellipse cx="60" cy="64" rx="38" ry="22" fill="#000" opacity="0.12" />
          <ellipse cx="60" cy="61" rx="38" ry="22" fill={f} stroke={dunkler(f, 0.7)} strokeWidth={1.2} />
          {[-16, -4, 8, 20].map((dx) => <path key={dx} d={`M ${60 + dx - 8} ${46} l 14 30`} stroke={dunkler(f, 0.6)} strokeWidth={3} strokeLinecap="round" opacity={0.7} />)}
          {a.id.includes('bbq') && <path d="M 30 58 q 30 -16 60 0 q -4 8 -30 8 q -24 0 -30 -8 Z" fill="#5A1E0F" opacity={0.55} />}
          {a.id.includes('vegan') && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={40 + r() * 40} cy={52 + r() * 18} r={1.8} fill={f2} />)}
          <Glanz d="M 34 54 q 20 -14 50 -6 q -26 -2 -50 6 Z" deckkraft={0.3} />
        </g>,
      )
      break
    case 'chili':
      teile.push(<path key="b" d="M 26 70 q 6 -26 34 -26 q 30 0 34 26 q -34 10 -68 0 Z" fill={f} />)
      for (let i = 0; i < 28; i++) teile.push(<circle key={i} cx={32 + r() * 56} cy={52 + r() * 18} r={1.6 + r() * 1.6} fill={i % 4 === 0 ? '#5B1A10' : i % 4 === 1 ? '#D9A441' : f2} />)
      teile.push(<Glanz key="g" d="M 40 52 q 18 -8 38 0 q -18 -3 -38 0 Z" deckkraft={0.3} />)
      break
    case 'creme':
      teile.push(<path key="m" d="M 28 72 q 2 -26 32 -28 q 32 2 32 28 q -32 8 -64 0 Z" fill={f} stroke={f2} strokeWidth={1.2} />)
      for (let i = 0; i < 14; i++) teile.push(<path key={i} d={`M ${36 + r() * 46} ${54 + r() * 16} q 3 -2 6 0`} fill="none" stroke={f2} strokeWidth={1.6} strokeLinecap="round" />)
      teile.push(<Glanz key="g" d="M 40 54 q 14 -8 30 -4 q -16 0 -30 4 Z" deckkraft={0.5} />)
      break
    case 'bacon':
      for (let i = 0; i < 3; i++) {
        const y = 46 + i * 12
        teile.push(
          <g key={i}>
            <path d={`M 24 ${y} q 12 -8 24 0 t 24 0 t 24 0`} fill="none" stroke={f} strokeWidth={9} strokeLinecap="round" />
            <path d={`M 24 ${y} q 12 -8 24 0 t 24 0 t 24 0`} fill="none" stroke={f2} strokeWidth={2.4} strokeLinecap="round" />
          </g>,
        )
      }
      break
    default:
      return null
  }
  return (
    <g>
      <Schatten cy={96} rx={48} ry={7} />
      <g transform="translate(60 64) scale(1.12) translate(-60 -64)">
        <ellipse cx="60" cy="64" rx="50" ry="32" fill="#FFFFFF" stroke="#E4DED2" strokeWidth={1.5} />
        <ellipse cx="60" cy="64" rx="40" ry="24" fill="none" stroke="#EFEAE0" strokeWidth={1.2} />
        {teile}
      </g>
    </g>
  )
}

/** Belag für Brot (je Sorte erkennbar) */
export function brotBelag(id: string, x0: number, x1: number, yOben: (x: number) => number, r: R, n = 26) {
  const out: JSX.Element[] = []
  for (let i = 0; i < n; i++) {
    const x = x0 + 6 + r() * (x1 - x0 - 12)
    const y = yOben(x) + 3 + r() * 9
    const w = r() * 180
    if (id.includes('sesam')) out.push(<ellipse key={i} cx={x} cy={y} rx={2.2} ry={1.2} fill="#FFF6DC" stroke="#E8D3A2" strokeWidth={0.3} transform={`rotate(${w} ${x} ${y})`} />)
    else if (id.includes('cheese')) out.push(i % 3 ? <path key={i} d={`M ${x} ${y} q 3 -3 7 -1 q 2 3 -2 5 q -4 1 -5 -4 Z`} fill="#F4B63A" opacity={0.9} /> : <ellipse key={i} cx={x} cy={y} rx={1.6} ry={0.8} fill="#4E7A3A" transform={`rotate(${w} ${x} ${y})`} />)
    else if (id.includes('honey')) out.push(<ellipse key={i} cx={x} cy={y} rx={3.4} ry={1.8} fill="#F3E3BE" stroke="#D8BD86" strokeWidth={0.4} transform={`rotate(${w} ${x} ${y})`} />)
    else if (id.includes('vollkorn')) out.push(<ellipse key={i} cx={x} cy={y} rx={1.8} ry={1.1} fill={i % 3 === 0 ? '#3E2410' : i % 3 === 1 ? '#D9B68A' : '#6B8E3A'} transform={`rotate(${w} ${x} ${y})`} />)
    else if (id.includes('zwiebel')) out.push(i % 2 ? <ellipse key={i} cx={x} cy={y} rx={1.8} ry={0.9} fill="#6E8F45" transform={`rotate(${w} ${x} ${y})`} /> : <path key={i} d={`M ${x} ${y} q 2 -3 5 0`} fill="none" stroke="#8C5A22" strokeWidth={1.4} strokeLinecap="round" />)
  }
  return out
}

/** Brot: Laib mit Kruste, Anschnitt mit Krume und sortentypischem Belag */
export function BrotBild({ a, gid }: { a: Artikel; gid: string }) {
  const f = a.bild.farbe
  const krume = a.id.includes('vollkorn') || a.id.includes('honey') ? '#E3C89A' : '#F7E9CB'
  const r = seeded(a.id)
  const kurz = a.id.includes('glutenfrei')
  const x0 = kurz ? 26 : 10
  const x1 = kurz ? 94 : 104
  const top = kurz ? 46 : 40
  const mitte = (x0 + x1) / 2
  const yOben = (x: number) => top + Math.pow((x - mitte) / ((x1 - x0) / 2), 2) * 26
  return (
    <g>
      <defs>
        <linearGradient id={`${gid}-kruste`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dunkler(f, 0.82)} />
          <stop offset="0.45" stopColor={f} />
          <stop offset="1" stopColor={heller(f, 0.25)} />
        </linearGradient>
      </defs>
      <Schatten cy={94} rx={kurz ? 36 : 50} ry={6} />
      <path d={`M ${x0} 84 Q ${x0 - 2} ${top + 4} ${mitte} ${top} Q ${x1 + 2} ${top + 4} ${x1} 84 Q ${x1} 90 ${x1 - 8} 90 L ${x0 + 8} 90 Q ${x0} 90 ${x0} 84 Z`} fill={`url(#${gid}-kruste)`} stroke={dunkler(f, 0.65)} strokeWidth={1.4} />
      {!kurz && [0.3, 0.5, 0.7].map((t) => <path key={t} d={`M ${x0 + (x1 - x0) * t - 6} ${top + 14} q 6 -4 14 -1`} fill="none" stroke={dunkler(f, 0.62)} strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />)}
      <Glanz d={`M ${x0 + 14} ${top + 18} Q ${mitte} ${top - 2} ${x1 - 14} ${top + 18} Q ${mitte} ${top + 6} ${x0 + 14} ${top + 18} Z`} deckkraft={0.28} />
      {brotBelag(a.id, x0, x1, yOben, r)}
      {/* Anschnitt rechts: Krume mit Poren */}
      <ellipse cx={x1 - 3} cy={70} rx={9} ry={19} fill={krume} stroke={dunkler(f, 0.7)} strokeWidth={2.2} />
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={x1 - 6 + r() * 6} cy={58 + r() * 24} r={0.9 + r()} fill={dunkler(krume, 0.85)} />)}
    </g>
  )
}

/** Soße: Quetschflasche mit sichtbarer Füllung und Klecks davor */
export function SauceBild({ a, gid }: { a: Artikel; gid: string }) {
  const f = a.bild.farbe
  const r = seeded(a.id)
  const oel = a.id.includes('oel') || a.id.includes('balsamico')
  const hell = parseInt(f.slice(1), 16) > 0xe0e0c0
  const kontur = hell ? '#CFC6AE' : dunkler(f, 0.65)
  const tupfen: JSX.Element[] = []
  const tupfFarbe = a.id.includes('mustard') ? '#8C6A12' : a.id.includes('garlic') || a.id.includes('joghurt') || a.id.includes('doener') || a.id.includes('caesar') ? '#6E8F45' : a.id.includes('chipotle') ? '#7A2412' : null
  if (tupfFarbe) for (let i = 0; i < 10; i++) tupfen.push(<circle key={i} cx={58 + r() * 40} cy={90 + r() * 10} r={0.9 + r() * 0.7} fill={tupfFarbe} opacity={0.8} />)
  return (
    <g>
      <defs>
        <linearGradient id={`${gid}-fl`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={dunkler(f, 0.85)} />
          <stop offset="0.35" stopColor={heller(f, 0.15)} />
          <stop offset="1" stopColor={dunkler(f, 0.8)} />
        </linearGradient>
      </defs>
      <Schatten cx={56} cy={106} rx={40} ry={5} />
      {/* Flasche */}
      <path d="M 30 36 Q 30 28 40 28 H 60 Q 70 28 70 36 V 98 Q 70 104 64 104 H 36 Q 30 104 30 98 Z" fill={oel ? `url(#${gid}-fl)` : '#FFFFFF'} stroke={kontur} strokeWidth={1.6} opacity={oel ? 0.92 : 1} />
      {!oel && <path d="M 32 52 H 68 V 98 Q 68 102 64 102 H 36 Q 32 102 32 98 Z" fill={`url(#${gid}-fl)`} opacity={0.95} />}
      <path d="M 40 28 L 44 14 H 56 L 60 28 Z" fill="#E8E2D2" stroke="#BDB49C" strokeWidth={1} />
      <path d="M 47 14 L 50 4 L 53 14 Z" fill="#BDB49C" />
      <rect x="35" y="62" width="30" height="18" rx="3" fill="#FFFFFF" opacity={0.92} />
      <text x="50" y="74" textAnchor="middle" fontSize="7" fontWeight="800" fill="#1F4D2E" fontFamily="system-ui">{kurzname(a.name)}</text>
      <Glanz d="M 35 36 Q 36 32 40 32 V 96 Q 36 96 35 92 Z" deckkraft={0.45} />
      {/* Klecks / Tropfen davor */}
      {oel ? (
        <g>
          <ellipse cx="84" cy="96" rx="22" ry="7" fill={f} opacity={0.75} />
          <path d="M 84 70 q -6 10 0 14 q 6 -4 0 -14 Z" fill={f} opacity={0.9} />
          <Glanz d="M 72 94 q 10 -4 20 -2 q -10 1 -20 2 Z" deckkraft={0.5} />
        </g>
      ) : (
        <g>
          <ellipse cx="80" cy="99" rx="22" ry="6.5" fill={f} stroke={kontur} strokeWidth={1} />
          <ellipse cx="80" cy="93" rx="16" ry="5.5" fill={f} stroke={kontur} strokeWidth={1} />
          <ellipse cx="80" cy="87.5" rx="10" ry="4.5" fill={f} stroke={kontur} strokeWidth={1} />
          <path d="M 76 84 q 4 -8 8 -6 q -1 3 -4 6 Z" fill={f} stroke={kontur} strokeWidth={1} />
          <path d="M 70 92 q 6 -3 12 -2 M 66 98 q 8 -3 18 -2" fill="none" stroke="#FFFFFF" strokeWidth={1.6} strokeLinecap="round" opacity={0.55} />
          {tupfen}
        </g>
      )}
    </g>
  )
}

function kurzname(name: string) {
  const n = name.replace(/\(.*\)|®|™|-Soße|Soße|Sauce/g, '').trim()
  return n.length > 10 ? n.split(/[ &-]/)[0].slice(0, 10) : n
}
