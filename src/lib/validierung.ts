import {
  ALLERGENE,
  GESCHMACK_ACHSEN,
  type Allergen,
  type AllergenInfo,
  type Artikel,
  type Datenbestand,
  type Geschmacksprofil,
  type JaNeinUnbekannt,
  type Kategorie,
  type KategorieDef,
  type Kombination,
  LEERE_KONFIG,
  type MenueRegel,
  type Naehrwerte,
  type Preis,
  type Produktart,
  type Quelle,
  type SubKonfig,
  type Verfuegbarkeit,
  ABSCHALTBARE_KATEGORIEN,
} from '../data/typen'

/**
 * Validierung und Bereinigung eines Datenbestands (z. B. aus einer Importdatei).
 *
 * Sicherheitsprinzipien:
 * - Es werden ausschließlich bekannte Felder mit geprüften Typen übernommen (Whitelist).
 *   Unbekannte Felder (auch „__proto__“ o. Ä.) werden verworfen.
 * - Texte werden auf eine Maximallänge gekürzt; React gibt sie ohnehin escaped aus.
 * - Links müssen mit https:// beginnen (keine javascript:-URLs).
 * - Eigene Bilder nur als PNG/JPEG/WebP-Data-URL mit Größenlimit (kein SVG, da SVG Skripte enthalten kann).
 */

export const MAX_IMPORT_BYTES = 8 * 1024 * 1024
export const MAX_BILD_BYTES = 300 * 1024

export const KATEGORIEN: Kategorie[] = ['brot', 'hauptzutat', 'kaese', 'gemuese', 'sauce', 'gewuerz', 'extra', 'snack', 'cookie', 'getraenk', 'signature']
const VERFUEGBARKEITEN: Verfuegbarkeit[] = ['regulaer', 'neu', 'saisonal', 'filialabhaengig', 'nicht_mehr', 'moeglicherweise_eingestellt', 'unbekannt']
const PRODUKTARTEN: Produktart[] = ['sub', 'wrap', 'salat', 'potato']
const JNU: JaNeinUnbekannt[] = ['ja', 'nein', 'unbekannt']
const ID_MUSTER = /^[a-z0-9][a-z0-9-]{1,60}$/
const DATUM_MUSTER = /^\d{4}-\d{2}-\d{2}/

export interface ValidierungsErgebnis {
  ok: boolean
  fehler: string[]
  warnungen: string[]
  daten: Datenbestand | null
}

type Roh = Record<string, unknown>
const istObj = (x: unknown): x is Roh => typeof x === 'object' && x !== null && !Array.isArray(x)

class Pruefer {
  fehler: string[] = []
  warnungen: string[] = []
  f(ort: string, msg: string) {
    if (this.fehler.length < 200) this.fehler.push(`${ort}: ${msg}`)
  }
  w(ort: string, msg: string) {
    if (this.warnungen.length < 200) this.warnungen.push(`${ort}: ${msg}`)
  }

  text(x: unknown, ort: string, max = 2000, pflicht = false): string {
    if (x === undefined || x === null) {
      if (pflicht) this.f(ort, 'fehlt')
      return ''
    }
    if (typeof x !== 'string') {
      this.f(ort, 'muss Text sein')
      return ''
    }
    if (pflicht && !x.trim()) this.f(ort, 'darf nicht leer sein')
    if (x.length > max) this.w(ort, `zu lang, auf ${max} Zeichen gekürzt`)
    return x.slice(0, max)
  }

  zahl(x: unknown, ort: string, min = 0, max = 100000): number | null {
    if (x === null || x === undefined || x === '') return null
    if (typeof x !== 'number' || !Number.isFinite(x)) {
      this.f(ort, 'muss eine Zahl oder null (unbekannt) sein')
      return null
    }
    if (x < min || x > max) this.f(ort, `muss zwischen ${min} und ${max} liegen`)
    return x
  }

  aus<T extends string>(x: unknown, liste: readonly T[], ort: string, fallback: T): T {
    if (typeof x === 'string' && (liste as readonly string[]).includes(x)) return x as T
    this.f(ort, `ungültiger Wert „${String(x).slice(0, 40)}“ (erlaubt: ${liste.join(', ')})`)
    return fallback
  }

  ids(x: unknown, ort: string): string[] {
    if (x === undefined || x === null) return []
    if (!Array.isArray(x)) {
      this.f(ort, 'muss eine Liste sein')
      return []
    }
    return x.filter((v, i) => {
      if (typeof v !== 'string' || !ID_MUSTER.test(v)) {
        this.f(`${ort}[${i}]`, 'ungültige ID')
        return false
      }
      return true
    }) as string[]
  }

  url(x: unknown, ort: string): string {
    const s = this.text(x, ort, 500)
    if (s && !/^https:\/\/[^\s"'<>]+$/i.test(s)) {
      this.f(ort, 'Link muss mit https:// beginnen')
      return ''
    }
    return s
  }

  naehrwerte(x: unknown, ort: string): Naehrwerte | null {
    if (x === null || x === undefined) return null
    if (!istObj(x)) {
      this.f(ort, 'muss ein Objekt oder null sein')
      return null
    }
    const n: Naehrwerte = {
      portionG: this.zahl(x.portionG, `${ort}.portionG`, 0, 5000),
      kcal: this.zahl(x.kcal, `${ort}.kcal`, 0, 5000),
      fett: this.zahl(x.fett, `${ort}.fett`, 0, 500),
      gesFett: this.zahl(x.gesFett, `${ort}.gesFett`, 0, 500),
      kh: this.zahl(x.kh, `${ort}.kh`, 0, 1000),
      zucker: this.zahl(x.zucker, `${ort}.zucker`, 0, 1000),
      eiweiss: this.zahl(x.eiweiss, `${ort}.eiweiss`, 0, 500),
      salz: this.zahl(x.salz, `${ort}.salz`, 0, 50),
    }
    if (n.gesFett !== null && n.fett !== null && n.gesFett > n.fett) this.w(ort, 'gesättigte Fettsäuren größer als Fett – bitte prüfen')
    if (n.zucker !== null && n.kh !== null && n.zucker > n.kh) this.w(ort, 'Zucker größer als Kohlenhydrate – bitte prüfen')
    if (n.kcal !== null && n.fett !== null && n.kh !== null && n.eiweiss !== null) {
      const rechnerisch = n.fett * 9 + n.kh * 4 + n.eiweiss * 4
      if (n.kcal > 20 && Math.abs(rechnerisch - n.kcal) / n.kcal > 0.35) this.w(ort, `kcal (${n.kcal}) weichen stark von Fett/KH/Eiweiß ab (≈ ${Math.round(rechnerisch)}) – bitte prüfen`)
    }
    return n
  }

  preis(x: unknown, ort: string): Preis | undefined {
    if (x === undefined || x === null) return undefined
    if (!istObj(x)) {
      this.f(ort, 'muss ein Objekt sein')
      return undefined
    }
    const p: Preis = { wert: this.zahl(x.wert, `${ort}.wert`, 0, 200) }
    const h = this.text(x.hinweis, `${ort}.hinweis`, 300)
    if (h) p.hinweis = h
    if (istObj(x.spanne)) {
      const min = this.zahl(x.spanne.min, `${ort}.spanne.min`, 0, 200)
      const max = this.zahl(x.spanne.max, `${ort}.spanne.max`, 0, 200)
      if (min !== null && max !== null) {
        if (min > max) this.f(`${ort}.spanne`, 'min ist größer als max')
        p.spanne = { min, max }
        const sh = this.text(x.spanne.hinweis, `${ort}.spanne.hinweis`, 300)
        if (sh) p.spanne.hinweis = sh
      }
    }
    return p
  }

  allergene(x: unknown, ort: string): AllergenInfo {
    if (!istObj(x)) {
      this.f(ort, 'fehlt')
      return { status: 'unbekannt', enthalten: [], spuren: [] }
    }
    const liste = (v: unknown, o: string): Allergen[] => {
      if (!Array.isArray(v)) return []
      return v.filter((a) => {
        const ok = typeof a === 'string' && (ALLERGENE as readonly string[]).includes(a)
        if (!ok) this.f(o, `unbekanntes Allergen „${String(a).slice(0, 30)}“`)
        return ok
      }) as Allergen[]
    }
    const info: AllergenInfo = {
      status: this.aus(x.status, ['bekannt', 'unbekannt'] as const, `${ort}.status`, 'unbekannt'),
      enthalten: liste(x.enthalten, `${ort}.enthalten`),
      spuren: liste(x.spuren, `${ort}.spuren`),
    }
    const d = this.text(x.details, `${ort}.details`, 300)
    if (d) info.details = d
    if (typeof x.quelle === 'string') info.quelle = this.text(x.quelle, `${ort}.quelle`, 80)
    if (info.status === 'unbekannt' && (info.enthalten.length || info.spuren.length)) this.w(ort, 'Status „unbekannt“, aber Allergene eingetragen')
    return info
  }

  geschmack(x: unknown, ort: string): Geschmacksprofil {
    const g = {} as Geschmacksprofil
    for (const { key } of GESCHMACK_ACHSEN) {
      const v = istObj(x) ? x[key] : undefined
      const z = this.zahl(v ?? 0, `${ort}.${key}`, 0, 3)
      g[key] = z === null ? 0 : Math.round(z)
    }
    return g
  }

  bild(x: unknown, ort: string): Artikel['bild'] {
    if (!istObj(x)) return { motiv: 'stuecke', farbe: '#cccccc' }
    const farbe = (v: unknown, o: string) => {
      const s = this.text(v, o, 20)
      if (s && !/^#[0-9a-f]{3,8}$/i.test(s)) {
        this.f(o, 'Farbe muss als Hex-Wert angegeben werden (z. B. #00a651)')
        return '#cccccc'
      }
      return s
    }
    const b: Artikel['bild'] = { motiv: this.text(x.motiv, `${ort}.motiv`, 40) || 'stuecke', farbe: farbe(x.farbe, `${ort}.farbe`) || '#cccccc' }
    const f2 = farbe(x.farbe2, `${ort}.farbe2`)
    if (f2) b.farbe2 = f2
    if (x.dataUrl !== undefined && x.dataUrl !== null && x.dataUrl !== '') {
      const d = typeof x.dataUrl === 'string' ? x.dataUrl : ''
      if (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(d)) this.f(`${ort}.dataUrl`, 'nur PNG-, JPEG- oder WebP-Bilder als Data-URL erlaubt')
      else if (d.length * 0.75 > MAX_BILD_BYTES) this.f(`${ort}.dataUrl`, `Bild größer als ${Math.round(MAX_BILD_BYTES / 1024)} KB`)
      else b.dataUrl = d
    }
    return b
  }

  rezept(x: unknown, ort: string): Partial<SubKonfig> | undefined {
    if (x === undefined || x === null) return undefined
    if (!istObj(x)) {
      this.f(ort, 'muss ein Objekt sein')
      return undefined
    }
    const r: Partial<SubKonfig> = {}
    if (x.produktart !== undefined) r.produktart = this.aus(x.produktart, PRODUKTARTEN, `${ort}.produktart`, 'sub')
    if (x.groesse !== undefined) r.groesse = x.groesse === 30 ? 30 : 15
    if (typeof x.brotId === 'string') r.brotId = this.ids([x.brotId], `${ort}.brotId`)[0] ?? null
    if (typeof x.hauptzutatId === 'string') r.hauptzutatId = this.ids([x.hauptzutatId], `${ort}.hauptzutatId`)[0] ?? null
    if (typeof x.toasten === 'boolean') r.toasten = x.toasten
    for (const k of ['kaeseIds', 'gemueseIds', 'saucenIds', 'gewuerzIds', 'extraIds'] as const) if (x[k] !== undefined) r[k] = this.ids(x[k], `${ort}.${k}`)
    return r
  }

  kategorie(x: unknown, i: number): KategorieDef | null {
    if (!istObj(x)) { this.f(`Kategorie ${i + 1}`, 'ist kein Objekt'); return null }
    const id = typeof x.id === 'string' ? x.id : ''
    const o = `Kategorie „${id || i + 1}“`
    if (!ID_MUSTER.test(id)) this.f(o, 'ID ungültig (nur a–z, 0–9 und Bindestrich)')
    const system = KATEGORIEN.includes(id as Kategorie)
    const k: KategorieDef = {
      id,
      label: this.text(x.label, `${o}.label`, 60, true),
      sortierung: this.zahl(x.sortierung, `${o}.sortierung`, -1000, 10000) ?? (i + 1) * 10,
      aktiv: x.aktiv !== false,
      system,
      basis: system ? (id as Kategorie) : this.aus(x.basis, KATEGORIEN, `${o}.basis`, 'snack'),
    }
    if (system && !ABSCHALTBARE_KATEGORIEN.includes(id as Kategorie) && !k.aktiv) {
      this.w(o, 'Diese Kategorie wird für die Bestellung gebraucht und bleibt eingeblendet')
      k.aktiv = true
    }
    return k
  }

  kombination(x: unknown, i: number): Kombination | null {
    if (!istObj(x)) { this.f(`Kombination ${i + 1}`, 'ist kein Objekt'); return null }
    const id = typeof x.id === 'string' ? x.id : ''
    const o = `Kombination „${id || i + 1}“`
    if (!ID_MUSTER.test(id)) this.f(o, 'ID ungültig (nur a–z, 0–9 und Bindestrich)')
    const r = this.rezept(x.konfig, `${o}.konfig`) ?? {}
    const k: Kombination = {
      id,
      titel: this.text(x.titel, `${o}.titel`, 80, true),
      kategorien: Array.isArray(x.kategorien) ? x.kategorien.filter((t): t is string => typeof t === 'string').map((t) => t.slice(0, 40)).slice(0, 12) : [],
      begruendung: this.text(x.begruendung, `${o}.begruendung`, 600),
      konfig: { ...LEERE_KONFIG, produktart: 'sub', groesse: 15, ...r },
      aktiv: x.aktiv !== false,
    }
    if (!k.konfig.hauptzutatId) this.f(o, 'keine Hauptzutat gewählt')
    return k
  }

  artikel(x: unknown, i: number): Artikel | null {
    const ort = `Artikel ${i + 1}`
    if (!istObj(x)) {
      this.f(ort, 'ist kein Objekt')
      return null
    }
    const id = typeof x.id === 'string' ? x.id : ''
    const o = `Artikel „${id || i + 1}“`
    if (!ID_MUSTER.test(id)) this.f(o, 'ID fehlt oder ist ungültig (nur a–z, 0–9 und Bindestrich)')
    const a: Artikel = {
      id,
      name: this.text(x.name, `${o}.name`, 120, true),
      kategorie: this.aus(x.kategorie, KATEGORIEN, `${o}.kategorie`, 'extra'),
      beschreibung: this.text(x.beschreibung, `${o}.beschreibung`, 1000),
      geschmack: this.text(x.geschmack, `${o}.geschmack`, 400),
      konsistenz: this.text(x.konsistenz, `${o}.konsistenz`, 400),
      vergleich: this.text(x.vergleich, `${o}.vergleich`, 400),
      schaerfe: this.zahl(x.schaerfe, `${o}.schaerfe`, 0, 3),
      geschmacksprofil: this.geschmack(x.geschmacksprofil, `${o}.geschmacksprofil`),
      passtZu: this.ids(x.passtZu, `${o}.passtZu`),
      naehrwerte: this.naehrwerte(x.naehrwerte, `${o}.naehrwerte`),
      allergene: this.allergene(x.allergene, `${o}.allergene`),
      vegetarisch: this.aus(x.vegetarisch, JNU, `${o}.vegetarisch`, 'unbekannt'),
      vegan: this.aus(x.vegan, JNU, `${o}.vegan`, 'unbekannt'),
      verfuegbarkeit: this.aus(x.verfuegbarkeit, VERFUEGBARKEITEN, `${o}.verfuegbarkeit`, 'regulaer'),
      quellen: this.ids(x.quellen, `${o}.quellen`),
      aktualisiert: this.text(x.aktualisiert, `${o}.aktualisiert`, 30),
      aktiv: x.aktiv !== false,
      bild: this.bild(x.bild, `${o}.bild`),
    }
    if (a.aktualisiert && !DATUM_MUSTER.test(a.aktualisiert)) this.f(`${o}.aktualisiert`, 'Datum im Format JJJJ-MM-TT angeben')
    const gruppe = this.text(x.gruppe, `${o}.gruppe`, 40)
    if (gruppe) a.gruppe = gruppe
    const hinweis = this.text(x.hinweis, `${o}.hinweis`, 600)
    if (hinweis) a.hinweis = hinweis
    const preis = this.preis(x.preis, `${o}.preis`)
    if (preis) a.preis = preis
    if (istObj(x.aufpreis)) {
      a.aufpreis = { p15: this.zahl(x.aufpreis.p15, `${o}.aufpreis.p15`, 0, 50), p30: this.zahl(x.aufpreis.p30, `${o}.aufpreis.p30`, 0, 50) }
      const h = this.text(x.aufpreis.hinweis, `${o}.aufpreis.hinweis`, 300)
      if (h) a.aufpreis.hinweis = h
    }
    if (x.produktarten !== undefined) {
      a.produktarten = Array.isArray(x.produktarten) ? x.produktarten.map((p, j) => this.aus(p, PRODUKTARTEN, `${o}.produktarten[${j}]`, 'sub')) : []
    }
    if (istObj(x.preise)) {
      a.preise = {}
      for (const k of ['sub15', 'sub30', 'wrap', 'salat', 'potato'] as const) {
        const p = this.preis(x.preise[k], `${o}.preise.${k}`)
        if (p) a.preise[k] = p
      }
    }
    if (istObj(x.referenz)) {
      a.referenz = {}
      for (const k of ['sub15', 'wrap', 'salat', 'potato'] as const) {
        const n = this.naehrwerte(x.referenz[k], `${o}.referenz.${k}`)
        if (n) a.referenz[k] = n
      }
    }
    if (x.bestandteile !== undefined) a.bestandteile = this.ids(x.bestandteile, `${o}.bestandteile`)
    if (istObj(x.standardBelag)) {
      a.standardBelag = {}
      for (const k of ['gemuese', 'saucen', 'kaese'] as const) if (x.standardBelag[k] !== undefined) a.standardBelag[k] = this.ids(x.standardBelag[k], `${o}.standardBelag.${k}`)
    }
    if (x.einzelwertUnbekannt === true) a.einzelwertUnbekannt = true
    const rezept = this.rezept(x.rezept, `${o}.rezept`)
    if (rezept) a.rezept = rezept
    const st = this.text(x.signatureTyp, `${o}.signatureTyp`, 40)
    if (st) a.signatureTyp = st
    const ek = this.text(x.eigeneKategorie, `${o}.eigeneKategorie`, 60)
    if (ek) a.eigeneKategorie = ek
    if (istObj(x.pruefung)) {
      const p = { datum: this.text(x.pruefung.datum, `${o}.pruefung.datum`, 30), ergebnis: this.text(x.pruefung.ergebnis, `${o}.pruefung.ergebnis`, 600), quelle: this.text(x.pruefung.quelle, `${o}.pruefung.quelle`, 300) }
      if (p.datum && !DATUM_MUSTER.test(p.datum)) this.f(`${o}.pruefung.datum`, 'Datum im Format JJJJ-MM-TT angeben')
      if (p.datum || p.ergebnis) a.pruefung = p
    }

    // fachliche Plausibilität
    if (a.vegan === 'ja' && a.vegetarisch === 'nein') this.f(o, 'vegan „ja“, aber vegetarisch „nein“ ist widersprüchlich')
    if (a.vegan === 'ja' && a.allergene.enthalten.some((al) => al === 'milch' || al === 'eier' || al === 'fisch')) this.w(o, 'als vegan markiert, enthält aber Milch/Eier/Fisch laut Allergenen')
    if (a.kategorie === 'hauptzutat' && a.gruppe !== 'Bestandteil' && !a.id.startsWith('zutat-') && !a.produktarten?.length) this.w(o, 'Hauptzutat ohne Produktarten – im Konfigurator nicht wählbar')
    if (a.kategorie === 'hauptzutat' && a.gruppe !== 'Bestandteil' && !a.id.startsWith('zutat-') && !a.preise?.sub15) this.w(o, 'Hauptzutat ohne Preis für 15 cm')
    if (a.aktiv && !a.quellen.length) this.w(o, 'keine Quelle angegeben')
    return a
  }

  quelle(x: unknown, i: number): Quelle | null {
    if (!istObj(x)) {
      this.f(`Quelle ${i + 1}`, 'ist kein Objekt')
      return null
    }
    const id = typeof x.id === 'string' ? x.id : ''
    const o = `Quelle „${id || i + 1}“`
    if (!ID_MUSTER.test(id)) this.f(o, 'ID ungültig')
    return {
      id,
      titel: this.text(x.titel, `${o}.titel`, 200, true),
      url: this.url(x.url, `${o}.url`),
      art: this.aus(x.art, ['offiziell', 'drittanbieter', 'eigen'] as const, `${o}.art`, 'eigen'),
      stand: this.text(x.stand, `${o}.stand`, 40),
      abgerufen: this.text(x.abgerufen, `${o}.abgerufen`, 40),
      ...(typeof x.hinweis === 'string' && x.hinweis ? { hinweis: this.text(x.hinweis, `${o}.hinweis`, 600) } : {}),
    }
  }

  menue(x: unknown): MenueRegel {
    const o = 'Menü-Regel'
    if (!istObj(x)) {
      this.f(o, 'fehlt')
      return { aufpreis15: null, aufpreis30: null, aufpreisWrap: null, aufpreisSalat: null, aufpreisPotato: null, beschreibung: '', getraenke: [], beilagen: [], hinweis: '' }
    }
    return {
      aufpreis15: this.zahl(x.aufpreis15, `${o}.aufpreis15`, 0, 50),
      aufpreis30: this.zahl(x.aufpreis30, `${o}.aufpreis30`, 0, 50),
      aufpreisWrap: this.zahl(x.aufpreisWrap, `${o}.aufpreisWrap`, 0, 50),
      aufpreisSalat: this.zahl(x.aufpreisSalat, `${o}.aufpreisSalat`, 0, 50),
      aufpreisPotato: this.zahl(x.aufpreisPotato, `${o}.aufpreisPotato`, 0, 50),
      beschreibung: this.text(x.beschreibung, `${o}.beschreibung`, 600),
      getraenke: this.ids(x.getraenke, `${o}.getraenke`),
      beilagen: this.ids(x.beilagen, `${o}.beilagen`),
      hinweis: this.text(x.hinweis, `${o}.hinweis`, 600),
    }
  }
}

/** Prüft einen beliebigen (z. B. importierten) Wert und liefert einen bereinigten Datenbestand. */
export function validiereDatenbestand(roh: unknown): ValidierungsErgebnis {
  const p = new Pruefer()
  if (!istObj(roh)) return { ok: false, fehler: ['Die Datei enthält keinen gültigen Datenbestand (JSON-Objekt erwartet).'], warnungen: [], daten: null }
  if (!Array.isArray(roh.artikel)) return { ok: false, fehler: ['Das Feld „artikel“ fehlt oder ist keine Liste – ist das wirklich ein Export aus „Mein erster Sub“?'], warnungen: [], daten: null }
  if (roh.artikel.length > 2000) return { ok: false, fehler: ['Zu viele Artikel (max. 2000).'], warnungen: [], daten: null }

  const artikel = roh.artikel.map((a, i) => p.artikel(a, i)).filter((a): a is Artikel => a !== null)
  const quellen = (Array.isArray(roh.quellen) ? roh.quellen : []).map((q, i) => p.quelle(q, i)).filter((q): q is Quelle => q !== null)
  const menue = p.menue(roh.menue)
  const hinweise: Record<string, string> = {}
  if (istObj(roh.hinweise)) for (const [k, v] of Object.entries(roh.hinweise)) if (ID_MUSTER.test(k.toLowerCase()) && typeof v === 'string') hinweise[k] = v.slice(0, 1000)

  // Eindeutigkeit & Referenzen
  const ids = new Set<string>()
  for (const a of artikel) {
    if (ids.has(a.id)) p.f(`Artikel „${a.id}“`, 'ID ist doppelt vergeben')
    ids.add(a.id)
  }
  const qids = new Set(quellen.map((q) => q.id))
  if (qids.size !== quellen.length) p.f('Quellen', 'doppelte Quellen-ID')
  const ref = (id: string | null | undefined, ort: string) => {
    if (id && !ids.has(id)) p.f(ort, `verweist auf unbekannten Artikel „${id}“`)
  }
  for (const a of artikel) {
    const o = `Artikel „${a.id}“`
    a.passtZu.forEach((x) => ref(x, `${o}.passtZu`))
    a.bestandteile?.forEach((x) => ref(x, `${o}.bestandteile`))
    a.quellen.forEach((q) => { if (!qids.has(q)) p.f(`${o}.quellen`, `unbekannte Quelle „${q}“`) })
    if (a.allergene.quelle && !qids.has(a.allergene.quelle)) p.w(`${o}.allergene.quelle`, `unbekannte Quelle „${a.allergene.quelle}“`)
    if (a.rezept) {
      ref(a.rezept.brotId, `${o}.rezept.brotId`)
      ref(a.rezept.hauptzutatId, `${o}.rezept.hauptzutatId`)
      for (const k of ['kaeseIds', 'gemueseIds', 'saucenIds', 'gewuerzIds', 'extraIds'] as const) a.rezept[k]?.forEach((x) => ref(x, `${o}.rezept.${k}`))
    }
    if (a.standardBelag) for (const l of Object.values(a.standardBelag)) l?.forEach((x) => ref(x, `${o}.standardBelag`))
  }
  const kategorien = Array.isArray(roh.kategorien) ? roh.kategorien.map((k, i) => p.kategorie(k, i)).filter((k): k is KategorieDef => k !== null) : undefined
  const kombinationen = Array.isArray(roh.kombinationen) ? roh.kombinationen.map((k, i) => p.kombination(k, i)).filter((k): k is Kombination => k !== null) : undefined
  if (kategorien) {
    const kids = new Set<string>()
    for (const k of kategorien) { if (kids.has(k.id)) p.f(`Kategorie „${k.id}“`, 'ID ist doppelt vergeben'); kids.add(k.id) }
    for (const a of artikel) if (a.eigeneKategorie && !kids.has(a.eigeneKategorie)) p.w(`Artikel „${a.id}“`, `eigene Kategorie „${a.eigeneKategorie}“ existiert nicht`)
  }
  if (kombinationen) {
    const kids = new Set<string>()
    for (const k of kombinationen) {
      const o = `Kombination „${k.id}“`
      if (kids.has(k.id)) p.f(o, 'ID ist doppelt vergeben')
      kids.add(k.id)
      ref(k.konfig.brotId, `${o}.brotId`)
      ref(k.konfig.hauptzutatId, `${o}.hauptzutatId`)
      for (const f of ['kaeseIds', 'gemueseIds', 'saucenIds', 'gewuerzIds', 'extraIds'] as const) k.konfig[f].forEach((x) => ref(x, `${o}.${f}`))
    }
  }
  menue.getraenke.forEach((x) => ref(x, 'Menü-Regel.getraenke'))
  menue.beilagen.forEach((x) => ref(x, 'Menü-Regel.beilagen'))

  // Mindestbestand, damit die App funktioniert
  for (const k of ['brot', 'hauptzutat'] as const) if (!artikel.some((a) => a.kategorie === k && a.aktiv)) p.f('Datenbestand', `keine aktive Zutat der Kategorie „${k}“ – der Konfigurator wäre unbenutzbar`)

  const daten: Datenbestand = {
    version: typeof roh.version === 'number' && Number.isInteger(roh.version) ? roh.version : 1,
    stand: typeof roh.stand === 'string' && DATUM_MUSTER.test(roh.stand) ? roh.stand.slice(0, 30) : new Date().toISOString().slice(0, 10),
    name: typeof roh.name === 'string' ? roh.name.slice(0, 200) : 'Importierter Datenbestand',
    artikel,
    quellen,
    menue,
    hinweise,
    ...(kategorien ? { kategorien } : {}),
    ...(kombinationen ? { kombinationen } : {}),
  }
  return { ok: p.fehler.length === 0, fehler: p.fehler, warnungen: p.warnungen, daten: p.fehler.length === 0 ? daten : null }
}

/** Liest eine vom Benutzer gewählte Datei sicher ein (Größenlimit, JSON-Parsing). */
export async function leseJsonDatei(datei: File): Promise<{ ok: true; wert: unknown } | { ok: false; fehler: string }> {
  if (datei.size > MAX_IMPORT_BYTES) return { ok: false, fehler: `Die Datei ist zu groß (max. ${MAX_IMPORT_BYTES / 1024 / 1024} MB).` }
  if (datei.type && !/json|text\/plain/.test(datei.type)) return { ok: false, fehler: 'Bitte eine JSON-Datei auswählen.' }
  try {
    const text = await datei.text()
    return { ok: true, wert: JSON.parse(text) }
  } catch {
    return { ok: false, fehler: 'Die Datei ist kein gültiges JSON.' }
  }
}
