import { useId, type JSX } from 'react'
import type { Artikel } from '../../data/typen'
import { BelagTeller, BrotBild, SauceBild } from './nahaufnahme'
import { belagSchicht } from './schichten'
import { SubVisual } from './SubVisual'
import { LEERE_KONFIG } from '../../data/typen'
import { dunkler, heller, seeded } from './zufall'

/** Quadratische Einzel-Illustration für Karten und Lexikon. */
/** `dekorativ`: Bild steht neben dem Namen (z. B. in Buttons/Links) und wird von Screenreadern übersprungen. */
export function ZutatBild({ artikel, className = '', groesse, dekorativ = false }: { artikel: Artikel; className?: string; groesse?: number; dekorativ?: boolean }) {
  const gid = useId().replace(/:/g, '')
  if (artikel.bild.dataUrl) {
    return <img src={artikel.bild.dataUrl} alt={dekorativ ? '' : artikel.name} loading="lazy" decoding="async" className={`object-contain ${className}`} style={groesse ? { width: groesse, height: groesse } : undefined} />
  }
  const aria = dekorativ ? { 'aria-hidden': true } : { role: 'img', 'aria-label': `Illustration: ${artikel.name}` }
  // Signature-Produkte mit bekannter Rezeptur: echter Mini-Sub aus den Zutaten
  if (artikel.kategorie === 'signature' && artikel.rezept?.hauptzutatId) {
    return (
      <span className={`inline-flex items-center justify-center ${className}`} style={groesse ? { width: groesse, height: groesse } : undefined} {...aria}>
        <SubVisual konfig={{ ...LEERE_KONFIG, ...artikel.rezept }} kompakt className="h-full w-full" dekorativ />
      </span>
    )
  }
  return (
    <svg viewBox="0 0 120 120" className={className} width={groesse} height={groesse} {...aria}>
      <Motiv a={artikel} gid={gid} />
    </svg>
  )
}

function Motiv({ a, gid }: { a: Artikel; gid: string }): JSX.Element {
  if (a.bild.motiv === 'brot') return <BrotBild a={a} gid={gid} />
  if (a.kategorie === 'sauce' && a.bild.motiv === 'sauce') return <SauceBild a={a} gid={gid} />
  const teller = BelagTeller({ a })
  if (teller && (a.kategorie === 'hauptzutat' || a.bild.motiv === 'bacon')) return teller
  const f = a.bild.farbe
  const f2 = a.bild.farbe2 ?? heller(f, 0.4)
  const r = seeded(a.id)
  switch (a.bild.motiv) {
    case 'brot':
    case 'sub': {
      const punkte = []
      const pf = a.id.includes('sesam') ? '#FFF7E0' : a.id.includes('cheese') ? '#F4B63A' : a.id.includes('honey') ? '#F5E6C4' : a.id.includes('vollkorn') ? '#5D3A1A' : a.id.includes('zwiebel') ? '#7FA05A' : null
      if (pf) for (let i = 0; i < 18; i++) punkte.push(<ellipse key={i} cx={22 + r() * 76} cy={50 + r() * 16} rx={2.4} ry={1.4} fill={pf} />)
      return (
        <g>
          <ellipse cx="60" cy="92" rx="48" ry="6" fill="#000" opacity="0.08" />
          <path d="M 12 80 Q 10 44 60 40 Q 110 44 108 80 Z" fill={f} stroke={dunkler(f, 0.7)} strokeWidth={2} />
          <path d="M 12 80 L 108 80 Q 108 90 98 90 L 22 90 Q 12 90 12 80 Z" fill={dunkler(f, 0.9)} stroke={dunkler(f, 0.7)} strokeWidth={2} />
          {a.bild.motiv === 'sub' && <path d="M 14 79 q 6 -6 12 0 q 6 -6 12 0 q 6 -6 12 0 q 6 -6 12 0 q 6 -6 12 0 q 6 -6 12 0 q 6 -6 12 0 q 6 -6 10 0" fill="#7CC243" />}
          <path d="M 28 56 Q 60 44 92 56" fill="none" stroke={heller(f, 0.5)} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
          {punkte}
        </g>
      )
    }
    case 'wrap':
      return (
        <g transform="rotate(-20 60 60)">
          <rect x="18" y="40" width="84" height="40" rx="20" fill={f} stroke={dunkler(f, 0.75)} strokeWidth={2} />
          <ellipse cx="96" cy="60" rx="14" ry="20" fill={heller(f, 0.4)} stroke={dunkler(f, 0.7)} strokeWidth={2} />
          <circle cx="94" cy="54" r="4" fill="#7CC243" /><circle cx="99" cy="64" r="3.5" fill="#E53935" /><circle cx="92" cy="66" r="3" fill={f2} />
        </g>
      )
    case 'kartoffel':
      return (
        <g>
          <ellipse cx="60" cy="68" rx="46" ry="26" fill={f} stroke={dunkler(f, 0.7)} strokeWidth={2} />
          <ellipse cx="60" cy="62" rx="34" ry="14" fill={f2} />
        </g>
      )
    case 'sauce':
      if (a.kategorie === 'extra') {
        return (
          <g>
            <ellipse cx="60" cy="88" rx="38" ry="10" fill="#E8E2D0" />
            <path d="M 30 84 Q 34 54 60 52 Q 88 54 90 84 Z" fill={f} />
            <circle cx="50" cy="70" r="3" fill={heller(f, 0.4)} />
          </g>
        )
      }
      return (
        <g>
          <ellipse cx="60" cy="104" rx="26" ry="5" fill="#000" opacity="0.08" />
          <rect x="38" y="34" width="44" height="70" rx="12" fill={f} stroke={dunkler(f, 0.7)} strokeWidth={2} />
          <rect x="46" y="22" width="28" height="14" rx="4" fill="#00843D" />
          <path d="M 56 22 L 60 8 L 64 22 Z" fill="#00843D" />
          <rect x="42" y="56" width="36" height="24" rx="4" fill="#FFFFFF" opacity="0.9" />
          <text x="60" y="72" textAnchor="middle" fontSize="9" fontWeight="700" fill="#00632E" fontFamily="system-ui">
            {kurz(a.name)}
          </text>
        </g>
      )
    case 'cookie': {
      const chips = []
      for (let i = 0; i < 9; i++) chips.push(<ellipse key={i} cx={34 + r() * 52} cy={34 + r() * 52} rx={4.5} ry={3.5} fill={f2} transform={`rotate(${r() * 180})`} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />)
      return (
        <g>
          <circle cx="60" cy="62" r="40" fill={f} stroke={dunkler(f, 0.75)} strokeWidth={2} />
          <circle cx="60" cy="62" r="32" fill="none" stroke={heller(f, 0.25)} strokeWidth={3} opacity={0.5} />
          {chips}
        </g>
      )
    }
    case 'chips':
      return (
        <g>
          <path d="M 30 22 L 90 22 L 96 100 L 24 100 Z" fill={f} stroke={dunkler(f, 0.7)} strokeWidth={2} />
          <path d="M 30 22 l 6 -6 l 6 6 l 6 -6 l 6 6 l 6 -6 l 6 6 l 6 -6 l 6 6 l 6 -6 l 6 6" fill="none" stroke={dunkler(f, 0.7)} strokeWidth={2} />
          <ellipse cx="60" cy="62" rx="20" ry="16" fill={f2} opacity={0.85} />
          <path d="M 48 64 q 12 -12 24 0" fill="none" stroke="#F7D98B" strokeWidth={6} strokeLinecap="round" />
        </g>
      )
    case 'fries':
      return (
        <g>
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={`translate(${22 + i * 14} ${30 + (i % 2) * 8}) rotate(${-10 + i * 5})`}>
              <rect width="22" height="22" rx="4" fill={f} stroke={f2} strokeWidth={1.5} />
              <path d="M 4 7 H 18 M 4 15 H 18 M 7 4 V 18 M 15 4 V 18" stroke={f2} strokeWidth={1.4} />
            </g>
          ))}
          <path d="M 26 62 L 94 62 L 86 104 L 34 104 Z" fill="#00843D" />
          <path d="M 30 70 L 90 70" stroke="#F4C300" strokeWidth={4} />
        </g>
      )
    case 'flasche':
      return (
        <g>
          <path d="M 50 14 H 70 V 30 Q 82 38 82 52 V 102 Q 82 108 76 108 H 44 Q 38 108 38 102 V 52 Q 38 38 50 30 Z" fill={f} opacity={0.92} stroke={dunkler(f, 0.6)} strokeWidth={2} />
          <rect x="48" y="8" width="24" height="8" rx="2" fill={dunkler(f, 0.6)} />
          <rect x="40" y="60" width="40" height="22" fill="#FFFFFF" opacity={0.85} />
          <text x="60" y="75" textAnchor="middle" fontSize="8" fontWeight="700" fill={dunkler(f, 0.6)} fontFamily="system-ui">{kurz(a.name)}</text>
        </g>
      )
    case 'becher':
      return (
        <g>
          <path d="M 32 34 L 88 34 L 80 106 L 40 106 Z" fill="#FFFFFF" stroke="#C8C8C8" strokeWidth={2} />
          <rect x="28" y="26" width="64" height="10" rx="3" fill="#00843D" />
          <rect x="36" y="58" width="48" height="20" fill={f} />
          <path d="M 52 20 q 4 -8 0 -14 M 62 20 q 4 -8 0 -14" stroke="#B0B0B0" strokeWidth={2} fill="none" />
        </g>
      )
    case 'pouch':
      return (
        <g>
          <path d="M 34 24 L 86 24 L 92 104 L 28 104 Z" fill={f} stroke={dunkler(f, 0.7)} strokeWidth={2} />
          <rect x="54" y="10" width="12" height="16" rx="3" fill="#FFFFFF" stroke="#999" />
          <circle cx="60" cy="66" r="16" fill={f2} opacity={0.8} />
        </g>
      )
    case 'salz':
    case 'pfeffer':
      return (
        <g>
          <path d="M 42 40 Q 42 26 60 26 Q 78 26 78 40 L 82 100 Q 82 106 76 106 H 44 Q 38 106 38 100 Z" fill={a.bild.motiv === 'salz' ? '#FFFFFF' : '#455A64'} stroke="#90A4AE" strokeWidth={2} />
          {[0, 1, 2].map((i) => <circle key={i} cx={52 + i * 8} cy={33} r={1.8} fill={a.bild.motiv === 'salz' ? '#90A4AE' : '#CFD8DC'} />)}
          <text x="60" y="78" textAnchor="middle" fontSize="20" fontWeight="800" fill={a.bild.motiv === 'salz' ? '#90A4AE' : '#ECEFF1'} fontFamily="system-ui">{a.bild.motiv === 'salz' ? 'S' : 'P'}</text>
        </g>
      )
    case 'plus':
      return (
        <g>
          <circle cx="60" cy="60" r="40" fill="#E6F4EC" />
          <path d="M 60 38 V 82 M 38 60 H 82" stroke={f} strokeWidth={10} strokeLinecap="round" />
        </g>
      )
    case 'leer':
      return (
        <g>
          <circle cx="60" cy="60" r="40" fill="#E8F5E9" />
          <path d="M 40 70 q 20 -36 40 0" fill="#7CB342" />
          <circle cx="50" cy="62" r="6" fill="#E53935" />
          <circle cx="70" cy="64" r="6" fill="#7CB342" stroke="#DCEDC8" strokeWidth={2} />
        </g>
      )
    default: {
      // Belag-Motive als kleiner Stapel auf einer Brotscheibe
      const s1 = belagSchicht(a, 18, 102, 84, 'z1')
      const s2 = belagSchicht(a, 24, 96, 84 - s1.hoehe * 0.9, 'z2')
      const s3 = belagSchicht(a, 30, 90, 84 - (s1.hoehe + s2.hoehe) * 0.9, 'z3')
      return (
        <g>
          <ellipse cx="60" cy="96" rx="46" ry="7" fill="#000" opacity="0.07" />
          <rect x="14" y="84" width="92" height="10" rx="5" fill="#F3E3C3" />
          {s1.el}
          {s2.el}
          {s3.el}
        </g>
      )
    }
  }
}

function kurz(name: string) {
  const n = name.replace(/\(.*\)|®|™/g, '').trim()
  return n.length > 11 ? n.split(' ')[0].slice(0, 11) : n
}
