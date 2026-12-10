import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SubVisual } from '../components/illustration/SubVisual'
import { konfigTitel } from '../components/KonfigKarte'
import { DiaetBadges, Hinweis, Schaerfe, Seitenkopf } from '../components/ui'
import { useApp } from '../context/AppContext'
import { useKatalog } from '../context/DatenContext'
import { KOMBINATIONEN } from '../data/kombinationen'
import { ALLERGEN_LABEL, GESCHMACK_ACHSEN, NAEHRWERT_FELDER, NAEHRWERT_LABEL, type SubKonfig } from '../data/typen'
import { allergene, bestandteile, ernaehrung, euro, geschmackDerKonfig, istVollstaendig, naehrwerte, preise, schaerfe } from '../lib/berechnung'
import { db } from '../lib/db'
import { kombiKonfig, signatureKonfig } from '../lib/quellenAuswahl'
import { kurzname } from '../lib/text'

interface Option { key: string; label: string; konfig: SubKonfig }

export default function Vergleich() {
  const { konfig, profil } = useApp()
  const kat = useKatalog()
  const [params, setParams] = useSearchParams()
  const favoriten = useLiveQuery(() => (profil?.id ? db.favoriten.where('profilId').equals(profil.id).toArray() : []), [profil?.id], [])
  const historie = useLiveQuery(() => (profil?.id ? db.historie.where('profilId').equals(profil.id).reverse().limit(20).toArray() : []), [profil?.id], [])

  const optionen = useMemo<Option[]>(() => {
    const o: Option[] = []
    if (istVollstaendig(konfig)) o.push({ key: 'aktuell', label: `Aktuelle Zusammenstellung (${konfigTitel(konfig, kat)})`, konfig })
    favoriten.forEach((f) => o.push({ key: `fav:${f.id}`, label: `❤️ ${konfigTitel(f.konfig, kat)}`, konfig: f.konfig }))
    historie.forEach((h) => o.push({ key: `hist:${h.id}`, label: `🕑 ${new Date(h.datum).toLocaleDateString('de-DE')} – ${konfigTitel(h.konfig, kat)}`, konfig: h.konfig }))
    kat.liste('signature').forEach((s) => { const k = signatureKonfig(s); if (k) o.push({ key: `sig:${s.id}`, label: `⭐ Signature: ${s.name}`, konfig: k }) })
    KOMBINATIONEN.forEach((k) => o.push({ key: `kombi:${k.id}`, label: `💡 Vorschlag: ${k.titel}`, konfig: kombiKonfig(k.id)! }))
    return o
  }, [konfig, favoriten, historie, kat])

  const start = (p: string | null, fav: string | null) => (fav ? `fav:${fav}` : p === 'aktuell' ? 'aktuell' : p)
  const a = params.get('ka') ?? start(params.get('a'), params.get('fa')) ?? optionen[0]?.key
  const b = params.get('kb') ?? start(params.get('b'), params.get('fb')) ?? optionen.find((o) => o.key !== a)?.key
  const A = optionen.find((o) => o.key === a)
  const B = optionen.find((o) => o.key === b)
  const setze = (seite: 'ka' | 'kb', v: string) => { const n = new URLSearchParams(params); n.delete(seite === 'ka' ? 'a' : 'b'); n.delete(seite === 'ka' ? 'fa' : 'fb'); n.set(seite, v); setParams(n) }

  return (
    <div className="space-y-5">
      <Seitenkopf titel="Sub-Vergleich" untertitel="Zwei Zusammenstellungen direkt gegenübergestellt." zurueck="/meins" emoji="⚖️" />
      <div className="grid gap-3 sm:grid-cols-2">
        {(['ka', 'kb'] as const).map((s, i) => (
          <label key={s} className="block">
            <span className="label">Sub {i === 0 ? 'A' : 'B'}</span>
            <select className="eingabe" value={(i === 0 ? a : b) ?? ''} onChange={(e) => setze(s, e.target.value)}>
              {optionen.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
            </select>
          </label>
        ))}
      </div>
      {A && B ? <Tabelle a={A.konfig} b={B.konfig} /> : <Hinweis>Wähle zwei Zusammenstellungen aus.</Hinweis>}
    </div>
  )
}

function Tabelle({ a, b }: { a: SubKonfig; b: SubKonfig }) {
  const kat = useKatalog()
  const pa = preise(a, kat), pb = preise(b, kat)
  const na = naehrwerte(a, kat), nb = naehrwerte(b, kat)
  const ga = geschmackDerKonfig(a, kat), gb = geschmackDerKonfig(b, kat)
  const aa = allergene(a, kat), ab = allergene(b, kat)
  const ea = ernaehrung(a, kat), eb = ernaehrung(b, kat)
  const vergleichbar = na.vollstaendig && nb.vollstaendig
  const namen = (k: SubKonfig) => new Set(bestandteile(k, kat).filter((x) => x.imHauptprodukt).map((x) => kurzname(x.artikel.name)))
  const za = namen(a), zb = namen(b)
  const gemeinsam = [...za].filter((x) => zb.has(x))
  const nurA = [...za].filter((x) => !zb.has(x))
  const nurB = [...zb].filter((x) => !za.has(x))

  const zelle = (wert: number | null, ander: number | null, besser: 'niedrig' | 'hoch' | null, unvollst: boolean, einheit = '') => {
    if (wert === null) return <span className="text-stone-400">unbekannt</span>
    const gewinner = besser && ander !== null && !unvollst && (besser === 'niedrig' ? wert < ander : wert > ander)
    return <span className={`tabular-nums ${gewinner ? 'font-black text-gruen-700' : 'font-semibold'}`}>{unvollst ? 'mind. ' : ''}{wert.toLocaleString('de-DE', { maximumFractionDigits: 1 })}{einheit}</span>
  }

  return (
    <div className="karte overflow-x-auto p-2 sm:p-4">
      <table className="w-full min-w-[520px] text-sm">
        <thead>
          <tr>
            <th className="w-36" />
            <th className="p-2"><SubVisual konfig={a} kompakt className="mx-auto w-full max-w-[220px]" /><p className="font-black">{konfigTitel(a, kat)}</p></th>
            <th className="p-2"><SubVisual konfig={b} kompakt className="mx-auto w-full max-w-[220px]" /><p className="font-black">{konfigTitel(b, kat)}</p></th>
          </tr>
        </thead>
        <tbody className="[&_td]:border-t [&_td]:border-stone-100 [&_td]:p-2 [&_td]:text-center [&_td:first-child]:text-left [&_td:first-child]:font-bold">
          <tr><td>Preis (Richtwert)</td><td>{pa.gesamt === null ? 'unbekannt' : <span className={pb.gesamt !== null && pa.gesamt < pb.gesamt ? 'font-black text-gruen-700' : 'font-semibold'}>{euro(pa.gesamt)}</span>}</td><td>{pb.gesamt === null ? 'unbekannt' : <span className={pa.gesamt !== null && pb.gesamt < pa.gesamt ? 'font-black text-gruen-700' : 'font-semibold'}>{euro(pb.gesamt)}</span>}</td></tr>
          {NAEHRWERT_FELDER.map((f) => (
            <tr key={f}>
              <td>{NAEHRWERT_LABEL[f].name}</td>
              <td>{zelle(na.summe[f], nb.summe[f], f === 'eiweiss' ? 'hoch' : 'niedrig', !na.vollstaendig, ` ${NAEHRWERT_LABEL[f].einheit}`)}</td>
              <td>{zelle(nb.summe[f], na.summe[f], f === 'eiweiss' ? 'hoch' : 'niedrig', !nb.vollstaendig, ` ${NAEHRWERT_LABEL[f].einheit}`)}</td>
            </tr>
          ))}
          <tr><td>Schärfe</td><td><Schaerfe wert={schaerfe(a, kat)} /></td><td><Schaerfe wert={schaerfe(b, kat)} /></td></tr>
          <tr><td>Ernährung</td><td><DiaetBadges {...ea} /></td><td><DiaetBadges {...eb} /></td></tr>
          {GESCHMACK_ACHSEN.map(({ key, label }) => (
            <tr key={key}>
              <td className="font-normal">{label}</td>
              {[ga, gb].map((g, i) => (
                <td key={i}><div className="mx-auto h-2 max-w-32 rounded-full bg-stone-200"><div className="h-2 rounded-full bg-gelb-500" style={{ width: `${(g[key] / 3) * 100}%` }} /></div></td>
              ))}
            </tr>
          ))}
          <tr><td>Nur in diesem Sub</td><td className="text-xs">{nurA.join(', ') || '—'}</td><td className="text-xs">{nurB.join(', ') || '—'}</td></tr>
          <tr><td>Gemeinsam</td><td colSpan={2} className="text-xs">{gemeinsam.join(', ') || '—'}</td></tr>
          <tr><td>Allergene</td><td className="text-xs">{aa.enthalten.map((x) => ALLERGEN_LABEL[x]).join(', ') || 'keine gelistet'}{aa.unbekannt.length ? ' (unvollständig)' : ''}</td><td className="text-xs">{ab.enthalten.map((x) => ALLERGEN_LABEL[x]).join(', ') || 'keine gelistet'}{ab.unbekannt.length ? ' (unvollständig)' : ''}</td></tr>
        </tbody>
      </table>
      {!vergleichbar && (
        <div className="mt-3"><Hinweis art="warnung">Mindestens eine Zusammenstellung hat unvollständige Nährwerte („mind.“). Diese Werte sind nicht direkt vergleichbar – daher wird hier kein „Gewinner“ markiert.</Hinweis></div>
      )}
      <p className="mt-2 text-xs text-stone-500">Grün = günstiger, weniger bzw. mehr Eiweiß. Geschmacksprofil ist eine subjektive Einschätzung.</p>
    </div>
  )
}
