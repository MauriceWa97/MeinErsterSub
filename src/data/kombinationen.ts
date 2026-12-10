import { LEERE_KONFIG, type SubKonfig } from './typen'

export const KOMBI_KATEGORIEN = ['Für Anfänger', 'Mild', 'Würzig', 'Scharf', 'Cremig', 'Süßlich', 'Frisch', 'Herzhaft', 'Proteinreich', 'Vegetarisch', 'Vegan'] as const
export type KombiKategorie = (typeof KOMBI_KATEGORIEN)[number]

export interface Kombination {
  id: string
  titel: string
  kategorien: KombiKategorie[]
  begruendung: string
  konfig: SubKonfig
}

/** Eigene Rezeptvorschläge (keine offiziellen Subway-Produkte). */
function k(p: Partial<SubKonfig>): SubKonfig {
  return { ...LEERE_KONFIG, produktart: 'sub', groesse: 15, toasten: true, ...p }
}

const BASIS = ['gemuese-salat', 'gemuese-tomaten', 'gemuese-gurken']

export const KOMBINATIONEN: Kombination[] = [
  {
    id: 'k-teriyaki-klassiker', titel: 'Teriyaki-Klassiker', kategorien: ['Für Anfänger', 'Süßlich', 'Mild'],
    begruendung: 'Der Einsteiger-Favorit: süßlich-würziges Hähnchen, mildes Honey-Oat-Brot und Sweet Onion verstärkt die Teriyaki-Süße. Kann man nichts falsch machen.',
    konfig: k({ brotId: 'brot-honey-oat', hauptzutatId: 'haupt-chicken-teriyaki', kaeseIds: ['kaese-scheibenkaese'], gemueseIds: [...BASIS, 'gemuese-zwiebeln'], saucenIds: ['sauce-sweet-onion'] }),
  },
  {
    id: 'k-rotisserie-mild', titel: 'Hähnchen ganz entspannt', kategorien: ['Für Anfänger', 'Mild', 'Cremig'],
    begruendung: 'Pures Hähnchen, cremiger Frischkäse und Honig-Senf – mild, rund, ohne Überraschungen.',
    konfig: k({ brotId: 'brot-italian', hauptzutatId: 'haupt-rotisserie', kaeseIds: ['kaese-frischkaese'], gemueseIds: [...BASIS, 'gemuese-paprika'], saucenIds: ['sauce-honey-mustard'] }),
  },
  {
    id: 'k-tuna-cremig', titel: 'Thunfisch-Creme kalt', kategorien: ['Für Anfänger', 'Cremig', 'Mild'],
    begruendung: 'Tuna ist von Haus aus cremig. Kalt serviert mit Gurke und Mais wird er frisch und leicht süßlich. Keine zusätzliche Mayo nötig – die steckt schon drin.',
    konfig: k({ brotId: 'brot-honey-oat', hauptzutatId: 'haupt-tuna', kaeseIds: ['kaese-scheibenkaese'], toasten: false, gemueseIds: ['gemuese-salat', 'gemuese-gurken', 'gemuese-mais', 'gemuese-zwiebeln'], saucenIds: [] }),
  },
  {
    id: 'k-ham-leicht', titel: 'Schinken-Leichtgewicht', kategorien: ['Für Anfänger', 'Mild', 'Frisch'],
    begruendung: 'Kochschinken auf kernigem Vollkornbrot mit viel Gemüse – leicht, frisch und kalorienarm.',
    konfig: k({ brotId: 'brot-vollkorn', hauptzutatId: 'haupt-ham', kaeseIds: ['kaese-scheibenkaese'], toasten: false, gemueseIds: [...BASIS, 'gemuese-paprika', 'gemuese-rucola'], saucenIds: ['sauce-honey-mustard'] }),
  },
  {
    id: 'k-fajita-fiesta', titel: 'Fajita mit Rauch', kategorien: ['Würzig', 'Herzhaft'],
    begruendung: 'Mexikanisch gewürztes Hähnchen trifft rauchige Chipotle und Guacamole als cremigen Ausgleich. Mais und Paprika bringen Süße.',
    konfig: k({ brotId: 'brot-cheese-oregano', hauptzutatId: 'haupt-chicken-fajita', kaeseIds: ['kaese-cheddar'], gemueseIds: ['gemuese-salat', 'gemuese-paprika', 'gemuese-zwiebeln', 'gemuese-mais'], saucenIds: ['sauce-chipotle'], extraIds: ['topping-guacamole'] }),
  },
  {
    id: 'k-bmt-wuerzig', titel: 'Italienische Wurst-Platte', kategorien: ['Würzig', 'Herzhaft'],
    begruendung: 'Salami, Peperoni-Salami und Schinken mit Oliven und Jalapeños – wie ein italienisches Panino mit Pfiff.',
    konfig: k({ brotId: 'brot-cheese-oregano', hauptzutatId: 'haupt-italian-bmt', kaeseIds: ['kaese-mozzarella-emmental'], gemueseIds: [...BASIS, 'gemuese-zwiebeln', 'gemuese-oliven'], saucenIds: ['sauce-chipotle'] }),
  },
  {
    id: 'k-tandoori-indisch', titel: 'Tandoori mit Joghurt', kategorien: ['Würzig', 'Frisch'],
    begruendung: 'Indisch gewürztes Hähnchen braucht etwas Kühles: Joghurt-Soße und Gurke sorgen für Frische, rote Zwiebeln für Biss.',
    konfig: k({ brotId: 'brot-italian', hauptzutatId: 'haupt-chicken-tandoori', kaeseIds: ['kaese-scheibenkaese'], gemueseIds: ['gemuese-salat', 'gemuese-gurken', 'gemuese-zwiebeln', 'gemuese-tomaten'], saucenIds: ['sauce-joghurt', 'sauce-sweet-onion'] }),
  },
  {
    id: 'k-scharf-patty', titel: 'Feuer-Patty', kategorien: ['Scharf', 'Vegan'],
    begruendung: 'Würziges veganes Patty, Jalapeños und X-spicy Chipotle: richtig scharf. Garlic & Herb fängt die Hitze etwas ab.',
    konfig: k({ brotId: 'brot-italian', hauptzutatId: 'haupt-spicy-vegan-patty', kaeseIds: ['kaese-vegan-slices'], gemueseIds: [...BASIS, 'gemuese-jalapenos', 'gemuese-zwiebeln'], saucenIds: ['sauce-xspicy-chipotle', 'sauce-garlic-herb'] }),
  },
  {
    id: 'k-scharf-nacho', titel: 'Nacho-Hitze', kategorien: ['Scharf', 'Herzhaft'],
    begruendung: 'Knusprige Nacho-Chicken-Bites mit Cheddar, Jalapeños und extra scharfer Chipotle – für alle, die es wissen wollen.',
    konfig: k({ brotId: 'brot-cheese-oregano', hauptzutatId: 'haupt-nacho-chicken', kaeseIds: ['kaese-cheddar'], gemueseIds: ['gemuese-salat', 'gemuese-tomaten', 'gemuese-jalapenos', 'gemuese-zwiebeln'], saucenIds: ['sauce-xspicy-chipotle'] }),
  },
  {
    id: 'k-philly-cheesesteak', titel: 'Philly mit Käseschmelz', kategorien: ['Herzhaft', 'Cremig'],
    begruendung: 'Rindfleisch-Streifen getoastet mit doppelt Käse – das Cheesesteak-Gefühl. Chipotle gibt Rauch dazu.',
    konfig: k({ brotId: 'brot-italian', hauptzutatId: 'haupt-philly', kaeseIds: ['kaese-scheibenkaese'], extraIds: ['extra-kaese'], gemueseIds: ['gemuese-paprika', 'gemuese-zwiebeln', 'gemuese-salat'], saucenIds: ['sauce-chipotle'] }),
  },
  {
    id: 'k-bbq-rauch', titel: 'BBQ-Rauchwolke', kategorien: ['Herzhaft', 'Süßlich'],
    begruendung: 'BBQ Rib mit BBQ-Soße, Cheddar und Röstzwiebeln – rauchig, süß und deftig wie vom Grill.',
    konfig: k({ brotId: 'brot-italian', hauptzutatId: 'haupt-bbq-rib', kaeseIds: ['kaese-cheddar'], gemueseIds: ['gemuese-salat', 'gemuese-zwiebeln', 'gemuese-gewuerzgurken', 'topping-roestzwiebeln'], saucenIds: ['sauce-bbq'] }),
  },
  {
    id: 'k-caesar-chicken', titel: 'Caesar-Style Hähnchen', kategorien: ['Cremig', 'Herzhaft'],
    begruendung: 'Rotisserie-Hähnchen mit Caesar-Soße und Bacon – angelehnt an den Caesar Salad, nur im Brot.',
    konfig: k({ brotId: 'brot-cheese-oregano', hauptzutatId: 'haupt-rotisserie', kaeseIds: ['kaese-mozzarella-emmental'], gemueseIds: ['gemuese-salat', 'gemuese-tomaten'], saucenIds: ['sauce-caesar'], extraIds: ['extra-bacon'] }),
  },
  {
    id: 'k-protein-doppelt', titel: 'Doppeltes Hähnchen', kategorien: ['Proteinreich'],
    begruendung: 'Doppelte Portion Chicken Tandoori (18 g Eiweiß pro Portion – der Spitzenwert unter den Einzelzutaten) auf Vollkorn. Viel Eiweiß, wenig Fett.',
    konfig: k({ brotId: 'brot-vollkorn', hauptzutatId: 'haupt-chicken-tandoori', extraIds: ['extra-doppelt-fleisch'], kaeseIds: [], gemueseIds: [...BASIS, 'gemuese-paprika', 'gemuese-zwiebeln'], saucenIds: ['sauce-joghurt'] }),
  },
  {
    id: 'k-protein-teriyaki', titel: 'Teriyaki doppelt', kategorien: ['Proteinreich', 'Süßlich'],
    begruendung: 'Doppelt Chicken Teriyaki – proteinreich und trotzdem einsteigerfreundlich.',
    konfig: k({ brotId: 'brot-vollkorn', hauptzutatId: 'haupt-chicken-teriyaki', extraIds: ['extra-doppelt-fleisch'], kaeseIds: ['kaese-scheibenkaese'], gemueseIds: [...BASIS, 'gemuese-zwiebeln'], saucenIds: ['sauce-sweet-onion'] }),
  },
  {
    id: 'k-salat-fajita', titel: 'Fajita-Salat leicht', kategorien: ['Proteinreich', 'Frisch'],
    begruendung: 'Als Salat ohne Brot: Laut offizieller Referenz nur rund 98 kcal bei 14 g Eiweiß (Standard-Zusammenstellung).',
    konfig: { ...LEERE_KONFIG, produktart: 'salat', hauptzutatId: 'haupt-chicken-fajita', kaeseIds: [], gemueseIds: ['gemuese-salat', 'gemuese-tomaten', 'gemuese-gurken', 'gemuese-paprika', 'gemuese-mais'], saucenIds: ['sauce-balsamico', 'sauce-olivenoel'] },
  },
  {
    id: 'k-veggie-frisch', titel: 'Gemüsegarten', kategorien: ['Vegetarisch', 'Frisch'],
    begruendung: 'Veggie Delite mit Frischkäse, allem Gemüse und Guacamole – frisch, cremig und sättigend.',
    konfig: k({ brotId: 'brot-vollkorn', hauptzutatId: 'haupt-veggie-delite', kaeseIds: ['kaese-frischkaese'], toasten: false, gemueseIds: ['gemuese-salat', 'gemuese-tomaten', 'gemuese-gurken', 'gemuese-paprika', 'gemuese-zwiebeln', 'gemuese-mais', 'gemuese-oliven'], saucenIds: ['sauce-sweet-onion'], extraIds: ['topping-guacamole'] }),
  },
  {
    id: 'k-veggie-kaese', titel: 'Käse-Gemüse warm', kategorien: ['Vegetarisch', 'Cremig'],
    begruendung: 'Getoastetes Cheese-Oregano-Brot mit geriebenem Käse, dazu Gemüse und Garlic & Herb – wie eine kleine Gemüse-Pizza.',
    konfig: k({ brotId: 'brot-cheese-oregano', hauptzutatId: 'haupt-veggie-delite', kaeseIds: ['kaese-mozzarella-emmental'], gemueseIds: ['gemuese-tomaten', 'gemuese-paprika', 'gemuese-zwiebeln', 'gemuese-oliven', 'gemuese-salat'], saucenIds: ['sauce-garlic-herb'] }),
  },
  {
    id: 'k-vegan-teriyaki', titel: 'Veganer Teriyaki', kategorien: ['Vegan', 'Süßlich', 'Für Anfänger'],
    begruendung: 'Der Teriyaki-Klassiker in vegan: Soja-Streifen, Vegan Slices und vegane Sweet Onion.',
    konfig: k({ brotId: 'brot-italian', hauptzutatId: 'haupt-pb-chicken-teriyaki', kaeseIds: ['kaese-vegan-slices'], gemueseIds: [...BASIS, 'gemuese-zwiebeln'], saucenIds: ['sauce-sweet-onion'] }),
  },
  {
    id: 'k-vegan-garlic', titel: 'Vegan mit Knoblauch', kategorien: ['Vegan', 'Würzig'],
    begruendung: 'Spicy Vegan Patty mit Guacamole und Garlic & Herb – würzig, cremig und komplett pflanzlich.',
    konfig: k({ brotId: 'brot-vollkorn', hauptzutatId: 'haupt-spicy-vegan-patty', kaeseIds: [], gemueseIds: [...BASIS, 'gemuese-rucola', 'gemuese-zwiebeln'], saucenIds: ['sauce-garlic-herb'], extraIds: ['topping-guacamole'] }),
  },
  {
    id: 'k-beef-chili', titel: 'Chili im Brot', kategorien: ['Würzig', 'Herzhaft'],
    begruendung: 'Das neue Beef Chili mit Cheddar und Jalapeños – wie Chili con Carne zum Mitnehmen. Hinweis: neues Produkt, nicht überall verfügbar.',
    konfig: k({ brotId: 'brot-italian', hauptzutatId: 'haupt-beef-chili', kaeseIds: ['kaese-cheddar'], gemueseIds: ['gemuese-salat', 'gemuese-zwiebeln', 'gemuese-jalapenos'], saucenIds: ['sauce-sweet-onion'] }),
  },
  {
    id: 'k-wrap-chicken', titel: 'Hähnchen-Wrap Honig-Senf', kategorien: ['Für Anfänger', 'Mild'],
    begruendung: 'Im Wrap wird alles schön kompakt. Rotisserie mit Honig-Senf ist mild und lecker.',
    konfig: { ...LEERE_KONFIG, produktart: 'wrap', brotId: 'brot-wrap', hauptzutatId: 'haupt-rotisserie', kaeseIds: ['kaese-scheibenkaese'], toasten: true, gemueseIds: [...BASIS], saucenIds: ['sauce-honey-mustard'] },
  },
  {
    id: 'k-sweet-heat', titel: 'Süß trifft scharf', kategorien: ['Süßlich', 'Scharf'],
    begruendung: 'Teriyaki-Süße plus Jalapeño-Schärfe: Die Kombination aus Sweet Onion und Chipotle macht es spannend.',
    konfig: k({ brotId: 'brot-honey-oat', hauptzutatId: 'haupt-chicken-teriyaki', kaeseIds: ['kaese-cheddar'], gemueseIds: [...BASIS, 'gemuese-jalapenos'], saucenIds: ['sauce-sweet-onion', 'sauce-chipotle'] }),
  },
]
