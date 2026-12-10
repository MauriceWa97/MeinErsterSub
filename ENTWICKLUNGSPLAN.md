# Entwicklungsplan

Stand: 10.12.2026 · Alle Phasen wurden in einem Durchgang selbstständig bearbeitet.

| Phase | Inhalt | Status |
|---|---|---|
| 1 Recherche | Sortiment, Nährwerte (PDF 11/2026), Allergene (PDF 10/2026), Speisekarte, Preisrichtwerte, Datenlücken | erledigt |
| 2 Technische Grundlage | React 19 + TypeScript + Vite 8 + Tailwind 4, Dexie (IndexedDB), HashRouter, Datenmodell, Produktdatenbank (JSON) | erledigt |
| 3 Benutzeroberfläche | Startseite (gruppiert), Designsystem grün/gelb/weiß, responsive, Navigation (oben + mobile Leiste) | erledigt |
| 4 Konfigurator | 14 dynamische Schritte, Anfänger-/Expertenmodus, Schicht-Illustration (Sub/Wrap/Salat/Potato), Übersicht | erledigt |
| 5 Berechnungen | Preise, Aufpreise, Menüvergleich, Nährwerte (transparent unvollständig), Allergene | erledigt |
| 6 Geschmacksberatung | Test, Profil, 3 Empfehlungen, Kombi-Sammlung (22 eigene Rezepte + 9 Signature), Zufallsgenerator | erledigt |
| 7 Lernbereiche | Lexikon mit Suche, „Mein erster Besuch“ (13 Fragen), regelbasierter Simulator | erledigt |
| 8 Führerschein | 32 Fragen, 12 pro Test, Bestehen ab 9 (75 %), Urkunde PDF/PNG | erledigt |
| 9 Persönlich | Profile, Favoriten, Historie, Gruppenbestellung, Vergleich | erledigt |
| 10 Export | Bestellzettel, PDF, PNG, Kopieren, Teilen (Web Share) | erledigt |
| 11 Verwaltung | lokale Verwaltung (nur im lokalen Build), CRUD, Preise, Bilder, Validierung, Import/Export mit Änderungsvergleich, Sortimentsprüfung | erledigt |
| 12 Qualität | Unit- und E2E-Tests, 4 Bildschirmgrößen, Sicherheitsprüfung Import, Doku, Windows-Paket, Hosting vorbereitet | erledigt (WebKit/Edge nur vorbereitet) |

## Version 1.1

Phasen und Begründungen: [VERBESSERUNGSPLAN-V1.1.md](VERBESSERUNGSPLAN-V1.1.md); Ergebnis: [AENDERUNGSPROTOKOLL-V1.1.md](AENDERUNGSPROTOKOLL-V1.1.md). Entscheidung 10.12.2026: Aufwand begrenzen, vorhandene SVGs verbessern statt neues Grafiksystem, keine Fotos.

## Wichtige Entscheidungen

1. **Single-File-Build** (vite-plugin-singlefile): Die App ist eine einzige HTML-Datei. Dadurch startet die Windows-Version per Doppelklick ohne Server, und das Hosting ist trivial.
2. **Verwaltung nur lokal**: Der Verwaltungsbereich wird per Compile-Flag (`VITE_ADMIN`) nur in die lokale Version eingebaut. Die öffentliche Version enthält den Code nicht (geprüft). Es gibt keine öffentliche Schreibmöglichkeit.
3. **Daten-Update über Export → Repository → Build**: nachvollziehbar, versioniert, kostenlos.
4. **Eigene SVG-Illustrationen** statt Fotos: rechtlich unbedenklich, einheitliche Perspektive, ein wiederverwendbares Schichtsystem.
5. **Sortimentsprüfung als Node-Skript** statt im Browser (CORS, keine API). Ergebnis wird manuell geprüft.
6. **Unbekannt ≠ 0** konsequent: `null` im Datenmodell, „mind.“-Anzeige bei unvollständigen Summen.
