import { ArrowRight, ChevronDown, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Hinweis, Seitenkopf } from '../components/ui'
import { useKatalog } from '../context/DatenContext'
import { euro } from '../lib/berechnung'

const ABLAUF: { emoji: string; titel: string; text: string }[] = [
  { emoji: '🚪', titel: 'Reinkommen & anstellen', text: 'Stell dich vorne an der Theke an – dort, wo die Brote liegen. Die Glasvitrine mit den Zutaten zeigt dir den Weg: Die Bestellung „wandert“ von links nach rechts (oder umgekehrt) an der Theke entlang.' },
  { emoji: '🥖', titel: 'Produkt, Größe & Brot', text: 'Zuerst sagst du, was du möchtest (Sub, Wrap oder Salat), bei Subs die Größe (15 oder 30 cm) und das Brot. Viele sagen alles in einem Satz: „Einen 15er Chicken Teriyaki auf Honey Oat, bitte.“' },
  { emoji: '🍗', titel: 'Hauptzutat', text: 'Falls noch nicht gesagt: Jetzt kommt das Herzstück – Hähnchen, Rind, Thunfisch, vegetarisch oder vegan.' },
  { emoji: '🧀', titel: 'Käse & Toasten', text: 'Du wirst nach Käse gefragt (ohne geht auch) und ob der Sub getoastet werden soll. Dann geht er kurz in den Ofen.' },
  { emoji: '🥬', titel: 'Gemüse', text: 'Jetzt zeigst oder sagst du, welches Gemüse du möchtest. „Alles“ ist eine gültige Antwort – „Alles außer Oliven“ auch.' },
  { emoji: '🥫', titel: 'Soßen & Gewürze', text: 'Ein oder zwei Soßen sind üblich. Salz und Pfeffer gibt es auf Wunsch.' },
  { emoji: '🥤', titel: 'Menü, Snacks, Getränke', text: 'Am Ende kommt oft die Frage, ob du ein Menü möchtest (Getränk + Cookie oder Chips).' },
  { emoji: '💳', titel: 'Bezahlen', text: 'Bezahlt wird am Ende der Theke an der Kasse – in der Regel bar oder mit Karte. Fertig: Guten Appetit!' },
]

export default function ErsterBesuch() {
  const kat = useKatalog()
  const m = kat.daten.menue
  const extras = kat.liste('extra')

  const FRAGEN: { frage: string; antwort: React.ReactNode }[] = [
    { frage: 'Was mache ich, wenn ich den Laden betrete?', antwort: <p>Einfach an der Theke anstellen, wo die Brote liegen. Oft begrüßt dich jemand direkt mit „Hallo, was darf’s sein?“. Du musst nichts vorher ausfüllen oder dir eine Nummer ziehen. Wenn es voll ist: Schau dir in Ruhe die Zutaten in der Vitrine an – so hast du deine Wahl schon im Kopf.</p> },
    { frage: 'Welche Auswahl muss ich zuerst treffen?', antwort: <p>Was du möchtest: Sub (Sandwich), Wrap oder Salat. Bei einem Sub direkt danach die Größe und das Brot. Viele nennen dabei gleich die Hauptzutat mit – das spart eine Runde Rückfragen.</p> },
    { frage: 'Wie bestelle ich die richtige Größe?', antwort: <p>Sag einfach „15 cm“ oder „30 cm“ (auch „Footlong“ genannt). 15 cm ist eine normale Mittagsportion. 30 cm ist doppelt so groß – für großen Hunger oder zum Teilen. Unsicher? Nimm 15 cm, dazu evtl. ein Menü.</p> },
    { frage: 'Wie wähle ich mein Brot?', antwort: <p>Nenne den Namen oder zeig drauf. Für den Anfang sind „Italian“ (mildes Weißbrot) und „Honey Oat“ (leicht süßes Vollkornbrot mit Haferflocken) sichere Wahlen. Alle Sorten erklärt dir das <Link to="/entdecken" className="font-bold underline">Lexikon</Link>.</p> },
    { frage: 'Was bedeutet Toasten?', antwort: <p>Der Sub kommt mit Brot, Hauptzutat und Käse kurz in einen Ofen. Das Brot wird außen knusprig, der Käse schmilzt, die Hauptzutat wird warm. Gemüse und Soßen kommen erst danach drauf und bleiben frisch. Ungetoastet ist der Sub weicher und kalt – beides ist völlig normal.</p> },
    { frage: 'Muss ich Käse nehmen?', antwort: <p>Nein. „Ohne Käse, bitte“ ist eine ganz normale Antwort. Käse ist im Preis enthalten – extra viel Käse kostet Aufpreis.</p> },
    { frage: 'Wie wähle ich Gemüse aus?', antwort: <p>Du sagst nacheinander, was du möchtest, oder zeigst darauf. Es ist normal, mehrere Sorten zu nehmen. Praktische Sätze: „Alles, bitte“ oder „Salat, Tomaten, Gurken und Zwiebeln“. Gemüse kostet nichts extra.</p> },
    { frage: 'Kann ich mehrere Soßen nehmen?', antwort: <p>Ja, zwei Soßen sind üblich und kein Problem. Bei mehr als zwei schauen manche Mitarbeitende kurz überrascht – erlaubt ist es trotzdem. Unsicher, welche passt? Frag einfach: „Welche Soße passt dazu?“</p> },
    { frage: 'Welche Zutaten kosten extra?', antwort: <><p>Brot, Käse (eine Portion), Gemüse, Soßen und Gewürze sind im Preis enthalten. Aufpreis kosten zum Beispiel:</p><ul className="mt-1 list-disc pl-5">{extras.map((e) => <li key={e.id}>{e.name}{e.aufpreis?.p15 != null ? ` – ca. ${euro(e.aufpreis.p15)} (15 cm)` : ''}</li>)}</ul><p>Alle Preise sind geschätzte Richtwerte und können je nach Filiale abweichen.</p></> },
    { frage: 'Wie funktioniert ein Menü?', antwort: <p>{m.beschreibung} Der Aufpreis liegt geschätzt bei ca. {euro(m.aufpreis15)} (15 cm) bzw. {euro(m.aufpreis30)} (30 cm). Sag einfach „Als Menü, bitte“ – dann wirst du nach Getränk und Beilage gefragt. {m.hinweis}</p> },
    { frage: 'Wann bezahle ich?', antwort: <p>Ganz am Ende, wenn dein Sub fertig eingepackt ist. Die Kasse ist am Ende der Theke. Snacks, Cookies und Getränke werden dort oft mit abgerechnet.</p> },
    { frage: 'Was mache ich, wenn ich eine Frage nicht verstehe?', antwort: <p>Einfach nachfragen: „Entschuldigung, was meinen Sie?“ oder „Was würden Sie empfehlen?“. Das hören die Mitarbeitenden ständig – niemand erwartet, dass du alle Fachbegriffe kennst. Im <Link to="/simulator" className="font-bold underline">Bestellsimulator</Link> kannst du das vorher in Ruhe üben.</p> },
    { frage: 'Kann ich eine vorbereitete Bestellung vorzeigen?', antwort: <p>Ja. Stell deinen Sub im Konfigurator zusammen und öffne den <Link to="/bestellzettel" className="font-bold underline">Bestellzettel</Link> auf dem Handy. Du kannst ihn vorlesen (der fertige Bestellsatz steht drauf) oder dem Mitarbeiter einfach zeigen. Das ist völlig in Ordnung und spart Nerven.</p> },
  ]

  return (
    <div className="space-y-6">
      <Seitenkopf titel="Mein erster Besuch" untertitel="Keine Panik an der Theke: So läuft ein Besuch bei Subway ab – Schritt für Schritt." emoji="🏪" />

      <Hinweis art="tipp" titel="Gut zu wissen">
        <p>Jede Filiale ist ein bisschen anders: Reihenfolge, Fragen und einzelne Zutaten können abweichen. Das ist normal – im Zweifel einfach sagen, was du möchtest, und dem Ablauf folgen.</p>
      </Hinweis>

      <section>
        <h2 className="mb-3 text-xl font-black">Der Ablauf an der Theke</h2>
        <ol className="relative space-y-3 border-l-4 border-gruen-200 pl-6">
          {ABLAUF.map((s, i) => (
            <li key={s.titel} className="karte relative p-4">
              <span className="absolute -left-[2.6rem] top-4 grid h-9 w-9 place-items-center rounded-full bg-gruen-600 text-lg text-white shadow" aria-hidden>{s.emoji}</span>
              <p className="text-xs font-bold uppercase tracking-wide text-gruen-700">Schritt {i + 1}</p>
              <p className="font-black">{s.titel}</p>
              <p className="text-sm text-stone-700">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-black">Häufige Fragen</h2>
        <div className="space-y-2">
          {FRAGEN.map((f) => (
            <details key={f.frage} className="karte group p-0">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 font-bold">
                {f.frage}
                <ChevronDown className="h-5 w-5 shrink-0 transition group-open:rotate-180" />
              </summary>
              <div className="space-y-1.5 px-4 pb-4 text-sm text-stone-700">{f.antwort}</div>
            </details>
          ))}
        </div>
      </section>

      <section className="karte grid gap-3 bg-gruen-600 p-5 text-white sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <p className="text-lg font-black">Bereit für eine Generalprobe?</p>
          <p className="text-sm opacity-90">Im Bestellsimulator spielst du eine Bestellung mit einem virtuellen Mitarbeiter durch – ohne Warteschlange hinter dir.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/simulator" className="btn-gelb"><MessageCircle className="h-5 w-5" />Zum Simulator</Link>
          <Link to="/konfigurator" className="btn bg-white/15 text-white">Sub zusammenstellen <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </div>
  )
}
