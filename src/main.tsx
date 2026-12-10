import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

// Lokale Verwaltungsversion: ohne Pfadangabe direkt in den Verwaltungsbereich springen
if (import.meta.env.VITE_ADMIN === 'true' && (!location.hash || location.hash === '#/')) location.hash = '#/verwaltung'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
