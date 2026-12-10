# Verbesserungsplan v1.1.0

Stand: 10.12.2026 · Branch: `entwicklung/v1.1.0` · Grundlage: Verbesserungsauftrag v1.1.0 (18 Pakete)

## Bestandsaufnahme (Ergebnis Phase 1)

| Bereich | Befund v1.0.0 |
|---|---|
| Produktbilder | Kleine, stark vereinfachte SVG-Symbole (Karten 56 px). Für Anfänger kaum unterscheidbar (z. B. alle Hähnchensorten = braune Streifen, Soßen = gleiche Flasche mit Text). |
| Sub-Aufbau | Schichten vorhanden, aber Belag als gleichförmige Wiederholungsmuster; Brot-Unterschiede kaum sichtbar; 15/30 cm nur Breite. |
| Startseite | 13 gleichwertige Kacheln in 3 Gruppen; Hauptwege nur im Kopfbereich. |
| Sortiment | Nährwert-PDFs auf subway.com unverändert (gleiche Prüfsummen wie bei v1.0). Von 7 offenen Befunden ist einer ein Parser-Fehler (Mozzarella & Cheddar Bites: „Mozarella and …“ auf der Webseite). |
| Datenmodell | Kategorien fest im Code, Kombinationen in `kombinationen.ts`, Signature-Rezepte zwar im JSON, aber nicht im Editor bearbeitbar. Verfügbarkeit kennt nur 5 Stufen. |
| Tests | 48 Unit + 100 E2E (nur Chrome). WebKit-Download gesperrt. |

## Arbeitsplan

| Phase | Pakete | Konkrete Arbeiten |
|---|---|---|
| 1 | 15 | Branch, Bestandsaufnahme, dieser Plan |
| 2 | 4, 6 | 7 Befunde einzeln entscheiden; Verfügbarkeit um „möglicherweise eingestellt“ und „unbekannt“ erweitern; Prüfdatum + Quelle je Artikel; Cookie-Packs und Sauce Dips ergänzen; Datenlücken erneut gegen PDFs prüfen |
| 3 | 1 | Vorhandene SVG-Illustrationen verbessern, Schwerpunkt Brot, Hauptzutaten, Soßen; wiederverwendbare Elemente (Glanz, Schatten, Stücke); Getränke/Snacks/Gewürze bleiben vereinfacht. Keine Fotos. |
| 4 | 2 | Bestehendes Ebenensystem verbessern (kein neues System): Brot je Sorte erkennbarer, Belag natürlicher, Soßen in Soßenfarbe, getoastet sichtbar |
| 5 | 3 | Startseite mit 3 Hauptwegen, Konfigurator-Kopf „Schritt x von y – Was jetzt?“, Auswahlübersicht, Texte auf bekannte Lebensmittel umschreiben, mehr Humor |
| 6 | 5, 6 | Preise prüfen, Preisspanne nur wo zwei Quellen; Nährwert-/Allergenprüfung, „mind.“-Erklärung |
| 7 | 7, 8 | Profiltests für Berater (Vielfalt der 3 Vorschläge), weitere Kombis; Simulator: Anfängersätze, Korrekturen, Fragen nach Preis/Menü |
| 8 | 9, 13 | Fragen prüfen, Urkunde neu gestalten, Bestellzettel/PDF/PNG/Teilen prüfen |
| 9 | 10 | Kategorien, Signature-Rezepte, Kombinationen, Bildverwaltung, Datenqualitätsseite, Veröffentlichungsskript |
| 10 | 11 | Parser robuster (und/&, Tippfehler, Mengenangaben), technische Fehler getrennt ausweisen, Workflow prüfen |
| 11–12 | 12, 14 | Querformat, Safe Areas, Tastatur, Lighthouse, Bundle |
| 13 | 16 | Tests erweitern, kompletter Lauf |
| 14 | 17, 18 | Screenshots unter `docs/screenshots/`, alle Dokumente |
| 15 | 15 | Release-Checkliste, PR vorbereiten – Merge erst nach Freigabe |

## Leitlinien

- **Anpassung vom 10.12.2026 (Maurice):** Aufwand begrenzen. Private Lern-App für zwei Kolleginnen: echte Schwachstellen beheben, keine Neuentwicklungen, kein Perfektionismus. Keine fotorealistischen Bilder.

- Bestehende Funktionen bleiben; Datenbank-Migration nur additiv (Dexie-Versionssprung mit Upgrade-Funktion).
- Keine Kosten, keine externen Dienste zur Laufzeit.
- Nichts wird als getestet gemeldet, was nicht ausgeführt wurde.
