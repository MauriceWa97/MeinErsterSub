import { useMemo, useState } from 'react'
import { EmpfehlungsKarte } from '../components/EmpfehlungsKarte'
import { NaehrwertTabelleArtikel } from '../components/infos'
import { ZutatBild } from '../components/illustration/ZutatBild'
import { Hinweis, Schaerfe, Seitenkopf } from '../components/ui'
import { useApp } from '../context/AppContext'
import { useKatalog } from '../context/DatenContext'
import { KOMBI_KATEGORIEN, KOMBINATIONEN, type KombiKategorie } from '../data/kombinationen'
import { bestandteile, euro } from '../lib/berechnung'
import { vorliebenAusProfil } from '../lib/berater'
import { dreiEmpfehlungen } from '../lib/empfehlung'
import { pruefeArtikel } from '../lib/filter'
import { signatureKonfig } from '../lib/quellenAuswahl'

export default function Empfehlungen() {
  const { profil, einschraenkungen } = useApp()
  const kat = useKatalog()
  const [tab, setTab] = useState<'kombis' | 'signature' | 'fuerdich'>(profil?.testAntworten ? 'fuerdich' : 'kombis')
  const [filter, setFilter] = useState<KombiKategorie | 'Alle'>('Alle')
  const [nurPassend, setNurPassend] = useState(true)

  const kombis = KOMBINATIONEN.filter((k) => filter === 'Alle' || k.kategorien.includes(filter)).map((k) => {
    const konflikte = bestandteile(k.konfig, kat).filter((b) => !pruefeArtikel(b.artikel, einschraenkungen).geeignet).map((b) => b.artikel.name)
    return { ...k, konflikte: [...new Set(konflikte)] }
  })
  const sichtbar = kombis.filter((k) => !nurPassend || k.konflikte.length === 0)
  const fuerDich = useMemo(() => (profil ? dreiEmpfehlungen(kat, vorliebenAusProfil(profil), einschraenkungen) : []), [profil, kat, einschraenkungen])

  return (
    <div className="space-y-5">
      <Seitenkopf titel="Empfehlungen" untertitel="Bewährte Kombinationen, offizielle Signature-Produkte und Vorschläge nur für dich." emoji="💡" />
      <div className="flex flex-wrap gap-2" role="tablist">
        {([['fuerdich', 'Für dich'], ['kombis', 'Beliebte Kombinationen'], ['signature', 'Signature-Produkte']] as const).map(([t, l]) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`btn min-h-10 ${tab === t ? 'bg-gruen-600 text-white' : 'bg-white ring-1 ring-stone-200'}`}>{l}</button>
        ))}
      </div>

      {tab === 'fuerdich' && (
        profil ? (
          <>
            {!profil.testAntworten && <Hinweis art="tipp">Mach den <a href="#/berater" className="font-bold underline">Geschmackstest</a>, damit die Vorschläge wirklich zu dir passen. Bis dahin nutzen wir neutrale Vorlieben.</Hinweis>}
            <div className="grid gap-4 md:grid-cols-3">
              {fuerDich.map((e) => <EmpfehlungsKarte key={e.titel} titel={e.titel} konfig={e.konfig} geschmack={e.geschmack} begruendung={e.begruendung} />)}
            </div>
          </>
        ) : <Hinweis>Lege unter „Profile“ ein Profil an und mach den Geschmackstest, um persönliche Vorschläge zu bekommen.</Hinweis>
      )}

      {tab === 'kombis' && (
        <>
          <Hinweis art="info">Das sind <strong>eigene Rezeptvorschläge</strong> dieser App – keine offiziellen Subway-Produkte. Du kannst sie genau so an der Theke bestellen.</Hinweis>
          <div className="flex flex-wrap gap-1.5">
            {(['Alle', ...KOMBI_KATEGORIEN] as const).map((k) => (
              <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)} className={`rounded-full px-3 py-1.5 text-sm font-bold ring-1 ${filter === k ? 'bg-gelb-500 ring-gelb-500' : 'bg-white ring-stone-200'}`}>{k}</button>
            ))}
          </div>
          {(einschraenkungen.allergien.length > 0 || einschraenkungen.ernaehrung !== 'alles' || einschraenkungen.ungeliebt.length > 0) && (
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" className="h-4 w-4 accent-gruen-600" checked={nurPassend} onChange={(e) => setNurPassend(e.target.checked)} />
              Nur Kombinationen, die zu meinem Profil passen ({kombis.length - sichtbar.length} ausgeblendet)
            </label>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sichtbar.map((k) => (
              <EmpfehlungsKarte key={k.id} titel={k.kategorien[0]} konfig={k.konfig} begruendung={[k.begruendung]}
                badge={<span className="chip bg-white text-stone-600 ring-1 ring-stone-200">Eigener Vorschlag</span>}
                zusatz={k.konflikte.length > 0 ? <p className="text-xs font-semibold text-red-700">Passt nicht zu deinem Profil: {k.konflikte.join(', ')}</p> : <p className="text-xs text-stone-500">{k.kategorien.join(' · ')}</p>} />
            ))}
          </div>
        </>
      )}

      {tab === 'signature' && (
        <>
          <Hinweis art="info">Diese Produkte stammen aus der <strong>offiziellen</strong> Subway-Speisekarte bzw. Nährwertliste („Unsere Kreationen“, Panini). Verfügbarkeit kann je nach Filiale variieren.</Hinweis>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {kat.liste('signature').map((s) => {
              const konfig = signatureKonfig(s)
              const preis = s.preise?.sub15?.wert ?? null
              if (konfig) {
                return <EmpfehlungsKarte key={s.id} titel={s.signatureTyp ?? 'Signature'} konfig={konfig} begruendung={[s.beschreibung]}
                  badge={<span className="chip bg-gelb-400 text-gruen-900">Offiziell</span>}
                  zusatz={<p className="text-xs text-stone-500">{s.naehrwerte ? `Offizieller Nährwert (15 cm): ${s.naehrwerte.kcal} kcal. ` : ''}Signature-Preis 15 cm ca. {euro(preis)}. {s.hinweis ?? ''}</p>} />
              }
              return (
                <article key={s.id} className="karte flex flex-col gap-2 p-4">
                  <div className="flex items-center justify-between"><span className="chip bg-gruen-600 text-white">{s.signatureTyp}</span><span className="chip bg-gelb-400 text-gruen-900">Offiziell</span></div>
                  <ZutatBild dekorativ artikel={s} className="mx-auto h-28 w-28" />
                  <h3 className="text-lg font-black">{s.name}</h3>
                  <p className="text-sm text-stone-600">{s.beschreibung}</p>
                  <Schaerfe wert={s.schaerfe} />
                  <p className="text-sm font-black text-gruen-700">ca. {euro(preis)}</p>
                  <details className="text-sm"><summary className="cursor-pointer font-bold">Offizielle Nährwerte</summary><NaehrwertTabelleArtikel n={s.naehrwerte} /></details>
                  {s.hinweis && <p className="text-xs text-amber-700">{s.hinweis}</p>}
                </article>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
