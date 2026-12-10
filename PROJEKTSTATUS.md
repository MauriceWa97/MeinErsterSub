# Projektstatus

**Version 1.0.0 – Stand 10.12.2026** · Status: funktionsfähig, getestet (Chrome), nicht veröffentlicht.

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
- Veröffentlichung online (wartet auf deine Freigabe/Konten, siehe BEREITSTELLUNG.md).
- Tests in Safari/WebKit, Edge, Firefox und auf echten Geräten (vorbereitet).
- Verwaltung: neue *Kategorien* anlegen (Kategorien sind fest), Signature-Rezepturen und die 22 Kombinationsvorschläge bearbeiten (liegen im Code: `src/data/kombinationen.ts`, `scripts/gen_daten.py`).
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
