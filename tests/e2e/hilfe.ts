import { expect, type Locator, type Page } from '@playwright/test'
import path from 'node:path'

export const APP = path.resolve('dist/index.html')
export const APP_LOKAL = path.resolve('dist-lokal/index.html')

export async function oeffne(page: Page, route = '/', datei = APP) {
  await page.goto(`file://${datei}#${route}`)
  await expect(page.locator('h1').first()).toBeVisible()
}

/** Element mittig einblenden und antippen (feste Leisten unten verdecken sonst Karten auf Smartphones) */
export async function tippe(l: Locator) {
  await l.evaluate((e) => e.scrollIntoView({ block: 'center' }))
  await l.click()
}

/** Klickt „Weiter“ im Konfigurator */
export async function weiter(page: Page) {
  await page.getByRole('button', { name: /^(Weiter|Zur Übersicht)/ }).click()
}

/** Stellt einen 15-cm-Chicken-Teriyaki-Sub komplett zusammen und landet in der Übersicht. */
export async function bestelleTeriyaki(page: Page) {
  await oeffne(page, '/konfigurator')
  await tippe(page.getByRole('button', { name: /Sub \(Sandwich\)/ }))
  await weiter(page)
  await tippe(page.getByRole('button', { name: /^15\s*cm/ }))
  await weiter(page)
  await tippe(page.getByRole('button', { name: /Honey Oat/ }).first())
  await weiter(page)
  await tippe(page.getByRole('button', { name: /^Chicken Teriyaki/ }).first())
  await weiter(page)
  await tippe(page.getByRole('button', { name: /^Scheibenkäse/ }).first())
  await weiter(page)
  await tippe(page.getByRole('button', { name: /Ja, bitte toasten/ }))
  await weiter(page)
  for (const g of ['Salat', 'Tomaten', 'Gurken']) await tippe(page.getByRole('button', { name: new RegExp(`^${g}`) }).first())
  await weiter(page)
  await tippe(page.getByRole('button', { name: /^Sweet Onion/ }).first())
  // restliche optionale Schritte überspringen
  for (let i = 0; i < 10; i++) {
    const b = page.getByRole('button', { name: /^(Weiter|Zur Übersicht)/ })
    if ((await b.count()) === 0) break
    await b.click({ timeout: 3000 }).catch(() => undefined)
  }
  await expect(page.getByText(/Geschätzter Gesamtpreis/).first()).toBeVisible()
}
