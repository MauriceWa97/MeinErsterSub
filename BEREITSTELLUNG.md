# Bereitstellung

**Stand v1.1 (10.12.2026):** Version 1.0.0 ist live unter https://mauricewa97.github.io/MeinErsterSub/ (Repository `MauriceWa97/MeinErsterSub`, GitHub Pages über Actions; jeder Push auf `main` veröffentlicht). Version 1.1.0 liegt auf dem Branch `entwicklung/v1.1.0` und wird **erst nach Freigabe** nach `main` übernommen – Ablauf siehe [RELEASE-CHECKLISTE-V1.1.md](RELEASE-CHECKLISTE-V1.1.md).

Die folgenden Abschnitte beschreiben die Bereitstellung allgemein (Stand v1.0).

## A) Lokale Windows-Version (fertig)

`release/Mein-erster-Sub-Windows.zip` (≈ 1,1 MB) enthält:

```
Mein-erster-Sub-starten.bat   → öffnet app/Mein-erster-Sub.html im Standardbrowser
Verwaltung-starten.bat        → öffnet app/Verwaltung.html (mit Verwaltungsbereich)
Sortiment-pruefen.bat         → Sortimentsprüfung (benötigt Node.js)
STARTANLEITUNG.txt
app/  werkzeuge/
```
Keine Installation, kein Server, kein Internet nötig. Empfohlen: Edge oder Chrome. Für die Kolleginnen reicht auch die einzelne Datei `app/Mein-erster-Sub.html` (z. B. per Mail/USB weitergeben).
Neu bauen: `npm install` → `npm run paket:windows`.

## B) Online-Version – Variante 1: GitHub Pages (empfohlen, kostenlos)

Vorbereitet: `.github/workflows/github-pages.yml` (testet, baut die öffentliche Version und veröffentlicht sie).

Deine Schritte:
1. Auf github.com ein neues Repository anlegen (z. B. `mein-erster-sub`). Öffentlich ist für kostenloses Pages nötig, außer du hast GitHub Pro.
2. Projektordner hochladen (ohne `node_modules`, `dist*`, `release` – die `.gitignore` sorgt dafür), z. B.:
   ```bash
   git init && git add . && git commit -m "Mein erster Sub" 
   git branch -M main && git remote add origin https://github.com/<dein-name>/mein-erster-sub.git && git push -u origin main
   ```
3. Im Repository: **Settings → Pages → Build and deployment → Source: „GitHub Actions“**.
4. Nach ca. 2 Minuten ist die App unter `https://<dein-name>.github.io/mein-erster-sub/` erreichbar.

Alternativ kann ich das Repository anlegen und hochladen, wenn du mir das ausdrücklich erlaubst und dein GitHub-Konto verbindest.

## C) Variante 2: Cloudflare Pages (kostenlos)
1. Kostenloses Cloudflare-Konto → Workers & Pages → Create → Pages.
2. Entweder mit dem GitHub-Repository verbinden (Build-Befehl `npm run build`, Ausgabeordner `dist`) **oder** „Direct Upload“ und den Ordner `dist` (enthält nur `index.html`) hochladen.
3. Adresse: `https://<projektname>.pages.dev`.

## D) Ganz ohne Konto-Einrichtung
`dist/index.html` ist eine vollständige, eigenständige Datei. Jeder statische Webspace funktioniert.

## Hinweise
- Die Online-Version enthält keinen Verwaltungsbereich und keine Schreibrechte.
- Die Seite ist mit `noindex` markiert (soll nicht in Suchmaschinen erscheinen). Entfernen in `index.html`, falls gewünscht.
- Persönliche Daten bleiben im Browser des jeweiligen Geräts; Online- und Windows-Version teilen sich keine Daten.
- Datenupdates: siehe ADMIN-ANLEITUNG.md – nach jedem Push baut GitHub Pages automatisch neu.
