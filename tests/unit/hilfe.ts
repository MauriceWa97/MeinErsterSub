import { STANDARD_DATEN } from '../../src/data/standard'
import { LEERE_KONFIG, type SubKonfig } from '../../src/data/typen'
import { Katalog } from '../../src/lib/katalog'

export const kat = new Katalog(STANDARD_DATEN)
export const sub = (p: Partial<SubKonfig> = {}): SubKonfig => ({
  ...LEERE_KONFIG,
  produktart: 'sub',
  groesse: 15,
  brotId: 'brot-italian',
  hauptzutatId: 'haupt-chicken-teriyaki',
  kaeseIds: ['kaese-scheibenkaese'],
  toasten: true,
  gemueseIds: ['gemuese-salat', 'gemuese-tomaten'],
  saucenIds: ['sauce-sweet-onion'],
  ...p,
})
/** deterministischer Zufall für reproduzierbare Tests */
export function seeded(seed = 42) {
  let s = seed
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296)
}
