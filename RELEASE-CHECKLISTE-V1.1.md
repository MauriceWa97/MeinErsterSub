# Release-Checkliste v1.1.0

Grundsatz (Auftrag): Merge, Release und Veröffentlichung **erst nach Maurices Freigabe**. Bis dahin bleibt 1.0.0 online unverändert.

## Vorbereitet (erledigt)
- [x] Alle Arbeiten auf Branch `entwicklung/v1.1.0` (nach GitHub hochgeladen, `main` unverändert)
- [x] TypeScript, Lint: 0 Fehler
- [x] Unit-Tests 81/81, Browser-Tests 108/108 (Chrome, 4 Bildschirmgrößen)
- [x] Öffentlicher Build ohne Verwaltung geprüft
- [x] Lighthouse ausgeführt (Werte im TESTBERICHT.md)
- [x] Screenshots in `docs/screenshots/`
- [x] Dokumentation aktualisiert, Version 1.1.0 in package.json
- [x] Vorschau-Datei `Mein-erster-Sub-v1.1-Vorschau.html` in den Projektdateien (per Doppelklick im Browser öffnen)

## Vor der Freigabe (Maurice)
- [ ] Vorschau ansehen (Startseite, Konfigurator, Lexikon, Simulator, Urkunde)
- [ ] Optional: ABSCHLUSSBERICHT-CHATGPT-V1.1.md + Screenshots von ChatGPT prüfen lassen
- [ ] Freigabe erteilen

## Nach der Freigabe (kann ich übernehmen)
1. Pull Request `entwicklung/v1.1.0` → `main` erstellen (zeigt alle Änderungen).
2. Merge in `main` → GitHub Actions testet, baut und veröffentlicht automatisch (ca. 2 Minuten).
3. Live-Check von https://mauricewa97.github.io/MeinErsterSub/ (Startseite, keine Verwaltung, Konfigurator).
4. Optional: Git-Tag `v1.1.0` und GitHub-Release mit Windows-ZIP.
5. Ab dann läuft die monatliche Sortimentsprüfung (Actions, jeweils am 1.).

Alternativ selbst: auf github.com → Branch `entwicklung/v1.1.0` → „Compare & pull request“ → „Merge pull request“.

## Danach manuell
- [ ] IPHONE-PRUEFLISTE.md auf einem echten iPhone abhaken
- [ ] WINDOWS-PRUEFLISTE.md auf einem Windows-PC abhaken (neues ZIP mit `npm run paket:windows`)

## Rückweg, falls etwas nicht passt
Merge-Commit auf `main` per „Revert“ (GitHub-Button im Pull Request) rückgängig machen → Pages veröffentlicht automatisch wieder den Stand 1.0.0.
