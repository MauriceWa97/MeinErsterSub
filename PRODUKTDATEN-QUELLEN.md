# Produktdaten – Quellen und Methodik

Recherche: **10.12.2026** · Datenstand der App: **10.12.2026** · Währung: Euro · Markt: Deutschland

## Quellen

| ID | Quelle | Art | Stand | Verwendung |
|---|---|---|---|---|
| subway-naehrwerte-2026-11 | Nährwertinformationen Subway Deutschland (PDF, verlinkt auf subway.com/de-de/menunutrition/nutrition) | offiziell | 11/2026 | alle Nährwerte pro Portion (15 cm), Referenzwerte der Standard-Zusammenstellungen |
| subway-naehrwerte-2026-03 | Nährwertinformationen März 2026 (PDF) | offiziell | 03/2026 | nur Döner-Soße (fehlt in 11/2026) |
| subway-allergene-2026-10 | Allergeninformationen, Zusatzstoffe, verpackte Produkte (PDF) | offiziell | 10/2026 | 14 Hauptallergene inkl. „kann Spuren enthalten“ |
| subway-speisekarte-2026-12 | Online-Speisekarte subway.com/de-de/menu (Subs, Wraps, Salate, Beilagen, Cookies, Getränke) | offiziell | 12/2026 | Sortiment, Produktbeschreibungen, Signature-Rezepturen |
| preise-subwaypreise-2026-05 | subwaypreise.de | Drittanbieter | 05/2026 | Preisrichtwerte Hauptprodukte |
| preise-essenspreise-2026-10 | essenspreise.de | Drittanbieter | 10/2026 | Preisrichtwerte Extras, Cookies, Getränke, Menü |
| eigene-einschaetzung | eigene Einschätzung | eigen | 12/2026 | Geschmack, Konsistenz, Vergleiche, Schärfe, Geschmacksprofil, einzelne Preise |
| preise-fastfoodsmenu-2026-08 | fastfoodsmenu.de (v1.1) | Drittanbieter | 08/2026 | zweite Preisquelle für Snacks, Cookies, Getränke → Preisspannen |

Rohdaten der Recherche (PDFs und Textauszüge) liegen in den Projektdateien unter `mein-erster-sub-recherche/`.

## Methodik

- **Nährwerte:** PDF per `pdftotext`/`pdfplumber` ausgelesen, Werte je Zutat übernommen. Offensichtlich verschobene Spalten wurden per kcal-Plausibilität korrigiert und in [DATENLUECKEN.md](DATENLUECKEN.md) dokumentiert. Nicht plausible Einzelwerte wurden als „unbekannt“ (null) übernommen statt geraten.
- **Allergene:** Spalten der Allergenliste über ihre Position zugeordnet; „Ο“ = Spuren. Produkte ohne Zeile → Status „unbekannt“.
- **Vegetarisch/vegan:** nur gesetzt, wenn die offiziellen Unterlagen es eindeutig hergeben (z. B. „(V)“, Plant-based). Sonst „unbekannt“ (betrifft u. a. Brote und Käse).
- **Preise:** Subway veröffentlicht ohne Filialauswahl keine Preise. Die App verwendet geschätzte Richtwerte aus zwei Drittanbieter-Übersichten und eigene Ableitungen. Widersprüche werden konservativ aufgelöst und überall als Richtwert gekennzeichnet. Preise sind in der Verwaltung anpassbar.
- **Keine Produkte aus anderen Ländern:** Aufgenommen wurde nur, was auf deutschen Subway-Quellen erscheint. After-Dark-Produkte (Footlong Pizza, Mac & Cheese, Loaded Waffle Fries) sind in den PDFs enthalten, wurden aber nicht aufgenommen, da sie nur in einzelnen Filialen abends erhältlich sind (Ausnahme: Baked Potato, als „Nicht in jeder Filiale“).

## Umfang (v1.1)

122 Datensätze (117 sichtbar + 5 interne Bestandteile): 21 Hauptzutaten-Einträge, 9 Signature, 9 Brote/Wrap, 6 Käse, 13 Gemüse, 14 Soßen, 2 Gewürze, 6 Extras, 11 Snacks, 15 Cookies, 16 Getränke (Kategoriezählung inkl. Bestandteile). Neu: Sauce Dip, Cookie-Pack 6er/12er. Verfügbarkeit: 91 regulär, 13 filialabhängig, 7 saisonal, 6 neu, 5 möglicherweise eingestellt. 23 eigene Kombinationen, 11 Kategorien, 8 Quellen.

## Umfang (v1.0)

119 Datensätze, davon 114 sichtbare Produkte/Zutaten: 18 Hauptzutaten, 9 Signature-Produkte, 8 Brote/Wrap, 6 Käse, 13 Gemüse/Toppings, 14 Soßen, 2 Gewürze, 5 Extras, 10 Snacks, 13 Cookies, 16 Getränke (+ 5 interne Bestandteile wie Salami-Portion, Kartoffel, Butter).
Verfügbarkeit: 89 regulär, 15 filialabhängig, 9 saisonal, 1 neu.

## Regionale Unterschiede

Sortiment, Preise und teils Rezepturen unterscheiden sich je Filiale (Franchise). Die App weist an allen relevanten Stellen darauf hin und markiert filialabhängige und saisonale Produkte.
