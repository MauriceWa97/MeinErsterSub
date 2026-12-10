/** Deterministischer Pseudo-Zufall (Mulberry32) – gleiche Eingabe, gleiches Bild. */
export function seeded(seed: string) {
  let h = 1779033703 ^ seed.length
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  let a = h >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Liest „#rrggbb“ oder „rgb(r,g,b)“ (Ergebnis von dunkler/heller) */
function rgb(farbe: string): [number, number, number] {
  const m = farbe.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/)
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])]
  const n = parseInt(farbe.replace('#', ''), 16) || 0
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function dunkler(farbe: string, f = 0.75): string {
  const [r, g, b] = rgb(farbe).map((c) => Math.round(c * f))
  return `rgb(${r},${g},${b})`
}

export function heller(farbe: string, f = 0.3): string {
  const [r, g, b] = rgb(farbe).map((c) => Math.round(c + (255 - c) * f))
  return `rgb(${r},${g},${b})`
}

/** Mischt zwei Farben (anteil 0 = a, 1 = b) – z. B. für warmes Toastbraun */
export function mische(a: string, b: string, anteil: number): string {
  const x = rgb(a), y = rgb(b)
  const [r, g, bl] = x.map((c, i) => Math.round(c + (y[i] - c) * anteil))
  return `rgb(${r},${g},${bl})`
}
