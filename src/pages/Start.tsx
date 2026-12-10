import { ArrowRight, BookOpen, Dices, GitCompareArrows, GraduationCap, Heart, History, MessageCircle, Sandwich, Search, Sparkles, Store, Users, Wand2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { SubVisual } from '../components/illustration/SubVisual'
import { useApp } from '../context/AppContext'
import { LEERE_KONFIG, type SubKonfig } from '../data/typen'
import { istVollstaendig } from '../lib/berechnung'

const DEMO: SubKonfig = {
  ...LEERE_KONFIG,
  produktart: 'sub', groesse: 30, brotId: 'brot-honey-oat', hauptzutatId: 'haupt-chicken-teriyaki', kaeseIds: ['kaese-scheibenkaese'], toasten: true,
  gemueseIds: ['gemuese-salat', 'gemuese-tomaten', 'gemuese-gurken', 'gemuese-zwiebeln', 'gemuese-paprika'], saucenIds: ['sauce-sweet-onion', 'sauce-chipotle'],
}

const BEGRUESSUNGEN = [
  'Dein erster Sub?',
  'Hunger auf was Neues?',
  'Bereit für die Theke?',
  'Brot, Belag, los!',
  'Heute wird gesubbt.',
]

function Weg({ to, nr, titel, text, icon, stil }: { to: string; nr: number; titel: string; text: string; icon: ReactNode; stil: string }) {
  return (
    <Link to={to} className={`group flex items-center gap-4 rounded-3xl p-5 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-md ${stil}`}>
      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/25 [&>svg]:h-7 [&>svg]:w-7">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-bold uppercase tracking-wide opacity-80">Weg {nr}</span>
        <span className="block text-xl font-black leading-tight">{titel}</span>
        <span className="mt-0.5 block text-sm opacity-90">{text}</span>
      </span>
      <ArrowRight className="h-6 w-6 shrink-0 transition group-hover:translate-x-1" />
    </Link>
  )
}

function Mini({ to, titel, icon }: { to: string; titel: string; icon: ReactNode }) {
  return (
    <Link to={to} className="flex min-h-12 items-center gap-3 rounded-2xl bg-white px-3 py-2 font-bold text-stone-800 ring-1 ring-stone-200 hover:ring-gruen-300 [&>svg]:h-5 [&>svg]:w-5 [&>svg]:shrink-0 [&>svg]:text-gruen-600">
      {icon}
      {titel}
    </Link>
  )
}

export default function Start() {
  const { konfig, profil } = useApp()
  const entwurf = konfig.produktart !== null
  const gruss = BEGRUESSUNGEN[new Date().getDate() % BEGRUESSUNGEN.length]
  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[32px] bg-gruen-700 p-6 text-white sm:p-10">
        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-gelb-500/30 blur-2xl" aria-hidden />
        <div className="relative grid items-center gap-6 md:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="mb-2 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold">Inoffizieller Bestelltrainer für Subway-Neulinge</p>
            <h1 className="text-3xl font-black leading-tight text-white sm:text-5xl">
              {profil ? `Hallo ${profil.name}!` : gruss}<br />
              <span className="text-gelb-500">Kein Problem.</span>
            </h1>
            <p className="mt-3 max-w-md text-white/90">
              Hier lernst du in Ruhe, wie Bestellen bei Subway funktioniert – und gehst am Ende mit einem fertigen Bestellzettel in die Filiale. Versprochen: Niemand schaut komisch.
            </p>
          </div>
          <div className="rounded-3xl bg-white/95 p-3">
            <SubVisual konfig={entwurf && konfig.hauptzutatId ? konfig : DEMO} className="w-full" />
          </div>
        </div>
      </section>

      {entwurf && (
        <Link to={istVollstaendig(konfig) ? '/konfigurator?schritt=uebersicht' : '/konfigurator'} className="karte flex items-center justify-between gap-3 p-4">
          <span><span className="block font-black">{istVollstaendig(konfig) ? 'Deine letzte Zusammenstellung' : 'Dein angefangener Sub wartet'}</span><span className="text-sm text-stone-500">{istVollstaendig(konfig) ? 'Zur Übersicht mit Bestellsatz' : 'Da weitermachen, wo du aufgehört hast'}</span></span>
          <span className="btn-primaer">Öffnen</span>
        </Link>
      )}

      <section aria-labelledby="wege">
        <h2 id="wege" className="mb-3 text-lg font-black">Wo möchtest du anfangen?</h2>
        <div className="grid gap-3 lg:grid-cols-3">
          <Weg to="/konfigurator?schritt=produkt" nr={1} titel="Meinen ersten Sub zusammenstellen" text="Schritt für Schritt, mit Erklärungen und Preis" icon={<Sandwich />} stil="bg-gruen-700 text-white" />
          <Weg to="/berater" nr={2} titel="Herausfinden, was zu mir passt" text="Kurzer Geschmackstest, drei Vorschläge" icon={<Wand2 />} stil="bg-gelb-400 text-gruen-900" />
          <Weg to="/erster-besuch" nr={3} titel="Lernen, wie Subway funktioniert" text="Was passiert an der Theke? Alle Fragen erklärt" icon={<Store />} stil="bg-white text-stone-900" />
        </div>
      </section>

      <section aria-labelledby="mehr" className="grid gap-5 md:grid-cols-3">
        <h2 id="mehr" className="sr-only">Weitere Möglichkeiten</h2>
        <div>
          <h3 className="mb-2 text-sm font-black uppercase tracking-wide text-stone-500">Üben & Wissen</h3>
          <div className="grid gap-2">
            <Mini to="/simulator" titel="Bestellung üben (Simulator)" icon={<MessageCircle />} />
            <Mini to="/entdecken" titel="Zutaten-Lexikon" icon={<Search />} />
            <Mini to="/fuehrerschein" titel="Subway-Führerschein" icon={<GraduationCap />} />
          </div>
        </div>
        <div>
          <h3 className="mb-2 text-sm font-black uppercase tracking-wide text-stone-500">Ideen holen</h3>
          <div className="grid gap-2">
            <Mini to="/empfehlungen" titel="Beliebte Kombis & Signature" icon={<Sparkles />} />
            <Mini to="/zufall" titel="Zufalls-Sub würfeln" icon={<Dices />} />
            <Mini to="/gruppe" titel="Gemeinsam bestellen" icon={<Users />} />
          </div>
        </div>
        <div>
          <h3 className="mb-2 text-sm font-black uppercase tracking-wide text-stone-500">Meins</h3>
          <div className="grid gap-2">
            <Mini to="/favoriten" titel="Meine Favoriten" icon={<Heart />} />
            <Mini to="/historie" titel="Bestellhistorie" icon={<History />} />
            <Mini to="/vergleich" titel="Zwei Subs vergleichen" icon={<GitCompareArrows />} />
          </div>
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
