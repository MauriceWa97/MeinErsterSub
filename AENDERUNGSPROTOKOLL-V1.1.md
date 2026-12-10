# Änderungsprotokoll v1.1.0

Stand 10.12.2026 · Branch `entwicklung/v1.1.0` · Vergleichsbasis: v1.0.0 (live)

## Darstellung & Bedienung
- **Illustrationen:** wiederverwendbare SVG-Bausteine (Glanz, Schatten, Stücke, Scheiben, Nuggets, Gezupftes, Teller). Brote mit Kruste, Einschnitten, Anschnitt und sortentypischem Belag (Hafer, Käse/Oregano, Körner …). Hauptzutaten auf einem Teller in typischer Form (Streifen, Scheiben, Nuggets, gezupft). Soßen als Flasche mit Klecks in Soßenfarbe, Öl als Tropfen, Senf/Kräuter/Chipotle mit Sprenkeln. Getränke, Snacks, Gewürze bewusst unverändert einfach.
- **Sub-Aufbau:** Kruste mit Verlauf, getoastet sichtbar dunkler, Belag mit Grillstreifen/Glanzpunkten, Soßenlinie mit Schatten, cm-Lineal, 15/30 cm proportional. Kennzeichnung „Beispielhafte Illustration“. Signature-Produkte zeigen im Lexikon ihren Sub-Aufbau.
- **Startseite:** drei Hauptwege (erster Sub, Geschmacksberater, erster Besuch), wechselnde Begrüßung, „Weitermachen“-Karte.
- **Konfigurator:** „Schritt X von Y · danach: … · darf leer bleiben“, Übersicht „Bisher gewählt“, Erklärung zu „mind.“, kleinere Vorschau auf Smartphones und im Querformat.
- **Texte:** Vergleiche mit bekannten Lebensmitteln (z. B. Beef Chili „ähnlich wie Chili con Carne“), Geschmack/Textur für 16 Getränke und 9 Signature-Produkte, Sprüche in der Bestellübersicht.

## Daten
- 7 Sortimentsbefunde einzeln entschieden (Datum, Ergebnis, Quelle je Artikel). Neue Verfügbarkeitsstufen „möglicherweise nicht mehr erhältlich“ und „Verfügbarkeit unklar“ (rot markiert, nicht mehr empfohlen).
- Neu: Sauce Dip, Cookie-Pack 6er/12er → 122 Datensätze.
- Preisspannen nur bei abweichenden Quellen (22 Artikel), dritte Preisquelle, Hinweis bei auffälligen Preisen.
- Kategorien und Kombinationen sind jetzt Teil des Datenbestands (verwaltbar), 23 Kombinationen (neu: Veggie Mediterran).

## Funktionen
- **Geschmacksberater:** liefert immer drei unterschiedliche Vorschläge (auffüllen, wenn bevorzugte Gruppen zu wenig hergeben, z. B. vegan); 9 Profile per Test geprüft.
- **Simulator „Sam“:** versteht „Ich weiß nicht“, „Was würdest du empfehlen?“, „Was ist X?“, „Was ist der Unterschied?“, „Nichts Scharfes“, „Zwei Soßen/Käse?“, „Doch lieber anderes Brot“ (springt zurück und danach weiter), „Was kostet das extra?“, „Was gehört zum Menü?“; bietet bei Unverständnis Antworten an; am Ende „X ändern“.
- **Führerschein:** neue Urkunde (Siegel, Prädikat nach Punktzahl, virtueller Prüfer), 3 weitere Auszeichnungen; auf schmalen Bildschirmen vollständig.
- **Teilen:** Bild wird vorab erzeugt (iOS verlangt Teilen direkt nach dem Tippen); klarere Meldung, wenn Kopieren scheitert.

## Verwaltung (nur lokale Version)
- Reiter **Kategorien**, **Kombinationen**, **Datenqualität**; Signature-**Rezept**-Editor; eigene Kategorie je Artikel; Prüfvermerk-Felder; Bildgröße/-format anzeigen, **Originalbild wiederherstellen**; Hinweis bei veraltetem lokalem Datenbestand; Änderungsvergleich zählt Kategorien/Kombinationen.
- `Daten-uebernehmen.bat` / `npm run daten:uebernehmen`: prüfen → sichern → übernehmen → testen → bauen, bei Fehler zurückspielen.
- `npm run daten` → umbenannt in `daten:neu-erzeugen` (inkl. Migration), damit Änderungen nicht versehentlich überschrieben werden.

## Sortimentsprüfung
- Technische Fehler (Seite leer/< 3 Produkte) getrennt; keine falschen „nicht gefunden“-Befunde. Erkennung „möglicherweise umbenannt“. Robusterer Namensabgleich. Kurzübersicht im GitHub-Actions-Lauf.

## Technik & Qualität
- Safe Areas (Notch, Querformat), Kontrast, Meta-Titel für Home-Bildschirm. Lighthouse Barrierefreiheit 100.
- Tests: 81 Unit (vorher 48), 108 E2E (vorher 100). Version 1.1.0.
