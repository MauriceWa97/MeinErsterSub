/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "true" nur im lokalen Build mit Verwaltungsbereich */
  readonly VITE_ADMIN?: string
}
interface ImportMeta {
  readonly env: ImportMetaEnv
}
