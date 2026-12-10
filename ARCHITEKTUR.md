# Architektur

## Überblick

Rein clientseitige Single-Page-App. Kein Backend, keine Datenbank auf einem Server, keine externen Aufrufe zur Laufzeit.

```
src/
  data/            Produktdaten (produktdaten.json), Typen, Kombinationen, Führerschein-Fragen
  lib/             reine Logik ohne UI: Berechnung, Filter, Empfehlung, Bestellsatz, Validierung,
                   Änderungsvergleich, Sortimentsabgleich, Export, Dexie-Datenbank
  context/         DatenContext (aktiver Datenbestand), AppContext (Modus, Profil, Entwurf)
  components/      UI-Bausteine, Illustrationen (SVG-Schichtsystem), Bestellzettel, Infoboxen
  pages/           Seiten (Konfigurator, Berater, Lexikon, Simulator, Führerschein, …)
  verwaltung/      Verwaltungsbereich – wird nur im lokalen Build eingebunden
scripts/           gen_daten.py (erzeugt produktdaten.json aus der Recherche), migration-v1.1.mjs
                   (idempotente Datenmigration 1.1), daten-uebernehmen.mjs (Export → Projekt → Build),
                   pruefe-sortiment.mjs (Sortimentsprüfung), paket-windows.mjs
tests/unit         Vitest   ·   tests/e2e  Playwright   ·   windows/  Start-Dateien
```

## Technologien

React 19, TypeScript 7, Vite 8, Tailwind CSS 4, React Router 7 (HashRouter – funktioniert auch per `file://`), Dexie 4 (IndexedDB), lucide-react (Icons), jsPDF + html-to-image (Export), Nunito (lokal eingebettet, SIL OFL). Tests: Vitest, Playwright.

## Datenfluss

- `produktdaten.json` wird beim Build eingebettet (`STANDARD_DATEN`).
- `DatenProvider` lädt optional einen lokal geänderten Bestand aus IndexedDB (`datenOverride`, nur über die Verwaltung setzbar) und stellt einen `Katalog` bereit.
- Die Logik in `lib/` arbeitet ausschließlich mit `SubKonfig` + `Katalog` und ist dadurch unit-testbar.

## Datenmodell (Auszug, `src/data/typen.ts`)

- `Artikel`: id, name, kategorie, beschreibung, geschmack/konsistenz/vergleich (subjektiv), schaerfe, geschmacksprofil (7 Achsen 0–3), passtZu, preis/aufpreis/preise (Richtwerte), naehrwerte (offiziell, `null` = unbekannt), allergene (`status` bekannt/unbekannt, enthalten, spuren), vegetarisch/vegan (ja/nein/unbekannt), verfuegbarkeit, quellen, aktualisiert, aktiv, bild; Hauptzutaten zusätzlich produktarten, referenz (offizielle Standardwerte), bestandteile; Signature: rezept.
- `SubKonfig`: produktart, groesse, brotId, hauptzutatId, kaeseIds, toasten, gemueseIds, saucenIds, gewuerzIds, extraIds, snackIds, getraenkIds, menue, menueGetraenkId, menueBeilageId, signatureId.
- Persönliche Daten (Dexie `mein-erster-sub`): profile, favoriten, historie, gruppen, datenOverride.
- **Neu in 1.1:** `Artikel.pruefung` (Datum, Ergebnis, Quelle der letzten Sortimentsprüfung), `Artikel.eigeneKategorie`, `Preis.spanne` (min/max, nur bei abweichenden Quellen), Verfügbarkeit zusätzlich `moeglicherweise_eingestellt` und `unbekannt` (werden nicht empfohlen). `Datenbestand.kategorien` (`KategorieDef`: Bezeichnung, Reihenfolge, Sichtbarkeit; 11 Systemkategorien + eigene) und `Datenbestand.kombinationen` (bisher im Code). Fehlen die Felder (ältere Exporte), gelten die Standardwerte.
- `Katalog` (src/lib/katalog.ts): `kategorien()`, `label()`, `kategorieAktiv()`, `kombinationen()` – blendet deaktivierte Kombinationen und solche mit nicht sicher verfügbaren Zutaten automatisch aus (`kombiVerfuegbar`). Ausgeblendete optionale Kategorien entfernen auch den Konfigurator-Schritt (`schritteFuer`).
- `src/lib/datenqualitaet.ts`: Prüfpunkte für die Seite „Datenqualität“.

## Berechnungsregeln

- **Nährwerte:** Summe offizieller Einzelwerte pro Portion (15 cm). 30 cm = Faktor 2. Zusammengesetzte Hauptzutaten (Italian B.M.T.) werden aus ihren Einzelbestandteilen summiert, das Gesamtprodukt nicht zusätzlich. Fehlt ein Wert, ist das Ergebnis „unvollständig“ und wird als „mind.“ angezeigt. Salate sind immer unvollständig (Salatbasis ohne Einzelwert); der offizielle Referenzwert wird separat gezeigt.
- **Preise:** Basis = Hauptzutat × Produktart/Größe. Extras mit Aufpreis 15/30 cm. Zweite Käsesorte = Extra Käse. Menü = Aufpreis; Vergleich Einzel ↔ Menü in beide Richtungen. Unbekannter Teilpreis → Gesamtpreis „unbekannt“.
- **Filter:** „Mag ich nicht“, Ernährung „nein“ und enthaltene Allergene schließen aus; Ernährung „unbekannt“ und Spuren erzeugen Warnungen; unbekannter Allergenstatus bei hinterlegten Allergien schließt aus.
- **Empfehlungen:** Punktesystem aus Geschmacksprofil, Lieblingszutaten und „passt zu“-Beziehungen, drei verschiedene Hauptzutaten, jeweils mit Begründung. Zufallsgenerator: bis zu 400 Versuche unter allen Einschränkungen und Preislimit, sonst verständliche Erklärung.

## Illustrationen (1.1)

`components/illustration/nahaufnahme.tsx` enthält wiederverwendbare SVG-Bausteine (Glanz, Schatten, Stücke/Scheiben/Nuggets/Gezupftes, Teller, Brot mit Kruste und Anschnitt, Soßenflasche mit Klecks). `ZutatBild` wählt je Kategorie; `SubVisual` nutzt das bestehende Schichtsystem (`schichten.tsx`) mit Kruste, Toastfarbe, sortentypischem Belag und cm-Lineal.

## Builds

| Build | Befehl | Ergebnis | Verwaltung |
|---|---|---|---|
| öffentlich | `npm run build` | `dist/index.html` | nicht enthalten (Dead-Code-Elimination, per Test geprüft) |
| lokal | `npm run build:lokal` | `dist-lokal/index.html` | enthalten, startet direkt in `#/verwaltung` |

## Sicherheit & Datenschutz

- Content-Security-Policy im Build (keine externen Skripte/Verbindungen, `object-src 'none'`, `form-action 'none'`), `referrer: no-referrer`.
- Importe: Größenlimit 8 MB, JSON-Parsing, Whitelist-Bereinigung aller Felder, Typ- und Wertebereichsprüfung, nur `https://`-Links, Bilder nur PNG/JPEG/WebP-Data-URLs ≤ 300 KB (kein SVG), Referenzprüfung, doppelte IDs. Importierte Zusammenstellungen werden separat bereinigt (`konfigValidierung.ts`).
- Kein `dangerouslySetInnerHTML`, kein `eval`. Texte werden von React escaped.
- Persönliche Daten nur in IndexedDB/localStorage des Geräts; „Alle persönlichen Daten löschen“ in Datenschutz/Profile.
- Die Abfrage vor der Verwaltung schützt nur vor versehentlicher Nutzung und ist ausdrücklich als solche gekennzeichnet.
