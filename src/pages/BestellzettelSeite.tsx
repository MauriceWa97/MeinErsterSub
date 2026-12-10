import { Copy, FileImage, FileText, Printer, Share2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bestellzettel } from '../components/Bestellzettel'
import { Hinweis, Leer, Seitenkopf } from '../components/ui'
import { useApp } from '../context/AppContext'
import { useKatalog } from '../context/DatenContext'
import { istVollstaendig } from '../lib/berechnung'
import { bestellsatz } from '../lib/bestellsatz'
import { pdfErstellen, pngHerunterladen, teilen } from '../lib/export'

export default function BestellzettelSeite() {
  const { konfig, profil } = useApp()
  const kat = useKatalog()
  const ref = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<string | null>(null)
  const [laeuft, setLaeuft] = useState(false)
  if (!istVollstaendig(konfig)) {
    return <Leer titel="Noch kein fertiger Sub" text="Stell zuerst deinen Sub zusammen – dann kannst du hier den Bestellzettel exportieren." aktion={<Link to="/konfigurator" className="btn-primaer mt-2">Zum Konfigurator</Link>} />
  }
  const satz = bestellsatz(konfig, kat)
  const mit = async (fn: () => Promise<unknown>, ok: string) => {
    setLaeuft(true)
    setStatus(null)
    try {
      await fn()
      setStatus(ok)
    } catch (e) {
      setStatus(`Das hat leider nicht geklappt (${(e as Error).message}).`)
    } finally {
      setLaeuft(false)
    }
  }
  const datei = `bestellzettel-${new Date().toISOString().slice(0, 10)}`
  return (
    <div className="space-y-5">
      <Seitenkopf titel="Bestellzettel" untertitel="Zum Vorzeigen an der Theke, als Bild oder PDF speichern, oder teilen." zurueck="/konfigurator?schritt=uebersicht" emoji="🧾" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Bestellzettel ref={ref} konfig={konfig} name={profil?.name} />
        <div className="nicht-drucken space-y-2">
          <button type="button" disabled={laeuft} className="btn-primaer w-full" onClick={() => mit(() => pdfErstellen(ref.current!, `${datei}.pdf`), 'PDF wurde erstellt ✔')}><FileText className="h-5 w-5" />Als PDF speichern</button>
          <button type="button" disabled={laeuft} className="btn-sekundaer w-full" onClick={() => mit(() => pngHerunterladen(ref.current!, `${datei}.png`), 'Bild wurde gespeichert ✔')}><FileImage className="h-5 w-5" />Als Bild (PNG) speichern</button>
          <button type="button" disabled={laeuft} className="btn-sekundaer w-full" onClick={() => mit(async () => {
            const r = await teilen(ref.current, satz, 'Mein Sub-Bestellzettel')
            if (r === 'nicht-unterstuetzt') throw new Error('Teilen wird von diesem Browser nicht unterstützt – nutze Bild oder PDF')
            if (r === 'abgebrochen') throw new Error('abgebrochen')
          }, 'Geteilt ✔')}><Share2 className="h-5 w-5" />Teilen</button>
          <button type="button" className="btn-sekundaer w-full" onClick={() => mit(() => navigator.clipboard.writeText(satz), 'Bestellsatz kopiert ✔')}><Copy className="h-5 w-5" />Bestellsatz kopieren</button>
          <button type="button" className="btn-leise w-full" onClick={() => window.print()}><Printer className="h-5 w-5" />Drucken</button>
          {status && <Hinweis art={status.includes('✔') ? 'erfolg' : 'warnung'}>{status}</Hinweis>}
          <Hinweis art="tipp">Am Smartphone: Bildschirm heller stellen und den Zettel einfach an der Theke zeigen. Das ist völlig normal!</Hinweis>
        </div>
      </div>
    </div>
  )
}
