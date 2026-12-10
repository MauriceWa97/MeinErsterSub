import { expect, test } from '@playwright/test'
import { oeffne } from './hilfe'

test('Lexikon: Suche und Detailseite', async ({ page }) => {
  await oeffne(page, '/entdecken')
  await page.getByLabel('Lexikon durchsuchen').fill('Teriyaki')
  await page.getByRole('link', { name: /^Chicken Teriyaki/ }).first().click()
  await expect(page.getByRole('heading', { name: 'Chicken Teriyaki' })).toBeVisible()
  await expect(page.getByText(/Nährwerte pro Portion/)).toBeVisible()
  await expect(page.getByText(/Allergene/).first()).toBeVisible()
})

test('Simulator: komplette Bestellung per Antwort-Buttons', async ({ page }) => {
  await oeffne(page, '/simulator')
  const chip = (n: RegExp) => page.locator('button.rounded-full').filter({ hasText: n }).first()
  await chip(/^Sub$/).click()
  await chip(/^15 cm$/).click()
  await chip(/^Italian$/).click()
  await chip(/^Chicken Teriyaki$/).click()
  await chip(/^Ohne Käse$/).click()
  await chip(/^Ja, getoastet$/).click()
  await page.getByRole('button', { name: 'Alles!' }).click()
  await page.getByRole('button', { name: /^Fertig/ }).click()
  await chip(/^Sweet Onion$/).click()
  await page.getByRole('button', { name: /^Fertig/ }).click()
  await chip(/^Nein, danke$/).click()
  await chip(/^Nein, einzeln$/).click()
  await expect(page.getByText(/ich fasse zusammen/)).toBeVisible()
  await page.getByRole('button', { name: 'Ja, passt so!' }).click()
  await expect(page.getByRole('button', { name: /Nochmal üben/ })).toBeVisible()
})

test('Simulator: Freitext, Hilfe und Empfehlung', async ({ page }) => {
  await oeffne(page, '/simulator')
  await page.getByLabel('Eigene Antwort').fill('Einen Sub bitte')
  await page.getByLabel('Eigene Antwort').press('Enter')
  await page.getByLabel('Eigene Antwort').fill('30 cm, bitte')
  await page.getByLabel('Eigene Antwort').press('Enter')
  await expect(page.getByText(/Großer Hunger/)).toBeVisible()
  await page.getByRole('button', { name: 'Was heißt das?' }).click()
  await expect(page.getByText(/Die Brote unterscheiden sich/)).toBeVisible()
  await page.getByRole('button', { name: 'Was empfehlen Sie?' }).click()
  await expect(page.getByText(/Honey Oat/).last()).toBeVisible()
})

test('Führerschein: kompletter Testdurchlauf mit Erklärungen und Auswertung', async ({ page }) => {
  await oeffne(page, '/fuehrerschein')
  await page.getByRole('button', { name: 'Prüfung starten' }).click()
  for (let i = 0; i < 12; i++) {
    // immer erste Antwort – Ergebnis ist zufällig; geprüft wird der Ablauf
    await page.locator('.karte button.rounded-2xl').first().click()
    await expect(page.getByText(/Richtig|Genau|Volltreffer|Nicht ganz/).first()).toBeVisible()
    await page.getByRole('button', { name: /Nächste Frage|Auswertung/ }).click()
  }
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/Bestanden|Knapp daneben/)
})

test('Simulator v1.1: Anfängersätze und Korrektur', async ({ page }) => {
  await oeffne(page, '/simulator')
  const sag = async (t: string) => { await page.getByLabel('Eigene Antwort').fill(t); await page.getByLabel('Eigene Antwort').press('Enter') }
  await sag('Einen Sub bitte')
  await sag('15 cm')
  await sag('Ich weiß nicht')
  await expect(page.getByText(/Kein Problem, dafür bin ich da/)).toBeVisible()
  await sag('Italian bitte')
  await sag('Ich möchte doch lieber ein anderes Brot')
  // Sam fragt erneut nach dem Brot: die Brot-Antwortknöpfe sind wieder da
  await expect(page.getByRole('button', { name: /Honey Oat/ }).first()).toBeVisible()
  await sag('blablub')
  await expect(page.getByRole('button', { name: /Honey Oat/ }).first()).toBeVisible()
})
