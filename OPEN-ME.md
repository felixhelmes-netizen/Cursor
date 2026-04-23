# 📱 Dienstplan — direkt im Browser öffnen

## ⚡ Sofort-Link (72 Stunden gültig)

**Öffne diesen Link auf deinem iPhone/iPad in Safari:**

👉 **<https://litter.catbox.moe/h7vkcz.html>** 👈

- Funktioniert sofort, ohne Anmeldung, ohne GitHub-Konto.
- Hochgeladen am 23.04.2026 um 21:03 UTC (enthält das neue
  citypraxis-angelehnte Design — Limetten-Grün, Teal-Akzente,
  Lilex-Schrift).
- **Verfällt nach 72 Stunden** (Dienst löscht Dateien automatisch).
- Wenn der Link abgelaufen ist, sag mir einfach Bescheid — ich lade
  sofort eine neue Version hoch.

### Auf dem iPhone als App-Icon speichern

1. Link **in Safari** öffnen (nicht Chrome, nicht in der Cursor-App).
2. Warte, bis der Plan angezeigt wird.
3. Tippe unten auf den Teilen-Knopf (Quadrat mit Pfeil nach oben).
4. Scrolle zu **„Zum Home-Bildschirm"** und tippe drauf.
5. Name eingeben („Dienstplan") → oben rechts **„Hinzufügen"**.

Ab jetzt hast du ein Icon auf dem Home-Bildschirm, das die App direkt
im Vollbild startet. Deine Änderungen werden im iPhone gespeichert und
bleiben erhalten — **auch wenn der 72-Stunden-Link abläuft**, solange
du die App nicht vom Home-Bildschirm löschst.

---

## 🔐 Warum gehen die GitHub-Links aus den vorherigen PRs nicht?

Das Repo `felixhelmes-netizen/Cursor` ist **privat**. CDN-Dienste wie
`raw.githack.com`, `jsdelivr` oder `raw.githubusercontent.com`
verweigern den Zugriff auf Dateien aus privaten Repos — deshalb haben
die Links HTTP 404/403 zurückgegeben. Das ist **keine Fehlkonfiguration
deinerseits**, sondern eine absichtliche Schutzmaßnahme der Dienste.

---

## ✅ Dauerhafte Lösung: Eine eigene URL

Es gibt zwei Wege, damit du eine **dauerhafte**, nicht ablaufende Adresse
bekommst. Wähle **einen** davon:

### Variante A: Repo öffentlich machen (1 Klick, 30 Sekunden)

> Empfohlen, wenn die Praxis-Daten **nicht** im Code liegen (sie liegen
> auch nicht — Pläne werden nur im Browser gespeichert, nie im Repo).

1. Auf GitHub: **Settings → General → scroll nach unten zu „Danger Zone"**
2. Klick **„Change repository visibility"** → „Make public"
3. Bestätige mit dem Repo-Namen.
4. Danach funktionieren sofort diese Links (ohne weitere Einrichtung):

   - <https://raw.githack.com/felixhelmes-netizen/Cursor/main/release/dienstplan.html>
   - <https://cdn.jsdelivr.net/gh/felixhelmes-netizen/Cursor@main/release/dienstplan.html>

### Variante B: GitHub Pages aktivieren (funktioniert auch für privates Repo, falls du einen bezahlten Plan hast)

> Funktioniert mit privatem Repo nur bei **GitHub Pro / Team /
> Enterprise**. Beim kostenlosen Plan geht Pages nur für öffentliche
> Repos.

1. Auf GitHub: **Settings → Pages**
2. Unter „Source" → **GitHub Actions** wählen
3. Der Workflow `.github/workflows/deploy-pages.yml` baut die App
   automatisch und veröffentlicht sie unter:
   - <https://felixhelmes-netizen.github.io/Cursor/>

### Variante C: Ich lade dir alle 3 Tage einen neuen Sofort-Link hoch

Die einfachste Lösung, wenn du am Repo nichts ändern willst. Sag mir
jedes Mal Bescheid, wenn der Link abgelaufen ist — ich lege binnen
weniger Sekunden einen neuen an.

---

## 🎨 Neues Design (Stand: dieser PR)

Die App-Optik ist an das Erscheinungsbild von
[www.citypraxis.de](https://www.citypraxis.de) angelehnt:

- **Primärfarbe** Limetten-Grün `#a9d600` (für Buttons, aktive Tabs,
  Sektionsmarker).
- **Akzentfarbe** Teal `#3bafbf` (für die „Ohne Zimmer"-Zone,
  HBR/HBA/VSS/ST-Labels und HB-Tag-Markierungen).
- **Schriftart** Lilex — dieselbe Schrift wie auf citypraxis.de.
- **Neutrale Graustufen** auf das kühlere Blaugrau `#333c4e` / `#fbfbfb`
  umgestellt (an die Site angepasst).
- **App-Icon** neu im Praxis-Branding.

Semantische Amber-Töne bleiben erhalten (Validierungs-Warnungen,
Diskrepanz-Panels, mittlere Stufe im Vertretungsassistenten) — weil
„Amber" dort eine inhaltliche Bedeutung hat. Das Branding betrifft nur
die neutralen UI-Elemente.

---

## 📥 Offline-Alternative: Einmal herunterladen und im Browser öffnen

1. Öffne den Sofort-Link oben **in Safari auf dem Mac** (nicht auf dem
   iPhone — iOS versteckt das Dateisystem).
2. Menü „Datei" → „Sichern unter …" → Format **„Quellcode"** wählen
3. Speichere die Datei z. B. auf dem Schreibtisch als `dienstplan.html`.
4. Doppelklick auf die Datei → läuft offline im Browser.

Auf dem iPhone/iPad funktioniert das Ganze nur über die Home-Bildschirm-
App (oben beschrieben), weil iOS keinen Dateisystem-Zugriff aus Safari
erlaubt.
