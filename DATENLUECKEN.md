# Datenlücken und unsichere Angaben

Stand 10.12.2026 (geprüft für v1.1). Grundsatz: Unbekannt wird als unbekannt angezeigt, nie als 0.

**v1.1:** Die Nährwert- und Allergen-PDFs auf subway.com sind am 10.12.2026 byte-identisch mit denen von v1.0 (gleiche Prüfsummen). Die Allergenliste hat keine Vegan-Spalte. Lücken ließen sich daher aus offiziellen Quellen **nicht** weiter schließen. Aktuelle Zählung in der Verwaltung → Datenqualität und in [DATENQUALITAET-V1.1.md](DATENQUALITAET-V1.1.md).

## Nährwerte

| Bereich | Lücke / Auffälligkeit | Umgang |
|---|---|---|
| Salatbasis | keine offizielle Menge/Einzelwert | Salat-Summen immer „unvollständig“, offizieller Referenzwert wird gezeigt |
| Nacho Chicken, Dölicious, Plant-based Dölicious, Cheesy Gouda, Beef Chili, Salami, Ham, The Philly Boss | Einzelwert als Belag nicht eindeutig bzw. nur als Komplettprodukt angegeben | als „kein Einzelwert“ markiert, Summe „mind.“, Referenzwert gezeigt |
| Italian B.M.T. | nur Komplettprodukt | Summe aus offiziellen Portionen Salami, Peperoni-Salami, Kochschinken |
| Karotten, Spinat, Salz, Pfeffer | kein Wert in der Liste | unbekannt |
| Extra Käse / doppelte Portion | kein eigener Wert | über die Portion der gewählten Zutat berechnet; Artikel selbst ohne Wert |
| Getränke (Liste 11/2026) | Spalten im PDF verschoben (Zucker in Fett-Spalte) | per kcal plausibilisiert, Fett = 0 |
| 7UP Zero | 98 kcal widerspricht „kalorienfrei“ | unbekannt |
| Heißgetränke (Kaffee, Cappuccino, Latte, Kakao, Tee) | keine Werte | unbekannt |
| Brookie Cookie Cup | Salz 13,5 g unplausibel | Salz unbekannt |
| Salted Caramel Brownie Cookie, Oreo Cookie Cup | keine vollständigen Werte | unbekannt |
| Guacamole | 24 kcal bei 6 g Fett widersprüchlich | übernommen, Warnhinweis in der Validierung |
| Beef Chili | Salat-Ballaststoffe 36, auffällige Salzwerte | Werte nur eingeschränkt genutzt |
| Dölicious-Soße, Döner-Soße | fehlen in 11/2026 | Döner-Soße aus 03/2026; Dölicious-Soße unbekannt |

## Allergene

Keine offiziellen Allergenangaben gefunden für: Cheesy Gouda Chicken, beide Footlong Dipper sowie die Signature-Produkte Fiesta Fajita, Furious Chicken, Tasty Tandoori, Beef Texicana, The Philly Boss, The BBQ Master, Chick’n’Garlic, Philly Supreme, Smoky Beast. → Status „unbekannt“; bei hinterlegten Allergien automatisch ausgeschlossen. Für Signature-Produkte zeigt der Konfigurator die Allergene der bekannten Einzelzutaten an.

## Ernährung

28 aktive Produkte haben „vegan: unbekannt“ (v1.0: 27; neu: Sauce Dip) (u. a. alle Brote, da nicht offiziell gekennzeichnet). Vegetarisch bei Käse nicht bestätigt (Lab). Filter erzeugen dafür Warnhinweise.

## Rezepturen & Sortiment

- **The BBQ Master:** Rezeptur nicht vollständig veröffentlicht → nur im Lexikon, nicht 1:1 im Konfigurator ladbar.
- **Panini-Varianten:** nicht über den Konfigurator abbildbar, nicht aufgenommen.
- **Smashed Falafel:** in 11/2026 nicht mehr gelistet → nicht aufgenommen.
- **v1.1 – Entscheidungen zu den 7 Befunden (10.12.2026):** Mozzarella & Cheddar Bites = verfügbar (Parser-Fehler wegen Schreibweise „Mozarella“). Cheesy Gouda Chicken, Gouda, The BBQ Master, Chocolate Hazelnut Cookie, Chocolate Filled Cookie = „möglicherweise nicht mehr erhältlich“ (nicht mehr auf der Online-Speisekarte, aber noch im Nährwert-PDF 11/2026). Neu aufgenommen: Sauce Dip (ohne Nährwerte, Allergene unbekannt), Cookie-Pack 6er und 12er (Nährwerte = Summe der offiziellen Einzelcookies). Jeder Artikel trägt Datum, Ergebnis und Quelle der Prüfung.
- **After Dark** (Pizza, Mac'n'Cheese, Loaded Waffle Fries): nur im Allergen-PDF, nur einzelne Filialen abends → weiterhin nicht aufgenommen.
- **Signature ohne Rezept:** The BBQ Master (Zusammensetzung unbekannt) sowie Chick'n'Garlic, Philly Supreme, Smoky Beast (Panini mit dreifach Käse – im Konfigurator nicht abbildbar). Nur im Lexikon.
- *Stand v1.0 –* **Sortimentsprüfung 10.12.2026:** Auf den Menüseiten neu bzw. nicht erfasst: „Sauce Dips“, Cookie-Packs (6er/12er), Mehrstück-Varianten (z. B. 3er Cookies, 4/9 Nacho Bites, Waffle Fries Large). Nicht auf den Menüseiten gefunden: Cheesy Gouda Chicken, Chocolate Hazelnut Cookie, Chocolate Filled Cookie, The BBQ Master, Mozzarella & Cheddar Bites (Schreibvariante „Mozarella“ auf der Seite). Diese Punkte sind zu prüfen (siehe Verwaltung → Sortimentsprüfung).

## Preise

Alle Preise sind Schätzungen. Die Drittanbieter-Quellen widersprechen sich teils deutlich (z. B. BBQ Rib, Nacho Chicken mit Aktionspreis). Signature-Preise und Menü-Aufpreise sind besonders unsicher. Empfehlung: Preise einer Stammfiliale in der Verwaltung eintragen.

**v1.1:** Dritte Quelle fastfoodsmenu.de (08/2026) ergänzt. Wo Quellen abweichen, zeigt die App eine **Preisspanne** (22 Artikel: Snacks, Cookies, Getränke). Sub-, Wrap- und Salatpreise sind in allen Quellen identisch → keine Spanne. Signature-Produkte haben keinen Einzelpreis (keine Quelle). Chicken Teriyaki 30 cm (15,70 €) ist als auffällig hoch markiert.
