# Abschlussbericht v1.1.0 – zur unabhängigen Prüfung

Projekt: „Mein erster Sub“ – inoffizieller Subway-Bestelltrainer (Deutsch) für zwei Einsteigerinnen · Stand 10.12.2026 · Branch `entwicklung/v1.1.0` (Repository `MauriceWa97/MeinErsterSub`) · Screenshots: `docs/screenshots/`

Statuswerte: **V** = Vollständig umgesetzt und getestet · **M** = Umgesetzt, aber noch manuell zu prüfen · **T** = Teilweise umgesetzt · **N** = Nicht umgesetzt · **B** = Technisch blockiert

## 1. Ausgangssituation
v1.0.0 war fertig und seit 10.12.2026 auf GitHub Pages live. Schwachstellen laut Bestandsaufnahme (VERBESSERUNGSPLAN-V1.1.md): kleine, schwer unterscheidbare Symbole; 13 gleichwertige Startkacheln; 7 offene Sortimentsbefunde; Kategorien/Kombinationen/Signature-Rezepte nicht verwaltbar; Simulator verstand nur direkte Auswahl; nur Chrome getestet. Während der Arbeit wurde der Umfang auf Wunsch reduziert: vorhandene SVGs verbessern, keine Fotos, keine Neuentwicklungen, kein Perfektionismus.

## 2. Verbesserungen (Kurzfassung, Details AENDERUNGSPROTOKOLL-V1.1.md)
Detailliertere Illustrationen (Brot, Hauptzutaten, Soßen) und Sub-Aufbau; Startseite mit 3 Hauptwegen; Orientierung im Konfigurator; 7 Befunde entschieden + 3 neue Produkte; Preisspannen; Berater mit garantiert 3 Vorschlägen; Simulator versteht Anfängersätze; neue Urkunde; iOS-Teilen; Verwaltung für Kategorien, Kombinationen, Signature-Rezepte, Bilder, Datenqualität; Übernahme-Skript; robustere Sortimentsprüfung; Safe Areas; mehr Tests.

## 3. Abgleich der 18 Pakete
| # | Paket | Status | Begründung / Nachweis |
|---|---|---|---|
| 1 | Produktbilder | M | Brot/Hauptzutaten/Soßen per wiederverwendbaren Bausteinen verbessert; Getränke/Snacks/Gewürze bewusst einfach (Vorgabe). Erkennbarkeit ist Geschmackssache → Screenshots 07–09c ansehen |
| 2 | Realistischer Sub-Aufbau | M | Bestehendes Schichtsystem verbessert (Kruste, Toast, Belag, Lineal, 15/30 cm). Stilisiert, nicht fotorealistisch (Vorgabe). Screenshots 03–06 |
| 3 | Design/UX, Texte, Humor | M | Startseite, Schrittanzeige, „Bisher gewählt“, Vergleiche mit bekannten Lebensmitteln, Sprüche umgesetzt; Wirkung auf Einsteigerinnen nur durch echte Nutzerinnen beurteilbar |
| 4 | Sortiment | V | 7 Befunde einzeln mit Quelle/Datum entschieden (DATENQUALITAET-V1.1.md); alle Datensätze mit realem Bericht vom 10.12.2026 abgeglichen, Ergebnis per Unit-Test fixiert |
| 5 | Preise | V | Spannen nur wo zwei Quellen abweichen (22), keine erfundenen Werte; Unit-Test für Spannen-Validierung |
| 6 | Nährwerte & Allergene | T | Regeln (unbekannt ≠ 0, keine Allergen-Garantie) geprüft und getestet. Lücken **nicht** verkleinert: offizielle PDFs unverändert, keine Vegan-Spalte → keine verlässliche neue Quelle |
| 7 | Geschmacksberater | V | 9 Profile im Unit-Test: immer 3 verschiedene Vorschläge, Schärfe/Allergien beachtet; Auffüll-Logik für vegan; 1 neue Kombination |
| 8 | Simulator | V | Alle 9 genannten Sätze + Korrektur per Unit- und E2E-Test; Auswahlangebot bei Unverständnis. Dabei Fehler gefunden und behoben („Was würdest du empfehlen?“) |
| 9 | Führerschein & Urkunde | M | 32 Fragen geprüft (keine Bezüge auf unsichere Produkte), Urkunde neu, E2E-Durchlauf; Layout-Fehler auf Smartphones gefunden und behoben; Optik bitte ansehen (Screenshot 13) |
| 10 | Verwaltung | V / M | Kategorien, Kombinationen (inkl. automatischer Ausblendung), Datenqualität per Unit- und E2E-Test **V**. Signature-Rezept-Editor, Originalbild wiederherstellen, Übernahme-.bat unter Windows nur per Screenshot bzw. Linux geprüft **M** |
| 11 | Sortimentsprüfung | V | Technische Fehler getrennt, Umbenennung erkannt (Unit-Tests), Skript real ausgeführt; Monats-Workflow wird erst auf `main` aktiv |
| 12 | Mobile | M | Safe Areas, Querformat, Kontrast; 2 Smartphone-Größen + Querformat in Chrome-Emulation. **Kein echtes iPhone getestet** → IPHONE-PRUEFLISTE.md |
| 13 | Exporte | M | PDF/PNG per E2E (Download geprüft); Web Share mit vorab erzeugtem Bild und Kopier-Fallback umgesetzt, aber im Headless-Browser nicht prüfbar |
| 14 | Performance / Lighthouse | V | Lighthouse ausgeführt (Abschnitt 16); Barrierefreiheit von 96 auf 100 verbessert |
| 15 | GitHub-Ablauf | V | Branch `entwicklung/v1.1.0`, `main` unverändert; Merge erst nach Freigabe (RELEASE-CHECKLISTE-V1.1.md) |
| 16 | Qualitätssicherung | V / B | Chrome vollständig; Safari/WebKit **B** (Download im Testsystem gesperrt), Edge/Firefox nicht ausgeführt |
| 17 | Screenshots | V | 23 Bilder, 18 Bereiche |
| 18 | Dokumentation | V | 12 Dokumente aktualisiert, 8 neu |

## 4. Vergleich 1.0 → 1.1
| | 1.0.0 | 1.1.0 |
|---|---|---|
| Datensätze | 119 | 122 |
| Verfügbarkeitsstufen | 5 | 7 |
| Kombinationen | 22 (im Code) | 23 (verwaltbar) |
| Kategorien verwaltbar | nein | ja (11 + eigene) |
| Preisspannen | 0 | 22 |
| Unit- / E2E-Tests | 48 / 100 | 81 / 108 |
| Lighthouse Barrierefreiheit | 96 | 100 |
| Bundle (gzip) | ≈ 0,53 MB | ≈ 0,55 MB |

## 5. Bildqualität
Siehe PRODUKTBILDER-STATUS.md. Stilisierte eigene SVGs; Brot, Hauptzutaten und Soßen deutlich detaillierter; andere Bereiche bewusst einfach.

## 6. Bildrechte
Nur eigene SVG-Zeichnungen, keine Fotos/Logos von Subway oder Dritten, jede Sub-Illustration gekennzeichnet. Eigene Fotos nur mit Nutzungsrecht (Hinweis im Editor).

## 7. Sub-Aufbau
Reihenfolge wie an der Theke (Brot, Hauptzutat, Käse, Gemüse, Soße), sortentypisches Brot, Toast-Farbe, Soße in Soßenfarbe, Lineal für 15/30 cm. Wrap/Salat/Potato wie in 1.0.

## 8. Sortiment
5 Artikel „möglicherweise eingestellt“ (weiter im Lexikon, nicht empfohlen, Kombinationen damit automatisch ausgeblendet), 1 Parser-Fehler korrigiert, 3 neue Produkte. Quellen je Artikel im Feld „Sortimentsprüfung“.

## 9. Anzahlen
122 Datensätze (117 sichtbar): 21 Hauptzutaten, 9 Signature, 9 Brote, 6 Käse, 13 Gemüse, 14 Soßen, 2 Gewürze, 6 Extras, 11 Snacks, 15 Cookies, 16 Getränke (inkl. 5 interner Bestandteile). 91 regulär, 13 filialabhängig, 7 saisonal, 6 neu, 5 möglicherweise eingestellt. 23 Kombinationen, 32 Führerscheinfragen, 8 Quellen.

## 10. Datenlücken
Nährwerte fehlen 22, Allergene unbekannt 13, vegan unbekannt 28, Signature ohne Preis 9, ohne Rezept 4 (DATENQUALITAET-V1.1.md, DATENLUECKEN.md).

## 11. UX
3 Hauptwege, Schritt-Orientierung, Auswahlübersicht, bessere Simulator-Hilfe, größere Bilder in Karten, rot markierte unsichere Verfügbarkeit.

## 12. Verwaltung
Nur lokale Version. Neue Reiter Kategorien, Kombinationen, Datenqualität; Signature-Rezepte; Bildprüfung und -wiederherstellung; Übernahme-Skript mit automatischer Rücksicherung. Öffentliche Version enthält keinen Verwaltungscode (geprüft).

## 13. Sortimentsprüfung
Siehe SORTIMENTSAKTUALISIERUNG.md. Robusterer Namensabgleich, technische Fehler getrennt, Umbenennungen, monatlicher kostenloser Workflow mit Kurzübersicht. Nichts wird automatisch übernommen.

## 14. Browser-Tests
Chrome (Playwright) auf 360×640, 430×932, 820×1180, 1366×768: 108/108. Querformat 844×390 per Screenshot geprüft.

## 15. Automatische Tests
81 Unit-Tests (Vitest), 108 E2E-Tests; TypeScript strikt und oxlint ohne Fehler.

## 16. Performance
Lighthouse 13, lokal mit gzip (wie GitHub Pages): Smartphone (simuliert langsames 4G) Leistung 74–78, PC 100; Barrierefreiheit 100; Best Practices 100; SEO 54 wegen absichtlichem `noindex`. Ursache des Smartphone-Werts: die App ist bewusst **eine** Datei (≈ 1,74 MB, 0,55 MB gzip), damit sie auch per Doppelklick unter Windows läuft. Kein Handlungsbedarf für 2 Nutzerinnen; spätere Option: Export-Bibliotheken auslagern.

## 17. Einschränkungen
Kein echtes iPhone/Windows/Safari/Edge getestet; Bilder stilisiert; Preise geschätzt; Datenlücken mangels offizieller Quellen; Web Share nur auf Geräten prüfbar.

## 18. Manuelle Prüfungen
IPHONE-PRUEFLISTE.md, WINDOWS-PRUEFLISTE.md, Optik der Screenshots, Freigabe laut RELEASE-CHECKLISTE-V1.1.md.

## 19. GitHub-Status
Branch `entwicklung/v1.1.0` mit 15+ Commits hochgeladen; `main` und die Live-Seite zeigen weiterhin 1.0.0. Kein Pull Request, kein Merge, kein Release – wartet auf Freigabe.

## 20. Kosten
0 €. Keine kostenpflichtigen Dienste, APIs, Abos oder Lizenzen. GitHub Pages und Actions im kostenlosen Rahmen für öffentliche Repositories; Lighthouse/Playwright Open Source.
