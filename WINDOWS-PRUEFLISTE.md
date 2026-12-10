# Windows-Prüfliste

**Nicht auf echtem Windows getestet** (Testsystem ist Linux). Automatisch getestet: die gleiche HTML-Datei in Chrome per `file://` bei 1366×768. Edge ist Chromium-basiert, wurde aber nicht separat ausgeführt.

| # | Prüfung | Erwartet | ✓ |
|---|---|---|---|
| 1 | `release/Mein-erster-Sub-Windows.zip` entpacken (nicht im ZIP öffnen) | Ordner mit .bat-Dateien und `app/` | ☐ |
| 2 | `Mein-erster-Sub-starten.bat` doppelklicken | App öffnet sich im Standardbrowser (Edge/Chrome); ggf. SmartScreen-Hinweis „Trotzdem ausführen“ | ☐ |
| 3 | Sub zusammenstellen, Bestellzettel als PDF und Bild speichern | Dateien im Download-Ordner | ☐ |
| 4 | `Verwaltung-starten.bat` | Verwaltung mit Reitern Kategorien, Kombinationen, Datenqualität | ☐ |
| 5 | Verwaltung: Preis ändern → „lokal aktivieren“ → App-Fenster neu laden | geänderter Preis sichtbar (in Edge/Chrome; in Firefox teilen sich die Dateien keine Daten) | ☐ |
| 6 | Verwaltung → Export → Datei auf `Daten-uebernehmen.bat` im **Projektordner** ziehen (Node.js nötig) | Prüfung + Build laufen durch, Git-Befehle werden angezeigt | ☐ |
| 7 | `Sortiment-pruefen.bat` (Node.js nötig) | Bericht `sortimentsbericht-….json` wird erstellt | ☐ |
| 8 | Bericht in Verwaltung → Sortimentsprüfung importieren | Befunde erscheinen, technische Fehler getrennt | ☐ |
| 9 | Fenster schmal ziehen / 125–150 % Skalierung | kein seitliches Scrollen, Text lesbar | ☐ |
| 10 | Wiederherstellen in der Verwaltung | Originaldaten wieder aktiv | ☐ |

Hinweis: Das Windows-ZIP wird mit `npm run paket:windows` neu gebaut (enthält dann v1.1).
