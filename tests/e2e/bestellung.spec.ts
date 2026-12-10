import { expect, test } from '@playwright/test'
import { bestelleTeriyaki, oeffne, weiter } from './hilfe'

test.describe('Konfigurator', () => {
  test('vollständiger Bestellvorgang mit Preis, Nährwerten, Allergenen und Bestellsatz', async ({ page }) => {
    await bestelleTeriyaki(page)
    await expect(page.getByText(/Geschätzter Gesamtpreis/).first()).toBeVisible()
    await expect(page.getByText(/tatsächlichen Preise können je nach Filiale abweichen/).first()).toBeVisible()
    await expect(page.getByText(/Ich hätte gerne einen 15-cm-Sub mit Chicken Teriyaki/).first()).toBeVisible()
    await expect(page.getByText(/Kreuzkontaminationen/).first()).toBeVisible()
    await expect(page.getByText(/Kalorien/).first()).toBeVisible()
  })

  test('Weiter ist gesperrt, solange Pflichtauswahl fehlt; Rückwärtsnavigation behält Auswahl', async ({ page }) => {
    await oeffne(page, '/konfigurator')
    await page.evaluate(() => localStorage.removeItem('mes.entwurf'))
    await page.reload()
    await expect(page.getByRole('button', { name: /Bitte auswählen/ })).toBeDisabled()
    await page.getByRole('button', { name: /Sub \(Sandwich\)/ }).click()
    await weiter(page)
    await page.getByRole('button', { name: /^30\s*cm/ }).click()
    await page.getByRole('button', { name: 'Zurück' }).last().click()
    await expect(page.getByRole('button', { name: /Sub \(Sandwich\)/ })).toHaveAttribute('aria-pressed', 'true')
    await weiter(page)
    await expect(page.getByRole('button', { name: /^30\s*cm/ })).toHaveAttribute('aria-pressed', 'true')
  })

  test('Wrap überspringt Größe und Brot (dynamische Schritte)', async ({ page }) => {
    await oeffne(page, '/konfigurator')
    await page.getByRole('button', { name: /^.*Wrap/ }).first().click()
    await weiter(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Hauptzutat|Was kommt rein|Belag/i)
  })

  test('Moduswechsel Anfänger ↔ Experte behält die Zusammenstellung', async ({ page }) => {
    await bestelleTeriyaki(page)
    await page.getByRole('button', { name: 'Experte' }).first().click()
    await expect(page.getByText(/Chicken Teriyaki/).first()).toBeVisible()
    await page.getByRole('button', { name: 'Anfänger' }).first().click()
    await expect(page.getByText(/Chicken Teriyaki/).first()).toBeVisible()
  })
})
