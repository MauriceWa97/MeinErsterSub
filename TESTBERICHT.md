# Testbericht

## v1.1.0 (Branch `entwicklung/v1.1.0`, 10.12.2026)

| Prüfung | Ergebnis |
|---|---|
| Unit-Tests (Vitest) | **81 von 81 bestanden** (48 aus v1.0 + 33 neu: Berater-Profile, Kategorien, Kombinationen inkl. automatischer Ausblendung, Datenqualität, Sortimentsabgleich v1.1 mit technischem Fehler und Umbenennung, Preisspannen, Prüfvermerke, Simulator-Anfängersätze) |
| Browser-Tests (Playwright, Chrome) | **108 von 108 bestanden** ohne Wiederholungen (27 Testfälle × 4 Bildschirmgrößen; neu: Verwaltung Kategorien/Kombinationen/Datenqualität, Simulator-Anfängersätze mit Korrektur) |
| TypeScript / oxlint | 0 Fehler (nur Fast-Refresh-Hinweise) |
| Öffentlicher Build ohne Verwaltung | geprüft (Textsuche nach Verwaltungs-Texten = 0 Treffer, E2E) |
| Lighthouse 13 (lokal, gzip wie GitHub Pages) | Smartphone: Leistung 74–78, Barrierefreiheit 100, Best Practices 100, SEO 54*; PC: Leistung 100, Barrierefreiheit 100, Best Practices 100, SEO 54* |
| Daten-Übernahme-Skript | Rundlauf ohne Änderung; fehlerhafte Datei → Prüfung schlägt fehl, alte Daten automatisch zurückgespielt |
| Sortimentsprüfung real | 10.12.2026: 121 Einträge auf 6 Seiten, 2 PDF-Links, keine technischen Fehler |
| Screenshots | 23 Bilder in `docs/screenshots/` (Smartphone, Querformat, PC, Verwaltung) |

\* SEO niedrig, weil die Seite absichtlich `noindex` gesetzt hat (private App).

**Während der QA gefundene und behobene Fehler (v1.1):** „Was würdest du empfehlen?“ wurde im Simulator als Hilfefrage statt als Empfehlungswunsch erkannt; Urkunde auf schmalen Smartphones abgeschnitten (Prüfer-Zeile und Hinweistext fehlten); Konfigurator-Vorschau füllte im Querformat den ganzen Bildschirm; Vorschau im Kombinations-Editor leer; zu geringer Kontrast weißer Schrift auf der Startseite.

**Weiterhin nicht ausgeführt:** Safari/WebKit (Download blockiert), Edge, Firefox, echte Geräte, Windows-.bat, Web-Share-Dialog. Prüflisten: [IPHONE-PRUEFLISTE.md](IPHONE-PRUEFLISTE.md), [WINDOWS-PRUEFLISTE.md](WINDOWS-PRUEFLISTE.md).

---

## v1.0.0

Stand: 10.12.2026 · Umgebung: Linux-Container, Node 22, Google Chrome (headless, Playwright 1.65), gebaute Einzeldateien per `file://` (wie in der Windows-Version).

## 1. Tatsächlich ausgeführte Tests

### Unit-Tests (Vitest) – 48 von 48 bestanden
`npm test` · Dateien in `tests/unit/`

| Bereich | Geprüft |
|---|---|
| Datenbestand | besteht eigene Validierung; alle Pflichtkategorien; unbekannt = null; unbekannte Allergene markiert; jede Zeile mit Quelle; Kombinationen verweisen nur auf aktive Artikel; Führerschein-Pool (eindeutige IDs, gültige Lösungen, 75 %) |
| Preise | 15/30 cm, 30-cm-Aufpreise, zweite Käsesorte, Menü-Gesamtpreis, Ersparnis Einzel ↔ Menü, Menüvergleich bei Einzelbestellung, unbekannter Preis |
| Nährwerte | Summen, Verdopplung 30 cm, Salat immer unvollständig, fehlende Einzelwerte, Italian B.M.T. aus Bestandteilen ohne Doppelzählung, Veggie Delite, Wrap-Tortilla |
| Allergene/Ernährung | Sammlung, unbekannte Allergeninfo, vegetarisch |
| Filter | Allergen → Ausschluss mit Grund; unbekannter Status bei Allergien nie geeignet; vegan; „Mag ich nicht“ |
| Empfehlungen/Zufall | drei verschiedene Empfehlungen; Allergien respektiert; Preislimit eingehalten (20 Seeds); unerfüllbares Limit erklärt; keine ausgeschlossenen Zutaten |
| Bestellsatz, dynamische Schritte | Satz aus Konfiguration; Salat/Wrap-Schritte |
| Import-Sicherheit | Nicht-Objekte, javascript:-Links, SVG-Bilder, unbekannte Felder entfernt, doppelte IDs, kaputte Referenzen, Text statt Zahl, importierte Zusammenstellungen bereinigt |
| Änderungsvergleich, Sortimentsabgleich | neu/entfernt/geändert feldgenau; Namensabgleich; echter Bericht vom 10.12.2026; neue PDFs, geänderte Beschreibungen |

### Browser-Tests (Playwright, Chrome) – 100 von 100 bestanden (letzter Lauf ohne Wiederholungen)
25 Testfälle × 4 Bildschirmgrößen: kleines Smartphone 360×640, großes Smartphone 430×932, Tablet 820×1180, Windows-PC 1366×768 (Smartphone/Tablet mit Touch-Emulation).

| Testfall | Inhalt |
|---|---|
| Bestellvorgang | kompletter Sub über alle Schritte; Gesamtpreis + Richtwert-Hinweis, Bestellsatz, Allergen-Disclaimer, Nährwerte sichtbar |
| Pflichtauswahl & Rückwärtsnavigation | „Weiter“ gesperrt, Zurück behält Auswahl |
| Dynamische Schritte | Wrap überspringt Größe/Brot |
| Moduswechsel | Anfänger ↔ Experte ohne Verlust |
| Persönlich | Profil anlegen, Favorit speichern, „Bestellt!“ → Historie, Bestellzettel als PNG und PDF (Download geprüft) |
| Zufall | würfeln, unerfüllbares Preislimit → Erklärung |
| Lexikon | Suche → Detailseite mit Nährwerten/Allergenen |
| Simulator | komplette Bestellung per Buttons bis Bezahlen; Freitext, „Was heißt das?“, „Was empfehlen Sie?“ |
| Führerschein | 12 Fragen mit Erklärung bis zur Auswertung |
| Verwaltung | öffentliche Version ohne Verwaltung; lokal: Preis ändern & aktivieren, fehlerhafte Importdatei und ungültiges JSON abgelehnt, Export-Download, Wiederherstellen; Sortimentsbericht importieren |
| Darstellung | 10 Seiten + Bestellübersicht: kein horizontales Scrollen, keine JS-Fehler, Screenshots; Kopfzeile mit langem Profilnamen bleibt bildschirmbreit |

**Gefundene und behobene Fehler während der Tests:** fehlerhafte Tailwind-Komponentenklassen (Build), Logo-Umbruch auf kleinen Smartphones, Kopfzeile mit aktivem Profil breiter als der Bildschirm (Smartphone zoomte heraus – ursprünglich als „wackeliger Test“ aufgefallen), Bilder in Buttons doppelt vorgelesen (Barrierefreiheit), Italian B.M.T.-Nährwerte wurden nicht aus Bestandteilen summiert.

### Weitere ausgeführte Prüfungen
- TypeScript strikt (`tsc -b`) ohne Fehler; oxlint ohne Fehler (nur Hinweise zu Fast-Refresh).
- Öffentlicher Build enthält keinen Verwaltungscode (Textsuche + E2E).
- Externe URLs im Build geprüft: nur Quellen-Links und Bibliotheks-Kommentare; CSP blockiert externe Verbindungen.
- Sortimentsprüf-Skript real gegen subway.com ausgeführt (121 Einträge, 2 PDF-Links).
- Windows-Paket gebaut, .bat-Dateien mit CRLF.

## 2. Vorbereitete, aber NICHT ausgeführte Tests
| Test | Grund | So ausführen |
|---|---|---|
| Safari/WebKit (iPhone) | Browser-Download im Container blockiert | `npx playwright install webkit` → `npx playwright test --project=webkit-iphone` |
| Microsoft Edge | nicht installiert (Chromium-basiert wie Chrome) | `npx playwright install msedge` → `--project=edge-pc` |
| Firefox | nicht konfiguriert | manuell |
| Echte Geräte (iPhone, Android, Windows-PC) | keine Geräte verfügbar | manuell, siehe Checkliste |
| Windows-.bat-Start | kein Windows im Container | manuell: ZIP entpacken, Doppelklick |
| Web-Share-Dialog | im Headless-Browser nicht verfügbar | manuell auf Smartphone |
| Geschmacksberater, Gemeinsame Bestellung, Sub-Vergleich, Favoriten-Export | nur „lädt fehlerfrei“ automatisiert; Logik per Unit-Test | manuell durchklicken |

## 3. Manuelle Checkliste vor der Weitergabe
1. Auf einem iPhone (Safari) und einem Android-Handy: Sub bauen, Bestellzettel als Bild speichern, Teilen.
2. Windows: ZIP entpacken, beide .bat-Dateien starten (Edge).
3. Geschmackstest durchspielen und eine Empfehlung übernehmen.
4. Gruppenbestellung mit zwei Personen, Vergleich zweier Favoriten.
5. Profil mit Allergie (z. B. Milch) → Empfehlungen/Zufall prüfen.
