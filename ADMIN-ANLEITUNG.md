# Admin-Anleitung – Produktdaten pflegen und veröffentlichen

## Verwaltung öffnen
Windows-Paket: `Verwaltung-starten.bat` (oder im Projekt `npm run dev:lokal` → `#/verwaltung`).
Die Online-Version enthält **keinen** Verwaltungsbereich. Die Bestätigungsabfrage beim Öffnen schützt nur vor versehentlicher Nutzung – sie ist keine Zugriffssicherung.

## Bereiche
| Reiter | Funktion |
|---|---|
| Übersicht | Anzahl Artikel/Quellen, Änderungen im Entwurf (feldgenauer Vergleich) |
| Produkte & Zutaten | Suchen, filtern, **neu anlegen**, **bearbeiten**, **aktiv/inaktiv** schalten (statt löschen) |
| Preise | Preistabelle Hauptprodukte, Aufpreise, Einzelpreise, Menü-Aufpreise |
| Quellen | Quellen bearbeiten/hinzufügen (Links nur https://) |
| Import / Export | Export als JSON, Import mit Prüfung + Änderungsvergleich, Validierung, **Wiederherstellen** des Originals |
| Sortimentsprüfung | Bericht des Prüfskripts importieren und Befunde prüfen (siehe SORTIMENTSAKTUALISIERUNG.md) |

Im Artikel-Editor: Grunddaten, Beschreibung/Geschmack, Geschmacksprofil, Schärfe, Preise, Nährwerte (leeres Feld = unbekannt), Allergene (enthalten/Spuren), vegetarisch/vegan, Verfügbarkeit, Illustration oder eigenes Bild (PNG/JPEG/WebP, wird auf 360 px verkleinert, max. 300 KB; nur Bilder mit Nutzungsrecht), „passt gut zu“, Quellen, Prüfdatum.

## Ablauf
1. Änderungen machen → sie landen im **Entwurf** (gelbe Leiste zeigt die Anzahl).
2. **„Änderungen lokal aktivieren“** → Validierung → bei Erfolg nutzt die App auf diesem Gerät die neuen Daten. Bei Fehlern wird nichts aktiviert.
3. **Veröffentlichen für alle Geräte:**
   1. Import / Export → „Datenbestand exportieren“ → `produktdaten-JJJJ-MM-TT.json`.
   2. Datei im Projekt als `src/data/produktdaten.json` ersetzen.
   3. `npm test` (prüft u. a. die Validierung des Datenbestands) und `npm run paket:windows`.
   4. Online: Änderung ins GitHub-Repository übernehmen (Commit/Upload) → GitHub Pages baut automatisch neu. Windows: neues ZIP verteilen.
   Lokale Änderungen anderer Geräte werden **nicht** automatisch übertragen.
4. Rückgängig: „Entwurf verwerfen“ oder „Ursprünglichen Datenbestand wiederherstellen“.

## Hinweise
- Nur offizielle Nährwerte/Allergene eintragen; Unbekanntes leer lassen.
- Artikel nicht löschen, sondern deaktivieren oder „nicht mehr im Sortiment“ setzen – Favoriten bleiben lesbar.
- Die Rohdaten-Erzeugung (`scripts/gen_daten.py`) bildet den Recherchestand vom 10.12.2026 ab. Nach Pflege über die Verwaltung ist die exportierte JSON-Datei die führende Quelle; das Skript dann nicht erneut ausführen.
