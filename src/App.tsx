import { HashRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { AppProvider } from './context/AppContext'
import { DatenProvider } from './context/DatenContext'
import Berater from './pages/Berater'
import BestellzettelSeite from './pages/BestellzettelSeite'
import Datenschutz from './pages/Datenschutz'
import Empfehlungen from './pages/Empfehlungen'
import Entdecken, { ArtikelDetail } from './pages/Entdecken'
import ErsterBesuch from './pages/ErsterBesuch'
import Favoriten from './pages/Favoriten'
import Fuehrerschein from './pages/Fuehrerschein'
import Gruppe from './pages/Gruppe'
import Historie from './pages/Historie'
import Konfigurator from './pages/konfigurator/Konfigurator'
import { Lernen, Meins } from './pages/Hubs'
import NichtGefunden from './pages/NichtGefunden'
import Profile from './pages/Profile'
import Quellen from './pages/Quellen'
import Simulator from './pages/Simulator'
import Start from './pages/Start'
import Vergleich from './pages/Vergleich'
import Zufall from './pages/Zufall'
import { VerwaltungRoute } from './verwaltung/VerwaltungRoute'

export default function App() {
  return (
    <DatenProvider>
      <AppProvider>
        <HashRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<Start />} />
              <Route path="/konfigurator" element={<Konfigurator />} />
              <Route path="/berater" element={<Berater />} />
              <Route path="/empfehlungen" element={<Empfehlungen />} />
              <Route path="/zufall" element={<Zufall />} />
              <Route path="/entdecken" element={<Entdecken />} />
              <Route path="/entdecken/:id" element={<ArtikelDetail />} />
              <Route path="/erster-besuch" element={<ErsterBesuch />} />
              <Route path="/simulator" element={<Simulator />} />
              <Route path="/fuehrerschein" element={<Fuehrerschein />} />
              <Route path="/lernen" element={<Lernen />} />
              <Route path="/meins" element={<Meins />} />
              <Route path="/favoriten" element={<Favoriten />} />
              <Route path="/historie" element={<Historie />} />
              <Route path="/vergleich" element={<Vergleich />} />
              <Route path="/gruppe" element={<Gruppe />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/bestellzettel" element={<BestellzettelSeite />} />
              <Route path="/datenschutz" element={<Datenschutz />} />
              <Route path="/quellen" element={<Quellen />} />
              <Route path="/verwaltung/*" element={<VerwaltungRoute />} />
              <Route path="*" element={<NichtGefunden />} />
            </Routes>
          </Layout>
        </HashRouter>
      </AppProvider>
    </DatenProvider>
  )
}
