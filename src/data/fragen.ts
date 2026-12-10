/**
 * Fragenpool für den Subway-Führerschein.
 * Die Fragen behandeln das allgemeine Bestellprinzip (keine wechselnden Preise),
 * damit sie bei Sortimentsänderungen möglichst lange gültig bleiben.
 */

export type FrageThema = 'Größen' | 'Brot' | 'Reihenfolge' | 'Hauptzutaten' | 'Käse' | 'Toasten' | 'Gemüse' | 'Soßen' | 'Extras' | 'Menü'

export interface Frage {
  id: string
  thema: FrageThema
  frage: string
  antworten: string[]
  /** Index der richtigen Antwort */
  richtig: number
  erklaerung: string
}

export const FRAGEN: Frage[] = [
  // Größen
  { id: 'g1', thema: 'Größen', frage: 'Welche zwei Größen gibt es typischerweise für einen Sub?', antworten: ['10 cm und 20 cm', '15 cm und 30 cm', 'Klein, Mittel, Groß', '20 cm und 40 cm'], richtig: 1, erklaerung: 'Subs gibt es in 15 cm und 30 cm. Die 30-cm-Variante heißt auch „Footlong“.' },
  { id: 'g2', thema: 'Größen', frage: 'Was bedeutet „Footlong“?', antworten: ['Ein besonders langer Wrap', 'Der 30-cm-Sub', 'Ein Sub mit Pommes', 'Ein Sub zum Mitnehmen'], richtig: 1, erklaerung: 'Ein Fuß sind ungefähr 30 cm – daher der Name für den großen Sub.' },
  { id: 'g3', thema: 'Größen', frage: 'Wie viel Belag hat ein 30-cm-Sub im Vergleich zu einem 15-cm-Sub?', antworten: ['Gleich viel', 'Etwa die doppelte Menge', 'Die dreifache Menge', 'Nur mehr Brot'], richtig: 1, erklaerung: 'Der 30-cm-Sub ist doppelt so lang und wird auch mit der doppelten Menge belegt – deshalb verdoppeln sich auch die Nährwerte.' },
  // Brot
  { id: 'b1', thema: 'Brot', frage: 'Welches Brot ist ein leicht süßliches Vollkornbrot mit Haferflocken?', antworten: ['Italian', 'Honey Oat', 'Cheese Oregano', 'Sesam'], richtig: 1, erklaerung: 'Honey Oat ist mit Honig und Haferflocken – leicht süß und beliebt bei Einsteigern.' },
  { id: 'b2', thema: 'Brot', frage: 'Kostet die Wahl des Brotes beim Sub normalerweise extra?', antworten: ['Ja, jedes Brot kostet anders', 'Nein, das Brot ist im Preis enthalten', 'Nur das Weißbrot ist gratis', 'Nur am Wochenende'], richtig: 1, erklaerung: 'Das Brot gehört zum Sub dazu. Der Preis richtet sich hauptsächlich nach Hauptzutat und Größe.' },
  { id: 'b3', thema: 'Brot', frage: 'Was ist „Italian“ bei Subway?', antworten: ['Eine Pizza', 'Ein mildes Weißbrot', 'Eine Tomatensoße', 'Ein italienischer Käse'], richtig: 1, erklaerung: 'Italian ist das klassische, milde Weißbrot – eine sichere Wahl für den ersten Sub.' },
  { id: 'b4', thema: 'Brot', frage: 'Was brauchst du bei einem Salat nicht auszuwählen?', antworten: ['Hauptzutat', 'Soße', 'Brot', 'Gemüse'], richtig: 2, erklaerung: 'Beim Salat kommen alle Zutaten ohne Brot in eine Schüssel.' },
  // Reihenfolge
  { id: 'r1', thema: 'Reihenfolge', frage: 'Was sagst du typischerweise als Erstes an der Theke?', antworten: ['Welche Soße ich möchte', 'Was ich möchte (z. B. Sub), Größe und Brot', 'Welches Getränk ich möchte', 'Wie ich bezahlen möchte'], richtig: 1, erklaerung: 'Zuerst geht es um Produkt, Größe und Brot – denn damit fängt der Mitarbeiter an zu bauen.' },
  { id: 'r2', thema: 'Reihenfolge', frage: 'Wann kommen Gemüse und Soßen auf den Sub?', antworten: ['Vor dem Brot', 'Nach dem Toasten', 'Vor dem Käse', 'Gar nicht'], richtig: 1, erklaerung: 'Erst Brot, Hauptzutat und Käse, dann wird getoastet – Gemüse und Soßen kommen danach drauf und bleiben frisch.' },
  { id: 'r3', thema: 'Reihenfolge', frage: 'Wann wird bezahlt?', antworten: ['Ganz am Anfang', 'Nach der Brotwahl', 'Am Ende an der Kasse', 'Nach dem Essen am Tisch'], richtig: 2, erklaerung: 'Bezahlt wird am Ende der Theke, wenn dein Sub fertig ist.' },
  { id: 'r4', thema: 'Reihenfolge', frage: 'Ist die Reihenfolge der Fragen in jeder Filiale exakt gleich?', antworten: ['Ja, immer exakt gleich', 'Nein, sie kann leicht abweichen', 'Nur in Berlin anders', 'Es gibt keine Reihenfolge'], richtig: 1, erklaerung: 'Das Grundprinzip ist überall gleich, aber Reihenfolge und Fragen können je nach Filiale etwas variieren.' },
  // Hauptzutaten
  { id: 'h1', thema: 'Hauptzutaten', frage: 'Welche Hauptzutat ist süßlich-würziges Hähnchen?', antworten: ['Tuna', 'Chicken Teriyaki', 'Veggie Delite', 'BBQ Rib'], richtig: 1, erklaerung: 'Chicken Teriyaki ist Hähnchen in süß-würziger Teriyaki-Marinade – ein Einsteiger-Klassiker.' },
  { id: 'h2', thema: 'Hauptzutaten', frage: 'Was ist „Tuna“?', antworten: ['Thunfisch mit Mayonnaise', 'Truthahn', 'Eine Soße', 'Ein Brot'], richtig: 0, erklaerung: 'Tuna ist Thunfisch, mit Mayonnaise angemacht – deshalb schon von sich aus cremig.' },
  { id: 'h3', thema: 'Hauptzutaten', frage: 'Was ist ein Veggie Delite?', antworten: ['Ein Sub mit doppeltem Fleisch', 'Ein Sub nur mit Gemüse (ohne Fleisch)', 'Ein veganer Cookie', 'Ein Getränk'], richtig: 1, erklaerung: 'Der Veggie Delite besteht aus Brot, Gemüse und Soße – ganz ohne Hauptzutat aus Fleisch.' },
  { id: 'h4', thema: 'Hauptzutaten', frage: 'Was bestimmt hauptsächlich den Preis eines Subs?', antworten: ['Die Soße', 'Die Hauptzutat und die Größe', 'Die Menge an Gemüse', 'Die Uhrzeit'], richtig: 1, erklaerung: 'Grundpreis = Hauptzutat + Größe. Brot, Gemüse und Soßen sind enthalten, Extras kosten Aufpreis.' },
  // Käse
  { id: 'k1', thema: 'Käse', frage: 'Musst du Käse auf deinen Sub nehmen?', antworten: ['Ja, Käse ist Pflicht', 'Nein, ohne Käse ist völlig okay', 'Nur bei 30 cm', 'Nur beim Wrap'], richtig: 1, erklaerung: '„Ohne Käse, bitte“ ist eine ganz normale Antwort.' },
  { id: 'k2', thema: 'Käse', frage: 'Was passiert mit dem Käse beim Toasten?', antworten: ['Er wird kalt', 'Er schmilzt', 'Er wird entfernt', 'Er wird zu Soße'], richtig: 1, erklaerung: 'Im Ofen schmilzt der Käse und verbindet sich mit der Hauptzutat.' },
  { id: 'k3', thema: 'Käse', frage: 'Was kostet in der Regel einen Aufpreis?', antworten: ['Eine Portion Käse', 'Extra (doppelter) Käse', 'Kein Käse', 'Käse auf dem Wrap'], richtig: 1, erklaerung: 'Eine Portion Käse ist im Preis enthalten – doppelter Käse kostet extra.' },
  // Toasten
  { id: 't1', thema: 'Toasten', frage: 'Was bedeutet „Toasten“ bei Subway?', antworten: ['Der Sub wird kurz im Ofen erwärmt', 'Man stößt mit Getränken an', 'Das Brot wird in Scheiben geschnitten', 'Der Sub wird frittiert'], richtig: 0, erklaerung: 'Toasten heißt: kurz in den Ofen. Das Brot wird knusprig, der Käse schmilzt.' },
  { id: 't2', thema: 'Toasten', frage: 'Muss ein Sub getoastet werden?', antworten: ['Ja, immer', 'Nein, du entscheidest', 'Nur Subs mit Hähnchen', 'Nur am Abend'], richtig: 1, erklaerung: 'Getoastet oder kalt – beides ist möglich und eine reine Geschmacksfrage.' },
  { id: 't3', thema: 'Toasten', frage: 'Kostet das Toasten extra?', antworten: ['Ja, 50 Cent', 'Nein', 'Nur bei 30 cm', 'Nur mit Käse'], richtig: 1, erklaerung: 'Toasten ist kostenlos.' },
  // Gemüse
  { id: 'v1', thema: 'Gemüse', frage: 'Was ist eine gültige Antwort, wenn du nach Gemüse gefragt wirst?', antworten: ['„Alles, bitte!“', '„Alles außer Oliven, bitte.“', '„Salat, Tomate und Gurke.“', 'Alle drei'], richtig: 3, erklaerung: 'Alle drei Antworten sind völlig in Ordnung. Du entscheidest frei.' },
  { id: 'v2', thema: 'Gemüse', frage: 'Kostet normales Gemüse wie Salat oder Tomaten extra?', antworten: ['Ja, pro Sorte', 'Nein, es ist im Preis enthalten', 'Nur Gurken', 'Ab drei Sorten'], richtig: 1, erklaerung: 'Gemüse gehört zum Sub dazu.' },
  { id: 'v3', thema: 'Gemüse', frage: 'Wie zeigst du am einfachsten, welches Gemüse du möchtest?', antworten: ['Einen Zettel abgeben', 'Sagen oder auf die Zutaten in der Theke zeigen', 'Online vorbestellen', 'Gar nicht, es kommt automatisch'], richtig: 1, erklaerung: 'Die Zutaten liegen sichtbar in der Theke – sagen oder zeigen geht beides.' },
  // Soßen
  { id: 's1', thema: 'Soßen', frage: 'Darfst du mehr als eine Soße wählen?', antworten: ['Nein, nur eine', 'Ja, ein bis zwei sind üblich', 'Nur bei Salaten', 'Nur gegen Aufpreis'], richtig: 1, erklaerung: 'Zwei Soßen sind üblich und kein Problem.' },
  { id: 's2', thema: 'Soßen', frage: 'Welche Soße ist süßlich-mild und passt besonders gut zu Chicken Teriyaki?', antworten: ['Sweet Onion', 'X-spicy Chipotle', 'Balsamico-Essig', 'Senf pur'], richtig: 0, erklaerung: 'Sweet Onion ist süßlich-mild und verstärkt die Teriyaki-Süße.' },
  { id: 's3', thema: 'Soßen', frage: 'Welche Soße ist eher scharf?', antworten: ['Sweet Onion', 'Lite Mayonnaise', 'Chipotle Southwest', 'Honey & Wholegrain Mustard'], richtig: 2, erklaerung: 'Chipotle Southwest ist rauchig-scharf. Die X-spicy-Variante ist noch schärfer.' },
  // Extras
  { id: 'e1', thema: 'Extras', frage: 'Was kostet bei Subway in der Regel einen Aufpreis?', antworten: ['Gemüse', 'Soßen', 'Doppelte Portion Hauptzutat', 'Toasten'], richtig: 2, erklaerung: 'Mehr Fleisch, Extra Käse oder Toppings wie Bacon kosten Aufpreis.' },
  { id: 'e2', thema: 'Extras', frage: 'Was solltest du beachten, wenn du ein Extra bestellst?', antworten: ['Es ist immer kostenlos', 'Der Preis kann je nach Filiale abweichen', 'Man darf nur ein Extra pro Jahr nehmen', 'Extras gibt es nur online'], richtig: 1, erklaerung: 'Preise – auch für Extras – legt jede Filiale selbst fest. In der App sind sie nur Richtwerte.' },
  // Menü
  { id: 'm1', thema: 'Menü', frage: 'Was gehört typischerweise zu einem Menü?', antworten: ['Zwei Subs', 'Hauptprodukt, Getränk und Cookie oder Chips', 'Nur ein Getränk', 'Ein Salat und eine Suppe'], richtig: 1, erklaerung: 'Das Menü ergänzt dein Hauptprodukt um ein Getränk und einen Cookie oder Chips – der genaue Umfang kann je nach Filiale variieren.' },
  { id: 'm2', thema: 'Menü', frage: 'Warum kann sich ein Menü lohnen?', antworten: ['Es ist meist günstiger als alles einzeln', 'Man bekommt einen größeren Sub', 'Man muss nicht bezahlen', 'Es ist schneller fertig'], richtig: 0, erklaerung: 'Getränk und Beilage im Menü sind meist günstiger, als wenn du sie einzeln kaufst.' },
  { id: 'm3', thema: 'Menü', frage: 'Wie sagst du, dass du ein Menü möchtest?', antworten: ['„Als Menü, bitte.“', '„Mit allem!“', '„Doppelt, bitte.“', '„Footlong!“'], richtig: 0, erklaerung: 'Einfach „Als Menü, bitte“ – dann wirst du nach Getränk und Beilage gefragt.' },
]

/** Fragen pro Durchgang und Bestehensgrenze (dokumentiert in BENUTZERANLEITUNG.md) */
export const FRAGEN_PRO_TEST = 12
export const BESTEHEN_AB = 9 // = 75 %

export const TITEL = [
  'Offiziell bereit für die Gemüsetheke – inoffiziell geprüfte Sandwich-Fachkraft',
  'Meisterin oder Meister der Soßenwahl',
  'Zertifizierter Toast-Profi (Ofen-Stufe: goldbraun)',
  'Ehrenmitglied im Club der 15-Zentimeter-Entscheider',
  'Bestellt jetzt ohne Lampenfieber',
  'Geprüfte Brot-Expertise mit Auszeichnung',
  'Darf ab sofort „Footlong“ sagen, ohne rot zu werden',
  'Hat die Gurke im Griff – und die Jalapeño im Blick',
  'Ehrenwerte Hüterin bzw. ehrenwerter Hüter des Sweet-Onion-Geheimnisses',
]
