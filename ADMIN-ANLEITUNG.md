# Admin-Anleitung – Produktdaten pflegen und veröffentlichen

## Verwaltung öffnen
Windows-Paket: `Verwaltung-starten.bat` (oder im Projekt `npm run dev:lokal` → `#/verwaltung`).
Die Online-Version enthält **keinen** Verwaltungsbereich. Die Bestätigungsabfrage beim Öffnen schützt nur vor versehentlicher Nutzung – sie ist keine Zugriffssicherung.

## Bereiche
| Reiter | Funktion |
|---|---|
| Übersicht | Anzahl Artikel/Quellen, Änderungen im Entwurf (feldgenauer Vergleich) |
| Produkte & Zutaten | Suchen, filtern, **neu anlegen**, **bearbeiten**, **aktiv/inaktiv** schalten (statt löschen). Signature-Produkte: zusätzlich **Rezept** (Brot, Hauptzutat, Käse, Gemüse, Soßen, Größe, Toasten) |
| Kategorien (v1.1) | Umbenennen, Reihenfolge (Pfeile), ausblenden (nur Signature, Extras, Snacks, Cookies, Getränke, Gewürze – der Schritt verschwindet dann auch im Konfigurator), **eigene Kategorien** fürs Lexikon anlegen/löschen (löschen nur, wenn kein Artikel zugeordnet ist) |
| Kombinationen (v1.1) | Eigene Empfehlungen anlegen, bearbeiten (Titel, Begründung, Kategorien, Zutaten), deaktivieren, löschen. Enthält eine Kombination eine Zutat, die inaktiv, „möglicherweise eingestellt“ oder „unklar“ ist, wird sie in der App **automatisch ausgeblendet** und hier rot markiert |
| Datenqualität (v1.1) | Zählt Lücken: unsichere Verfügbarkeit, fehlende Preise/Beschreibungen/Nährwerte/Allergene/Quellen, lange nicht geprüft, Kombinationen mit fehlenden Zutaten, Signature ohne Rezept. Klick auf einen Eintrag öffnet ihn |
| Preise | Preistabelle Hauptprodukte, Aufpreise, Einzelpreise, Menü-Aufpreise |
| Quellen | Quellen bearbeiten/hinzufügen (Links nur https://) |
| Import / Export | Export als JSON, Import mit Prüfung + Änderungsvergleich, Validierung, **Wiederherstellen** des Originals |
| Sortimentsprüfung | Bericht des Prüfskripts importieren und Befunde prüfen (siehe SORTIMENTSAKTUALISIERUNG.md) |

Im Artikel-Editor: Grunddaten, Beschreibung/Geschmack, Geschmacksprofil, Schärfe, Preise, Nährwerte (leeres Feld = unbekannt), Allergene (enthalten/Spuren), vegetarisch/vegan, Verfügbarkeit, Illustration oder eigenes Bild (PNG/JPEG/WebP, wird auf 360 px verkleinert, max. 300 KB; Format und Größe werden angezeigt; **„Originalbild wiederherstellen“** setzt das mitgelieferte Bild zurück; nur Bilder mit Nutzungsrecht), „passt gut zu“, Quellen, Prüfdatum, **Sortimentsprüfung** (Datum, Ergebnis, Quelle – wird im Lexikon angezeigt), eigene Kategorie.

## Ablauf
1. Änderungen machen → sie landen im **Entwurf** (gelbe Leiste zeigt die Anzahl).
2. **„Änderungen lokal aktivieren“** → Validierung → bei Erfolg nutzt die App auf diesem Gerät die neuen Daten. Bei Fehlern wird nichts aktiviert.
3. **Veröffentlichen für alle Geräte:**
   1. Import / Export → „Datenbestand exportieren“ → `produktdaten-JJJJ-MM-TT.json`.
   2. **Einfach (v1.1):** Datei auf `Daten-uebernehmen.bat` im Projektordner ziehen (oder `npm run daten:uebernehmen -- pfad/zur/datei.json`). Das Skript prüft die Datei, sichert die alten Daten in `daten-sicherungen/`, übernimmt sie als `src/data/produktdaten.json`, führt die Datenprüfung aus und baut die öffentliche Version. Bei einem Fehler wird automatisch zurückgespielt.
   3. Die am Ende angezeigten Git-Befehle ausführen (`git add`, `git commit`, `git push`) → GitHub Pages veröffentlicht automatisch. Für Windows zusätzlich `npm run paket:windows` und das neue ZIP verteilen.
   Lokale Änderungen anderer Geräte werden **nicht** automatisch übertragen.
4. Rückgängig: „Entwurf verwerfen“ oder „Ursprünglichen Datenbestand wiederherstellen“.

## Hinweise
- Nur offizielle Nährwerte/Allergene eintragen; Unbekanntes leer lassen.
- Artikel nicht löschen, sondern deaktivieren oder „nicht mehr im Sortiment“ setzen – Favoriten bleiben lesbar.
- Die Rohdaten-Erzeugung (`npm run daten:neu-erzeugen` = `scripts/gen_daten.py` + `scripts/migration-v1.1.mjs`) bildet den Recherchestand vom 10.12.2026 ab. Nach Pflege über die Verwaltung ist die exportierte JSON-Datei die führende Quelle; das Skript dann **nicht** erneut ausführen (es überschreibt alle Änderungen).
- Ist auf einem Gerät ein lokal geänderter Datenbestand aktiv, der älter ist als die Daten einer neuen App-Version, zeigt die Übersicht einen Hinweis (exportieren, wiederherstellen, Änderungen neu eintragen).
