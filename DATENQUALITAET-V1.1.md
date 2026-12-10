# Datenqualität v1.1

Stand 10.12.2026 · Grundlage: `src/data/produktdaten.json` (Datenversion 2), gezählt mit `src/lib/datenqualitaet.ts` (wie Verwaltung → Datenqualität), nur aktive, sichtbare Artikel (117).

| Prüfpunkt | Anzahl | Art | Einträge / Erläuterung |
|---|---|---|---|
| Verfügbarkeit unsicher | 5 | prüfen | Cheesy Gouda Chicken, Gouda, Chocolate Hazelnut Cookie, Chocolate Filled Cookie, The BBQ Master |
| Kein Preis | 9 | prüfen | alle 9 Signature-Produkte – keine Preisquelle vorhanden, App zeigt „Preis unbekannt“ |
| Beschreibung < 20 Zeichen | 13 | prüfen | einfache Zutaten/Getränke (z. B. Paprika, Ketchup, Ice Tea) – Geschmackstexte vorhanden, akzeptiert |
| Nährwerte fehlen | 22 | Info | kein Einzelwert als Belag (z. B. Dölicious, Cheesy Gouda, Beef Chili, Philly Boss; Italian B.M.T. und Veggie Delite werden aus Bestandteilen berechnet), Heißgetränke, 7UP Zero, 2 Cookies, Karotten, Spinat, Salz, Pfeffer, doppelte Portion/Extra Käse (über die Zutat berechnet), Sauce Dip |
| Allergene unbekannt | 13 | Info | Signature-Produkte, Footlong Dipper, Cheesy Gouda, Sauce Dip |
| Vegan unbekannt | 28 | Info | offizielle Liste ohne Vegan-Spalte |
| Keine Quelle | 0 | – | |
| > 120 Tage nicht geprüft | 0 | – | |
| Kombinationen mit nicht verfügbaren Zutaten | 0 | – | alle 23 Kombinationen verfügbar |
| Signature ohne Rezept | 4 | prüfen | BBQ Master (Zusammensetzung unbekannt), 3 Panini (dreifach Käse nicht abbildbar) |

## Prüfung der Sortimentsbefunde (Paket 4)

| Artikel | Entscheidung | Quelle / Datum |
|---|---|---|
| Mozzarella & Cheddar Bites | verfügbar (Parser-Fehler „Mozarella“) | subway.com/de-de/menu/category/1065, 10.12.2026 |
| Cheesy Gouda Chicken | möglicherweise eingestellt | Speisekarte 10.12.2026 (fehlt), Nährwert-PDF 11/2026 (enthalten) |
| Gouda (Käse) | möglicherweise eingestellt | wie oben (nur mit Cheesy Gouda) |
| The BBQ Master | möglicherweise eingestellt | Speisekarte 10.12.2026 (fehlt) |
| Chocolate Hazelnut Cookie | möglicherweise eingestellt | Speisekarte 10.12.2026 (fehlt), PDF 11/2026 |
| Chocolate Filled Cookie | möglicherweise eingestellt | wie oben |
| Sauce Dip, Cookie-Pack 6er/12er | neu aufgenommen | Speisekarte 10.12.2026 |

Realer Sortimentsbericht vom 10.12.2026 gegen die v1.1-Daten: genau diese 4 Hauptprodukte/Cookies erscheinen weiterhin als „nicht gefunden“ – erwartetes Ergebnis.

## Warum sich Lücken nicht weiter schließen ließen
Die aktuellen PDFs auf subway.com (Nährwerte 11/2026, Allergene 10/2026) sind identisch mit v1.0 (SHA-Prüfsummen verglichen). Andere Quellen für Allergene wurden bewusst nicht genutzt (Sicherheit). Unbekannt bleibt unbekannt, nie 0.
