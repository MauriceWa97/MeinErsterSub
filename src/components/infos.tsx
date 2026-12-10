import { useState } from 'react'
import { ALLERGEN_LABEL, NAEHRWERT_FELDER, NAEHRWERT_LABEL, type Artikel, type Naehrwerte, type SubKonfig } from '../data/typen'
import { useKatalog } from '../context/DatenContext'
import { allergene, euro, naehrwerte, preise, referenzwert } from '../lib/berechnung'
import { Hinweis } from './ui'

const fmt = (x: number, feld: string) => (feld === 'kcal' ? Math.round(x).toLocaleString('de-DE') : x.toLocaleString('de-DE', { maximumFractionDigits: 1 }))

export function NaehrwertTabelleArtikel({ n, faktor = 1 }: { n: Naehrwerte | null; faktor?: number }) {
  if (!n) return <p className="text-sm text-stone-500">Keine offiziellen Nährwerte vorhanden.</p>
  return (
    <table className="w-full text-sm">
      <tbody>
        <tr className="border-b border-stone-100">
          <td className="py-1 text-stone-500">Portion</td>
          <td className="py-1 text-right font-semibold">{n.portionG === null ? 'unbekannt' : `${fmt(n.portionG * faktor, 'g')} g`}</td>
        </tr>
        {NAEHRWERT_FELDER.map((f) => (
          <tr key={f} className="border-b border-stone-100 last:border-0">
            <td className={`py-1 ${f === 'gesFett' || f === 'zucker' ? 'pl-3 text-stone-500' : ''}`}>{NAEHRWERT_LABEL[f].name}</td>
            <td className="py-1 text-right font-semibold tabular-nums">
              {n[f] === null ? <span className="text-stone-400">unbekannt</span> : `${fmt(n[f]! * faktor, f)} ${NAEHRWERT_LABEL[f].einheit}`}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Nährwerte einer Zusammenstellung – transparent bei unvollständigen Daten. */
export function NaehrwertAnzeige({ konfig, nurHauptprodukt = false }: { konfig: SubKonfig; nurHauptprodukt?: boolean }) {
  const kat = useKatalog()
  const [offen, setOffen] = useState(false)
  const e = naehrwerte(konfig, kat, nurHauptprodukt)
  const ref = referenzwert(konfig, kat)
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {(['kcal', 'eiweiss', 'kh', 'fett'] as const).map((f) => (
          <div key={f} className={`rounded-2xl p-3 text-center ${e.vollstaendig ? 'bg-gruen-50' : 'bg-stone-100'}`}>
            <div className="text-xl font-black tabular-nums">
              {!e.vollstaendig && <span className="text-sm font-bold text-stone-500">mind. </span>}
              {fmt(e.summe[f], f)}
              <span className="text-sm font-bold"> {NAEHRWERT_LABEL[f].einheit}</span>
            </div>
            <div className="text-xs font-semibold text-stone-500">{NAEHRWERT_LABEL[f].name}</div>
          </div>
        ))}
      </div>
      {!e.vollstaendig && (
        <Hinweis art="warnung" titel="Nährwerte unvollständig">
          <p>Für folgende Bestandteile fehlen offizielle Einzelwerte: {e.fehlend.join(', ')}. Die Summe zeigt daher nur einen Mindestwert und ist kein exakter Gesamtwert.</p>
        </Hinweis>
      )}
      {e.hinweise.map((h) => (
        <Hinweis key={h}>{h}</Hinweis>
      ))}
      {ref && (
        <div className="rounded-2xl bg-white p-3 ring-1 ring-stone-200">
          <p className="text-sm font-bold">Zum Vergleich: offizieller Referenzwert</p>
          <p className="text-xs text-stone-500">{ref.text}</p>
          <p className="mt-1 text-sm">
            {ref.werte.kcal !== null ? `${Math.round(ref.werte.kcal * ref.faktor)} kcal` : 'kcal unbekannt'} ·{' '}
            {ref.werte.eiweiss !== null ? `${fmt(ref.werte.eiweiss * ref.faktor, 'g')} g Eiweiß` : '–'} ·{' '}
            {ref.werte.fett !== null ? `${fmt(ref.werte.fett * ref.faktor, 'g')} g Fett` : '–'}
          </p>
        </div>
      )}
      <button type="button" className="text-sm font-bold text-gruen-700 underline" onClick={() => setOffen(!offen)}>
        {offen ? 'Details ausblenden' : 'Alle Nährwerte anzeigen'}
      </button>
      {offen && (
        <table className="w-full text-sm">
          <tbody>
            {NAEHRWERT_FELDER.map((f) => (
              <tr key={f} className="border-b border-stone-100">
                <td className="py-1">{NAEHRWERT_LABEL[f].name}</td>
                <td className="py-1 text-right font-semibold tabular-nums">
                  {!e.vollstaendig && 'mind. '}
                  {fmt(e.summe[f], f)} {NAEHRWERT_LABEL[f].einheit}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="text-xs text-stone-500">
        Berechnet aus offiziellen Subway-Einzelwerten pro Portion (Stand 11/2026). 30 cm = doppelte Menge. Tatsächliche Portionen können abweichen.
      </p>
    </div>
  )
}

export function AllergenAnzeige({ konfig, nurHauptprodukt = false }: { konfig: SubKonfig; nurHauptprodukt?: boolean }) {
  const kat = useKatalog()
  const a = allergene(konfig, kat, nurHauptprodukt)
  return (
    <div className="space-y-2 text-sm">
      {a.enthalten.length ? (
        <div className="flex flex-wrap gap-1.5">
          {a.enthalten.map((x) => (
            <span key={x} className="chip bg-red-50 text-red-800 ring-1 ring-red-200" title={`aus: ${a.quellen[x]?.join(', ')}`}>
              {ALLERGEN_LABEL[x]}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-stone-600">Laut offizieller Liste keine der 14 Hauptallergene in den bekannten Bestandteilen.</p>
      )}
      {a.spuren.length > 0 && <p className="text-stone-600">Kann Spuren enthalten: {a.spuren.map((x) => ALLERGEN_LABEL[x]).join(', ')}</p>}
      {a.unbekannt.length > 0 && (
        <Hinweis art="warnung">Für {a.unbekannt.join(', ')} liegen keine offiziellen Allergeninformationen vor – die Liste ist daher unvollständig.</Hinweis>
      )}
      <AllergenDisclaimer />
    </div>
  )
}

export function AllergenDisclaimer() {
  return (
    <p className="text-xs text-stone-500">
      Kreuzkontaminationen sind in der Filiale möglich. Diese App gibt keine verbindliche Auskunft zur Allergensicherheit – bitte im Zweifel vor Ort nachfragen. Quelle: offizielle Allergenliste Subway Deutschland, Stand 10/2026.
    </p>
  )
}

export function ArtikelAllergene({ a }: { a: Artikel }) {
  if (a.allergene.status === 'unbekannt') return <p className="text-sm font-semibold text-amber-700">Keine offiziellen Allergeninformationen gefunden.</p>
  return (
    <div className="text-sm">
      {a.allergene.enthalten.length ? (
        <div className="flex flex-wrap gap-1.5">
          {a.allergene.enthalten.map((x) => (
            <span key={x} className="chip bg-red-50 text-red-800 ring-1 ring-red-200">{ALLERGEN_LABEL[x]}</span>
          ))}
        </div>
      ) : (
        <p className="text-stone-600">Keine Hauptallergene gelistet.</p>
      )}
      {a.allergene.details && <p className="mt-1 text-stone-500">Details: {a.allergene.details}</p>}
      {a.allergene.spuren.length > 0 && <p className="mt-1 text-stone-500">Kann Spuren enthalten: {a.allergene.spuren.map((x) => ALLERGEN_LABEL[x]).join(', ')}</p>}
    </div>
  )
}

export function PreisAnzeige({ konfig, kompakt = false }: { konfig: SubKonfig; kompakt?: boolean }) {
  const kat = useKatalog()
  const p = preise(konfig, kat)
  if (kompakt) {
    return (
      <span className="tabular-nums">
        <span className="text-xs font-semibold opacity-80">ca. </span>
        <span className="font-black">{euro(p.gesamt)}</span>
      </span>
    )
  }
  return (
    <div className="space-y-3">
      <table className="w-full text-sm">
        <tbody>
          {p.posten.map((x, i) => (
            <tr key={i} className="border-b border-stone-100">
              <td className="py-1.5 pr-2">{x.name}</td>
              <td className="py-1.5 text-right tabular-nums font-semibold">{x.betrag === 0 && x.name.startsWith('↳') ? 'inkl.' : euro(x.betrag)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td className="pt-2 font-black">Geschätzter Gesamtpreis</td>
            <td className="pt-2 text-right text-lg font-black tabular-nums">{euro(p.gesamt)}</td>
          </tr>
        </tfoot>
      </table>
      {p.unbekannt.length > 0 && <Hinweis art="warnung">Für {p.unbekannt.join(', ')} ist kein Richtpreis hinterlegt – der Gesamtpreis kann nicht berechnet werden.</Hinweis>}
      <p className="text-xs text-stone-500">Alle Preise sind geschätzte Richtwerte. Die tatsächlichen Preise können je nach Filiale abweichen.</p>
    </div>
  )
}
