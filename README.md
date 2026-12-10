# Mein erster Sub 🥪

**Inoffizieller, spielerischer Subway-Bestelltrainer für absolute Einsteiger (Deutschland).** Version 1.1.0

Online: https://mauricewa97.github.io/MeinErsterSub/ (veröffentlicht wird nur der Branch `main`).
Konfigurator mit Schicht-für-Schicht-Illustration, Geschmacksberater, Lexikon, Bestellsimulator,
Subway-Führerschein, Favoriten, Historie, Gruppenbestellung, Vergleich und Bestellzettel-Export.

> Kein Angebot von Subway. Subway® ist eine Marke der Subway IP LLC. Preise sind Richtwerte,
> Allergenangaben ohne Gewähr, alle Produktabbildungen sind eigene Illustrationen.

## Schnellstart

| Ich möchte … | So geht’s |
|---|---|
| die App unter Windows nutzen | `release/Mein-erster-Sub-Windows.zip` entpacken → **Mein-erster-Sub-starten.bat** doppelklicken |
| die App online bereitstellen | siehe [BEREITSTELLUNG.md](BEREITSTELLUNG.md) (GitHub Pages / Cloudflare Pages, kostenlos) |
| Produktdaten pflegen | **Verwaltung-starten.bat** – siehe [ADMIN-ANLEITUNG.md](ADMIN-ANLEITUNG.md) |
| entwickeln | `npm install` → `npm run dev` (öffentlich) bzw. `npm run dev:lokal` (mit Verwaltung) |

## Befehle

```bash
npm run dev            # Entwicklungsserver
npm run build          # öffentliche Version → dist/index.html (eine Datei, ohne Verwaltung)
npm run build:lokal    # lokale Version mit Verwaltung → dist-lokal/index.html
npm run paket:windows  # beide Builds + Windows-Paket → release/
npm test               # Unit-Tests (Vitest)
npm run test:e2e       # Browser-Tests (Playwright, vorher build:alle)
npm run sortiment      # Sortimentsprüfung gegen subway.com/de-de (erstellt Bericht)
npm run daten:uebernehmen -- datei.json  # exportierte Daten prüfen, übernehmen, bauen (v1.1)
npm run daten:neu-erzeugen               # Rohdaten neu erzeugen (überschreibt Verwaltungs-Änderungen!)
```

## Dokumentation

| Dokument | Inhalt |
|---|---|
| [BENUTZERANLEITUNG.md](BENUTZERANLEITUNG.md) | Bedienung für Nutzerinnen und Nutzer |
| [ADMIN-ANLEITUNG.md](ADMIN-ANLEITUNG.md) | Datenpflege, Import/Export, Veröffentlichung neuer Daten |
| [BEREITSTELLUNG.md](BEREITSTELLUNG.md) | Online-Hosting und Windows-Version |
| [ARCHITEKTUR.md](ARCHITEKTUR.md) | Technik, Module, Datenmodell, Sicherheit |
| [PRODUKTDATEN-QUELLEN.md](PRODUKTDATEN-QUELLEN.md) | Quellen, Stand, Methodik |
| [DATENLUECKEN.md](DATENLUECKEN.md) | fehlende/unsichere Daten |
| [SORTIMENTSAKTUALISIERUNG.md](SORTIMENTSAKTUALISIERUNG.md) | Sortimentsprüfung: Möglichkeiten und Grenzen |
| [TESTBERICHT.md](TESTBERICHT.md) | ausgeführte und vorbereitete Tests |
| [PROJEKTSTATUS.md](PROJEKTSTATUS.md) | fertig / offen / bekannte Fehler |
| [ENTWICKLUNGSPLAN.md](ENTWICKLUNGSPLAN.md) | Phasen und Entscheidungen |
| [ABSCHLUSSBERICHT-CHATGPT.md](ABSCHLUSSBERICHT-CHATGPT.md) | Bericht zur unabhängigen Prüfung (v1.0) |
| **v1.1:** [VERBESSERUNGSPLAN-V1.1.md](VERBESSERUNGSPLAN-V1.1.md), [AENDERUNGSPROTOKOLL-V1.1.md](AENDERUNGSPROTOKOLL-V1.1.md), [PRODUKTBILDER-STATUS.md](PRODUKTBILDER-STATUS.md), [DATENQUALITAET-V1.1.md](DATENQUALITAET-V1.1.md), [IPHONE-PRUEFLISTE.md](IPHONE-PRUEFLISTE.md), [WINDOWS-PRUEFLISTE.md](WINDOWS-PRUEFLISTE.md), [RELEASE-CHECKLISTE-V1.1.md](RELEASE-CHECKLISTE-V1.1.md), [ABSCHLUSSBERICHT-CHATGPT-V1.1.md](ABSCHLUSSBERICHT-CHATGPT-V1.1.md) | Verbesserungsrunde 1.1 |
| [docs/screenshots/](docs/screenshots/) | Screenshots aller Bereiche (v1.1) |

## Kosten

0 € laufende Kosten: statische Dateien, keine Server, keine APIs, keine KI-Dienste, keine Abos.
Alle Bibliotheken sind Open Source (MIT, ISC, Apache-2.0, OFL).
