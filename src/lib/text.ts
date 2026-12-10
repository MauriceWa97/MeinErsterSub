/** Hilfsfunktionen für deutsche Texte */

export function aufzaehlung(teile: string[], und = 'und'): string {
  const t = teile.filter(Boolean)
  if (t.length <= 1) return t.join('')
  return `${t.slice(0, -1).join(', ')} ${und} ${t[t.length - 1]}`
}

/** „Italian (Weißbrot)“ → „Italian“ */
export function kurzname(name: string): string {
  return name.replace(/\s*\(.*\)\s*$/, '').replace(/®|™/g, '').trim()
}

export function zufall<T>(liste: T[], rnd: () => number = Math.random): T {
  return liste[Math.floor(rnd() * liste.length)]
}

export function datumDe(iso: string): string {
  return new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
}
