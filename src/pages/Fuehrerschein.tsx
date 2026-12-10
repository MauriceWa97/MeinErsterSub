import { Award, Check, FileImage, FileText, RotateCcw, X } from 'lucide-react'
import { forwardRef, useMemo, useRef, useState } from 'react'
import { Logo, Hinweis, Seitenkopf } from '../components/ui'
import { useApp } from '../context/AppContext'
import { BESTEHEN_AB, FRAGEN, FRAGEN_PRO_TEST, TITEL, type Frage } from '../data/fragen'
import { db } from '../lib/db'
import { pdfErstellen, pngHerunterladen } from '../lib/export'
import { datumDe, zufall } from '../lib/text'

/** Mischt Fragen und Antworten, ohne die Lösung zu verlieren. */
function ziehe(rnd = Math.random): Frage[] {
  const pool = [...FRAGEN]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, FRAGEN_PRO_TEST).map((f) => {
    // „Alle drei“-Antworten bleiben am Ende
    if (f.antworten.some((a) => a.startsWith('Alle'))) return f
    const idx = f.antworten.map((_, i) => i).sort(() => rnd() - 0.5)
    return { ...f, antworten: idx.map((i) => f.antworten[i]), richtig: idx.indexOf(f.richtig) }
  })
}

interface UrkundeDaten { name: string; datum: string; punkte: number; von: number; titel: string }

export const Urkunde = forwardRef<HTMLDivElement, UrkundeDaten>(function Urkunde({ name, datum, punkte, von, titel }, ref) {
  return (
    <div ref={ref} className="relative mx-auto aspect-[1.414] w-full max-w-3xl overflow-hidden rounded-xl bg-white p-[4%] text-center text-stone-800 shadow-lg ring-1 ring-stone-200">
      <div className="absolute inset-[2.5%] rounded-lg border-4 border-double border-gruen-600" aria-hidden />
      <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-gelb-300/50" aria-hidden />
      <div className="absolute -bottom-12 -right-12 h-48 w-48 rounded-full bg-gruen-100" aria-hidden />
      <div className="relative flex h-full flex-col items-center justify-between py-[2%]">
        <Logo klein />
        <div>
          <p className="text-[clamp(10px,1.8vw,14px)] font-bold uppercase tracking-[0.3em] text-gruen-700">Urkunde</p>
          <h2 className="text-[clamp(22px,5vw,44px)] font-black leading-tight text-gruen-800">Subway-Führerschein</h2>
          <p className="text-[clamp(10px,1.6vw,14px)] text-stone-500">Klasse S (wie Sandwich)</p>
        </div>
        <div>
          <p className="text-[clamp(10px,1.6vw,14px)]">Hiermit wird bestätigt, dass</p>
          <p className="my-1 font-black text-[clamp(20px,4.5vw,38px)] text-stone-900">{name || 'Unbekannte Sandwich-Persönlichkeit'}</p>
          <p className="text-[clamp(10px,1.6vw,14px)]">den theoretischen Wissenstest am {datumDe(datum)} mit <b>{punkte} von {von} Punkten</b> bestanden hat.</p>
        </div>
        <p className="rounded-full bg-gelb-400 px-4 py-1.5 font-black text-gruen-900 text-[clamp(11px,2vw,17px)]">🏅 {titel}</p>
        <p className="max-w-[80%] text-[clamp(8px,1.2vw,11px)] text-stone-500">
          Inoffizielle Spaß-Urkunde der App „Mein erster Sub“ – kein offizielles Dokument und nicht von Subway ausgestellt. Berechtigt ausschließlich zu selbstbewusstem Bestellen.
        </p>
      </div>
    </div>
  )
})

export default function Fuehrerschein() {
  const { profil } = useApp()
  const [fragen, setFragen] = useState<Frage[] | null>(null)
  const [nr, setNr] = useState(0)
  const [gewaehlt, setGewaehlt] = useState<number | null>(null)
  const [punkte, setPunkte] = useState(0)
  const [fertig, setFertig] = useState(false)
  const [name, setName] = useState(profil?.name ?? '')
  const [titel, setTitel] = useState(() => zufall(TITEL))
  const [datum] = useState(() => new Date().toISOString())
  const [meldung, setMeldung] = useState<string | null>(null)
  const urkundeRef = useRef<HTMLDivElement>(null)

  const frage = fragen?.[nr]
  const bestanden = punkte >= BESTEHEN_AB
  const prozent = useMemo(() => Math.round((BESTEHEN_AB / FRAGEN_PRO_TEST) * 100), [])

  const start = () => {
    setFragen(ziehe())
    setNr(0)
    setGewaehlt(null)
    setPunkte(0)
    setFertig(false)
    setTitel(zufall(TITEL))
    setMeldung(null)
  }

  const antworten = (i: number) => {
    if (gewaehlt !== null || !frage) return
    setGewaehlt(i)
    if (i === frage.richtig) setPunkte((p) => p + 1)
  }

  const weiter = async () => {
    if (!fragen) return
    if (nr + 1 < fragen.length) {
      setNr(nr + 1)
      setGewaehlt(null)
      return
    }
    setFertig(true)
    if (profil?.id) {
      const ergebnis = { bestanden: punkte >= BESTEHEN_AB, datum: new Date().toISOString(), punkte, von: fragen.length, titel }
      // Ein bestandener Führerschein wird nicht durch einen späteren Fehlversuch überschrieben
      if (ergebnis.bestanden || !profil.fuehrerschein?.bestanden) await db.profile.update(profil.id, { fuehrerschein: ergebnis })
    }
  }

  const exportieren = async (art: 'pdf' | 'png') => {
    if (!urkundeRef.current) return
    setMeldung('Wird erstellt …')
    try {
      const datei = `subway-fuehrerschein-${(name || 'urkunde').toLowerCase().replace(/[^a-z0-9äöüß]+/gi, '-')}`
      if (art === 'pdf') await pdfErstellen(urkundeRef.current, `${datei}.pdf`, 'l')
      else await pngHerunterladen(urkundeRef.current, `${datei}.png`)
      setMeldung(art === 'pdf' ? 'PDF wurde erstellt ✔' : 'Bild wurde gespeichert ✔')
    } catch {
      setMeldung('Export hat leider nicht geklappt. Bitte erneut versuchen.')
    }
  }

  // Startbildschirm
  if (!fragen) {
    const fs = profil?.fuehrerschein
    return (
      <div className="space-y-5">
        <Seitenkopf titel="Subway-Führerschein" untertitel="Der humorvolle Lernabschluss: Beantworte Fragen zum Bestellprinzip und hol dir deine Urkunde." emoji="🎓" />
        {fs?.bestanden && (
          <Hinweis art="erfolg" titel="Schon bestanden!">Du hast den Führerschein am {datumDe(fs.datum)} mit {fs.punkte}/{fs.von} Punkten bestanden. Du kannst den Test trotzdem jederzeit wiederholen.</Hinweis>
        )}
        <div className="karte grid gap-4 p-5 sm:grid-cols-[auto_1fr] sm:items-center">
          <Award className="h-16 w-16 text-gelb-500" />
          <div className="space-y-1">
            <p className="font-black">So funktioniert’s</p>
            <ul className="list-disc space-y-0.5 pl-5 text-sm text-stone-700">
              <li>{FRAGEN_PRO_TEST} zufällige Fragen aus einem Pool von {FRAGEN.length} Fragen (Größen, Brot, Reihenfolge, Hauptzutaten, Käse, Toasten, Gemüse, Soßen, Extras, Menü).</li>
              <li>Nach jeder Frage bekommst du eine Erklärung.</li>
              <li>Bestanden ab {BESTEHEN_AB} von {FRAGEN_PRO_TEST} richtigen Antworten ({prozent} %).</li>
              <li>Beliebig oft wiederholbar – keine Fahrstunden nötig.</li>
            </ul>
          </div>
        </div>
        <button type="button" className="btn-gelb w-full text-lg sm:w-auto" onClick={start}>Prüfung starten</button>
      </div>
    )
  }

  // Ergebnis
  if (fertig) {
    return (
      <div className="space-y-5">
        <Seitenkopf titel={bestanden ? 'Bestanden! 🎉' : 'Knapp daneben'} untertitel={`${punkte} von ${fragen.length} richtig – Bestehensgrenze: ${BESTEHEN_AB}.`} />
        {bestanden ? (
          <>
            <div className="karte grid gap-3 p-4 sm:grid-cols-2">
              <label className="block">
                <span className="label">Name auf der Urkunde</span>
                <input className="eingabe" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="Dein Name" />
              </label>
              <div>
                <span className="label">Auszeichnung</span>
                <button type="button" className="btn-sekundaer w-full" onClick={() => setTitel(zufall(TITEL.filter((t) => t !== titel)))}>Andere Auszeichnung würfeln</button>
              </div>
            </div>
            <div className="overflow-x-auto pb-2">
              <div className="min-w-[340px]"><Urkunde ref={urkundeRef} name={name} datum={datum} punkte={punkte} von={fragen.length} titel={titel} /></div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-primaer" onClick={() => exportieren('pdf')}><FileText className="h-5 w-5" />Als PDF speichern</button>
              <button type="button" className="btn-sekundaer" onClick={() => exportieren('png')}><FileImage className="h-5 w-5" />Als Bild speichern</button>
              <button type="button" className="btn-leise" onClick={start}><RotateCcw className="h-4 w-4" />Nochmal</button>
            </div>
            {meldung && <p className="text-sm font-semibold text-gruen-700" role="status">{meldung}</p>}
            {profil ? <p className="text-sm text-stone-500">Das Ergebnis wurde in deinem Profil „{profil.name}“ gespeichert.</p> : <p className="text-sm text-stone-500">Tipp: Mit einem aktiven Profil wird dein Führerscheinstatus gespeichert.</p>}
          </>
        ) : (
          <div className="space-y-3">
            <Hinweis art="tipp" titel="Kein Problem!">Du brauchst {BESTEHEN_AB - punkte} richtige Antwort{BESTEHEN_AB - punkte === 1 ? '' : 'en'} mehr. Schau noch einmal in „Mein erster Besuch“ oder probier den Simulator – dann klappt’s beim nächsten Mal bestimmt.</Hinweis>
            <button type="button" className="btn-gelb" onClick={start}><RotateCcw className="h-5 w-5" />Neuer Versuch</button>
          </div>
        )}
      </div>
    )
  }

  // Frage
  return (
    <div className="space-y-4">
      <Seitenkopf titel="Subway-Führerschein" untertitel={`Frage ${nr + 1} von ${fragen.length} · Thema: ${frage!.thema}`} />
      <div className="h-2 overflow-hidden rounded-full bg-stone-200" role="progressbar" aria-valuenow={nr + 1} aria-valuemin={1} aria-valuemax={fragen.length}>
        <div className="h-full bg-gruen-600 transition-all" style={{ width: `${((nr + (gewaehlt !== null ? 1 : 0)) / fragen.length) * 100}%` }} />
      </div>
      <div key={frage!.id} className="karte einblenden space-y-3 p-5">
        <p className="text-lg font-black">{frage!.frage}</p>
        <div className="grid gap-2">
          {frage!.antworten.map((a, i) => {
            const richtig = i === frage!.richtig
            const zeigen = gewaehlt !== null
            const stil = !zeigen ? 'bg-white ring-stone-200 hover:ring-gruen-400' : richtig ? 'bg-gruen-50 ring-gruen-500' : i === gewaehlt ? 'bg-red-50 ring-red-400' : 'bg-white ring-stone-200 opacity-60'
            return (
              <button key={a} type="button" disabled={zeigen} onClick={() => antworten(i)} className={`flex items-center gap-3 rounded-2xl p-3 text-left font-semibold ring-2 transition ${stil}`}>
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-stone-100 text-sm font-black">
                  {zeigen && richtig ? <Check className="h-4 w-4 text-gruen-700" /> : zeigen && i === gewaehlt ? <X className="h-4 w-4 text-red-600" /> : String.fromCharCode(65 + i)}
                </span>
                {a}
              </button>
            )
          })}
        </div>
        {gewaehlt !== null && (
          <div className="einblenden space-y-3">
            <Hinweis art={gewaehlt === frage!.richtig ? 'erfolg' : 'tipp'} titel={gewaehlt === frage!.richtig ? zufall(['Richtig!', 'Genau!', 'Volltreffer!']) : 'Nicht ganz – aber jetzt weißt du’s:'}>{frage!.erklaerung}</Hinweis>
            <button type="button" className="btn-primaer" onClick={weiter}>{nr + 1 < fragen.length ? 'Nächste Frage' : 'Auswertung'}</button>
          </div>
        )}
      </div>
      <p className="text-sm text-stone-500">Punkte bisher: {punkte}</p>
    </div>
  )
}
