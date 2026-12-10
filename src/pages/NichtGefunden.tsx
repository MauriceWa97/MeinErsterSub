import { Link } from 'react-router-dom'
import { Leer } from '../components/ui'

export default function NichtGefunden() {
  return <Leer titel="Hier gibt's keine Subs" text="Diese Seite existiert nicht. Vielleicht hat jemand das letzte Brot genommen?" aktion={<Link to="/" className="btn-primaer mt-2">Zur Startseite</Link>} />
}
