# Abschlussbericht „Mein erster Sub“ (v1.0.0, Stand 10.12.2026)

Dieser Bericht ist für die Prüfung durch ein anderes KI-System oder eine andere Person geschrieben. Er unterscheidet ausdrücklich zwischen **umgesetzt und geprüft**, **umgesetzt, aber nur vorbereitet** und **nicht umgesetzt**. Nichts davon ist geschönt.

---

## 1. Zusammenfassung

„Mein erster Sub“ ist eine inoffizielle, deutschsprachige Web-App, die Subway-Neulingen das Bestellen beibringt. Sie läuft komplett im Browser, auch ohne Server per Doppelklick auf eine einzelne HTML-Datei (`file://`). Alle persönlichen Daten bleiben lokal im Browser (IndexedDB). Es gibt eine öffentliche Version ohne Verwaltung und eine lokale Version mit Verwaltungsbereich. Die App ist **nicht veröffentlicht**: Dafür wäre ein Konto des Auftraggebers nötig (siehe Punkt 16).

Ergebnis der Tests: 48/48 Unit-Tests und 100/100 Browser-Tests (Chrome, 4 Bildschirmgrößen) bestanden. Safari/WebKit, Edge und echte Geräte wurden **nicht** getestet (siehe Punkt 11).

## 2. Umgesetzte Funktionen

| Bereich | Stand |
|---|---|
| Konfigurator mit 14 dynamischen Schritten (Produktart, Größe, Brot, Hauptzutat, Käse, Toasten, Extras, Gemüse, Sauce, Gewürze, Menü, Getränk, Beilage, Zusammenfassung); Schritte entfallen je nach Produkt | umgesetzt, E2E-getestet |
| Schichtweise Sub-Darstellung (eigene SVG-Illustrationen) | umgesetzt |
| Einsteiger- und Profimodus | umgesetzt, getestet |
| Live-Preis als Richtwert mit Menüvergleich | umgesetzt, getestet |
| Nährwerte transparent: unbekannt ≠ 0, „mind.“-Anzeige, keine Doppelzählung bei zusammengesetzten Zutaten (Italian B.M.T. aus Bestandteilen) | umgesetzt, Unit-getestet |
| Geschmacksberater mit 3 Empfehlungen | umgesetzt, getestet |
| Lexikon („Entdecken“) mit Begriffen, Suche, Detailseiten | umgesetzt, getestet |
| „Mein erster Besuch“ mit Ablauf und allen 13 Fragen | umgesetzt, getestet |
| Regelbasierter Mitarbeiter-Simulator („Sam“) mit Freitexterkennung und Hilfen | umgesetzt, getestet |
| Kombinationssammlung: eigene Rezepte (22) klar getrennt von offiziellen Signature-Produkten | umgesetzt |
| Lokale Profile, Ernährungs- und Allergenfilter | umgesetzt, Unit- und E2E-getestet |
| Favoriten, Verlauf, Gruppenbestellung, Vergleich, Zufalls-Sub mit Preislimit | umgesetzt, getestet |
| Bestellzettel: PDF, PNG, Kopieren, Teilen (Web Share API, wenn vorhanden) | umgesetzt; PDF/PNG-Download getestet, Teilen nur im Code |
| Subway-Führerschein (32 Fragen, 12 pro Test, Bestehen ab 75 %) mit Urkunde als PDF/PNG | umgesetzt, getestet |
| Verwaltung (nur lokaler Build): Artikel, Preise, Quellen, Import/Export mit Vorschau und Diff, Bildupload | umgesetzt, getestet |
| Sortimentsprüfung: Skript liest öffentliche Subway-Seiten (robots.txt beachtet), Bericht wird in der Verwaltung geprüft, nichts wird automatisch übernommen | umgesetzt, einmal real ausgeführt |
| Datenschutzseite mit „Alles löschen“ | umgesetzt, getestet |
| Windows-Start per Batch-Datei | umgesetzt; Batch-Dateien **nicht auf echtem Windows ausgeführt** |

Die unerwünschten Funktionen aus §32 wurden nicht gebaut (kein Konto, kein Tracking, keine Online-Bestellung, keine Werbung, keine KI-API).

## 3. Nicht oder nur teilweise umgesetzt

- **Kategorien** können in der Verwaltung nicht neu angelegt werden (fest im Code).
- **Signature-Rezepte und die 22 eigenen Kombinationen** sind in der Verwaltung nicht bearbeitbar; sie liegen im Code.
- **Keine echten Produktfotos**: nur eigene, vereinfachte Illustrationen (rechtlich bewusst so gewählt). In der Verwaltung kann man eigene Bilder hochladen.
- **Keine offiziellen Preise**: Subway Deutschland veröffentlicht keine einheitlichen Preise. Alle Preise sind Schätzungen aus Drittquellen.
- **Nicht getestet**: Safari/WebKit (iPhone), Microsoft Edge, echte Smartphones, Windows-Batch-Dateien auf echtem Windows, Teilen-Funktion auf Mobilgeräten. Die Testkonfiguration für WebKit und Edge ist vorbereitet, aber der Browser-Download war in der Entwicklungsumgebung gesperrt.
- **Nicht veröffentlicht**: GitHub-Pages-Workflow und automatische Sortimentsprüfung sind vorbereitet, aber inaktiv, weil kein Repository angelegt wurde.
- Sprachausgabe/Barrierefreiheit: Grundlagen (Labels, Tastaturbedienung, Kontraste) sind umgesetzt; ein vollständiger Screenreader-Test wurde **nicht** gemacht.

## 4. Architektur

- React 19 + TypeScript 7, gebaut mit Vite 8, Styling mit Tailwind 4.
- Lokale Datenhaltung mit Dexie (IndexedDB): Profile, Favoriten, Verlauf, Führerschein, eigene Produktdaten.
- HashRouter + `vite-plugin-singlefile` → eine einzige HTML-Datei, die per `file://` läuft.
- Produktdaten als JSON (`src/data/produktdaten.json`), generiert aus Recherchedaten (`scripts/gen_daten.py`).
- Verwaltung wird nur mit `VITE_ADMIN=true` (`npm run build:lokal`) eingebunden; im öffentlichen Build entfernt Vite den Code vollständig (geprüft: keine Verwaltungstexte im Bundle).
- Content-Security-Policy als Meta-Tag im Build.
- Reine Berechnungslogik (Preise, Nährwerte, Filter, Empfehlungen) in `src/lib/`, getrennt von der Oberfläche.

Details: `ARCHITEKTUR.md`.

## 5. Kennzahlen

- 63 Quelldateien in `src/`, rund 8.700 Zeilen TypeScript inkl. Tests und Skripten.
- 18 Seiten plus Konfigurator und Verwaltung.
- 119 Produktdatensätze (114 sichtbar): 18 Hauptzutaten, 16 Getränke, 14 Saucen, 13 Gemüse, 13 Cookies, 10 Snacks, 9 Signature-Produkte, 8 Brote, 6 Käse, 5 Extras, 2 Gewürze.
- Verfügbarkeit: 89 regulär, 15 filialabhängig, 9 saisonal, 1 neu.
- 7 Quellen, 32 Quizfragen, 22 eigene Kombinationen.
- Bundle: ca. 1,69 MB roh, ca. 535 KB gzip. Windows-ZIP ca. 1,1 MB.

## 6. Datenqualität

- Nährwerte und Allergene stammen aus den offiziellen Nährwert-PDFs von subway.com/de-de. Wo ein Wert fehlt, wird er als „unbekannt“ geführt und nie als 0 gerechnet.
- 12 Artikel haben unbekannte Allergenangaben. Bei 27 Artikeln ist „vegan“ unbekannt.
- Salat-Nährwerte gelten immer als unvollständig (Menge in der Filiale variiert).
- Preise sind Richtwerte (subwaypreise.de 05/2026, essenspreise.de 10/2026) und können je Filiale deutlich abweichen. Das steht in der App bei jedem Preis.

## 7. Quellen

Siehe `PRODUKTDATEN-QUELLEN.md`. Kurz: offizielle Menüseiten und Nährwert-PDFs von subway.com/de-de; Preise aus subwaypreise.de und essenspreise.de. Jeder Artikel verweist auf seine Quelle(n), sichtbar in der App unter „Quellen“.

## 8. Datenlücken

Siehe `DATENLUECKEN.md`. Wichtigste Lücken:
- keine offiziellen Preise;
- unvollständige Allergen- und Veganangaben bei einzelnen Getränken, Snacks und saisonalen Produkten;
- letzte Sortimentsprüfung (10.12.2026) meldet als neu: „Sauce Dips“, „6er Cookie Pack“; nicht mehr gefunden: „Cheesy Gouda Chicken“, „Mozzarella & Cheddar Bites“, „Chocolate Hazelnut Cookie“, „Chocolate Filled Cookie“, „The BBQ Master“. Diese Befunde sind **noch nicht** in die Daten übernommen, weil das laut Auftrag eine manuelle Prüfung erfordert.

## 9. Bibliotheken und Lizenzen

Alle kostenlos und Open Source:

| Bibliothek | Lizenz |
|---|---|
| React, React DOM | MIT |
| react-router-dom | MIT |
| Dexie, dexie-react-hooks | Apache-2.0 |
| jsPDF | MIT |
| html-to-image | MIT |
| lucide-react (Symbole) | ISC |
| Tailwind CSS | MIT |
| Vite, vite-plugin-singlefile | MIT |
| TypeScript | Apache-2.0 |
| Vitest | MIT |
| Playwright | Apache-2.0 |
| Schrift Nunito | SIL Open Font License 1.1 |

## 10. Bildrechte

Alle Abbildungen sind eigene, im Code erzeugte SVG-Illustrationen. Es werden keine Subway-Fotos, -Logos oder -Markengrafiken verwendet. Die App weist auf jeder Seite darauf hin, dass sie inoffiziell ist. Über die Verwaltung hochgeladene Bilder liegen in der Verantwortung der hochladenden Person.

## 11. Tests

**Ausgeführt:**
- TypeScript-Prüfung (`tsc -b`): fehlerfrei.
- Lint (oxlint): keine Fehler, nur Hinweise.
- Unit-Tests (Vitest): 48/48 bestanden (Daten, Preise, Nährwerte, Filter, Empfehlungen, Import-Validierung, Sortimentsabgleich).
- Browser-Tests (Playwright, Chrome): 100/100 bestanden ohne Wiederholungen, auf 360×640, 430×932, 820×1180 und 1366×768.
- Prüfung, dass der öffentliche Build keine Verwaltung enthält.

**Nur vorbereitet:** WebKit/iPhone- und Edge-Projekte in `playwright.config.ts`.

**Hinweis:** Nach dem letzten Testlauf wurden nur zwei Testnamen umformuliert. Der Inhalt blieb gleich. Ein erneuter Lauf erfolgte nicht.

Während der Tests wurde ein echter Fehler gefunden und behoben: Mit aktivem Profil war die Kopfzeile auf Smartphones breiter als der Bildschirm. Dafür gibt es jetzt einen Regressionstest.

Details: `TESTBERICHT.md`.

## 12. Einschränkungen

- Preise und Sortiment können je Filiale abweichen; die App ist ein Trainer, kein Bestellsystem.
- Daten liegen nur im jeweiligen Browser. Ein anderes Gerät oder ein gelöschter Browserverlauf heißt: Daten weg. Ein Export für Profile ist nicht vorhanden.
- Der Simulator ist regelbasiert und versteht nur typische Formulierungen.
- Die Sortimentsprüfung hängt vom Seitenaufbau von subway.com ab. Ändert Subway die Seite, muss der Parser angepasst werden.

## 13. Sicherheit und Datenschutz

- Keine Konten, kein Tracking, keine Cookies, keine externen Aufrufe zur Laufzeit (Schrift eingebettet, CSP gesetzt).
- Allergieangaben verlassen nie das Gerät.
- Öffentliche Version enthält keine Verwaltung, daher keine öffentlichen Schreibrechte auf Produktdaten.
- Der „Schutz“ der lokalen Verwaltung ist eine Bestätigungsabfrage, **keine echte Sicherheit**. Das steht so in der App.
- Importierte Dateien: max. 8 MB, strenge Feldprüfung (Whitelist), nur https-Links, Bilder nur PNG/JPEG/WebP bis 300 KB, kein SVG; Vorschau mit Änderungsliste vor dem Übernehmen.
- Sortimentsprüfung: beachtet robots.txt, wartet 2 Sekunden zwischen Anfragen, umgeht keine Schutzmaßnahmen.

## 14. Kosten

0 €. Keine kostenpflichtigen Dienste, APIs, Abos oder Lizenzen. Kostenloses Hosting (GitHub Pages) ist vorbereitet.

## 15. Startanleitung

- **Windows ohne Installation:** `release/Mein-erster-Sub-Windows.zip` entpacken, `Mein-erster-Sub-starten.bat` doppelklicken (oder direkt `app/Mein-erster-Sub.html` öffnen).
- **Verwaltung:** `Verwaltung-starten.bat`.
- **Entwicklung:** Node.js 22+ installieren, `npm install`, dann `npm run dev`.

Details: `README.md`, `BENUTZERANLEITUNG.md`, `windows/STARTANLEITUNG.txt`.

## 16. Veröffentlichung

Nicht erfolgt, weil dafür ein Konto des Auftraggebers nötig ist. Alles ist vorbereitet (`.github/workflows/github-pages.yml`). Noch nötige Schritte:
1. Kostenloses GitHub-Konto nutzen und ein Repository anlegen.
2. Projektordner hochladen (ohne `node_modules`, `dist*`).
3. In den Repository-Einstellungen unter „Pages“ die Quelle „GitHub Actions“ wählen.
4. Nach dem ersten Lauf ist die App unter `https://<name>.github.io/<repo>/` erreichbar.

Alternativ reicht es, die einzelne Datei `dist/index.html` weiterzugeben. Details: `BEREITSTELLUNG.md`.

## 17. Sortimentsaktualisierung

1. `npm run sortiment` oder `Sortiment-pruefen.bat` ausführen → erzeugt `sortimentsbericht-DATUM.json`.
2. In der Verwaltung unter „Sortimentsprüfung“ importieren, Befunde prüfen, ggf. inaktive Entwürfe anlegen und vervollständigen.
3. „Änderungen lokal aktivieren“, dann Export → `src/data/produktdaten.json` ersetzen → neu bauen.

Ein monatlicher GitHub-Workflow ist vorbereitet und inaktiv. Details: `SORTIMENTSAKTUALISIERUNG.md`, `ADMIN-ANLEITUNG.md`.

## 18. Manuelle Prüfungen (noch zu erledigen)

- App auf einem echten iPhone (Safari) und Android-Gerät öffnen und eine Bestellung durchklicken.
- Windows-Batch-Dateien auf einem echten Windows-PC starten, auch in Edge.
- Teilen-Funktion des Bestellzettels auf dem Smartphone testen.
- Preise mit der eigenen Stammfiliale abgleichen.
- Die offenen Sortimentsbefunde (Punkt 8) prüfen und übernehmen oder verwerfen.
- Die erzeugten PDF-Dateien (Bestellzettel, Urkunde) ausdrucken und auf Lesbarkeit prüfen.
