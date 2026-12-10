import { CheckCircle2, Copy, FileDown, GitCompareArrows, Heart, Users } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AllergenAnzeige, NaehrwertAnzeige, PreisAnzeige } from '../../components/infos'
import { ProfilInline } from '../../components/ProfilInline'
import { Bestellzettel } from '../../components/Bestellzettel'
import { DiaetBadges, Hinweis, Schaerfe } from '../../components/ui'
import { useApp } from '../../context/AppContext'
import { useKatalog } from '../../context/DatenContext'
import { ernaehrung, istVollstaendig, naehrwerte, preise, schaerfe } from '../../lib/berechnung'
import { bestellsatz } from '../../lib/bestellsatz'
import { db } from '../../lib/db'
import { pruefeArtikel } from '../../lib/filter'
import { bestandteile } from '../../lib/berechnung'
import { kurzname } from '../../lib/text'

const SPRUECHE = [
  'Sieht nach einem echten Profi-Sub aus.',
  'Die Theke wird staunen.',
  'Kein Anfänger-Sub mehr – das ist Handwerk.',
  'Dein Magen hat gerade „Danke“ gesagt.',
  'Gut gewählt. Wirklich.',
]

export function Bestelluebersicht() {
  const { konfig, profil, herkunft, setHerkunft, einschraenkungen } = useApp()
  const kat = useKatalog()
  const nav = useNavigate()
  const [meldung, setMeldung] = useState<string | null>(null)
  const [brauchtProfil, setBrauchtProfil] = useState<null | 'favorit' | 'historie'>(null)
  const satz = bestellsatz(konfig, kat)
  const diaet = ernaehrung(konfig, kat)

  if (!istVollstaendig(konfig)) {
    return <Hinweis art="warnung" titel="Noch nicht ganz fertig">Bitte wähle mindestens Produkt{konfig.produktart === 'sub' ? ', Größe, Brot' : ''} und Hauptzutat.</Hinweis>
  }

  const konflikte = bestandteile(konfig, kat)
    .map((b) => ({ a: b.artikel, p: pruefeArtikel(b.artikel, einschraenkungen) }))
    .filter((x) => !x.p.geeignet || x.p.warnungen.length)

  const speichern = async (art: 'favorit' | 'historie', profilId = profil?.id) => {
    if (!profilId) return setBrauchtProfil(art)
    setBrauchtProfil(null)
    const jetzt = new Date().toISOString()
    if (art === 'favorit') {
      if (herkunft?.favoritId) {
        await db.favoriten.update(herkunft.favoritId, { konfig, geaendert: jetzt })
        setMeldung('Favorit aktualisiert ✔')
      } else {
        const id = await db.favoriten.add({ profilId, konfig, erstellt: jetzt, geaendert: jetzt })
        setHerkunft({ favoritId: id })
        setMeldung('Als Favorit gespeichert ✔')
      }
    } else {
      const n = naehrwerte(konfig, kat)
      await db.historie.add({ profilId, datum: jetzt, konfig, preis: preise(konfig, kat).gesamt, kcal: n.summe.kcal, kcalVollstaendig: n.vollstaendig })
      setMeldung('In deiner Bestellhistorie gespeichert. Guten Appetit! 🥪')
    }
  }

  const kopieren = async () => {
    try {
      await navigator.clipboard.writeText(satz)
      setMeldung('Bestellsatz kopiert ✔')
    } catch {
      setMeldung('Kopieren nicht möglich – bitte Text markieren und manuell kopieren.')
    }
  }

  return (
    <div className="einblenden space-y-5">
      <div>
        <h1 className="text-2xl font-black sm:text-3xl">Fertig! Deine Bestellung</h1>
        <p className="text-stone-600">{SPRUECHE[(konfig.gemueseIds.length + konfig.saucenIds.length + (konfig.hauptzutatId?.length ?? 0)) % SPRUECHE.length]} Zeig den Bestellzettel an der Theke vor oder lies den Satz einfach vor.</p>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Bestellzettel konfig={konfig} name={profil?.name} />
        <div className="space-y-4">
          <section className="karte p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-black">Bestellsatz</h2>
              <button type="button" className="btn-leise min-h-9 text-sm" onClick={kopieren}><Copy className="h-4 w-4" />Kopieren</button>
            </div>
            <p className="mt-2 rounded-2xl bg-gelb-100 p-3 font-semibold">„{satz}“</p>
          </section>

          {meldung && <Hinweis art="erfolg">{meldung}</Hinweis>}
          {brauchtProfil && <ProfilInline onFertig={(id) => void speichern(brauchtProfil, id)} />}

          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="btn-primaer" onClick={() => void speichern('favorit')}><Heart className="h-4 w-4" />{herkunft?.favoritId ? 'Favorit aktualisieren' : 'Als Favorit'}</button>
            <button type="button" className="btn-gelb" onClick={() => void speichern('historie')}><CheckCircle2 className="h-4 w-4" />Bestellt!</button>
            <Link to="/bestellzettel" className="btn-sekundaer"><FileDown className="h-4 w-4" />Export / Teilen</Link>
            <button type="button" className="btn-sekundaer" onClick={() => nav('/vergleich?a=aktuell')}><GitCompareArrows className="h-4 w-4" />Vergleichen</button>
            <button type="button" className="btn-sekundaer col-span-2" onClick={() => nav('/gruppe?neu=aktuell')}><Users className="h-4 w-4" />Zur gemeinsamen Bestellung hinzufügen</button>
          </div>

          {konflikte.length > 0 && (
            <Hinweis art="warnung" titel={`Hinweise zu deinem Profil${profil ? ` (${profil.name})` : ''}`}>
              <ul className="list-disc pl-4">
                {konflikte.map(({ a, p }) => (
                  <li key={a.id + p.gruende.join()}><strong>{kurzname(a.name)}:</strong> {[...p.gruende, ...p.warnungen].join(', ')}</li>
                ))}
              </ul>
            </Hinweis>
          )}
        </div>
      </div>

      <section className="karte p-4">
        <h2 className="mb-3 font-black">Preis (Richtwerte)</h2>
        <PreisAnzeige konfig={konfig} />
      </section>
      <section className="karte p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-black">Nährwerte (gesamte Bestellung)</h2>
          <span className="flex items-center gap-2"><DiaetBadges vegetarisch={diaet.vegetarisch} vegan={diaet.vegan} /><Schaerfe wert={schaerfe(konfig, kat)} /></span>
        </div>
        <NaehrwertAnzeige konfig={konfig} />
      </section>
      <section className="karte p-4">
        <h2 className="mb-3 font-black">Allergene</h2>
        <AllergenAnzeige konfig={konfig} />
      </section>
    </div>
  )
}
