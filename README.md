# Dienstplan — Arztpraxis

Ein Schichtplan-System für eine allgemeinärztliche Gemeinschaftspraxis
(13 Ärzt:innen, 7 Zimmer, Mo–Do 07:00–21:00) mit Vertretungs-Assistent,
Zimmerplan und Regelprüfung nach ArbZG.

---

## Für die Praxismanagerin: Wie nutze ich die App?

Du brauchst **keine Installation und kein Programmier­wissen**. Es gibt drei
Wege, die App zu nutzen — wähle den, der dir am besten passt.

### Weg A: Als einzelne Datei auf dem Mac (offline, ohne Internet)

Das ist die einfachste Variante — so ähnlich wie eine `.exe` unter Windows.

1. Lade die Datei **`dienstplan.html`** herunter (liegt als Ergebnis des
   Projekt-Builds im Ordner `dist-single/index.html`; siehe weiter unten
   „Build"-Abschnitt, oder frag die KI nach der fertigen Datei).
2. Speichere sie irgendwo, wo du sie wiederfindest (z. B. Schreibtisch
   oder Ordner „Dokumente/Dienstplan").
3. **Doppelklick** auf die Datei → sie öffnet sich im Browser.
4. Fertig. Deine Pläne werden automatisch im Browser gespeichert und bleiben
   auch dann erhalten, wenn du die Datei schließt und später wieder öffnest.
5. Wenn du die App lieber als App im Dock hast: Safari → Datei → zu Dock
   hinzufügen (macOS Sonoma oder neuer). Chrome → Menü → Speichern und
   senden → Verknüpfung erstellen.

**Wichtig:** Die Datei merkt sich deine Daten im **gerade geöffneten
Browser**. Wenn du die Datei in Safari öffnest, bleibt dein Plan in
Safari. Öffnest du sie später in Chrome, siehst du dort einen leeren Plan.
Am besten immer mit dem gleichen Browser arbeiten. Ein Backup-Export als
CSV findet sich oben rechts in der App.

### Weg B: Im Browser über eine Internet-Adresse

Wenn die Datei auf einen Webspace, eine Dropbox-Freigabe oder einen
internen Server gelegt wird, kannst du sie einfach per Link aufrufen.
Dasselbe Verhalten: Daten werden lokal im Browser gespeichert, nichts
verlässt dein Gerät.

### Weg C: Als App auf dem Mac oder Windows-Rechner

Wenn du wirklich ein eigenes App-Icon möchtest (z. B. `.app` auf Mac oder
`.exe` auf Windows), kann die App in einem zweiten Schritt mit einem
Werkzeug namens **Tauri** oder **Electron** verpackt werden. Das ist
aufwändiger und braucht einen Rechner für jede Platform zum Bauen.
Für den Alltag reicht aber Weg A völlig aus — der Browser ist bereits die
„App".

---

## Datenschutz und Sicherheit

- **Alle Daten bleiben auf deinem Rechner.** Die App ruft keinen Server.
- **Kein Benutzerkonto, kein Login.** Die App erkennt dich nicht — sie
  spei­chert einfach im Browser.
- **Keine Cloud.** Wenn du die App auf einem anderen Rechner öffnest,
  siehst du dort einen leeren Plan. Übertragung von Plänen zwischen
  Geräten geht aktuell nur über den CSV-Export (oben rechts).
- **Krankheits­status** (besondere Kategorie nach Art. 9 DSGVO) wird nur
  als Status `krank` gespeichert, ohne Grund. Für Exporte werden nur
  Kürzel verwendet.

---

## Für die KI / Entwickler:innen: Projekt­aufbau

### Voraussetzungen

- Node.js 18 oder neuer
- npm (kommt mit Node)

### Entwicklungs­modus starten

```bash
npm install
npm run dev
```

Öffnet http://localhost:5173/ mit Hot-Reload.

### Builds

- **Normaler Web-Build** (für Webserver, mehrere Dateien):

  ```bash
  npm run build
  ```

  Ausgabe: `dist/index.html` + `dist/assets/...`

- **Single-File-Build** (eine Datei, doppelklickbar):

  ```bash
  npm run build:single
  ```

  Ausgabe: `dist-single/index.html` (ca. 250 KB, komplett eigenständig).
  Diese Datei ist das, was an die Nutzerin weitergegeben werden soll.
  Umbenennen auf `dienstplan.html` empfohlen.

### Projekt­struktur

```
schichtplan/
├── index.html              # Einstiegspunkt (Vite)
├── package.json            # Dependencies + Scripts
├── vite.config.js          # Build-Konfiguration (Standard + Single-File)
├── tailwind.config.js      # Tailwind-Konfiguration
├── postcss.config.js
└── src/
    ├── main.jsx            # React-Einstieg, mountet <Schichtplan />
    ├── index.css           # Tailwind-Direktiven
    ├── storage-shim.js     # window.storage → localStorage-Fallback
    └── Schichtplan.jsx     # Die eigentliche Anwendung (~2.500 Zeilen)
```

### Wichtige Architektur­entscheidungen

- **Ein-Datei-App-Logik:** `src/Schichtplan.jsx` ist identisch zur Version,
  die als Claude-Artifact läuft — IDs, Storage-Keys, Konstanten sind
  unverändert. Dadurch bleibt der Code zwischen Artifact-Umgebung und
  Standalone-App portierbar.
- **`window.storage`-Shim:** Die Artifact-Umgebung auf claude.ai liefert
  eine asynchrone Key-Value-API unter `window.storage`. Außerhalb (also im
  Browser lokal) ist die nicht vorhanden. `src/storage-shim.js` installiert
  einen Fallback auf `localStorage` — **nur wenn `window.storage` noch nicht
  existiert**. So funktioniert derselbe Code in beiden Umgebungen ohne
  Änderung.
- **Storage-Keys** bleiben unverändert: `schichtplan:kw21:v11` (Plan),
  `schichtplan:verlauf` (Audit-Log). Gespeicherte Pläne aus dem Artifact
  sind mit der Standalone-Version kompatibel (sofern die Daten per Export
  übertragen werden).
- **Single-File-Build** via `vite-plugin-singlefile`: bündelt JS + CSS
  inline in eine HTML. Nur Google-Fonts werden von extern geladen; offline
  fällt der Browser auf System-Fonts zurück.

### Nächste geplante Features

Siehe Kap. 12 des Handover-Dokuments und die offenen PRs:

- Freitag/Samstag-Integration (Ruhezeit Fr → Mo)
- Fairness-Counter im Vertretungs-Assistent
- ICS-/PDF-Export
- Sono/EKG als eigene Ressourcen
- Standalone `.app`/`.exe` via Tauri

---

## Lizenz

Internes Praxis-Werkzeug. Nicht zur Weitergabe außerhalb der Praxis
bestimmt.
