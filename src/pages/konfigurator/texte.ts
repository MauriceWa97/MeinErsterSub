import type { SchrittId } from '../../lib/schritte'

/** Erklärungen für den Anfängermodus – freundlich, verständlich, mit einem Augenzwinkern. */
export const SCHRITT_TEXTE: Record<SchrittId, { frage: string; erklaerung: string; tipp?: string }> = {
  produkt: {
    frage: 'Was darf es werden?',
    erklaerung:
      'Bei Subway entscheidest du zuerst die Form: klassisch im Brot (Sub), eingerollt im Weizenfladen (Wrap) oder ganz ohne Brot als Salat. In manchen Filialen gibt es inzwischen auch eine Baked Potato.',
    tipp: 'Für den allerersten Besuch ist der Sub die typischste Wahl.',
  },
  groesse: {
    frage: '15 oder 30 Zentimeter?',
    erklaerung:
      '15 cm ist ein normales Mittagessen – ungefähr so lang wie ein Kugelschreiber. 30 cm (auch „Footlong“) ist doppelt so lang und macht auch großen Hunger satt – oder zwei Personen.',
    tipp: 'Unsicher? Nimm 15 cm. Satt wirst du trotzdem.',
  },
  brot: {
    frage: 'Welches Brot darf es sein?',
    erklaerung: 'Das Brot wird vor deinen Augen der Länge nach aufgeschnitten. Jede Sorte schmeckt ein bisschen anders – von mild bis kernig.',
    tipp: 'Italian ist der neutrale Allrounder, Cheese Oregano der würzige Liebling vieler Stammgäste.',
  },
  haupt: {
    frage: 'Was kommt rein?',
    erklaerung:
      'Die Hauptzutat gibt deinem Sub den Namen – z. B. „Chicken Teriyaki“. Du musst nichts Kompliziertes sagen: Nenne einfach den Namen der Sorte.',
    tipp: 'Chicken Teriyaki ist so etwas wie der „Einsteiger-Klassiker“: mild, leicht süßlich und fast immer verfügbar.',
  },
  kaese: {
    frage: 'Mit Käse oder ohne?',
    erklaerung: 'Keine Fangfrage! Käse ist im Preis enthalten und komplett freiwillig. Eine zweite Portion kostet extra.',
    tipp: 'Wenn du toasten lässt, schmilzt Scheibenkäse besonders schön.',
  },
  toasten: {
    frage: 'Getoastet?',
    erklaerung:
      'Toasten bedeutet: Dein Sub kommt mit Hauptzutat und Käse kurz in einen kleinen Ofen. Das Brot wird außen knusprig, der Käse schmilzt und warme Zutaten werden heiß. Gemüse und Soßen kommen erst danach drauf – die bleiben frisch.',
    tipp: 'Bei warmen Hauptzutaten wie Chicken Teriyaki oder Philly Beef ist Toasten fast Pflicht. Bei Tuna ist es Geschmackssache.',
  },
  gemuese: {
    frage: 'Welches Gemüse?',
    erklaerung:
      'Jetzt kommst du an die Gemüsetheke. Du zeigst oder sagst einfach, was du möchtest – alles ohne Aufpreis. Du kannst beliebig viel auswählen oder auch gar nichts.',
    tipp: '„Von allem etwas, außer Oliven“ ist ein völlig normaler Satz an der Theke.',
  },
  sauce: {
    frage: 'Welche Soße?',
    erklaerung: 'Soßen kommen ganz zum Schluss drauf. Mehrere Soßen sind erlaubt – zwei sind beliebt, ab drei wird es schnell sehr saftig.',
    tipp: 'Sweet Onion ist süß und mild, Chipotle rauchig mit leichter Schärfe.',
  },
  gewuerz: {
    frage: 'Noch etwas Salz und Pfeffer?',
    erklaerung: 'Zum Schluss fragt man dich oft, ob du noch Salz und/oder Pfeffer möchtest. Ein einfaches „Ja, beides“ oder „Nein, danke“ genügt.',
  },
  extras: {
    frage: 'Darf es etwas extra sein?',
    erklaerung: 'Extras kosten einen Aufpreis. Typisch sind doppelte Portion Fleisch, Extra-Käse, Bacon oder Guacamole.',
    tipp: 'Für den ersten Besuch brauchst du keine Extras – der Sub ist auch so vollständig.',
  },
  snacks: {
    frage: 'Lust auf einen Snack?',
    erklaerung: 'An der Kasse liegen Cookies und Chips. Manche Filialen haben auch warme Beilagen wie Waffle Fries.',
    tipp: 'Im Menü ist ein Cookie oder Chips schon enthalten – also erst den Menü-Schritt abwarten.',
  },
  getraenke: {
    frage: 'Etwas zu trinken?',
    erklaerung: 'Meist gibt es Flaschengetränke aus dem Kühlschrank, teils auch Heißgetränke. Das Getränk kannst du auch im Menü wählen.',
  },
  menue: {
    frage: 'Einzeln oder als Menü?',
    erklaerung: 'Ein Menü ist ein Paket: dein Sub + ein Getränk + ein Cookie oder Chips – meist günstiger, als alles einzeln zu kaufen.',
  },
  uebersicht: {
    frage: 'Fertig! Deine Bestellung',
    erklaerung: 'Hier siehst du alles auf einen Blick – inklusive fertigem Bestellsatz zum Vorlesen oder Vorzeigen.',
  },
}
