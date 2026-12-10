# Projektstatus

**Version 1.1.0 – Stand 10.12.2026** · Status: auf Branch `entwicklung/v1.1.0` fertig und getestet (Chrome: 81 Unit-, 108 Browser-Tests bestanden), **noch nicht veröffentlicht** – wartet auf Freigabe. Live ist weiterhin 1.0.0.

## Neu in 1.1.0 (Details: AENDERUNGSPROTOKOLL-V1.1.md)
- Detailliertere Illustrationen für Brot, Hauptzutaten, Soßen; Sub-Aufbau mit Kruste, Toast-Farbe, Lineal.
- Startseite mit 3 Hauptwegen; Konfigurator mit „Schritt X von Y“ und Auswahlübersicht; verständlichere Texte.
- 7 Sortimentsbefunde einzeln entschieden; neue Stufen „möglicherweise eingestellt“ / „unklar“; 3 neue Produkte (122 Artikel).
- Preisspannen nur bei abweichenden Quellen; Simulator versteht Anfängersätze; neue Urkunde; Teilen auf dem iPhone.
- Verwaltung: Kategorien, Kombinationen, Signature-Rezepte, Originalbild, Datenqualität, Übernahme-Skript.
- Sortimentsprüfung trennt technische Fehler von Befunden, erkennt Umbenennungen.
- Safe Areas, Kontrast (Lighthouse Barrierefreiheit 100).

## Stand 1.0.0

## Fertiggestellt
- Startseite mit 10 gruppierten Bereichen; Navigation oben (PC) und unten (Smartphone).
- Konfigurator: 14 dynamische Schritte, Sub/Wrap/Salat/Baked Potato, jederzeit zurück, Anfänger-/Expertenmodus, Schicht-Illustration, Empfehlungen im Ablauf (ohne Abwertung ungewöhnlicher Kombis), Live-Preis, Menüvergleich, transparente Nährwerte, Allergene, Bestellsatz.
- Geschmacksberater mit Profil und drei begründeten Vorschlägen; Empfehlungen (22 eigene Kombis, 9 Signature); Zufalls-Sub mit Einschränkungen und Preislimit.
- Lexikon mit Suche und Begriffen; „Mein erster Besuch“; regelbasierter Simulator; Führerschein mit Urkunde (PDF/PNG).
- Profile, Favoriten, Historie, Gruppenbestellung, Vergleich, Bestellzettel (PDF/PNG/Kopieren/Teilen).
- Datenschutzhinweis, Quellenseite, „Alle Daten löschen“.
- Lokale Verwaltung: Artikel anlegen/bearbeiten/deaktivieren, Preise, Bilder, Quellen, Validierung, Import mit Änderungsvergleich, Export, Wiederherstellen; Sortimentsprüfung (Skript + Prüfoberfläche).
- Windows-Paket mit Batch-Start; GitHub-Pages-Workflow vorbereitet; 12 Dokumente.

## Offen / bewusst nicht umgesetzt
- ~~Veröffentlichung online~~ → 1.0.0 seit 10.12.2026 live; 1.1.0 wartet auf Freigabe.
- Tests in Safari/WebKit, Edge, Firefox und auf echten Geräten (vorbereitet).
- ~~Verwaltung: Kategorien, Signature-Rezepte, Kombinationen~~ → in 1.1 umgesetzt.
- Echte Produktfotos: bewusst durch eigene Illustrationen ersetzt (Nutzungsrechte). Eigene Fotos können in der Verwaltung hinterlegt werden.
- Offizielle Preise: nicht verfügbar, nur Richtwerte.

## Abweichungen vom Auftrag
- „Realistische Produktabbildung“ → stilisierte eigene SVG-Illustrationen, gekennzeichnet.
- Verwaltung nicht online, sondern nur in der lokalen Version (vom Auftrag bevorzugt).
- Sortimentsprüfung läuft als Skript außerhalb des Browsers (CORS); Werte aus PDFs werden nicht automatisch übernommen.

## Bekannte Fehler / Einschränkungen
- Sortimentsabgleich ordnet neue Varianten bekannter Produkte ggf. dem Grundprodukt zu (siehe SORTIMENTSAKTUALISIERUNG.md).
- In Firefox teilen sich per Doppelklick geöffnete App- und Verwaltungsdatei keine Daten.
- Bundle ≈ 1,7 MB (≈ 0,53 MB gzip) wegen eingebetteter Schrift und PDF-Bibliothek – auf langsamen Verbindungen erster Aufruf spürbar.
- Siehe DATENLUECKEN.md für Datenlücken.

## Mögliche spätere Verbesserungen
- Preise einer Stammfiliale pflegen.
- PDF-Export ohne Bild (Text-PDF) für kleinere Dateien.
- Weitere Signature-Rezepturen, sobald offiziell veröffentlicht.
- Lazy-Loading der Exportbibliotheken für schnelleren Start.
