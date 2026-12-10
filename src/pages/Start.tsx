import { BookOpen, Dices, GitCompareArrows, GraduationCap, Heart, History, MessageCircle, Sandwich, Search, Sparkles, Store, Users, Wand2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SubVisual } from '../components/illustration/SubVisual'
import { Kachel } from '../components/ui'
import { useApp } from '../context/AppContext'
import { LEERE_KONFIG, type SubKonfig } from '../data/typen'
import { istVollstaendig } from '../lib/berechnung'

const DEMO: SubKonfig = {
  ...LEERE_KONFIG,
  produktart: 'sub', groesse: 30, brotId: 'brot-honey-oat', hauptzutatId: 'haupt-chicken-teriyaki', kaeseIds: ['kaese-scheibenkaese'], toasten: true,
  gemueseIds: ['gemuese-salat', 'gemuese-tomaten', 'gemuese-gurken', 'gemuese-zwiebeln', 'gemuese-paprika'], saucenIds: ['sauce-sweet-onion', 'sauce-chipotle'],
}

export default function Start() {
  const { konfig, profil } = useApp()
  const entwurf = konfig.produktart !== null
  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[32px] bg-gruen-600 p-6 text-white sm:p-10">
        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-gelb-500/30 blur-2xl" aria-hidden />
        <div className="relative grid items-center gap-6 md:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="mb-2 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold">Inoffizieller Bestelltrainer für Subway-Neulinge</p>
            <h1 className="text-3xl font-black leading-tight text-white sm:text-5xl">
              {profil ? `Hallo ${profil.name}!` : 'Dein erster Sub?'}<br />
              <span className="text-gelb-500">Kein Problem.</span>
            </h1>
            <p className="mt-3 max-w-md text-white/90">
              Hier lernst du, wie Bestellen bei Subway funktioniert, findest heraus, was dir schmeckt, und gehst mit einem fertigen Bestellzettel in die Filiale.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link to="/konfigurator?schritt=produkt" className="btn-gelb text-lg"><Sandwich className="h-5 w-5" />{entwurf ? 'Weiter bauen' : 'Meinen Sub bauen'}</Link>
              <Link to="/berater" className="btn bg-white/15 text-white ring-2 ring-white/30 hover:bg-white/25"><Wand2 className="h-5 w-5" />Was schmeckt mir?</Link>
            </div>
          </div>
          <div className="rounded-3xl bg-white/95 p-3">
            <SubVisual konfig={entwurf && konfig.hauptzutatId ? konfig : DEMO} className="w-full" />
          </div>
        </div>
      </section>

      {entwurf && istVollstaendig(konfig) && (
        <Link to="/konfigurator?schritt=uebersicht" className="karte flex items-center justify-between gap-3 p-4">
          <span><span className="block font-black">Deine letzte Zusammenstellung</span><span className="text-sm text-stone-500">Zur Übersicht mit Bestellsatz</span></span>
          <span className="btn-primaer">Öffnen</span>
        </Link>
      )}

      <section>
        <h2 className="mb-3 text-lg font-black">🥪 Bestellen</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Kachel to="/konfigurator?schritt=produkt" titel="Mein Sub" text="Schritt für Schritt zusammenstellen" icon={<Sandwich />} farbe="gruen" />
          <Kachel to="/berater" titel="Geschmacksberater" text="Test machen, 3 Vorschläge bekommen" icon={<Wand2 />} farbe="gelb" />
          <Kachel to="/empfehlungen" titel="Empfehlungen" text="Beliebte Kombis & Signature-Subs" icon={<Sparkles />} farbe="weiss" />
          <Kachel to="/zufall" titel="Zufalls-Sub" text="Lass den Würfel entscheiden" icon={<Dices />} farbe="weiss" />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-black">🎓 Lernen</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Kachel to="/erster-besuch" titel="Mein erster Besuch" text="So läuft es im Laden ab" icon={<Store />} farbe="weiss" />
          <Kachel to="/entdecken" titel="Subway entdecken" text="Alle Zutaten im Lexikon" icon={<Search />} farbe="weiss" />
          <Kachel to="/simulator" titel="Bestellsimulator" text="Üben mit dem virtuellen Mitarbeiter" icon={<MessageCircle />} farbe="weiss" />
          <Kachel to="/fuehrerschein" titel="Subway-Führerschein" text="Wissenstest mit Urkunde" icon={<GraduationCap />} farbe="weiss" />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-black">⭐ Meins</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Kachel to="/favoriten" titel="Meine Favoriten" text="Gespeicherte Lieblings-Subs" icon={<Heart />} farbe="weiss" />
          <Kachel to="/historie" titel="Bestellhistorie" text="Was du schon bestellt hast" icon={<History />} farbe="weiss" />
          <Kachel to="/vergleich" titel="Sub-Vergleich" text="Zwei Subs gegenüberstellen" icon={<GitCompareArrows />} farbe="weiss" />
          <Kachel to="/gruppe" titel="Gemeinsam bestellen" text="Bestellungen mehrerer Personen" icon={<Users />} farbe="weiss" />
        </div>
      </section>

      <section className="karte flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
        <BookOpen className="h-10 w-10 shrink-0 text-gruen-600" />
        <p className="text-sm text-stone-600">
          <strong className="text-stone-800">Gut zu wissen:</strong> Alle Produktdaten stammen aus den offiziellen Nährwert- und Allergenlisten von Subway Deutschland (Stand 10–11/2026).
          Preise sind geschätzte Richtwerte. Deine Profile und Favoriten bleiben ausschließlich auf diesem Gerät.
        </p>
      </section>
    </div>
  )
}
