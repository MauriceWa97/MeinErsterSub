import { expect, test } from '@playwright/test'
import path from 'node:path'
import { APP_LOKAL, oeffne } from './hilfe'

test('öffentliche Version enthält keinen Verwaltungsbereich', async ({ page }) => {
  await oeffne(page, '/verwaltung')
  await expect(page.getByText(/In der Online-Version nicht verfügbar/)).toBeVisible()
})

test('lokale Verwaltung: Preis ändern, aktivieren, fehlerhafte Importdatei ablehnen, wiederherstellen', async ({ page }) => {
  await oeffne(page, '/verwaltung', APP_LOKAL)
  await page.getByText('Ich möchte die Produktdaten bewusst bearbeiten.').click()
  await page.getByRole('button', { name: 'Verwaltung öffnen' }).click()
  await page.getByRole('tab', { name: 'Preise' }).click()
  await page.getByLabel('Chicken Teriyaki sub15', { exact: true }).fill('8.49')
  await page.getByRole('button', { name: /Änderungen lokal aktivieren/ }).click()
  await expect(page.getByText(/Änderungen sind jetzt auf diesem Gerät aktiv/)).toBeVisible()

  // fehlerhafte Importdatei
  const kaputt = { name: 'kaputt.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ artikel: [{ id: 'X Y', name: '', kategorie: 'pizza', naehrwerte: { kcal: 'viel' }, bild: { dataUrl: 'data:image/svg+xml;base64,PHN2Zz4=' } }], quellen: [{ id: 'q', titel: 't', url: 'javascript:alert(1)', art: 'offiziell' }] })) }
  await page.getByRole('tab', { name: 'Import / Export' }).click()
  await page.locator('input[type=file]').first().setInputFiles(kaputt)
  await expect(page.getByText(/Fehler gefunden/)).toBeVisible()
  await expect(page.getByText(/Link muss mit https:\/\/ beginnen/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'In Entwurf übernehmen' })).toHaveCount(0)
  await page.locator('input[type=file]').first().setInputFiles({ name: 'kein-json.json', mimeType: 'application/json', buffer: Buffer.from('{kaputt') })
  await expect(page.getByText(/kein gültiges JSON/)).toBeVisible()

  // Export
  const dl = page.waitForEvent('download')
  await page.getByRole('button', { name: /Datenbestand exportieren/ }).click()
  expect((await dl).suggestedFilename()).toMatch(/^produktdaten-.*\.json$/)

  // Wiederherstellen
  await page.getByRole('button', { name: /^Wiederherstellen/ }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Wiederherstellen' }).click()
  await expect(page.getByText(/Ursprünglicher Datenbestand wiederhergestellt/)).toBeVisible()
})

test('lokale Verwaltung: Sortimentsbericht importieren zeigt Befunde zur Prüfung', async ({ page }) => {
  await oeffne(page, '/verwaltung', APP_LOKAL)
  await page.getByText('Ich möchte die Produktdaten bewusst bearbeiten.').click()
  await page.getByRole('button', { name: 'Verwaltung öffnen' }).click()
  await page.getByRole('tab', { name: 'Sortimentsprüfung' }).click()
  await page.locator('input[type=file]').first().setInputFiles(path.resolve('tests/fixtures/sortimentsbericht-2026-12-10.json'))
  await expect(page.getByText(/Bericht vom/)).toBeVisible()
  await expect(page.getByText(/Befunden noch nicht als geprüft markiert|Keine Abweichungen/)).toBeVisible()
})

test('lokale Verwaltung v1.1: Kategorie umbenennen/ausblenden, Kombination deaktivieren, Datenqualität', async ({ page }) => {
  await oeffne(page, '/verwaltung', APP_LOKAL)
  await page.getByText('Ich möchte die Produktdaten bewusst bearbeiten.').click()
  await page.getByRole('button', { name: 'Verwaltung öffnen' }).click()

  await page.getByRole('tab', { name: 'Kategorien' }).click()
  await page.getByLabel('Bezeichnung getraenk').fill('Drinks')
  const zeile = page.locator('li').filter({ has: page.getByLabel('Bezeichnung cookie') })
  await zeile.getByRole('checkbox').uncheck()
  await expect(page.locator('li').filter({ has: page.getByLabel('Bezeichnung brot') }).getByRole('checkbox')).toBeDisabled()

  await page.getByRole('tab', { name: 'Kombinationen' }).click()
  const erste = page.locator('li').filter({ has: page.getByRole('button', { name: /bearbeiten/ }) }).first()
  await erste.getByRole('checkbox').uncheck()

  await page.getByRole('tab', { name: 'Datenqualität' }).click()
  await expect(page.getByText('Verfügbarkeit unsicher')).toBeVisible()
  await expect(page.getByText('Signature ohne Rezept')).toBeVisible()

  await page.getByRole('button', { name: /Änderungen lokal aktivieren/ }).click()
  await expect(page.getByText(/Änderungen sind jetzt auf diesem Gerät aktiv/)).toBeVisible()

  await oeffne(page, '/entdecken', APP_LOKAL)
  await expect(page.getByRole('tab', { name: 'Drinks' })).toBeVisible()
  await expect(page.getByRole('tab', { name: /Cookies/ })).toHaveCount(0)
})
