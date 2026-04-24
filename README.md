# Dienstplan — Arztpraxis

Ein Schichtplan-System für eine allgemeinärztliche Gemeinschaftspraxis
(13 Ärzt:innen, 7 Zimmer, Mo–Do 07:00–21:00) mit Vertretungs-Assistent,
Zimmerplan und Regelprüfung nach ArbZG.

---

## 🚀 Direkter Zugriff (iOS, iPad, Android, Mac, Windows)

### Weg 1 — Sofort nutzbar (über einen CDN-Proxy, ~30 Sek. einzurichten: nichts)

Öffne auf deinem iPhone **einen der folgenden Links in Safari**:

- **Live-App** (Branch `main`):
  <https://raw.githack.com/felixhelmes-netizen/Cursor/main/release/dienstplan.html>

- **Aktuelle Preview** (dieser PR-Branch):
  <https://raw.githack.com/felixhelmes-netizen/Cursor/cursor/standalone-app-ca37/release/dienstplan.html>

Funktioniert sofort, ohne dass du etwas konfigurieren musst.
`raw.githack.com` ist ein CDN, der die Datei direkt aus dem Repo ausliefert.

### Weg 2 — Eigene dauerhafte URL über GitHub Pages (empfohlen für Dauerbetrieb)

Damit bekommst du eine „richtige" Adresse wie
`https://felixhelmes-netizen.github.io/Cursor/`, die auch dann noch
funktioniert, wenn `raw.githack.com` mal langsam ist.

**Einmalige Einrichtung** (nur beim ersten Mal nötig):

1. Im Repo auf GitHub: **Settings → Pages**
2. Unter „Build and deployment" → „Source" → **GitHub Actions** wählen
3. Fertig. Bei jedem Push auf `main` wird die App automatisch neu gebaut
   und unter `https://felixhelmes-netizen.github.io/Cursor/` veröffentlicht.
4. Die Single-File-Version zum Download bleibt verfügbar unter
   `https://felixhelmes-netizen.github.io/Cursor/download/dienstplan.html`.

Siehe `.github/workflows/deploy-pages.yml` für Details.

---

## 📱 Auf dem iPhone wie eine App benutzen

Damit die Web-App wie eine richtige App auf dem Home-Bildschirm landet
(eigenes Icon, kein Browser-Chrom, Vollbild):

1. Öffne einen der Links oben **in Safari** (wichtig — nicht in Chrome
   oder einer anderen App; Safari ist Voraussetzung für das
   „Home-Bildschirm"-Feature unter iOS).
2. Warte, bis die App geladen ist.
3. Tippe unten auf den **Teilen-Knopf** (Quadrat mit Pfeil nach oben).
4. Scrolle nach unten und wähle **„Zum Home-Bildschirm"**.
5. Name anpassen (z. B. „Dienstplan") → oben rechts auf **„Hinzufügen"**.

Ab sofort hast du ein eigenes App-Icon. Ein Tipp darauf öffnet den
Dienstplan **im Vollbild** (ohne Safari-Leisten). Deine Daten werden auf
dem iPhone gespeichert und bleiben erhalten, solange du die App nicht
aus dem Home-Bildschirm entfernst.

**Hinweis:** iOS isoliert die Daten pro URL. Wenn du die App einmal über
`raw.githack.com` hinzufügst und später über `github.io`, sind das aus
Sicht des iPhones zwei verschiedene Apps mit getrennten Daten. Nimm
eine Adresse und bleibe dabei.

---

## 💻 Weitere Nutzungs-Wege

### Als einzelne Datei auf dem Mac (offline)

Im Ordner [`release/dienstplan.html`](./release/dienstplan.html) liegt
eine ca. **250 KB große HTML-Datei**, die du herunterladen und
doppelklicken kannst. Sie läuft vollständig offline und braucht keine
Installation. Siehe [release/README.md](./release/README.md) für Details.

### Als echte macOS-/Windows-App (`.app` / `.exe`)

Aufwändiger, in einem separaten Folge-PR via Tauri oder Electron möglich.
Für den Praxis-Alltag reicht die Browser-Nutzung normalerweise aus.

---

## 🔒 Datenschutz und Sicherheit

- **Alle Daten bleiben auf deinem Gerät.** Die App ruft keinen Server an.
- **Kein Benutzerkonto, kein Login.** Die App erkennt dich nicht — sie
  speichert einfach im Browser (bzw. im Home-Bildschirm-Container auf iOS).
- **Keine Cloud.** Pläne zwischen Geräten übertragen geht aktuell nur
  über den CSV-Export (oben rechts in der App).
- **Krankheits-Status** (besondere Kategorie nach Art. 9 DSGVO) wird nur
  als Status `krank` gespeichert, ohne Grund.

---

## 🛠  Für die KI / Entwickler:innen: Projektaufbau

### Voraussetzungen

- Node.js 18 oder neuer
- npm

### Entwicklungs­modus starten

```bash
npm install
npm run dev
```

Öffnet http://localhost:5173/ mit Hot-Reload.

### Builds

- **Normaler Web-Build** (für Webserver, für GitHub Pages):

  ```bash
  npm run build
  ```

  Ausgabe: `dist/index.html` + `dist/assets/...` + `dist/manifest.webmanifest` + Icons.
  Alle Pfade relativ (`./`), funktioniert unter beliebigem Unterpfad.

- **Single-File-Build** (eine Datei, doppelklickbar, offline):

  ```bash
  npm run build:single
  ```

  Ausgabe: `dist-single/index.html` (ca. 250 KB, komplett eigenständig).

### Projekt­struktur

```
schichtplan/
├── index.html              # Einstiegspunkt (iOS-Meta-Tags, Manifest)
├── package.json
├── vite.config.js          # base: './' für Sub-Path-Hosting
├── tailwind.config.js
├── postcss.config.js
├── public/
│   ├── manifest.webmanifest  # PWA-Manifest
│   ├── icon-192.svg
│   └── icon-512.svg
├── src/
│   ├── main.jsx            # mountet <Schichtplan />
│   ├── index.css           # Tailwind
│   ├── storage-shim.js     # window.storage → localStorage-Fallback
│   └── Schichtplan.jsx     # Die App (~2.500 Zeilen)
├── release/
│   ├── dienstplan.html     # Fertig gebaute App (in Git eingecheckt)
│   └── README.md
└── .github/workflows/
    └── deploy-pages.yml    # Auto-Deploy auf GitHub Pages
```

### Architektur-Notizen

- **Artifact-Kompatibilität:** `src/Schichtplan.jsx` ist identisch zur
  Version, die als Claude-Artifact läuft. IDs, Storage-Keys, Konstanten
  sind unverändert.
- **`window.storage`-Shim:** In der Artifact-Umgebung existiert
  `window.storage`; der Shim installiert einen `localStorage`-Fallback
  **nur dann**, wenn `window.storage` fehlt (also im normalen Browser).
- **Storage-Keys:** `schichtplan:kw21:v11` (Plan), `schichtplan:verlauf`
  (Audit-Log). Bleiben über Versionen stabil — gespeicherte Pläne
  bleiben kompatibel.
- **Sub-Path-fähig** durch `base: './'` in der Vite-Config. Die App läuft
  unter `/`, `/Cursor/`, `/irgendwo/sonst/` gleichermaßen.

---

## Lizenz

Internes Praxis-Werkzeug. Nicht zur Weitergabe außerhalb der Praxis
bestimmt.
