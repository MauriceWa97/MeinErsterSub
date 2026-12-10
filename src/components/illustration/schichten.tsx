import type { JSX } from 'react'
import type { Artikel } from '../../data/typen'
import { dunkler, heller, seeded } from './zufall'

/**
 * Zeichnet eine Belag-Schicht für die Seitenansicht des Subs.
 * Jede Schicht liegt zwischen yUnten (Unterkante) und yUnten - hoehe.
 * x0/x1 = linke/rechte Kante des Brots.
 */
export interface SchichtErgebnis {
  el: JSX.Element
  hoehe: number
}

export function belagSchicht(a: Artikel, x0: number, x1: number, yUnten: number, key: string): SchichtErgebnis {
  const r = seeded(a.id + key)
  const f = a.bild.farbe
  const f2 = a.bild.farbe2 ?? heller(f, 0.35)
  const breite = x1 - x0
  const els: JSX.Element[] = []
  let h = 10

  switch (a.bild.motiv) {
    case 'streifen': {
      h = 16
      const n = Math.round(breite / 16)
      for (let i = 0; i < n; i++) {
        const x = x0 + 4 + (i * (breite - 8)) / n + r() * 4
        const y = yUnten - 12 + r() * 4
        const w = 20 + r() * 8
        els.push(
          <g key={i} transform={`rotate(${-12 + r() * 24} ${x + 10} ${y + 4})`}>
            <rect x={x} y={y} width={w} height={9} rx={4.5} fill={i % 3 ? f : heller(f, 0.12)} stroke={dunkler(f, 0.7)} strokeWidth={0.8} />
            <path d={`M ${x + w * 0.3} ${y + 1.5} l 3 6 M ${x + w * 0.62} ${y + 1.5} l 3 6`} stroke={f2} strokeWidth={1.8} strokeLinecap="round" opacity={0.8} />
            <path d={`M ${x + 4} ${y + 2.5} H ${x + w - 4}`} stroke="#fff" strokeWidth={1.2} strokeLinecap="round" opacity={0.35} />
          </g>,
        )
      }
      break
    }
    case 'scheiben': {
      h = 14
      const n = Math.round(breite / 26)
      for (let i = 0; i < n; i++) {
        const cx = x0 + 10 + (i * (breite - 20)) / Math.max(1, n - 1)
        els.push(
          <path key={i} d={`M ${cx - 18} ${yUnten - 2} Q ${cx} ${yUnten - 20} ${cx + 18} ${yUnten - 2} Z`} fill={f}
            stroke={dunkler(f, 0.75)} strokeWidth={1} />,
        )
        for (let j = 0; j < 3; j++) els.push(<circle key={'d' + i + j} cx={cx - 9 + r() * 18} cy={yUnten - 5 - r() * 6} r={1.3} fill={f2} />)
        els.push(<path key={'g' + i} d={`M ${cx - 10} ${yUnten - 8} Q ${cx} ${yUnten - 16} ${cx + 8} ${yUnten - 10}`} fill="none" stroke="#fff" strokeWidth={1.4} strokeLinecap="round" opacity={0.35} />)
      }
      break
    }
    case 'patty': {
      h = 18
      els.push(<rect key="p" x={x0 + 6} y={yUnten - 17} width={breite - 12} height={15} rx={7} fill={f} stroke={dunkler(f, 0.7)} />)
      for (let i = 0; i < breite / 22; i++)
        els.push(<line key={i} x1={x0 + 14 + i * 22} y1={yUnten - 15} x2={x0 + 20 + i * 22} y2={yUnten - 5} stroke={f2} strokeWidth={2} strokeLinecap="round" />)
      break
    }
    case 'creme': {
      h = 15
      let d = `M ${x0 + 4} ${yUnten}`
      for (let x = x0 + 4; x <= x1 - 4; x += 14) d += ` Q ${x + 7} ${yUnten - 18 - r() * 4} ${x + 14} ${yUnten - 12}`
      d += ` L ${x1 - 4} ${yUnten} Z`
      els.push(<path key="c" d={d} fill={f} stroke={f2} strokeWidth={1.2} />)
      break
    }
    case 'stuecke': {
      h = 16
      const n = Math.round(breite / 13)
      for (let i = 0; i < n; i++) {
        const x = x0 + 6 + (i * (breite - 12)) / n
        els.push(
          <ellipse key={i} cx={x + r() * 6} cy={yUnten - 7 - r() * 5} rx={8 + r() * 4} ry={6 + r() * 2} fill={i % 2 ? f : f2}
            stroke={dunkler(f, 0.75)} strokeWidth={0.8} />,
        )
      }
      break
    }
    case 'bites': {
      h = 18
      const n = Math.round(breite / 24)
      for (let i = 0; i < n; i++) {
        const cx = x0 + 14 + (i * (breite - 28)) / Math.max(1, n - 1)
        els.push(<ellipse key={i} cx={cx} cy={yUnten - 9} rx={11} ry={8.5} fill={f} stroke={f2} strokeWidth={1.5} />)
        els.push(<circle key={'k' + i} cx={cx - 3} cy={yUnten - 11} r={1.5} fill={f2} />)
      }
      break
    }
    case 'doener': {
      h = 18
      for (let row = 0; row < 3; row++) {
        let d = `M ${x0 + 4} ${yUnten - 3 - row * 5}`
        for (let x = x0 + 4; x <= x1 - 10; x += 10) d += ` q 5 ${-6 - r() * 3} 10 0`
        els.push(<path key={row} d={d} fill="none" stroke={row === 1 ? f2 : f} strokeWidth={5} strokeLinecap="round" />)
      }
      break
    }
    case 'chili': {
      h = 16
      els.push(<rect key="b" x={x0 + 5} y={yUnten - 14} width={breite - 10} height={13} rx={6} fill={f} />)
      for (let i = 0; i < breite / 9; i++)
        els.push(<ellipse key={i} cx={x0 + 8 + r() * (breite - 16)} cy={yUnten - 4 - r() * 8} rx={2.6} ry={1.8} fill={i % 3 ? f2 : '#5B1A10'} />)
      break
    }
    case 'kaese-dreiecke': {
      h = 6
      const n = Math.max(2, Math.round(breite / 34))
      for (let i = 0; i < n; i++) {
        const x = x0 + (i * breite) / n
        const w = breite / n
        els.push(
          <path key={i} d={`M ${x} ${yUnten - 5} L ${x + w} ${yUnten - 5} L ${x + w / 2} ${yUnten + 9} Z`} fill={f} stroke={dunkler(f, 0.85)} strokeWidth={0.8} opacity={0.97} />,
        )
      }
      els.push(<rect key="r" x={x0} y={yUnten - 6} width={breite} height={4} fill={f} />)
      break
    }
    case 'kaese-gerieben': {
      h = 7
      for (let i = 0; i < breite / 4; i++) {
        const x = x0 + r() * breite
        els.push(<line key={i} x1={x} y1={yUnten - 1 - r() * 5} x2={x + 5 + r() * 4} y2={yUnten - 2 - r() * 5} stroke={i % 2 ? f : f2} strokeWidth={2} strokeLinecap="round" />)
      }
      break
    }
    case 'kaese-creme': {
      h = 6
      els.push(<rect key="c" x={x0 + 4} y={yUnten - 6} width={breite - 8} height={6} rx={3} fill={f} stroke={f2} />)
      break
    }
    case 'salat': {
      h = 12
      let d = `M ${x0 - 4} ${yUnten}`
      for (let x = x0 - 4; x < x1 + 4; x += 9) d += ` q 4.5 ${-10 - r() * 6} 9 0`
      els.push(<path key="s" d={d + ' Z'} fill={f} stroke={f2} strokeWidth={1.2} />)
      break
    }
    case 'tomate': {
      h = 10
      const n = Math.round(breite / 30)
      for (let i = 0; i < n; i++) {
        const cx = x0 + 15 + (i * (breite - 30)) / Math.max(1, n - 1)
        els.push(<path key={i} d={`M ${cx - 15} ${yUnten} A 15 10 0 0 1 ${cx + 15} ${yUnten} Z`} fill={f} stroke={dunkler(f)} strokeWidth={1} />)
        els.push(<path key={'i' + i} d={`M ${cx - 9} ${yUnten} A 9 6 0 0 1 ${cx + 9} ${yUnten} Z`} fill={f2} />)
      }
      break
    }
    case 'gurke': {
      h = 8
      const n = Math.round(breite / 24)
      for (let i = 0; i < n; i++) {
        const cx = x0 + 12 + (i * (breite - 24)) / Math.max(1, n - 1)
        els.push(<ellipse key={i} cx={cx} cy={yUnten - 4} rx={12} ry={4} fill={f2} stroke={f} strokeWidth={2.2} />)
      }
      break
    }
    case 'gewuerzgurke': {
      h = 7
      const n = Math.round(breite / 30)
      for (let i = 0; i < n; i++) {
        const cx = x0 + 15 + (i * (breite - 30)) / Math.max(1, n - 1)
        els.push(<ellipse key={i} cx={cx} cy={yUnten - 3.5} rx={11} ry={3.5} fill={f} stroke={f2} strokeWidth={1.2} strokeDasharray="2 2" />)
      }
      break
    }
    case 'paprika': {
      h = 8
      for (let i = 0; i < breite / 18; i++) {
        const x = x0 + 4 + i * 18 + r() * 4
        els.push(<path key={i} d={`M ${x} ${yUnten - 1} q 8 -9 16 0`} fill="none" stroke={i % 2 ? f : f2} strokeWidth={3.5} strokeLinecap="round" />)
      }
      break
    }
    case 'zwiebel': {
      h = 7
      for (let i = 0; i < breite / 20; i++) {
        const cx = x0 + 10 + i * 20 + r() * 4
        els.push(<ellipse key={i} cx={cx} cy={yUnten - 3} rx={9} ry={3.2} fill="none" stroke={f} strokeWidth={2} />)
      }
      break
    }
    case 'rucola': {
      h = 8
      for (let i = 0; i < breite / 11; i++) {
        const x = x0 + i * 11 + r() * 3
        els.push(<path key={i} d={`M ${x} ${yUnten} q 4 -10 10 -6 q -2 4 -10 6`} fill={i % 2 ? f : f2} />)
      }
      break
    }
    case 'jalapeno': {
      h = 7
      for (let i = 0; i < breite / 22; i++) {
        const cx = x0 + 11 + i * 22 + r() * 4
        els.push(<ellipse key={i} cx={cx} cy={yUnten - 3.5} rx={7} ry={3.3} fill={f2} stroke={f} strokeWidth={2} />)
        els.push(<circle key={'s' + i} cx={cx} cy={yUnten - 3.5} r={1.2} fill="#F1F8E9" />)
      }
      break
    }
    case 'olive': {
      h = 6
      for (let i = 0; i < breite / 20; i++) {
        const cx = x0 + 10 + i * 20 + r() * 5
        els.push(<ellipse key={i} cx={cx} cy={yUnten - 3} rx={5} ry={3} fill="none" stroke={f} strokeWidth={2.4} />)
      }
      break
    }
    case 'mais': {
      h = 6
      for (let i = 0; i < breite / 6; i++)
        els.push(<rect key={i} x={x0 + r() * breite} y={yUnten - 3 - r() * 4} width={4} height={3.5} rx={1.2} fill={i % 3 ? f : f2} />)
      break
    }
    case 'karotte': {
      h = 6
      for (let i = 0; i < breite / 6; i++) {
        const x = x0 + r() * breite
        els.push(<line key={i} x1={x} y1={yUnten - 1} x2={x + 6} y2={yUnten - 5 - r() * 2} stroke={i % 2 ? f : f2} strokeWidth={2} strokeLinecap="round" />)
      }
      break
    }
    case 'roestzwiebel': {
      h = 6
      for (let i = 0; i < breite / 7; i++) {
        const x = x0 + r() * breite
        els.push(<path key={i} d={`M ${x} ${yUnten - 2} q 3 -5 6 -1`} fill="none" stroke={i % 2 ? f : f2} strokeWidth={2.2} strokeLinecap="round" />)
      }
      break
    }
    case 'bacon': {
      h = 9
      for (let row = 0; row < 2; row++) {
        let d = `M ${x0 + 6} ${yUnten - 3 - row * 4}`
        for (let x = x0 + 6; x < x1 - 16; x += 16) d += ` q 8 -6 16 0`
        els.push(<path key={row} d={d} fill="none" stroke={row ? f2 : f} strokeWidth={4} strokeLinecap="round" />)
      }
      break
    }
    case 'nachos': {
      h = 10
      for (let i = 0; i < breite / 22; i++) {
        const x = x0 + 4 + i * 22 + r() * 6
        els.push(<path key={i} d={`M ${x} ${yUnten} L ${x + 16} ${yUnten - 2} L ${x + 7} ${yUnten - 12} Z`} fill={i % 2 ? f : f2} stroke={dunkler(f, 0.8)} strokeWidth={0.6} />)
      }
      break
    }
    case 'sauce': {
      // Guacamole als Klecks-Schicht
      h = 8
      let d = `M ${x0 + 8} ${yUnten}`
      for (let x = x0 + 8; x <= x1 - 8; x += 16) d += ` q 8 ${-9 - r() * 4} 16 0`
      els.push(<path key="g" d={d + ' Z'} fill={f} />)
      break
    }
    default:
      h = 0
  }
  return { el: <g key={key} className="schicht">{els}</g>, hoehe: h }
}

/** Soße als Zickzack-Linie über dem Belag */
export function sauceLinie(a: Artikel, x0: number, x1: number, y: number, key: string, index: number): JSX.Element {
  const r = seeded(a.id + key)
  let d = `M ${x0 + 10 + index * 6} ${y}`
  const schritt = 14
  for (let x = x0 + 10 + index * 6; x < x1 - 14; x += schritt) d += ` L ${x + schritt / 2} ${y - 6 - r() * 2} L ${x + schritt} ${y}`
  return (
    <g key={key} className="schicht">
      <path d={d} fill="none" stroke={dunkler(a.bild.farbe, 0.8)} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" opacity={0.5} transform="translate(0 1)" />
      <path d={d} fill="none" stroke={a.bild.farbe} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#fff" strokeWidth={1.1} strokeLinecap="round" strokeLinejoin="round" opacity={0.4} transform="translate(-0.6 -1)" />
    </g>
  )
}
