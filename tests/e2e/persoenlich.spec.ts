import { expect, test } from '@playwright/test'
import { bestelleTeriyaki, oeffne } from './hilfe'

test('Profil anlegen, Favorit und Historie speichern, Bestellzettel exportieren', async ({ page }) => {
  await oeffne(page, '/profile')
  await page.getByLabel('Neues Profil').fill('Testperson')
  await page.getByLabel('Neues Profil').press('Enter')
  await expect(page.getByRole('main').getByText('Testperson').first()).toBeVisible()

  await bestelleTeriyaki(page)
  await page.getByRole('button', { name: /Als Favorit/ }).click()
  await expect(page.getByText(/Als Favorit gespeichert/)).toBeVisible()
  await page.getByRole('button', { name: /Bestellt!/ }).click()

  await oeffne(page, '/favoriten')
  await expect(page.getByText(/Chicken Teriyaki/).first()).toBeVisible()
  await oeffne(page, '/historie')
  await expect(page.getByText(/Chicken Teriyaki/).first()).toBeVisible()

  await oeffne(page, '/bestellzettel')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: /Als Bild \(PNG\)/ }).click()
  expect((await download).suggestedFilename()).toMatch(/\.png$/)
  const pdf = page.waitForEvent('download')
  await page.getByRole('button', { name: /Als PDF/ }).click()
  expect((await pdf).suggestedFilename()).toMatch(/\.pdf$/)
})

test('Zufalls-Sub: würfeln und unerfüllbares Preislimit wird verständlich erklärt', async ({ page }) => {
  await oeffne(page, '/zufall')
  await page.getByRole('button', { name: /Würfeln/ }).click()
  await expect(page.getByText(/Dein Zufalls-Sub|Leider nichts gefunden/).first()).toBeVisible()
  await page.getByText('Maximales Preislimit').click()
  await page.getByRole('slider', { name: 'Preislimit' }).fill('5')
  await page.getByRole('button', { name: /würfeln/i }).click()
  await expect(page.getByText(/Leider nichts gefunden/)).toBeVisible()
})
