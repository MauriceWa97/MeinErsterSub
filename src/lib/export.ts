import { toPng } from 'html-to-image'
import { jsPDF } from 'jspdf'

/** Rendert ein DOM-Element als PNG-Data-URL (hohe Auflösung). */
export async function alsPng(el: HTMLElement): Promise<string> {
  return toPng(el, { pixelRatio: 2.5, cacheBust: true, backgroundColor: '#ffffff' })
}

export function herunterladen(dataUrl: string, dateiname: string) {
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = dateiname
  document.body.appendChild(a)
  a.click()
  a.remove()
}

export async function pngHerunterladen(el: HTMLElement, dateiname: string) {
  herunterladen(await alsPng(el), dateiname)
}

/** Erstellt ein PDF mit dem Element als Bild, zentriert auf A4 (hoch oder quer). */
export async function pdfErstellen(el: HTMLElement, dateiname: string, ausrichtung: 'p' | 'l' = 'p') {
  const png = await alsPng(el)
  const img = new Image()
  await new Promise<void>((res, rej) => {
    img.onload = () => res()
    img.onerror = rej
    img.src = png
  })
  const pdf = new jsPDF({ orientation: ausrichtung, unit: 'mm', format: 'a4' })
  const sw = pdf.internal.pageSize.getWidth()
  const sh = pdf.internal.pageSize.getHeight()
  const rand = 10
  const ratio = Math.min((sw - 2 * rand) / img.width, (sh - 2 * rand) / img.height)
  const w = img.width * ratio
  const h = img.height * ratio
  pdf.addImage(png, 'PNG', (sw - w) / 2, (sh - h) / 2, w, h)
  pdf.setProperties({ title: dateiname.replace(/\.pdf$/, ''), creator: 'Mein erster Sub (inoffizieller Bestelltrainer)' })
  pdf.save(dateiname)
}

/** Teilen über Gerätefunktion (Web Share API) – mit Bild, falls unterstützt. */
/** Bild vorab erzeugen: Safari (iPhone) erlaubt Teilen nur direkt nach dem Antippen – ein langes Rendern davor bricht die Geste ab. */
export async function alsDatei(el: HTMLElement, name = 'bestellzettel.png'): Promise<File> {
  const blob = await (await fetch(await alsPng(el))).blob()
  return new File([blob], name, { type: 'image/png' })
}

export async function teilen(el: HTMLElement | null, text: string, titel: string, vorbereitet?: File | null): Promise<'geteilt' | 'nur-text' | 'nicht-unterstuetzt' | 'abgebrochen'> {
  if (!navigator.share) return 'nicht-unterstuetzt'
  try {
    if (el || vorbereitet) {
      const datei = vorbereitet ?? (await alsDatei(el!))
      if (navigator.canShare?.({ files: [datei] })) {
        await navigator.share({ files: [datei], title: titel, text })
        return 'geteilt'
      }
    }
    await navigator.share({ title: titel, text })
    return 'nur-text'
  } catch (e) {
    if ((e as Error).name === 'AbortError') return 'abgebrochen'
    return 'nicht-unterstuetzt'
  }
}

export function jsonHerunterladen(daten: unknown, dateiname: string) {
  const blob = new Blob([JSON.stringify(daten, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  herunterladen(url, dateiname)
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
