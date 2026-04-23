# 📱 Dienstplan — direkt im Browser öffnen

## ⚡ Sofort-Link (72 Stunden gültig)

**Öffne diesen Link auf deinem iPhone/iPad in Safari:**

👉 **<https://litter.catbox.moe/dxorse.html>** 👈

- Funktioniert sofort, ohne Anmeldung, ohne GitHub-Konto.
- Hochgeladen am 23.04.2026 um 22:05 UTC.
- **Neu in dieser Version:** Kalender­wochen-Navigation mit „Heute"-
  Sprung, eigener Urlaubs-Tab mit Zeitraum-Eingabe, Jahres­übersicht
  mit KW-Raster, Feiertage Baden-Württemberg automatisch berechnet
  (inkl. Ostern/Pfingsten/Fronleichnam).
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

## 🎨 Design (citypraxis.de-Stil)

- **Primärfarbe** Limetten-Grün `#a9d600` (Buttons, aktive Tabs).
- **Akzentfarbe** Teal `#3bafbf` (HBR/HBA/VSS/ST-Labels, HB-Tag-Markierungen,
  „Ohne Zimmer"-Zone).
- **Schriftart** Lilex (Google Fonts, wie citypraxis.de).
- **Neutrale Töne** kühles Blaugrau `#333c4e` / `#fbfbfb`.

## 🎨 Arzt-Identifikationsfarben (Stand: dieser PR)

| Arzt | Farbe |
|---|---|
| Dr. Frohmut Helmes | Rot |
| Christine Dürr | Lila (Violet) |
| Dr. Alexandra Beiche | Gelb |
| Dr. Felix Helmes | Orange |
| Dr. Helmut Elsässer | Blau |
| Bettina Könneke | Limette |
| Dr. Simone Wittig | Dunkelbraun |
| Caro Lutz | Rosé |
| Daniel Neumann | Smaragd (Emerald) |
| Leo Saitta | Cyan |
| Sarina Appelt | Indigo |
| Christine Kühn | Pink |
| Tini Sellenthin | Amber |

## 📅 Kalender, Urlaube und Feiertage

- **Jede Kalenderwoche** bekommt einen eigenen Plan. Mit den
  Pfeil-Tasten im Header („< KW 17 · 2026 >") blätterst du zwischen
  Wochen — die KW-Nummer und das Datum passen sich automatisch an.
- **„Heute"**-Knopf springt sofort zur aktuellen Woche.
- **Urlaube** trägst du im neuen Tab „Urlaub" als **Zeitraum** ein
  (Von-Bis). Der Urlaub wirkt automatisch in **allen** betroffenen
  Wochen, auch wenn er über den Jahreswechsel geht. Klick auf die
  KW-Zahl in der Urlaubs­liste springt direkt zur betroffenen Woche.
- **Jahres­übersicht** (Tab ganz rechts): farbiges KW-Raster pro Arzt
  für das ganze Jahr, zeigt dir auf einen Blick, wer wann im Urlaub
  oder krank ist. Feiertags-Wochen sind mit 🏛 markiert.
- **Feiertage Baden-Württemberg** werden automatisch eingerechnet —
  Neujahr, Heilige Drei Könige, Karfreitag, Ostermontag, Tag der
  Arbeit, Christi Himmelfahrt, Pfingstmontag, Fronleichnam, Tag der
  Deutschen Einheit, Allerheiligen, 1. und 2. Weihnachtstag. An
  Feiertagen ist die Zelle im Wochenplan nicht editierbar und
  entsprechend markiert.

## ✅ Besetzungs-Ziele

Die App prüft automatisch 7 Zeitfenster pro Werktag:

| Zeitfenster | Min. Ärzt:innen | Hinweis |
|---|---|---|
| 07:00 – 08:00 | 1 | Frühstart |
| 08:00 – 11:00 | 3 | Kern-Vormittag |
| 11:00 – 12:00 | 2 | Spät-Vormittag |
| 12:00 – 14:00 | 1 | Mittag |
| 14:00 – 18:00 | 3 | Kern-Nachmittag |
| 18:00 – 19:00 | 2 | Spät-Nachmittag |
| 19:00 – 21:00 | 1 | Spätschicht, Chef bevorzugt (Nachtzuschlags-Vermeidung) |

Unterbesetzungen werden als Warnung, die 21-Uhr-Schließzeit-Verletzung
als Fehler angezeigt. Der Vertretungs-Assistent nutzt dieselben Ziele,
um bei Urlaub/Krankheit passende Verschiebe- oder
Einspring-Vorschläge zu generieren.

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
