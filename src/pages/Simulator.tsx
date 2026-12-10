import { ArrowRight, HelpCircle, Lightbulb, RefreshCw, RotateCcw, Send } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { SubVisual } from '../components/illustration/SubVisual'
import { useOeffnen } from '../components/KonfigKarte'
import { Hinweis, Seitenkopf } from '../components/ui'
import { useKatalog } from '../context/DatenContext'
import { LEERE_KONFIG, type Artikel, type SubKonfig } from '../data/typen'
import { euro, preise } from '../lib/berechnung'
import { bestellsatz } from '../lib/bestellsatz'
import type { Katalog } from '../lib/katalog'
import { aufzaehlung, kurzname, zufall } from '../lib/text'

/**
 * Regelbasierter Bestellsimulator.
 * Ein einfacher Zustandsautomat: Jede Phase hat Fragen (mehrere Varianten), Antwortoptionen,
 * eine Erklärung („Was heißt das?“), eine Empfehlung und Reaktionen. Freitext wird über
 * einfache Schlüsselwort-Erkennung den Optionen zugeordnet.
 */

type Phase = 'produkt' | 'groesse' | 'brot' | 'haupt' | 'kaese' | 'toasten' | 'gemuese' | 'sauce' | 'gewuerz' | 'menue' | 'menueGetraenk' | 'menueBeilage' | 'fertig' | 'bezahlt'

interface Nachricht { von: 'ma' | 'du'; text: string; id: number }
interface Option { id: string; label: string }

const FRAGEN: Record<Phase, string[]> = {
  produkt: [
    'Willkommen! Bereit für dein erstes Sandwich-Abenteuer? Möchtest du einen Sub, einen Wrap oder einen Salat?',
    'Hallo und herzlich willkommen! Was darf’s heute werden – Sub, Wrap oder Salat?',
    'Hi! Schön, dass du da bist. Sub, Wrap oder doch lieber Salat?',
  ],
  groesse: ['15 oder 30 Zentimeter? Heute entscheidet dein Hunger.', 'Welche Größe darf’s sein – 15 cm oder die große 30-cm-Variante?', 'Kleiner oder großer Hunger? 15 oder 30 cm?'],
  brot: ['Welches Brot darf es sein?', 'Super. Und auf welchem Brot?', 'Dann brauchen wir noch ein Brot. Welches hättest du gerne?'],
  haupt: ['Und was soll rein? Welche Hauptzutat möchtest du?', 'Jetzt das Herzstück: Was kommt als Hauptzutat drauf?', 'Welcher Belag soll es werden?'],
  kaese: ['Mit Käse oder ohne? Keine Sorge, das ist keine Fangfrage.', 'Möchtest du Käse dazu? Wenn ja, welchen?', 'Käse? Wir haben ein paar Sorten – oder ganz ohne.'],
  toasten: ['Soll ich ihn toasten?', 'Einmal kurz in den Ofen – also getoastet – oder lieber kalt?', 'Getoastet oder ungetoastet?'],
  gemuese: ['Welches Gemüse darf drauf? Du kannst mehrere auswählen – sag Bescheid, wenn du fertig bist.', 'Jetzt kommt die Gemüsetheke! Was hättest du gerne? Einfach mehrere antippen und dann „Fertig“.', 'Welches Gemüse möchtest du? „Alles“ ist übrigens auch eine Antwort.'],
  sauce: ['Welche Soße möchtest du?', 'Und welche Soße kommt drauf? Ein oder zwei sind üblich.', 'Soßen-Zeit! Welche darf’s sein?'],
  gewuerz: ['Noch Salz und Pfeffer?', 'Ein bisschen Salz oder Pfeffer obendrauf?', 'Gewürze gefällig – Salz, Pfeffer oder beides?'],
  menue: ['Möchtest du das als Menü – mit Getränk und Cookie oder Chips?', 'Darf’s ein Menü sein? Dann gibt’s ein Getränk und einen Cookie oder Chips dazu.', 'Als Menü oder einzeln?'],
  menueGetraenk: ['Welches Getränk möchtest du zum Menü?', 'Prima! Welches Getränk darf’s sein?'],
  menueBeilage: ['Und dazu einen Cookie oder Chips?', 'Cookie oder Chips? Schwierige Entscheidung, ich weiß.'],
  fertig: ['Alles klar, ich fasse kurz zusammen:'],
  bezahlt: [''],
}

const HILFE: Partial<Record<Phase, string>> = {
  produkt: 'Ein Sub ist ein längliches Sandwich – der Klassiker. Beim Wrap wird alles in einen Weizenfladen gerollt. Beim Salat kommt alles ohne Brot in eine Schüssel. Für den Anfang ist der Sub die typische Wahl.',
  groesse: '15 cm ist eine normale Mittagsportion. 30 cm (auch „Footlong“) ist doppelt so lang mit doppelt so viel Belag – für großen Hunger oder zum Teilen.',
  brot: 'Die Brote unterscheiden sich vor allem im Geschmack: Italian ist ein mildes Weißbrot, Honey Oat ein leicht süßes Vollkornbrot mit Haferflocken, Cheese Oregano hat eine Käse-Kräuter-Kruste. Alle sind im Preis enthalten.',
  haupt: 'Die Hauptzutat ist der Belag, der dem Sub seinen Namen gibt – zum Beispiel Hähnchen, Rind, Thunfisch oder etwas Vegetarisches. Die Hauptzutat bestimmt auch den Grundpreis.',
  kaese: 'Käse ist im Preis enthalten. Du kannst eine Sorte wählen oder einfach „ohne Käse“ sagen – beides ist völlig normal.',
  toasten: 'Toasten heißt: Der Sub kommt mit Brot, Belag und Käse kurz in einen Ofen. Brot wird knusprig, Käse schmilzt. Gemüse und Soßen kommen erst danach drauf.',
  gemuese: 'Gemüse ist im Preis enthalten, du kannst so viel auswählen, wie du magst. Du entscheidest nur, ob es drauf kommt oder nicht – die Menge legt die Filiale fest.',
  sauce: 'Soßen sind im Preis enthalten. Ein bis zwei sind üblich. Du kannst auch ganz ohne bestellen.',
  gewuerz: 'Salz und Pfeffer werden auf Wunsch über den Belag gestreut. Kostet nichts.',
  menue: 'Ein Menü ist dein Hauptprodukt plus ein Getränk und ein Cookie oder Chips zu einem Aufpreis – meist günstiger als alles einzeln.',
  menueGetraenk: 'Zur Auswahl stehen die Menü-Getränke. Welche es genau gibt, hängt von der Filiale ab.',
  menueBeilage: 'Cookies sind große, weiche Kekse. Chips gibt es in kleinen Tüten.',
}

const REAKTION = ['Sehr gute Wahl!', 'Notiert!', 'Klasse, mach ich dir.', 'Kommt sofort.', 'Läuft!', 'Gute Entscheidung.', 'Mmh, das wird lecker.']
const NOCHMAL = ['Kein Problem, ich frag nochmal:', 'Klar, gerne nochmal:', 'Alles gut, ich wiederhole:']
const NICHT_VERSTANDEN = [
  'Hm, das habe ich leider nicht verstanden. Tipp einfach eine der Möglichkeiten an – oder frag „Was heißt das?“.',
  'Ups, da komme ich nicht ganz mit. Du kannst auch einfach auf eine der Antworten tippen.',
]

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss')

function naechste(p: Phase, k: SubKonfig): Phase {
  const reihe: Phase[] = ['produkt']
  if (k.produktart === 'sub') reihe.push('groesse', 'brot')
  reihe.push('haupt', 'kaese')
  if (k.produktart === 'sub' || k.produktart === 'wrap') reihe.push('toasten')
  reihe.push('gemuese', 'sauce', 'gewuerz', 'menue')
  if (k.menue) reihe.push('menueGetraenk', 'menueBeilage')
  reihe.push('fertig')
  const i = reihe.indexOf(p)
  return reihe[Math.min(i + 1, reihe.length - 1)]
}

function optionen(p: Phase, k: SubKonfig, kat: Katalog): Option[] {
  const art = (a: Artikel) => ({ id: a.id, label: kurzname(a.name) })
  switch (p) {
    case 'produkt':
      return [{ id: 'sub', label: 'Sub' }, { id: 'wrap', label: 'Wrap' }, { id: 'salat', label: 'Salat' }]
    case 'groesse':
      return [{ id: '15', label: '15 cm' }, { id: '30', label: '30 cm' }]
    case 'brot':
      return kat.liste('brot').filter((b) => b.id !== 'brot-wrap').map(art)
    case 'haupt':
      return kat.liste('hauptzutat').filter((h) => h.produktarten?.includes(k.produktart ?? 'sub')).map(art)
    case 'kaese':
      return [...kat.liste('kaese').map(art), { id: 'ohne', label: 'Ohne Käse' }]
    case 'toasten':
      return [{ id: 'ja', label: 'Ja, getoastet' }, { id: 'nein', label: 'Nein, kalt' }]
    case 'gemuese':
      return kat.liste('gemuese').map(art)
    case 'sauce':
      return kat.liste('sauce').map(art)
    case 'gewuerz':
      return [{ id: 'beides', label: 'Salz & Pfeffer' }, { id: 'gewuerz-salz', label: 'Nur Salz' }, { id: 'gewuerz-pfeffer', label: 'Nur Pfeffer' }, { id: 'nein', label: 'Nein, danke' }]
    case 'menue':
      return [{ id: 'ja', label: 'Ja, als Menü' }, { id: 'nein', label: 'Nein, einzeln' }]
    case 'menueGetraenk':
      return kat.daten.menue.getraenke.map((id) => kat.get(id)).filter((a): a is Artikel => Boolean(a?.aktiv)).map(art)
    case 'menueBeilage':
      return kat.daten.menue.beilagen.map((id) => kat.get(id)).filter((a): a is Artikel => Boolean(a?.aktiv)).map(art)
    default:
      return []
  }
}

const MULTI: Phase[] = ['gemuese', 'sauce']
const AENDERN_LABEL: Partial<Record<Phase, string>> = { brot: 'Brot', haupt: 'Hauptzutat', kaese: 'Käse', gemuese: 'Gemüse', sauce: 'Soße' }
const AENDERN_ARTIKEL: Partial<Record<Phase, string>> = { brot: 'beim Brot', haupt: 'bei der Hauptzutat', kaese: 'beim Käse', sauce: 'bei der Soße' }

function empfehlung(p: Phase, k: SubKonfig, kat: Katalog): { text: string; ids: string[] } {
  const haupt = kat.get(k.hauptzutatId)
  const passend = (kategorie: string) => (haupt?.passtZu ?? []).filter((id) => kat.get(id)?.kategorie === kategorie && kat.get(id)?.aktiv)
  const namen = (ids: string[]) => aufzaehlung(ids.map((id) => kurzname(kat.get(id)?.name ?? '')))
  switch (p) {
    case 'produkt': return { text: 'Für den ersten Besuch empfehle ich einen Sub – das ist der Klassiker, und du lernst alle Schritte kennen.', ids: ['sub'] }
    case 'groesse': return { text: 'Für normalen Mittagshunger reichen 15 cm meistens. Wenn du richtig Hunger hast, nimm 30 cm.', ids: ['15'] }
    case 'brot': return { text: 'Beliebt bei Einsteigern: Honey Oat (leicht süßlich) oder Italian (ganz mild).', ids: ['brot-honey-oat'] }
    case 'haupt': return { text: 'Mein Einsteiger-Tipp: Chicken Teriyaki – süßlich-würzig und schmeckt fast allen.', ids: kat.get('haupt-chicken-teriyaki')?.aktiv ? ['haupt-chicken-teriyaki'] : [] }
    case 'kaese': {
      const ids = passend('kaese')
      return ids.length ? { text: `Zu ${kurzname(haupt!.name)} passt ${namen(ids.slice(0, 2))} richtig gut.`, ids: ids.slice(0, 1) } : { text: 'Der normale Scheibenkäse ist ein sicherer Start.', ids: ['kaese-scheibenkaese'] }
    }
    case 'toasten': return { text: 'Getoastet ist bei warmen Zutaten wie Hähnchen oder Rind besonders lecker. Bei Thunfisch oder Schinken ist kalt auch top.', ids: [haupt && ['haupt-tuna', 'haupt-ham'].includes(haupt.id) ? 'nein' : 'ja'] }
    case 'gemuese': {
      const ids = ['gemuese-salat', 'gemuese-tomaten', 'gemuese-gurken', ...passend('gemuese')].filter((id, i, a) => a.indexOf(id) === i && kat.get(id)?.aktiv)
      return { text: `Ein guter Start ist ${namen(ids.slice(0, 4))}. Danach einfach nach Lust und Laune.`, ids: ids.slice(0, 4) }
    }
    case 'sauce': {
      const ids = passend('sauce')
      return ids.length ? { text: `Zu ${kurzname(haupt!.name)} empfehle ich ${namen(ids.slice(0, 2))}.`, ids: ids.slice(0, 1) } : { text: 'Sweet Onion ist eine sichere, milde Wahl.', ids: ['sauce-sweet-onion'] }
    }
    case 'gewuerz': return { text: 'Eine Prise Salz und Pfeffer schadet selten.', ids: ['beides'] }
    case 'menue': return { text: 'Wenn du sowieso etwas trinken möchtest, lohnt sich das Menü meistens.', ids: [] }
    default: return { text: 'Da kann ich nichts falsch machen – nimm, worauf du Lust hast!', ids: [] }
  }
}

const PHASEN_WORTE: [RegExp, Phase][] = [
  [/brot/, 'brot'], [/kase/, 'kaese'], [/(hauptzutat|belag|fleisch|hahnchen|chicken)/, 'haupt'], [/(sosse|sauce|sose)/, 'sauce'],
  [/gemuse/, 'gemuese'], [/(grosse|zentimeter|\bcm\b)/, 'groesse'], [/toast/, 'toasten'], [/(getrank|trinken)/, 'menueGetraenk'],
]

type Absicht =
  | { art: 'antwort'; text: string; vorschlag?: string[] }
  | { art: 'zurueck'; phase: Phase }

/**
 * Typische Anfängersätze, die keine direkte Auswahl sind (v1.1):
 * „Ich weiß nicht“, „Was ist X?“, „Was ist der Unterschied?“, „Nichts Scharfes“, „Zwei Soßen?“,
 * „Doch lieber anderes Brot“, „Was kostet das extra?“, „Was gehört zum Menü?“
 */
export function absicht(text: string, p: Phase, k: SubKonfig, opts: Option[], kat: Katalog, erreicht: Phase[]): Absicht | null {
  const t = norm(text)
  const artikelVon = (o: Option) => kat.get(o.id)
  if (/(weiss (es )?nicht|keine ahnung|egal|unsicher|hilf mir)/.test(t)) {
    const e = empfehlung(p, k, kat)
    return { art: 'antwort', text: `Kein Problem, dafür bin ich da! ${e.text} Zur Auswahl stehen zum Beispiel: ${aufzaehlung(opts.slice(0, 5).map((o) => o.label))}.`, vorschlag: e.ids }
  }
  if (/unterschied/.test(t)) {
    const genannt = opts.filter((o) => t.includes(norm(o.label).split(' ')[0]) && norm(o.label).length > 2).slice(0, 2)
    if (genannt.length === 2) {
      const [a, b] = genannt.map(artikelVon)
      if (a && b) return { art: 'antwort', text: `${kurzname(a.name)}: ${a.geschmack.toLowerCase()}, ${a.konsistenz.toLowerCase()} – ${a.vergleich.toLowerCase()}. ${kurzname(b.name)}: ${b.geschmack.toLowerCase()}, ${b.konsistenz.toLowerCase()} – ${b.vergleich.toLowerCase()}.` }
    }
    return { art: 'antwort', text: HILFE[p] ?? 'Da gibt es kein Richtig oder Falsch – probier einfach aus, was dich anlacht.' }
  }
  const wasIst = t.match(/was (ist|sind|heisst) (denn )?(ein |eine |der |die |das )?(.+?)\??$/)
  if (wasIst && !/^(das|denn|der unterschied)$/.test(wasIst[4].trim())) {
    const o = opts.find((x) => norm(x.label).includes(wasIst[4].trim()) || wasIst[4].includes(norm(x.label).split(' ')[0]))
    const a = o && artikelVon(o)
    if (a) return { art: 'antwort', text: `${kurzname(a.name)}: ${a.beschreibung} Geschmack: ${a.geschmack.toLowerCase()}. ${a.vergleich}.` }
    if (/footlong/.test(t)) return { art: 'antwort', text: 'Footlong ist das englische Wort für den 30-cm-Sub – „ein Fuß lang“.' }
  }
  if (/(nicht(s)? scharf|nicht so scharf|kein scharf|mild)/.test(t)) {
    const milde = opts.filter((o) => (artikelVon(o)?.schaerfe ?? 1) === 0)
    if (milde.length) return { art: 'antwort', text: `Kein Problem, nichts Scharfes! Mild sind zum Beispiel: ${aufzaehlung(milde.slice(0, 5).map((o) => o.label))}. Finger weg von Jalapeños und X-spicy Chipotle.` }
    return { art: 'antwort', text: 'Kein Problem! Ich achte drauf – Jalapeños und X-spicy Chipotle lassen wir einfach weg.' }
  }
  if (/(zwei|2|mehrere|beide|mehr als eine).*(sosse|sauce|sose|gemuse|kase)|(kann ich|darf ich).*(zwei|mehrere|beide)/.test(t)) {
    if (/kase/.test(t)) return { art: 'antwort', text: 'Zwei Käsesorten gehen – die zweite kostet dann aber wie „Extra Käse“ einen kleinen Aufpreis.' }
    return { art: 'antwort', text: 'Klar! Bei Soßen sind eine oder zwei üblich, Gemüse so viel du magst – kostet nichts extra. Tipp einfach mehrere an und dann auf „Fertig“.' }
  }
  if (/(doch|lieber|anders|andere|anderen|aendern|andern|zuruck|korrigier)/.test(t)) {
    const ziel = PHASEN_WORTE.find(([re, ph]) => re.test(t) && erreicht.includes(ph))
    if (ziel) return { art: 'zurueck', phase: ziel[1] }
  }
  if (/(kostet|preis|teuer|extra|aufpreis)/.test(t)) {
    const pr = preise(k, kat)
    return { art: 'antwort', text: `Gemüse, Soßen, Gewürze und eine Käsesorte sind im Preis drin. Extra kosten nur Extras wie Bacon, Guacamole oder doppelte Portion – und ein Menü. Stand jetzt liegst du bei ungefähr ${euro(pr.gesamt)} (Richtwert).` }
  }
  if (/menu/.test(t) && p !== 'menue') {
    return { art: 'antwort', text: `${kat.daten.menue.beschreibung} Ob du das möchtest, frage ich dich gleich am Ende.` }
  }
  return null
}

/** Freitext → Options-IDs (einfache Schlüsselwort-Erkennung) */
export function erkenne(text: string, p: Phase, opts: Option[]): string[] | 'hilfe' | 'empfehlung' | 'nochmal' | 'fertig' | null {
  const t = norm(text)
  if (/(empfehl|was nehm|tipp|vorschlag)/.test(t)) return 'empfehlung'
  if (/(was heisst|was ist|erklar|hilfe|\?$|versteh)/.test(t) && !opts.some((o) => t.includes(norm(o.label)))) return 'hilfe'
  if (/(nochmal|wie bitte|bitte\?|wiederhol)/.test(t)) return 'nochmal'
  if (MULTI.includes(p) && /^(fertig|das wars|das war.?s|reicht|genug)/.test(t)) return 'fertig'
  if (p === 'gemuese' && /alles/.test(t)) {
    const ausser = opts.filter((o) => t.includes('ausser') && t.split('ausser')[1].includes(norm(o.label).split(' ')[0]))
    return opts.filter((o) => !ausser.includes(o)).map((o) => o.id)
  }
  if (/^(nein|ohne|kein|nichts|nee)/.test(t)) {
    const nein = opts.find((o) => ['nein', 'ohne'].includes(o.id))
    if (nein) return [nein.id]
    if (MULTI.includes(p)) return []
  }
  if (/^(ja|gerne|klar|jo|yes)/.test(t)) {
    const ja = opts.find((o) => o.id === 'ja')
    if (ja) return [ja.id]
  }
  if (p === 'groesse') {
    if (/30|footlong|gross/.test(t)) return ['30']
    if (/15|klein|normal/.test(t)) return ['15']
  }
  if (p === 'gewuerz' && /salz/.test(t) && /pfeffer/.test(t)) return ['beides']
  const treffer = opts.filter((o) => {
    const l = norm(o.label)
    const hauptwort = l.split(/[\s-]/).filter((w) => w.length > 3)
    return t.includes(l) || hauptwort.some((w) => t.includes(w))
  })
  if (treffer.length === 0) return null
  return MULTI.includes(p) ? treffer.map((o) => o.id) : [treffer[0].id]
}

function anwenden(p: Phase, k: SubKonfig, ids: string[]): SubKonfig {
  const n = { ...k }
  switch (p) {
    case 'produkt':
      n.produktart = ids[0] as SubKonfig['produktart']
      n.brotId = n.produktart === 'wrap' ? 'brot-wrap' : null
      n.groesse = null
      n.toasten = null
      break
    case 'groesse': n.groesse = ids[0] === '30' ? 30 : 15; break
    case 'brot': n.brotId = ids[0]; break
    case 'haupt': n.hauptzutatId = ids[0]; break
    case 'kaese': n.kaeseIds = ids[0] === 'ohne' ? [] : [ids[0]]; break
    case 'toasten': n.toasten = ids[0] === 'ja'; break
    case 'gemuese': n.gemueseIds = ids; break
    case 'sauce': n.saucenIds = ids; break
    case 'gewuerz': n.gewuerzIds = ids[0] === 'beides' ? ['gewuerz-salz', 'gewuerz-pfeffer'] : ids[0] === 'nein' ? [] : [ids[0]]; break
    case 'menue': n.menue = ids[0] === 'ja'; if (!n.menue) { n.menueGetraenkId = null; n.menueBeilageId = null } break
    case 'menueGetraenk': n.menueGetraenkId = ids[0]; break
    case 'menueBeilage': n.menueBeilageId = ids[0]; break
  }
  return n
}

function reaktion(p: Phase, k: SubKonfig, ids: string[], kat: Katalog): string {
  const name = (id: string) => kurzname(kat.get(id)?.name ?? '')
  switch (p) {
    case 'produkt': return k.produktart === 'sub' ? 'Ein Sub – der Klassiker!' : k.produktart === 'wrap' ? 'Ein Wrap, schön eingerollt – gute Wahl!' : 'Ein Salat – frisch und knackig!'
    case 'groesse': return ids[0] === '30' ? 'Großer Hunger, großer Sub. Respekt!' : '15 cm – genau richtig für die Mittagspause.'
    case 'kaese': return ids[0] === 'ohne' ? 'Ohne Käse, kein Problem.' : `${name(ids[0])}, ${zufall(['sehr gerne.', 'gute Wahl.', 'kommt drauf.'])}`
    case 'toasten': return ids[0] === 'ja' ? 'Ab in den Ofen damit! … *bing* Fertig getoastet.' : 'Alles klar, bleibt schön frisch und kalt.'
    case 'gemuese': return ids.length === 0 ? 'Ganz ohne Gemüse – auch das geht.' : ids.length >= 8 ? 'Einmal quer durch die Gemüsetheke – sieht super aus!' : `${aufzaehlung(ids.map(name))} – ${zufall(['wird gemacht.', 'sieht schon richtig gut aus.', 'frischer geht’s kaum.'])}`
    case 'sauce': return ids.length === 0 ? 'Ohne Soße – puristisch!' : ids.length > 2 ? `Gleich ${ids.length} Soßen? Mutig – und völlig erlaubt!` : `${aufzaehlung(ids.map(name))}, ${zufall(['perfekt.', 'sehr lecker.', 'kommt drauf.'])}`
    case 'gewuerz': return ids[0] === 'nein' ? 'Okay, ohne Gewürze.' : 'Eine Prise – zack, erledigt.'
    case 'menue': return ids[0] === 'ja' ? 'Menü, sehr gerne!' : 'Alles klar, dann einzeln.'
    default: return zufall(REAKTION)
  }
}

let zaehler = 0
const nachricht = (von: Nachricht['von'], text: string): Nachricht => ({ von, text, id: ++zaehler })

export default function Simulator() {
  const kat = useKatalog()
  const oeffnen = useOeffnen()
  const [phase, setPhase] = useState<Phase>('produkt')
  const [konfig, setKonfig] = useState<SubKonfig>({ ...LEERE_KONFIG })
  const [verlauf, setVerlauf] = useState<Nachricht[]>(() => [nachricht('ma', zufall(FRAGEN.produkt))])
  const [auswahl, setAuswahl] = useState<string[]>([])
  const [eingabe, setEingabe] = useState('')
  const [rueckZu, setRueckZu] = useState<Phase | null>(null)
  const endeRef = useRef<HTMLDivElement>(null)

  const opts = useMemo(() => optionen(phase, konfig, kat), [phase, konfig, kat])
  const multi = MULTI.includes(phase)
  // Bereits durchlaufene Phasen (für „Ich möchte doch lieber ein anderes Brot“)
  const erreicht = useMemo(() => {
    const out: Phase[] = []
    let x: Phase = 'produkt'
    while (x !== phase && x !== 'fertig' && out.length < 20) { out.push(x); x = naechste(x, konfig) }
    if (phase === 'fertig') out.push('fertig')
    return out
  }, [phase, konfig])

  useEffect(() => {
    endeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [verlauf])

  const sag = (...n: Nachricht[]) => setVerlauf((v) => [...v, ...n])

  const weiter = (ids: string[], eigenerText?: string) => {
    const labels = ids.map((id) => opts.find((o) => o.id === id)?.label ?? id)
    const duText = eigenerText ?? (ids.length ? aufzaehlung(labels) : phase === 'sauce' ? 'Keine Soße, bitte.' : 'Kein Gemüse, bitte.')
    const neu = anwenden(phase, konfig, ids)
    const np = rueckZu && rueckZu !== phase ? rueckZu : naechste(phase, neu)
    setRueckZu(null)
    const antworten = [nachricht('du', duText), nachricht('ma', reaktion(phase, neu, ids, kat))]
    if (np === 'fertig') {
      const p = preise(neu, kat)
      antworten.push(nachricht('ma', `Alles klar, ich fasse zusammen: ${bestellsatz(neu, kat)} Das macht dann ungefähr ${euro(p.gesamt)}. (Richtwert – in der echten Filiale kann der Preis abweichen.) Passt alles so?`))
    } else {
      antworten.push(nachricht('ma', zufall(FRAGEN[np])))
    }
    setKonfig(neu)
    setPhase(np)
    setAuswahl([])
    sag(...antworten)
  }

  const hilfe = () => sag(nachricht('du', 'Was heißt das?'), nachricht('ma', HILFE[phase] ?? 'Kein Stress – da gibt es kein Richtig oder Falsch.'))
  const empfiehl = () => {
    const e = empfehlung(phase, konfig, kat)
    sag(nachricht('du', 'Was würden Sie empfehlen?'), nachricht('ma', `${e.text} Du entscheidest aber ganz allein – ungewöhnliche Kombis sind ausdrücklich erlaubt!`))
    if (multi && e.ids.length) setAuswahl(e.ids.filter((id) => opts.some((o) => o.id === id)))
  }
  const nochmal = () => sag(nachricht('du', 'Wie bitte?'), nachricht('ma', `${zufall(NOCHMAL)} ${zufall(FRAGEN[phase])}`))

  const freitext = () => {
    const t = eingabe.trim()
    if (!t) return
    setEingabe('')
    const a = absicht(t, phase, konfig, opts, kat, erreicht)
    if (a?.art === 'antwort') {
      if (multi && a.vorschlag?.length) setAuswahl(a.vorschlag.filter((id) => opts.some((o) => o.id === id)))
      return sag(nachricht('du', t), nachricht('ma', a.text))
    }
    if (a?.art === 'zurueck') {
      if (!rueckZu) setRueckZu(phase)
      setPhase(a.phase)
      setAuswahl([])
      return sag(nachricht('du', t), nachricht('ma', `${zufall(['Klar, kein Problem!', 'Gar kein Stress, das ändern wir.', 'Sicher doch – passiert ständig.'])} ${zufall(FRAGEN[a.phase])}`))
    }
    const r = erkenne(t, phase, opts)
    if (r === 'hilfe') return sag(nachricht('du', t), nachricht('ma', HILFE[phase] ?? 'Frag ruhig!'))
    if (r === 'empfehlung') return sag(nachricht('du', t), nachricht('ma', empfehlung(phase, konfig, kat).text))
    if (r === 'nochmal') return sag(nachricht('du', t), nachricht('ma', `${zufall(NOCHMAL)} ${zufall(FRAGEN[phase])}`))
    if (r === 'fertig') return weiter(auswahl, t)
    if (r === null) return sag(nachricht('du', t), nachricht('ma', `${zufall(NICHT_VERSTANDEN)}${opts.length ? ` Möglich ist zum Beispiel: ${aufzaehlung(opts.slice(0, 4).map((o) => o.label))}.` : ''}`))
    if (multi) {
      // Bei Mehrfachauswahl: Freitext ergänzt die Auswahl, „Fertig“ schließt ab
      const neu = [...new Set([...auswahl, ...r])]
      setAuswahl(neu)
      return sag(nachricht('du', t), nachricht('ma', `${aufzaehlung(r.map((id) => opts.find((o) => o.id === id)?.label ?? id)) || 'Nichts'} – notiert. Noch etwas, oder ist das alles?`))
    }
    weiter(r, t)
  }

  const neustart = () => {
    setRueckZu(null)
    setKonfig({ ...LEERE_KONFIG })
    setPhase('produkt')
    setAuswahl([])
    setVerlauf([nachricht('ma', zufall(FRAGEN.produkt))])
  }

  const bezahlen = () => {
    setPhase('bezahlt')
    sag(nachricht('du', 'Ja, passt so!'), nachricht('ma', zufall(['Super! Dann einmal an der Kasse bezahlen – bar oder mit Karte. Guten Appetit und bis bald!', 'Perfekt. Bezahlt wird vorne an der Kasse. Lass es dir schmecken – du hast das super gemacht!', 'Wunderbar! Zahlen kannst du gleich an der Kasse. Dein erster Sub – herzlichen Glückwunsch!'])))
  }

  const aendern = (ph: Phase) => {
    setRueckZu('fertig')
    setPhase(ph)
    setAuswahl([])
    sag(nachricht('du', `Ich möchte ${AENDERN_LABEL[ph] === 'Gemüse' ? 'beim Gemüse' : `doch ${AENDERN_ARTIKEL[ph]}`} etwas ändern.`), nachricht('ma', `${zufall(['Klar, kein Problem!', 'Sicher doch – passiert ständig.'])} ${zufall(FRAGEN[ph])}`))
  }

  const korrigieren = () => {
    sag(nachricht('du', 'Moment, ich möchte noch etwas ändern.'), nachricht('ma', 'Gar kein Problem! Du kannst deine Bestellung im Konfigurator in Ruhe anpassen.'))
  }

  return (
    <div className="space-y-4">
      <Seitenkopf titel="Bestellsimulator" untertitel="Üb deine Bestellung mit einem virtuellen Mitarbeiter. Hier darfst du so oft nachfragen, wie du willst." emoji="💬"
        aktion={<button type="button" className="btn-leise" onClick={neustart}><RotateCcw className="h-4 w-4" /><span className="hidden sm:inline">Neu starten</span></button>} />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="karte flex min-h-[60vh] flex-col overflow-hidden">
          <div className="flex items-center gap-3 border-b border-stone-100 bg-gruen-600 px-4 py-3 text-white">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-gelb-400 text-xl" aria-hidden>🧑‍🍳</span>
            <div>
              <p className="font-black leading-tight">Sam, Sandwich-Profi</p>
              <p className="text-xs opacity-80">Virtueller Mitarbeiter · regelbasiert, keine echte Person</p>
            </div>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto bg-creme/60 p-4" aria-live="polite">
            {verlauf.map((n) => (
              <div key={n.id} className={`einblenden flex ${n.von === 'du' ? 'justify-end' : 'justify-start'}`}>
                <p className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-[15px] shadow-sm ${n.von === 'du' ? 'rounded-br-md bg-gruen-600 text-white' : 'rounded-bl-md bg-white text-stone-800'}`}>{n.text}</p>
              </div>
            ))}
            <div ref={endeRef} />
          </div>

          <div className="space-y-2 border-t border-stone-100 bg-white p-3">
            {phase === 'fertig' && (
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn-primaer" onClick={bezahlen}>Ja, passt so!</button>
                {(['brot', 'haupt', 'kaese', 'gemuese', 'sauce'] as Phase[]).filter((ph) => erreicht.includes(ph)).map((ph) => (
                  <button key={ph} type="button" className="btn-sekundaer min-h-10 text-sm" onClick={() => aendern(ph)}>{AENDERN_LABEL[ph]} ändern</button>
                ))}
                <button type="button" className="btn-leise min-h-10 text-sm" onClick={() => { korrigieren(); oeffnen(konfig) }}>Im Konfigurator ändern</button>
              </div>
            )}
            {phase === 'bezahlt' && (
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn-primaer" onClick={() => oeffnen(konfig)}>Im Konfigurator öffnen <ArrowRight className="h-4 w-4" /></button>
                <button type="button" className="btn-sekundaer" onClick={neustart}><RefreshCw className="h-4 w-4" />Nochmal üben</button>
                <Link to="/fuehrerschein" className="btn-gelb">Zum Führerschein</Link>
              </div>
            )}
            {phase !== 'fertig' && phase !== 'bezahlt' && (
              <>
                <div className="flex max-h-48 flex-wrap gap-2 overflow-y-auto">
                  {opts.map((o) => {
                    const an = auswahl.includes(o.id)
                    return (
                      <button key={o.id} type="button" aria-pressed={multi ? an : undefined}
                        onClick={() => (multi ? setAuswahl((a) => (an ? a.filter((x) => x !== o.id) : [...a, o.id])) : weiter([o.id]))}
                        className={`rounded-full px-3.5 py-2 text-sm font-bold ring-1 transition ${an ? 'bg-gruen-600 text-white ring-gruen-600' : 'bg-white text-gruen-800 ring-gruen-300 hover:bg-gruen-50'}`}>
                        {o.label}
                      </button>
                    )
                  })}
                </div>
                {multi && (
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="btn-primaer min-h-10" onClick={() => weiter(auswahl)}>{auswahl.length ? `Fertig (${auswahl.length})` : phase === 'sauce' ? 'Keine Soße' : 'Kein Gemüse'}</button>
                    {phase === 'gemuese' && <button type="button" className="btn-sekundaer min-h-10" onClick={() => setAuswahl(opts.map((o) => o.id))}>Alles!</button>}
                  </div>
                )}
                <div className="flex flex-wrap gap-2 text-sm">
                  <button type="button" className="btn-leise min-h-9 px-2 py-1" onClick={hilfe}><HelpCircle className="h-4 w-4" />Was heißt das?</button>
                  <button type="button" className="btn-leise min-h-9 px-2 py-1" onClick={empfiehl}><Lightbulb className="h-4 w-4" />Was empfehlen Sie?</button>
                  <button type="button" className="btn-leise min-h-9 px-2 py-1" onClick={nochmal}><RefreshCw className="h-4 w-4" />Wie bitte?</button>
                </div>
                <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); freitext() }}>
                  <input className="eingabe" value={eingabe} onChange={(e) => setEingabe(e.target.value)} placeholder="Oder selbst antworten, z. B. „30 cm, bitte“" aria-label="Eigene Antwort" maxLength={200} />
                  <button type="submit" className="btn-primaer px-3" aria-label="Senden"><Send className="h-5 w-5" /></button>
                </form>
              </>
            )}
          </div>
        </div>

        <aside className="space-y-3">
          <div className="karte p-3">
            <p className="mb-1 text-sm font-bold">So sieht deine Bestellung gerade aus</p>
            <SubVisual konfig={konfig} kompakt />
          </div>
          <Hinweis art="tipp">Sam ist ein programmierter Übungspartner und versteht nur einfache Antworten. In der echten Filiale können Fragen und Reihenfolge abweichen – das ist ganz normal.</Hinweis>
        </aside>
      </div>
    </div>
  )
}
