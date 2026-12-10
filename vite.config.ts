import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

/**
 * Zwei Builds:
 *  - öffentlich (Standard):   npm run build        → dist/index.html        (ohne Verwaltungsbereich)
 *  - lokal mit Verwaltung:    npm run build:lokal  → dist-lokal/index.html  (VITE_ADMIN=true, siehe .env.lokal)
 * Beide Builds sind eine einzige HTML-Datei (alles eingebettet). So funktioniert die App
 * auch per Doppelklick (file://) unter Windows – ganz ohne Server und Internet.
 */

/** Content-Security-Policy nur im Build (im Dev-Server stört sie Hot-Reload). */
function sicherheitsHeader(): Plugin {
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self' data: blob:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ')
  return {
    name: 'mes-sicherheit',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`)
    },
  }
}

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), tailwindcss(), viteSingleFile({ removeViteModuleLoader: true }), sicherheitsHeader()],
  build: {
    outDir: mode === 'lokal' ? 'dist-lokal' : 'dist',
    target: 'es2020',
    assetsInlineLimit: 100_000_000,
    chunkSizeWarningLimit: 4000,
    reportCompressedSize: false,
  },
}))
