import { Dices } from 'lucide-react'
import { useState } from 'react'
import { EmpfehlungsKarte } from '../components/EmpfehlungsKarte'
import { Hinweis, Seitenkopf } from '../components/ui'
import { useApp } from '../context/AppContext'
import { useKatalog } from '../context/DatenContext'
import type { Produktart } from '../data/typen'
import { vorliebenAusProfil } from '../lib/berater'
import { geschmacksbeschreibung, zufallsSub, type ZufallsErgebnis } from '../lib/empfehlung'
import { KEINE_EINSCHRAENKUNG } from '../lib/filter'

export default function Zufall() {
  const { profil, einschraenkungen } = useApp()
  const kat = useKatalog()
  const [mitProfil, setMitProfil] = useState(Boolean(profil))
  const [mitEinschr, setMitEinschr] = useState(true)
  const [limitAn, setLimitAn] = useState(false)
  const [limit, setLimit] = useState(9)
  const [art, setArt] = useState<Produktart | 'egal'>('sub')
  const [groesse, setGroesse] = useState<15 | 30>(15)
  const [ergebnis, setErgebnis] = useState<ZufallsErgebnis | null>(null)
  const [wurf, setWurf] = useState(0)

  const wuerfeln = () => {
    setWurf((w) => w + 1)
    setErgebnis(zufallsSub(kat, {
      einschraenkungen: mitEinschr ? einschraenkungen : KEINE_EINSCHRAENKUNG,
      vorlieben: mitProfil && profil ? vorliebenAusProfil(profil) : null,
      maxPreis: limitAn ? limit : null,
      produktart: art,
      groesse,
    }))
  }

  return (
    <div className="space-y-5">
      <Seitenkopf titel="Zufalls-Sub" untertitel="Keine Lust zu entscheiden? Der Würfel stellt dir eine sinnvolle, bestellbare Kombination zusammen." emoji="🎲" />
      <div className="karte grid gap-4 p-4 md:grid-cols-2">
        <div className="space-y-3">
          <div>
            <span className="label">Produktart</span>
            <div className="flex flex-wrap gap-2">
              {([['sub', 'Sub'], ['wrap', 'Wrap'], ['salat', 'Salat'], ['egal', 'Egal']] as const).map(([w, l]) => (
                <button key={w} type="button" aria-pressed={art === w} onClick={() => setArt(w)} className={`btn min-h-10 ${art === w ? 'bg-gruen-600 text-white' : 'bg-stone-100'}`}>{l}</button>
              ))}
            </div>
          </div>
          {(art === 'sub' || art === 'egal') && (
            <div>
              <span className="label">Größe (bei Sub)</span>
              <div className="flex gap-2">{([15, 30] as const).map((g) => <button key={g} type="button" aria-pressed={groesse === g} onClick={() => setGroesse(g)} className={`btn min-h-10 ${groesse === g ? 'bg-gruen-600 text-white' : 'bg-stone-100'}`}>{g} cm</button>)}</div>
            </div>
          )}
        </div>
        <div className="space-y-3 text-sm">
          <label className="flex items-center gap-2 font-semibold"><input type="checkbox" className="h-4 w-4 accent-gruen-600" checked={mitProfil} disabled={!profil} onChange={(e) => setMitProfil(e.target.checked)} />Mein Geschmacksprofil berücksichtigen {!profil && <span className="text-stone-400">(kein Profil aktiv)</span>}</label>
          <label className="flex items-center gap-2 font-semibold"><input type="checkbox" className="h-4 w-4 accent-gruen-600" checked={mitEinschr} onChange={(e) => setMitEinschr(e.target.checked)} />Ernährung, Allergien & „Mag ich nicht“ beachten</label>
          <label className="flex items-center gap-2 font-semibold"><input type="checkbox" className="h-4 w-4 accent-gruen-600" checked={limitAn} onChange={(e) => setLimitAn(e.target.checked)} />Maximales Preislimit</label>
          {limitAn && (
            <div className="flex items-center gap-3">
              <input type="range" min={5} max={20} step={0.5} value={limit} onChange={(e) => setLimit(Number(e.target.value))} className="w-full accent-gruen-600" aria-label="Preislimit" />
              <span className="w-20 text-right font-black">{limit.toFixed(2).replace('.', ',')} €</span>
            </div>
          )}
        </div>
        <button type="button" className="btn-gelb text-lg md:col-span-2" onClick={wuerfeln}>
          <Dices key={wurf} className="wackeln h-6 w-6" />{ergebnis ? 'Nochmal würfeln' : 'Würfeln!'}
        </button>
      </div>

      {ergebnis?.ok === true && (
        <div key={wurf} className="mx-auto max-w-md">
          <EmpfehlungsKarte titel="Dein Zufalls-Sub" konfig={ergebnis.konfig} geschmack={geschmacksbeschreibung(ergebnis.konfig, kat)}
            begruendung={[mitEinschr && (einschraenkungen.allergien.length || einschraenkungen.ernaehrung !== 'alles') ? 'Alle Zutaten erfüllen deine hinterlegten Einschränkungen.' : 'Komplett zufällig aus dem regulären Sortiment.', ...(limitAn ? [`Liegt innerhalb deines Limits von ${limit.toFixed(2).replace('.', ',')} €.`] : [])]} />
        </div>
      )}
      {ergebnis?.ok === false && <Hinweis art="warnung" titel="Leider nichts gefunden">{ergebnis.grund}</Hinweis>}
    </div>
  )
}
