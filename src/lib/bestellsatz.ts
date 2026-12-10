import type { SubKonfig } from '../data/typen'
import type { Katalog } from './katalog'
import { aufzaehlung, kurzname } from './text'

function brotPhrase(name: string): string {
  const k = kurzname(name)
  if (/brot$/i.test(k)) return k
  return `${k.replace(/\s+/g, '-')}-Brot`
}

function saucePhrase(name: string): string {
  const k = kurzname(name)
  if (/(Soße|Essig|Öl|Ketchup)/i.test(k)) return k
  return `${k.replace(/\s*&\s*/g, '-&-').replace(/\s+/g, '-')}-Soße`
}

/** Erzeugt einen natürlich klingenden Bestellsatz aus der Zusammenstellung. */
export function bestellsatz(k: SubKonfig, kat: Katalog): string {
  if (!k.produktart || !k.hauptzutatId) return 'Noch nicht vollständig zusammengestellt.'
  const h = kat.get(k.hauptzutatId)
  const sig = kat.get(k.signatureId)
  const saetze: string[] = []

  const hauptName = h ? kurzname(h.name).replace(' / Pulled Chicken Breast', '') : ''
  const mitHaupt = h?.id === 'haupt-veggie-delite' ? 'als Veggie Delite (ohne Fleisch)' : `mit ${hauptName}`
  let start: string
  switch (k.produktart) {
    case 'sub':
      start = `Ich hätte gerne einen ${k.groesse ?? 15}-cm-Sub ${mitHaupt}`
      if (k.brotId) start += ` auf ${brotPhrase(kat.get(k.brotId)?.name ?? '')}`
      break
    case 'wrap':
      start = `Ich hätte gerne einen Wrap ${mitHaupt}`
      break
    case 'salat':
      start = `Ich hätte gerne einen Salat ${mitHaupt}`
      break
    case 'potato':
      start = `Ich hätte gerne eine Baked Potato ${mitHaupt}`
      break
  }
  if (sig) start = start.replace('Ich hätte gerne', `Ich hätte gerne den ${sig.name}, also`)

  const teile: string[] = []
  const kaese = k.kaeseIds.map((id) => kurzname(kat.get(id)?.name ?? ''))
  if (kaese.length) teile.push(`mit ${aufzaehlung(kaese)}${k.extraIds.includes('extra-kaese') ? ' (doppelt)' : ''}`)
  else teile.push('ohne Käse')
  if (k.produktart === 'sub' || k.produktart === 'wrap') {
    if (k.toasten === true) teile.push('getoastet')
    if (k.toasten === false) teile.push('nicht getoastet')
  }
  saetze.push(`${start}, ${teile.join(' und ')}.`)

  const gem = k.gemueseIds.map((id) => kurzname(kat.get(id)?.name ?? ''))
  const sau = k.saucenIds.map((id) => saucePhrase(kat.get(id)?.name ?? ''))
  if (gem.length || sau.length) {
    let s = 'Dazu bitte '
    if (gem.length) s += aufzaehlung(gem)
    if (gem.length && sau.length) s += ' sowie '
    if (sau.length) s += aufzaehlung(sau)
    saetze.push(s + '.')
  } else {
    saetze.push('Kein Gemüse und keine Soße, bitte.')
  }

  const gew = k.gewuerzIds.map((id) => kurzname(kat.get(id)?.name ?? ''))
  if (gew.length) saetze.push(`Zum Schluss etwas ${aufzaehlung(gew)}.`)

  const extras = k.extraIds
    .filter((id) => id !== 'extra-kaese')
    .map((id) => (id === 'extra-doppelt-fleisch' ? 'eine doppelte Portion Fleisch' : kurzname(kat.get(id)?.name ?? '')))
  if (extras.length) saetze.push(`Extra hätte ich gerne ${aufzaehlung(extras)}.`)

  if (k.menue) {
    const g = kat.get(k.menueGetraenkId)
    const b = kat.get(k.menueBeilageId)
    const inhalt = [g && kurzname(g.name), b && kurzname(b.name)].filter(Boolean) as string[]
    saetze.push(`Das Ganze bitte als Menü${inhalt.length ? ` mit ${aufzaehlung(inhalt)}` : ''}.`)
  }
  const weitere = [...k.snackIds, ...k.getraenkIds].map((id) => kurzname(kat.get(id)?.name ?? ''))
  if (weitere.length) saetze.push(`Außerdem noch ${aufzaehlung(weitere)}.`)
  return saetze.join(' ')
}
