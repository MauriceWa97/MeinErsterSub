import { KOMBINATIONEN } from '../data/kombinationen'
import { LEERE_KONFIG, type Artikel, type SubKonfig } from '../data/typen'

/** Signature-Rezept → vollständige Zusammenstellung (nur wenn Rezeptur bekannt) */
export function signatureKonfig(sig: Artikel): SubKonfig | null {
  if (!sig.rezept) return null
  return { ...LEERE_KONFIG, ...sig.rezept, signatureId: sig.id } as SubKonfig
}

export function kombiKonfig(id: string): SubKonfig | null {
  return KOMBINATIONEN.find((k) => k.id === id)?.konfig ?? null
}
