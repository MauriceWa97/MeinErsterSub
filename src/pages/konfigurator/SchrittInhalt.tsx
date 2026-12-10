import { Minus, Plus } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useKatalog } from '../../context/DatenContext'
import { PRODUKTART_LABEL, type Artikel, type Produktart, type SubKonfig } from '../../data/typen'
import { euro, menueAufpreis, preise } from '../../lib/berechnung'
import { pruefeArtikel } from '../../lib/filter'
import type { Katalog } from '../../lib/katalog'
import type { SchrittId } from '../../lib/schritte'
import { kurzname } from '../../lib/text'
import { Auswahlkarte, DiaetBadges, Hinweis, Schaerfe } from '../../components/ui'
import { PreisAnzeige } from '../../components/infos'

type Liste = 'kaeseIds' | 'gemueseIds' | 'saucenIds' | 'gewuerzIds' | 'extraIds' | 'snackIds' | 'getraenkIds'

export function empfehlungsGrund(c: Artikel, k: SubKonfig, kat: Katalog): string | null {
  const h = kat.get(k.hauptzutatId)
  if (!h || c.id === h.id) return null
  if (h.passtZu.includes(c.id) || c.passtZu.includes(h.id)) return `passt gut zu ${kurzname(h.name)}`
  return null
}

function useAuswahl() {
  const { konfig, setKonfig, einschraenkungen, modus } = useApp()
  const kat = useKatalog()
  const toggle = (feld: Liste, id: string, max?: number) =>
    setKonfig((k) => {
      const liste = k[feld]
      if (liste.includes(id)) return { ...k, [feld]: liste.filter((x) => x !== id) }
      if (max === 1) return { ...k, [feld]: [id] }
      if (max && liste.length >= max) return { ...k, [feld]: [...liste.slice(1), id] }
      return { ...k, [feld]: [...liste, id] }
    })
  const pruef = (a: Artikel) => {
    const p = pruefeArtikel(a, einschraenkungen)
    return [...p.gruende, ...p.warnungen].join(' · ') || undefined
  }
  return { konfig, setKonfig, kat, toggle, pruef, anfaenger: modus === 'anfaenger' }
}

function Raster({ children, eng }: { children: React.ReactNode; eng?: boolean }) {
  return <div className={`grid gap-2.5 ${eng ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 sm:grid-cols-3 lg:grid-cols-4'}`}>{children}</div>
}

function Details({ a, anfaenger }: { a: Artikel; anfaenger: boolean }) {
  if (!anfaenger) return null
  return (
    <div className="mt-1 space-y-0.5 text-xs text-stone-600">
      {a.geschmack && <p><span className="font-bold text-stone-700">Geschmack:</span> {a.geschmack}</p>}
      {a.konsistenz && <p><span className="font-bold text-stone-700">Konsistenz:</span> {a.konsistenz}</p>}
      {a.vergleich && <p><span className="font-bold text-stone-700">Wie:</span> {a.vergleich}</p>}
    </div>
  )
}

export function SchrittInhalt({ id }: { id: SchrittId }) {
  switch (id) {
    case 'produkt':
      return <ProduktSchritt />
    case 'groesse':
      return <GroesseSchritt />
    case 'brot':
      return <BrotSchritt />
    case 'haupt':
      return <HauptSchritt />
    case 'kaese':
      return <KaeseSchritt />
    case 'toasten':
      return <ToastSchritt />
    case 'gemuese':
      return <ListenSchritt kategorie="gemuese" feld="gemueseIds" />
    case 'sauce':
      return <SauceSchritt />
    case 'gewuerz':
      return <ListenSchritt kategorie="gewuerz" feld="gewuerzIds" />
    case 'extras':
      return <ExtraSchritt />
    case 'snacks':
      return <SnackSchritt />
    case 'getraenke':
      return <ListenSchritt kategorie="getraenk" feld="getraenkIds" mitPreis />
    case 'menue':
      return <MenueSchritt />
    default:
      return null
  }
}

const PRODUKT_INFO: Record<Produktart, { emoji: string; text: string }> = {
  sub: { emoji: '🥖', text: 'Das Original: längs aufgeschnittenes Brot, 15 oder 30 cm lang.' },
  wrap: { emoji: '🌯', text: 'Alles eingerollt in eine weiche Weizen-Tortilla. Eine Größe.' },
  salat: { emoji: '🥗', text: 'Ohne Brot: Salatbasis in der Schüssel mit deiner Hauptzutat.' },
  potato: { emoji: '🥔', text: 'Ofenkartoffel mit Butter, doppelt Käse, Hauptzutat, Gemüse und bis zu zwei Soßen. Nicht in jeder Filiale.' },
}

function ProduktSchritt() {
  const { konfig, setKonfig } = useAuswahl()
  const waehle = (p: Produktart) =>
    setKonfig((k) => {
      const neu: SubKonfig = { ...k, produktart: p, signatureId: null }
      if (p !== 'sub') {
        neu.groesse = null
        neu.brotId = p === 'wrap' ? 'brot-wrap' : null
      } else {
        if (neu.brotId === 'brot-wrap') neu.brotId = null
      }
      if (p === 'salat' || p === 'potato') neu.toasten = null
      if (p === 'potato') neu.saucenIds = neu.saucenIds.slice(0, 2)
      return neu
    })
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {(Object.keys(PRODUKT_INFO) as Produktart[]).map((p) => (
        <button key={p} type="button" onClick={() => waehle(p)} aria-pressed={konfig.produktart === p}
          className={`flex items-center gap-4 rounded-3xl bg-white p-4 text-left ring-2 transition ${konfig.produktart === p ? 'ring-gruen-600 shadow-[0_0_0_4px_var(--color-gruen-100)]' : 'ring-stone-200 hover:ring-gruen-300'}`}>
          <span className="text-5xl" aria-hidden>{PRODUKT_INFO[p].emoji}</span>
          <span>
            <span className="block text-lg font-black">{PRODUKT_INFO[p].emoji && PRODUKTART_LABEL[p]}</span>
            <span className="block text-sm text-stone-600">{PRODUKT_INFO[p].text}</span>
            {p === 'potato' && <span className="chip mt-1 bg-stone-200 text-stone-700">Nicht in jeder Filiale</span>}
          </span>
        </button>
      ))}
    </div>
  )
}

function GroesseSchritt() {
  const { konfig, setKonfig } = useAuswahl()
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {([15, 30] as const).map((g) => (
        <button key={g} type="button" onClick={() => setKonfig((k) => ({ ...k, groesse: g }))} aria-pressed={konfig.groesse === g}
          className={`rounded-3xl bg-white p-5 text-left ring-2 transition ${konfig.groesse === g ? 'ring-gruen-600 shadow-[0_0_0_4px_var(--color-gruen-100)]' : 'ring-stone-200 hover:ring-gruen-300'}`}>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black text-gruen-700">{g}</span>
            <span className="text-lg font-bold">cm</span>
            {g === 30 && <span className="chip bg-gelb-400 text-gruen-900">„Footlong“</span>}
          </div>
          <div className="my-3 flex items-center gap-2">
            <div className="h-6 rounded-full bg-gradient-to-b from-[#F0C57F] to-[#D9A35E]" style={{ width: g === 15 ? '45%' : '90%' }} />
          </div>
          <p className="text-sm text-stone-600">{g === 15 ? 'Normaler Hunger – ein gutes Mittagessen.' : 'Großer Hunger, zum Teilen oder für zwei Mahlzeiten.'}</p>
        </button>
      ))}
    </div>
  )
}

function BrotSchritt() {
  const { konfig, setKonfig, kat, pruef, anfaenger } = useAuswahl()
  const brote = kat.liste('brot').filter((b) => b.id !== 'brot-wrap')
  return (
    <Raster>
      {brote.map((b) => (
        <Auswahlkarte key={b.id} artikel={b} gewaehlt={konfig.brotId === b.id} kompakt={!anfaenger}
          onClick={() => setKonfig((k) => ({ ...k, brotId: b.id }))}
          untertitel={!anfaenger ? b.geschmack : b.beschreibung}
          zusatz={<><DiaetBadges vegetarisch={b.vegetarisch} vegan={b.vegan} /><Details a={b} anfaenger={anfaenger} /></>}
          empfohlen={Boolean(empfehlungsGrund(b, konfig, kat))} warnung={pruef(b)} />
      ))}
    </Raster>
  )
}

const GRUPPEN = ['Hähnchen', 'Rind', 'Schwein', 'Fisch', 'Vegetarisch', 'Vegan']

function HauptSchritt() {
  const { konfig, setKonfig, kat, pruef, anfaenger } = useAuswahl()
  const alle = kat.liste('hauptzutat').filter((h) => !konfig.produktart || h.produktarten?.includes(konfig.produktart))
  const waehle = (h: Artikel) =>
    setKonfig((k) => {
      const neu: SubKonfig = { ...k, hauptzutatId: h.id, signatureId: null }
      // Feste Beläge (z. B. Dölicious) vorschlagen, wenn noch nichts gewählt ist
      if (h.standardBelag?.gemuese && k.gemueseIds.length === 0) neu.gemueseIds = [...h.standardBelag.gemuese]
      if (h.standardBelag?.saucen && k.saucenIds.length === 0) neu.saucenIds = [...h.standardBelag.saucen]
      return neu
    })
  const key = konfig.produktart === 'sub' ? (konfig.groesse === 30 ? 'sub30' : 'sub15') : konfig.produktart ?? 'sub15'
  return (
    <div className="space-y-6">
      {GRUPPEN.map((g) => {
        const liste = alle.filter((h) => h.gruppe === g)
        if (!liste.length) return null
        return (
          <section key={g}>
            <h3 className="mb-2 text-sm font-black uppercase tracking-wider text-gruen-700">{g}</h3>
            <Raster>
              {liste.map((h) => (
                <Auswahlkarte key={h.id} artikel={h} gewaehlt={konfig.hauptzutatId === h.id} kompakt={!anfaenger} onClick={() => waehle(h)}
                  untertitel={
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-gruen-800">ca. {euro(h.preise?.[key as 'sub15']?.wert ?? null)}</span>
                      <Schaerfe wert={h.schaerfe} />
                    </span>
                  }
                  zusatz={<>{anfaenger && <p className="mt-1 text-xs text-stone-600">{h.beschreibung}</p>}<DiaetBadges vegetarisch={h.vegetarisch} vegan={h.vegan} /><Details a={h} anfaenger={anfaenger} /></>}
                  warnung={pruef(h)} />
              ))}
            </Raster>
          </section>
        )
      })}
    </div>
  )
}

function KaeseSchritt() {
  const { konfig, setKonfig, kat, pruef, anfaenger } = useAuswahl()
  const kaese = kat.liste('kaese').filter((k) => k.id !== 'kaese-gouda' || konfig.produktart === 'potato')
  const max = 2
  return (
    <div className="space-y-3">
      <button type="button" onClick={() => setKonfig((k) => ({ ...k, kaeseIds: [], extraIds: k.extraIds.filter((x) => x !== 'extra-kaese') }))}
        aria-pressed={konfig.kaeseIds.length === 0}
        className={`w-full rounded-2xl bg-white p-3 text-left font-bold ring-2 ${konfig.kaeseIds.length === 0 ? 'ring-gruen-600' : 'ring-stone-200'}`}>
        🚫 Ohne Käse <span className="font-normal text-stone-500">– völlig in Ordnung</span>
      </button>
      <Raster>
        {kaese.map((k) => (
          <Auswahlkarte key={k.id} artikel={k} gewaehlt={konfig.kaeseIds.includes(k.id)} kompakt={!anfaenger}
            onClick={() =>
              setKonfig((alt) => {
                const hat = alt.kaeseIds.includes(k.id)
                if (hat) return { ...alt, kaeseIds: alt.kaeseIds.filter((x) => x !== k.id) }
                if (alt.kaeseIds.length === 0) return { ...alt, kaeseIds: [k.id] }
                if (alt.kaeseIds.length >= max) return { ...alt, kaeseIds: [alt.kaeseIds[1], k.id] }
                // zweite Sorte: Extra-Käse entfällt (die zweite Sorte zählt bereits als Extra)
                return { ...alt, kaeseIds: [...alt.kaeseIds, k.id], extraIds: alt.extraIds.filter((x) => x !== 'extra-kaese') }
              })
            }
            untertitel={!anfaenger ? k.geschmack : k.beschreibung}
            zusatz={<><DiaetBadges vegetarisch={k.vegetarisch} vegan={k.vegan} /><Details a={k} anfaenger={anfaenger} /></>}
            empfohlen={Boolean(empfehlungsGrund(k, konfig, kat))} warnung={pruef(k)} />
        ))}
      </Raster>
      {konfig.kaeseIds.length === 2 && <Hinweis>Zwei Käsesorten? Gern! Die zweite Sorte wird meist wie „Extra Käse“ berechnet.</Hinweis>}
      {konfig.produktart === 'potato' && <Hinweis>Zur Baked Potato gehört laut Speisekarte eine doppelte Portion Käse.</Hinweis>}
    </div>
  )
}

function ToastSchritt() {
  const { konfig, setKonfig } = useAuswahl()
  const opt = [
    { wert: true, titel: '🔥 Ja, bitte toasten', text: 'Knuspriges Brot, geschmolzener Käse, warme Hauptzutat.' },
    { wert: false, titel: '❄️ Nein, kalt', text: 'Weiches Brot, alles bleibt kühl und frisch.' },
  ]
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        {opt.map((o) => (
          <button key={String(o.wert)} type="button" onClick={() => setKonfig((k) => ({ ...k, toasten: o.wert }))} aria-pressed={konfig.toasten === o.wert}
            className={`rounded-3xl bg-white p-5 text-left ring-2 ${konfig.toasten === o.wert ? 'ring-gruen-600 shadow-[0_0_0_4px_var(--color-gruen-100)]' : 'ring-stone-200 hover:ring-gruen-300'}`}>
            <span className="block text-lg font-black">{o.titel}</span>
            <span className="block text-sm text-stone-600">{o.text}</span>
          </button>
        ))}
      </div>
      {konfig.produktart === 'wrap' && <Hinweis>Ob Wraps getoastet bzw. gegrillt werden, ist von Filiale zu Filiale verschieden – einfach fragen.</Hinweis>}
    </div>
  )
}

function ListenSchritt({ kategorie, feld, mitPreis }: { kategorie: 'gemuese' | 'gewuerz' | 'getraenk'; feld: Liste; mitPreis?: boolean }) {
  const { konfig, kat, toggle, pruef, anfaenger, setKonfig } = useAuswahl()
  const liste = kat.liste(kategorie)
  return (
    <div className="space-y-3">
      {kategorie === 'gemuese' && (
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-sekundaer min-h-9 py-1.5 text-sm"
            onClick={() => setKonfig((k) => ({ ...k, gemueseIds: liste.filter((g) => g.verfuegbarkeit === 'regulaer').map((g) => g.id) }))}>
            <Plus className="h-4 w-4" /> Alles (reguläres Gemüse)
          </button>
          <button type="button" className="btn-sekundaer min-h-9 py-1.5 text-sm" onClick={() => setKonfig((k) => ({ ...k, gemueseIds: [] }))}>
            <Minus className="h-4 w-4" /> Nichts
          </button>
        </div>
      )}
      <Raster>
        {liste.map((a) => (
          <Auswahlkarte key={a.id} artikel={a} gewaehlt={konfig[feld].includes(a.id)} onClick={() => toggle(feld, a.id)} kompakt={!anfaenger || kategorie !== 'gemuese'}
            untertitel={mitPreis ? <span className="font-bold text-gruen-800">ca. {euro(a.preis?.wert ?? null)}</span> : anfaenger ? a.beschreibung : a.geschmack}
            zusatz={<>{a.schaerfe ? <Schaerfe wert={a.schaerfe} /> : null}<Details a={a} anfaenger={anfaenger && kategorie === 'gemuese'} /></>}
            empfohlen={Boolean(empfehlungsGrund(a, konfig, kat))} warnung={pruef(a)} />
        ))}
      </Raster>
      {kategorie === 'gewuerz' && <Hinweis>Offiziell gelistet sind nur Meersalz und Pfeffer. Manche Filialen haben weitere Gewürze – einfach fragen.</Hinweis>}
    </div>
  )
}

function SauceSchritt() {
  const { konfig, kat, toggle, pruef, anfaenger } = useAuswahl()
  const max = konfig.produktart === 'potato' ? 2 : undefined
  const saucen = kat.liste('sauce')
  const haupt = kat.get(konfig.hauptzutatId)
  const tipps = saucen.filter((s) => empfehlungsGrund(s, konfig, kat))
  return (
    <div className="space-y-3">
      {anfaenger && haupt && tipps.length > 0 && (
        <Hinweis art="tipp" titel={`Passt gut zu ${kurzname(haupt.name)}`}>
          {tipps.map((t) => kurzname(t.name)).join(', ')} – aus unserer Kombinationsliste. Aber: Erlaubt ist, was dir schmeckt!
        </Hinweis>
      )}
      <Raster>
        {saucen.map((s) => (
          <Auswahlkarte key={s.id} artikel={s} gewaehlt={konfig.saucenIds.includes(s.id)} onClick={() => toggle('saucenIds', s.id, max)} kompakt={!anfaenger}
            untertitel={<span className="flex items-center gap-2">{s.geschmack}<Schaerfe wert={s.schaerfe} /></span>}
            zusatz={<><DiaetBadges vegetarisch={s.vegetarisch} vegan={s.vegan} /><Details a={s} anfaenger={anfaenger} />
              {anfaenger && s.passtZu.length > 0 && <p className="mt-0.5 text-xs text-stone-500">Passt zu: {s.passtZu.map((id) => kurzname(kat.get(id)?.name ?? '')).join(', ')}</p>}</>}
            empfohlen={Boolean(empfehlungsGrund(s, konfig, kat))} warnung={pruef(s)} />
        ))}
      </Raster>
      {konfig.saucenIds.length > 3 && <Hinweis>Mehr als drei Soßen? Mutig! Es kann etwas saftig werden – aber du entscheidest.</Hinweis>}
      {max && <Hinweis>Bei der Baked Potato sind laut Speisekarte bis zu zwei Soßen vorgesehen.</Hinweis>}
    </div>
  )
}

function ExtraSchritt() {
  const { konfig, kat, toggle, pruef, anfaenger } = useAuswahl()
  const gross = konfig.produktart === 'sub' && konfig.groesse === 30
  const extras = kat.liste('extra').filter((e) => !(e.id === 'extra-kaese' && (konfig.kaeseIds.length !== 1)) && !(e.id === 'extra-doppelt-fleisch' && konfig.hauptzutatId === 'haupt-veggie-delite'))
  return (
    <div className="space-y-3">
      <Raster>
        {extras.map((e) => (
          <Auswahlkarte key={e.id} artikel={e} gewaehlt={konfig.extraIds.includes(e.id)} onClick={() => toggle('extraIds', e.id)} kompakt={!anfaenger}
            untertitel={<span className="font-bold text-gruen-800">+ ca. {euro(gross ? e.aufpreis?.p30 ?? null : e.aufpreis?.p15 ?? null)}</span>}
            zusatz={anfaenger ? <p className="mt-1 text-xs text-stone-600">{e.beschreibung}</p> : undefined}
            empfohlen={Boolean(empfehlungsGrund(e, konfig, kat))} warnung={pruef(e)} />
        ))}
      </Raster>
      {konfig.kaeseIds.length === 0 && <p className="text-sm text-stone-500">„Extra Käse“ erscheint, sobald du einen Käse gewählt hast.</p>}
      <p className="text-xs text-stone-500">Aufpreise sind geschätzte Richtwerte.</p>
    </div>
  )
}

function SnackSchritt() {
  const { konfig, kat, toggle, pruef, anfaenger } = useAuswahl()
  const gruppen: { titel: string; liste: Artikel[] }[] = [
    { titel: 'Cookies & Süßes', liste: kat.liste('cookie') },
    { titel: 'Chips & warme Beilagen', liste: kat.liste('snack') },
  ]
  return (
    <div className="space-y-5">
      {gruppen.map((g) => (
        <section key={g.titel}>
          <h3 className="mb-2 text-sm font-black uppercase tracking-wider text-gruen-700">{g.titel}</h3>
          <Raster>
            {g.liste.map((a) => (
              <Auswahlkarte key={a.id} artikel={a} gewaehlt={konfig.snackIds.includes(a.id)} onClick={() => toggle('snackIds', a.id)} kompakt
                untertitel={<span className="font-bold text-gruen-800">ca. {euro(a.preis?.wert ?? null)}</span>}
                zusatz={anfaenger ? <p className="mt-0.5 text-xs text-stone-600">{a.beschreibung}</p> : undefined} warnung={pruef(a)} />
            ))}
          </Raster>
        </section>
      ))}
    </div>
  )
}

function MenueSchritt() {
  const { konfig, setKonfig, kat, pruef } = useAuswahl()
  const m = kat.daten.menue
  const aufpreis = menueAufpreis(konfig, kat)
  const mitMenue = preise({ ...konfig, menue: true, menueGetraenkId: konfig.menueGetraenkId ?? m.getraenke[0], menueBeilageId: konfig.menueBeilageId ?? m.beilagen[0] }, kat)
  const ohne = preise({ ...konfig, menue: false }, kat)
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={() => setKonfig((k) => ({ ...k, menue: false }))} aria-pressed={!konfig.menue}
          className={`rounded-3xl bg-white p-5 text-left ring-2 ${!konfig.menue ? 'ring-gruen-600 shadow-[0_0_0_4px_var(--color-gruen-100)]' : 'ring-stone-200'}`}>
          <span className="block text-lg font-black">Einzeln</span>
          <span className="block text-sm text-stone-600">Nur das, was du ausgewählt hast.</span>
          <span className="mt-2 block text-2xl font-black text-gruen-700">ca. {euro(ohne.gesamt)}</span>
        </button>
        <button type="button"
          onClick={() => setKonfig((k) => ({ ...k, menue: true, menueGetraenkId: k.menueGetraenkId ?? m.getraenke[0], menueBeilageId: k.menueBeilageId ?? m.beilagen[0] }))}
          aria-pressed={konfig.menue}
          className={`rounded-3xl bg-white p-5 text-left ring-2 ${konfig.menue ? 'ring-gruen-600 shadow-[0_0_0_4px_var(--color-gruen-100)]' : 'ring-stone-200'}`}>
          <span className="block text-lg font-black">Als Menü</span>
          <span className="block text-sm text-stone-600">{m.beschreibung}</span>
          <span className="mt-2 block text-2xl font-black text-gruen-700">ca. {euro(mitMenue.gesamt)}</span>
          <span className="block text-xs text-stone-500">Menü-Aufpreis ca. {euro(aufpreis)}</span>
        </button>
      </div>

      {mitMenue.ersparnisMenue !== null && (
        <Hinweis art={mitMenue.ersparnisMenue > 0 ? 'erfolg' : 'info'} titel="Preisvergleich">
          Getränk und Beilage einzeln gekauft: ca. {euro(mitMenue.einzelGesamt)} · als Menü: ca. {euro(mitMenue.menueGesamt)}.{' '}
          {mitMenue.ersparnisMenue > 0 ? `Du sparst ungefähr ${euro(mitMenue.ersparnisMenue)}.` : 'Das Menü lohnt sich hier nicht.'}
        </Hinweis>
      )}

      {konfig.menue && (
        <div className="grid gap-4 lg:grid-cols-2">
          <section>
            <h3 className="mb-2 text-sm font-black uppercase tracking-wider text-gruen-700">Menü-Getränk</h3>
            <div className="grid gap-2">
              {m.getraenke.map((id) => kat.get(id)).filter((a): a is Artikel => Boolean(a?.aktiv)).map((a) => (
                <Auswahlkarte key={a.id} artikel={a} kompakt gewaehlt={konfig.menueGetraenkId === a.id} onClick={() => setKonfig((k) => ({ ...k, menueGetraenkId: a.id }))} warnung={pruef(a)} />
              ))}
            </div>
          </section>
          <section>
            <h3 className="mb-2 text-sm font-black uppercase tracking-wider text-gruen-700">Cookie oder Chips</h3>
            <div className="grid gap-2">
              {m.beilagen.map((id) => kat.get(id)).filter((a): a is Artikel => Boolean(a?.aktiv)).map((a) => (
                <Auswahlkarte key={a.id} artikel={a} kompakt gewaehlt={konfig.menueBeilageId === a.id} onClick={() => setKonfig((k) => ({ ...k, menueBeilageId: a.id }))} warnung={pruef(a)} />
              ))}
            </div>
          </section>
        </div>
      )}
      <Hinweis>{m.hinweis}</Hinweis>
      <details className="karte p-4">
        <summary className="cursor-pointer font-bold">Preisaufstellung anzeigen</summary>
        <div className="mt-3"><PreisAnzeige konfig={konfig} /></div>
      </details>
    </div>
  )
}
