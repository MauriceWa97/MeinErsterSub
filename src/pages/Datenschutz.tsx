import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { BestaetigenButton, Hinweis, Seitenkopf } from '../components/ui'
import { useApp } from '../context/AppContext'
import { allePersoenlichenDatenLoeschen } from '../lib/db'

export default function Datenschutz() {
  const { setAktivesProfil, neueKonfig } = useApp()
  const [geloescht, setGeloescht] = useState(false)
  return (
    <div className="space-y-4">
      <Seitenkopf titel="Datenschutz" untertitel="Kurz und verständlich: Was passiert mit deinen Daten?" emoji="🔒" zurueck />
      <div className="karte space-y-4 p-5 text-[15px] leading-relaxed">
        <section>
          <h2 className="font-black">Alles bleibt auf deinem Gerät</h2>
          <p>„Mein erster Sub“ ist eine rein statische Web-App ohne eigenen Server. Profile, Geschmacksprofile, freiwillige Allergieangaben, Favoriten, Bestellhistorie, gemeinsame Bestellungen und dein Führerscheinstatus werden ausschließlich lokal im Speicher deines Browsers (IndexedDB bzw. localStorage) auf diesem Gerät abgelegt. Es gibt keine Registrierung und keine Synchronisation zwischen Geräten.</p>
        </section>
        <section>
          <h2 className="font-black">Keine Übertragung, kein Tracking</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Keine Werbung, keine Analyse- oder Marketing-Cookies, keine Tracking-Dienste.</li>
            <li>Keine externen Schriftarten oder Skripte – alles ist in der App enthalten.</li>
            <li>Allergie- und Ernährungsangaben werden nie an externe Dienste übertragen. Sie werden nur auf deinem Gerät für Filter und Hinweise verwendet.</li>
            <li>Keine KI-Dienste: Empfehlungen, Simulator und Zufallsgenerator laufen mit festen Regeln direkt im Browser.</li>
          </ul>
        </section>
        <section>
          <h2 className="font-black">Hosting</h2>
          <p>Bei der Online-Version liefert ein kostenloser Hosting-Anbieter (z. B. GitHub Pages oder Cloudflare Pages) die App-Dateien aus. Wie bei jeder Webseite verarbeitet der Anbieter dabei technisch notwendige Verbindungsdaten (z. B. IP-Adresse) nach seinen eigenen Datenschutzbestimmungen. Die App selbst sendet keine Eingaben an den Anbieter. Die lokale Windows-Version läuft ganz ohne Internetverbindung zum Hosting.</p>
        </section>
        <section>
          <h2 className="font-black">Links zu Subway</h2>
          <p>Im Bereich „Quellen“ findest du Links zu offiziellen Subway-Seiten. Erst wenn du einen solchen Link anklickst, verlässt du die App, und es gelten die Bestimmungen der jeweiligen Seite.</p>
        </section>
        <section>
          <h2 className="font-black">Exporte</h2>
          <p>PDF-, Bild- und JSON-Exporte werden direkt in deinem Browser erzeugt und nur auf deinem Gerät gespeichert. Beim „Teilen“ entscheidest du selbst, an wen die Daten gehen.</p>
        </section>
        <section>
          <h2 className="font-black">Inoffiziell</h2>
          <p>Diese App ist ein privater, inoffizieller Bestelltrainer und steht in keiner Verbindung zur Subway IP LLC oder zu Subway-Franchisenehmern. Produktnamen werden nur zur Beschreibung des Sortiments verwendet.</p>
        </section>
      </div>

      <div className="karte space-y-3 p-5">
        <h2 className="font-black">Alle persönlichen Daten löschen</h2>
        <p className="text-sm text-stone-600">Löscht alle Profile (inkl. Allergieangaben), Favoriten, Bestellhistorie, gemeinsame Bestellungen und den aktuellen Entwurf auf diesem Gerät. Einzelne Profile oder nur Allergieangaben kannst du unter „Profile“ löschen.</p>
        {geloescht ? (
          <Hinweis art="erfolg">Alle persönlichen Daten wurden gelöscht.</Hinweis>
        ) : (
          <BestaetigenButton className="btn bg-red-600 text-white" frage="Wirklich alles löschen? Das kann nicht rückgängig gemacht werden." bestaetigenText="Alles löschen"
            onBestaetigt={async () => { await allePersoenlichenDatenLoeschen(); setAktivesProfil(null); neueKonfig(); setGeloescht(true) }}>
            <Trash2 className="h-4 w-4" />Alle persönlichen Daten löschen
          </BestaetigenButton>
        )}
      </div>
    </div>
  )
}
