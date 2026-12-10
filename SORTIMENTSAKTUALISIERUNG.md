# Sortimentsaktualisierung

## Was technisch möglich ist (geprüft am 10.12.2026)

| Möglichkeit | Ergebnis |
|---|---|
| Offizielle API von Subway Deutschland | nicht vorhanden |
| Prüfung direkt im Browser der App | **nicht möglich**: subway.com erlaubt keine Cross-Origin-Abrufe (CORS). Umgehung per Proxy wäre eine Umgehung technischer Schutzmaßnahmen und ist ausgeschlossen. |
| Auslesen der öffentlichen Menüseiten per Skript | **möglich**: `www.subway.com/de-de/menu/category/{934,840,839,1065,1319,1061}` liefern Produktname, Beschreibung und Untergruppe im HTML. `robots.txt` erlaubt diese Pfade. |
| Erkennen neuer Nährwert-/Allergen-PDFs | **möglich**: Die Seite `/de-de/menunutrition/nutrition` verlinkt die aktuellen PDFs; Änderungen an URL, `Last-Modified` oder Dateigröße werden erkannt (HEAD-Anfrage). |
| Automatisches Auslesen der PDF-Werte | bewusst **nicht** automatisiert: Spaltenlayout ändert sich, Fehler wären gefährlich (Allergene). Neue PDFs werden gemeldet und manuell übertragen. |
| Preise | nicht offiziell abrufbar (nur mit Filialauswahl/Bestellsystem) → manuell |

## Umsetzung

1. **Skript** `scripts/pruefe-sortiment.mjs` (Windows: `Sortiment-pruefen.bat`, benötigt kostenloses Node.js ≥ 18):
   prüft `robots.txt`, max. 1 Anfrage / 2 s, eindeutiger User-Agent, nur öffentliche Seiten, keine Bilder, keine Anmeldung. Schreibt `sortimentsbericht-JJJJ-MM-TT.json`.
2. **Verwaltung → Sortimentsprüfung**: Bericht (und optional den vorherigen Bericht) importieren. Die App zeigt Befunde:
   - *Neu*: offiziell gelistet, aber nicht im Datenbestand → Button „Als inaktiven Entwurf anlegen“ (Nährwerte/Allergene/Preis danach manuell ergänzen).
   - *Nicht gefunden*: im Datenbestand, aber auf keiner Menüseite → wahlweise „nicht mehr im Sortiment“ oder „filialabhängig“ markieren – oder belassen.
   - *Beschreibung geändert* (Vergleich mit vorherigem Bericht).
   - *PDF neu/geändert* → PDF öffnen, Werte vergleichen, betroffene Artikel im Editor anpassen.
   - *Möglicherweise umbenannt* (v1.1): ein Artikel fehlt und ein ähnlich benanntes Produkt ist neu → meist reicht es, den Namen anzupassen.
   - *Technischer Fehler* (v1.1 klar getrennt): Seite nicht abrufbar oder weniger als 3 Produkte erkannt → Parser/Seitenaufbau prüfen. Für diese Seite werden **keine** „nicht gefunden“-Befunde erzeugt, damit ein Parser-Fehler nicht wie ein Sortimentswechsel aussieht.
   - Neuer Button: „Als ‚möglicherweise eingestellt' markieren“.
   Jeder Befund kann als „geprüft“ markiert werden. **Nichts wird automatisch übernommen.**
3. **Monatlich automatisch & kostenlos**: `.github/workflows/sortimentspruefung.yml` führt das Skript am 1. jedes Monats um 6 Uhr UTC auf GitHub Actions aus (oder per Hand: Actions → Sortimentsprüfung → „Run workflow“). Ergebnis: Kurzübersicht im Lauf (Produkte je Seite, technische Fehler) und der Bericht als Download-Artefakt (90 Tage). Nur Lesezugriff, es wird nichts geändert. Der Workflow wird erst aktiv, wenn er auf `main` liegt (also nach der Freigabe von 1.1).
   **Monatlicher Ablauf:** Artefakt „sortimentsbericht“ herunterladen → lokale Verwaltung → Sortimentsprüfung → Bericht (und den vom Vormonat) importieren → Befunde prüfen → ggf. ändern → exportieren → `Daten-uebernehmen.bat` → pushen.
4. **Übernahme in die Online-Version**: siehe [ADMIN-ANLEITUNG.md](ADMIN-ANLEITUNG.md) → Export → `src/data/produktdaten.json` ersetzen → Build/Deployment.

## Grenzen

- Ändert Subway die HTML-Struktur, findet der Parser keine Produkte mehr; das wird als Fehler gemeldet (nicht als „alles ok“).
- Namensabgleich ist tolerant (Größen-/Mengenzusätze, „and/&/mit Dip“, Tippvarianten wie Mozarella/Chilli, Toleranz 10 % der Namenslänge). Dadurch kann eine neue *Variante* eines bekannten Produkts (z. B. „Schwip Schwap Zero Orange“) dem Grundprodukt zugeordnet und nicht als neu gemeldet werden. Mehrstück-Packungen werden zusammengefasst.
- Filialabhängige und saisonale Produkte erscheinen nicht immer online.
- Nutzung nur privat und nicht kommerziell; es werden ausschließlich Namen und Beschreibungen zu Vergleichszwecken ausgewertet, keine Inhalte übernommen oder veröffentlicht.

## Manuelle Prüfung (Checkliste, ca. alle 1–3 Monate)

1. Nährwert-Seite öffnen, prüfen ob neue PDF-Dateien verlinkt sind.
2. Speisekarte auf neue/entfallene Produkte prüfen (oder Skript nutzen).
3. Allergen-PDF auf neue Zeilen prüfen, insbesondere für Artikel mit Status „unbekannt“.
4. Preise in einer Stammfiliale stichprobenartig vergleichen.
5. In der Verwaltung ändern, „Zuletzt geprüft“-Datum setzen, exportieren, veröffentlichen.
