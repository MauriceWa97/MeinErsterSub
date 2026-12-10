import { expect, test } from '@playwright/test'
import { bestelleTeriyaki, oeffne } from './hilfe'

const SEITEN = ['/', '/konfigurator', '/berater', '/entdecken', '/erster-besuch', '/simulator', '/fuehrerschein', '/empfehlungen', '/meins', '/quellen']

for (const s of SEITEN) {
  test(`Darstellung ${s}: kein horizontales Scrollen, Screenshot`, async ({ page }, info) => {
    const fehler: string[] = []
    page.on('pageerror', (e) => fehler.push(e.message))
    await oeffne(page, s)
    await page.waitForTimeout(300)
    const breite = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(breite, 'Seite ist breiter als der Bildschirm').toBeLessThanOrEqual(1)
    await page.screenshot({ path: info.outputPath(`seite${s.replace(/\//g, '_')}.png`), fullPage: true })
    expect(fehler).toEqual([])
  })
}

test('Darstellung Bestellübersicht', async ({ page }, info) => {
  await bestelleTeriyaki(page)
  const breite = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(breite).toBeLessThanOrEqual(1)
  await page.screenshot({ path: info.outputPath('uebersicht.png'), fullPage: true })
})

test('Darstellung mit aktivem Profil (langer Name): Seite bleibt bildschirmbreit', async ({ page }) => {
  await oeffne(page, '/profile')
  await page.getByLabel('Neues Profil').fill('Maximiliane Musterfrau')
  await page.getByLabel('Neues Profil').press('Enter')
  for (const s of ['/', '/konfigurator', '/profile']) {
    await oeffne(page, s)
    const w = await page.evaluate(() => [window.innerWidth, document.documentElement.scrollWidth])
    expect(w[1] - w[0]).toBeLessThanOrEqual(1)
    expect(w[0]).toBe(page.viewportSize()!.width)
  }
})
