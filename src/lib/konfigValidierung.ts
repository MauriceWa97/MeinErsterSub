import { LEERE_KONFIG, type SubKonfig } from '../data/typen'
import type { Katalog } from './katalog'

const IDS = /^[a-z0-9-]{1,60}$/

/** Bereinigt eine importierte Zusammenstellung: nur bekannte Felder und existierende IDs. */
export function bereinigeKonfig(roh: unknown, kat: Katalog): SubKonfig | null {
  if (!roh || typeof roh !== 'object') return null
  const r = roh as Record<string, unknown>
  const id = (v: unknown) => (typeof v === 'string' && IDS.test(v) && kat.get(v) ? v : null)
  const liste = (v: unknown) => (Array.isArray(v) ? v.map(id).filter((x): x is string => x !== null).slice(0, 30) : [])
  const art = ['sub', 'wrap', 'salat', 'potato'].includes(r.produktart as string) ? (r.produktart as SubKonfig['produktart']) : null
  const k: SubKonfig = {
    ...LEERE_KONFIG,
    produktart: art,
    groesse: r.groesse === 15 || r.groesse === 30 ? r.groesse : null,
    brotId: id(r.brotId),
    hauptzutatId: id(r.hauptzutatId),
    kaeseIds: liste(r.kaeseIds).slice(0, 2),
    toasten: typeof r.toasten === 'boolean' ? r.toasten : null,
    gemueseIds: liste(r.gemueseIds),
    saucenIds: liste(r.saucenIds),
    gewuerzIds: liste(r.gewuerzIds),
    extraIds: liste(r.extraIds),
    snackIds: liste(r.snackIds),
    getraenkIds: liste(r.getraenkIds),
    menue: r.menue === true,
    menueGetraenkId: id(r.menueGetraenkId),
    menueBeilageId: id(r.menueBeilageId),
    signatureId: id(r.signatureId),
  }
  return k.produktart && k.hauptzutatId ? k : null
}
