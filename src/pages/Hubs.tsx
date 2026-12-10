import { GitCompareArrows, GraduationCap, Heart, History, MessageCircle, Search, Store, UserRound, Users } from 'lucide-react'
import { Kachel, Seitenkopf } from '../components/ui'

export function Lernen() {
  return (
    <div>
      <Seitenkopf titel="Lernen" untertitel="Alles, was du für deinen ersten Besuch wissen musst." emoji="🎓" />
      <div className="grid gap-3 sm:grid-cols-2">
        <Kachel to="/erster-besuch" titel="Mein erster Besuch" text="Der komplette Ablauf – Schritt für Schritt" icon={<Store />} farbe="gruen" />
        <Kachel to="/entdecken" titel="Subway entdecken" text="Produkt- und Zutatenlexikon mit Suche" icon={<Search />} farbe="weiss" />
        <Kachel to="/simulator" titel="Bestellsimulator" text="Bestellung mit virtuellem Mitarbeiter üben" icon={<MessageCircle />} farbe="weiss" />
        <Kachel to="/fuehrerschein" titel="Subway-Führerschein" text="Wissenstest mit persönlicher Urkunde" icon={<GraduationCap />} farbe="gelb" />
      </div>
    </div>
  )
}

export function Meins() {
  return (
    <div>
      <Seitenkopf titel="Meins" untertitel="Deine lokal gespeicherten Subs und Profile." emoji="⭐" />
      <div className="grid gap-3 sm:grid-cols-2">
        <Kachel to="/favoriten" titel="Meine Favoriten" text="Öffnen, bearbeiten, vergleichen, exportieren" icon={<Heart />} farbe="gruen" />
        <Kachel to="/historie" titel="Bestellhistorie" text="Vergangene Bestellungen erneut öffnen" icon={<History />} farbe="weiss" />
        <Kachel to="/vergleich" titel="Sub-Vergleich" text="Zwei Zusammenstellungen nebeneinander" icon={<GitCompareArrows />} farbe="weiss" />
        <Kachel to="/gruppe" titel="Gemeinsame Bestellung" text="Mehrere Personen, eine Übersicht" icon={<Users />} farbe="weiss" />
        <Kachel to="/profile" titel="Profile" text="Profile, Ernährung, Allergien, Daten löschen" icon={<UserRound />} farbe="weiss" />
      </div>
    </div>
  )
}
