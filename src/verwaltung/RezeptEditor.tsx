import type { Artikel, Datenbestand, Kategorie, SubKonfig } from '../data/typen'
import { PRODUKTART_LABEL, type Produktart } from '../data/typen'
import { AuswahlFeld, Feld } from './felder'

/**
 * Zutaten-Auswahl für Signature-Rezepte und eigene Kombinationen (v1.1).
 * Nutzt ausschließlich vorhandene Artikel – dadurch bleibt die Bestelllogik intakt.
 */
export function RezeptEditor({ wert, daten, onChange, nurSub = false }: { wert: Partial<SubKonfig>; daten: Datenbestand; onChange: (k: Partial<SubKonfig>) => void; nurSub?: boolean }) {
  const liste = (k: Kategorie) => daten.artikel.filter((a) => a.kategorie === k && a.gruppe !== 'Bestandteil' && !a.id.startsWith('zutat-'))
  const produktart = (wert.produktart ?? 'sub') as Produktart
  const set = <K extends keyof SubKonfig>(k: K, v: SubKonfig[K]) => onChange({ ...wert, [k]: v })
  const mehrfach = (feld: 'kaeseIds' | 'gemueseIds' | 'saucenIds' | 'gewuerzIds' | 'extraIds', kat: Kategorie, max?: number) => {
    const ids = (wert[feld] as string[] | undefined) ?? []
    return (
      <fieldset>
        <legend className="label">{{ kaeseIds: 'Käse (max. 2)', gemueseIds: 'Gemüse', saucenIds: 'Soßen', gewuerzIds: 'Gewürze', extraIds: 'Extras' }[feld]}</legend>
        <div className="flex flex-wrap gap-1.5">
          {liste(kat).map((a) => {
            const an = ids.includes(a.id)
            return (
              <button key={a.id} type="button" aria-pressed={an} disabled={!an && max !== undefined && ids.length >= max}
                onClick={() => set(feld, an ? ids.filter((x) => x !== a.id) : [...ids, a.id])}
                className={`rounded-full px-2.5 py-1 text-xs font-bold ring-1 disabled:opacity-40 ${an ? 'bg-gruen-600 text-white ring-gruen-600' : 'bg-white ring-stone-300'} ${!a.aktiv ? 'line-through' : ''}`}>
                {a.name}
              </button>
            )
          })}
        </div>
      </fieldset>
    )
  }
  const optionen = (k: Kategorie, mitLeer: boolean, filter: (a: Artikel) => boolean = () => true) => [
    ...(mitLeer ? [['', '– keine –'] as const] : []),
    ...liste(k).filter(filter).map((a) => [a.id, `${a.name}${a.aktiv ? '' : ' (inaktiv)'}`] as const),
  ]
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {!nurSub && (
          <AuswahlFeld label="Produktart" wert={produktart} optionen={(Object.keys(PRODUKTART_LABEL) as Produktart[]).map((p) => [p, PRODUKTART_LABEL[p]] as const)}
            onChange={(v) => onChange({ ...wert, produktart: v, brotId: v === 'wrap' ? 'brot-wrap' : v === 'sub' ? wert.brotId ?? null : null })} />
        )}
        {produktart === 'sub' && (
          <AuswahlFeld label="Größe" wert={String(wert.groesse ?? 15) as '15' | '30'} optionen={[['15', '15 cm'], ['30', '30 cm']] as const} onChange={(v) => set('groesse', v === '30' ? 30 : 15)} />
        )}
        {produktart === 'sub' && (
          <AuswahlFeld label="Brot" wert={wert.brotId ?? ''} optionen={optionen('brot', true, (a) => a.id !== 'brot-wrap' && a.bild.motiv !== 'kartoffel')} onChange={(v) => set('brotId', v || null)} />
        )}
        <AuswahlFeld label="Hauptzutat" wert={wert.hauptzutatId ?? ''} optionen={optionen('hauptzutat', true, (a) => !a.produktarten || a.produktarten.includes(produktart))} onChange={(v) => set('hauptzutatId', v || null)} />
        {(produktart === 'sub' || produktart === 'wrap') && (
          <Feld label="Toasten">
            <label className="flex min-h-11 items-center gap-2 font-semibold"><input type="checkbox" className="h-5 w-5 accent-gruen-600" checked={wert.toasten === true} onChange={(e) => set('toasten', e.target.checked)} />getoastet</label>
          </Feld>
        )}
      </div>
      {mehrfach('kaeseIds', 'kaese', 2)}
      {mehrfach('gemueseIds', 'gemuese')}
      {mehrfach('saucenIds', 'sauce')}
      {mehrfach('gewuerzIds', 'gewuerz')}
      {mehrfach('extraIds', 'extra')}
    </div>
  )
}

/** Welche Zutaten einer Zusammenstellung sind nicht (mehr) sicher verfügbar? */
export function nichtVerfuegbar(k: Partial<SubKonfig>, daten: Datenbestand): Artikel[] {
  const ids = [k.brotId, k.hauptzutatId, ...(k.kaeseIds ?? []), ...(k.gemueseIds ?? []), ...(k.saucenIds ?? []), ...(k.gewuerzIds ?? []), ...(k.extraIds ?? [])].filter((x): x is string => Boolean(x))
  const fehlend: Artikel[] = []
  for (const id of ids) {
    const a = daten.artikel.find((x) => x.id === id)
    if (!a) fehlend.push({ id, name: `${id} (gelöscht)` } as Artikel)
    else if (!a.aktiv || ['nicht_mehr', 'moeglicherweise_eingestellt', 'unbekannt'].includes(a.verfuegbarkeit)) fehlend.push(a)
  }
  return fehlend
}
