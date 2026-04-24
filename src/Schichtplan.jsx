import { useState, useEffect, useMemo, useRef } from 'react';
import { AlertCircle, CheckCircle2, Calendar, Users, Download, Upload, Edit3, X, Plus, Trash2, Home, Grid3x3, Wand2, Lightbulb, Clock, Info, ChevronLeft, ChevronRight, CalendarDays, Umbrella, Printer, Save, HardDrive } from 'lucide-react';

// ============================================================
// STAMMDATEN
// ============================================================

const AERZTE = [
  { id: 'frohmut',    name: 'Dr. Frohmut Helmes',    kurz: 'FrHe', rolle: 'chef',      prozent: 100, pausenpflicht: false, zimmer: ['Zimmer 1','Zimmer 2'] },
  { id: 'duerr',      name: 'Christine Dürr',         kurz: 'ChDü', rolle: 'chef',      prozent: 100, pausenpflicht: false, zimmer: ['Zimmer 1','Zimmer 2'] },
  { id: 'beiche',     name: 'Dr. Alexandra Beiche',   kurz: 'AlBe', rolle: 'chef',      prozent: 100, pausenpflicht: false, zimmer: ['Zimmer 1','Zimmer 2'] },
  { id: 'felix',      name: 'Dr. Felix Helmes',       kurz: 'FeHe', rolle: 'chef',      prozent: 100, pausenpflicht: false, zimmer: ['Zimmer 3','Zimmer 1','Zimmer 2','Zimmer 4','Zimmer 5'] },
  { id: 'elsaesser',  name: 'Dr. Helmut Elsässer',    kurz: 'HeEl', rolle: 'chef',      prozent: 100, pausenpflicht: false, zimmer: ['Zimmer 4'] },
  { id: 'koenneke',   name: 'Bettina Könneke',        kurz: 'BeKö', rolle: 'chef',      prozent: 100, pausenpflicht: false, zimmer: ['Zimmer 5'] },
  { id: 'wittig',     name: 'Dr. Simone Wittig',      kurz: 'SiWi', rolle: 'facharzt',  prozent: 50,  pausenpflicht: true },
  { id: 'caro',       name: 'Caro Lutz',              kurz: 'CaLu', rolle: 'assistent', prozent: 100, pausenpflicht: true },
  { id: 'daniel',     name: 'Daniel Neumann',         kurz: 'DaNe', rolle: 'assistent', prozent: 100, pausenpflicht: true },
  { id: 'leo',        name: 'Leo Saitta',             kurz: 'LeSa', rolle: 'assistent', prozent: 100, pausenpflicht: true },
  { id: 'sarina',     name: 'Sarina Appelt',          kurz: 'SaAp', rolle: 'assistent', prozent: 75,  pausenpflicht: true },
  { id: 'christineK', name: 'Christine Kühn',         kurz: 'ChKü', rolle: 'assistent', prozent: 50,  pausenpflicht: true },
  { id: 'tini',       name: 'Tini Sellenthin',        kurz: 'ChSe', rolle: 'assistent', prozent: 50,  pausenpflicht: true },
];

const ZIMMER = ['Zimmer 1', 'Zimmer 2', 'Zimmer 3', 'Zimmer 4', 'Zimmer 5', 'Eckzimmer', 'Langes Zimmer'];

// Arzt-Identifikationsfarben (Wunsch: Frohmut rot, Dürr lila, Beiche gelb,
// Felix orange, Elsässer blau, Könneke limette, Wittig dunkelbraun).
// Die restlichen Ärzt:innen bekommen freie, gut unterscheidbare Farben.
const ARZT_FARBEN = {
  frohmut:    { bg: 'bg-red-200',      border: 'border-red-500',      text: 'text-red-950',      dot: 'bg-red-500' },
  duerr:      { bg: 'bg-violet-200',   border: 'border-violet-500',   text: 'text-violet-950',   dot: 'bg-violet-500' },
  beiche:     { bg: 'bg-yellow-200',   border: 'border-yellow-500',   text: 'text-yellow-950',   dot: 'bg-yellow-500' },
  felix:      { bg: 'bg-orange-200',   border: 'border-orange-500',   text: 'text-orange-950',   dot: 'bg-orange-500' },
  elsaesser:  { bg: 'bg-blue-200',     border: 'border-blue-500',     text: 'text-blue-950',     dot: 'bg-blue-500' },
  koenneke:   { bg: 'bg-lime-200',     border: 'border-lime-500',     text: 'text-lime-950',     dot: 'bg-lime-500' },
  wittig:     { bg: 'bg-brown-200',    border: 'border-brown-500',    text: 'text-brown-900',    dot: 'bg-brown-500' },
  caro:       { bg: 'bg-rose-200',     border: 'border-rose-500',     text: 'text-rose-950',     dot: 'bg-rose-500' },
  daniel:     { bg: 'bg-emerald-200',  border: 'border-emerald-500',  text: 'text-emerald-950',  dot: 'bg-emerald-500' },
  leo:        { bg: 'bg-cyan-200',     border: 'border-cyan-500',     text: 'text-cyan-950',     dot: 'bg-cyan-500' },
  sarina:     { bg: 'bg-indigo-200',   border: 'border-indigo-500',   text: 'text-indigo-950',   dot: 'bg-indigo-500' },
  christineK: { bg: 'bg-pink-200',     border: 'border-pink-500',     text: 'text-pink-950',     dot: 'bg-pink-500' },
  tini:       { bg: 'bg-amber-200',    border: 'border-amber-500',    text: 'text-amber-950',    dot: 'bg-amber-500' },
};

const WOCHENTAGE = [
  { id: 'mo', label: 'Montag',     offset: 0 },
  { id: 'di', label: 'Dienstag',   offset: 1 },
  { id: 'mi', label: 'Mittwoch',   offset: 2 },
  { id: 'do', label: 'Donnerstag', offset: 3 },
];

const KEIN_ZIMMER_LABELS = ['HBR', 'HBA', 'VSS'];

// ============================================================
// KALENDER / ISO-WOCHE / FEIERTAGE BADEN-WÜRTTEMBERG
// ============================================================

// Zweistellig formatieren
const pad2 = (n) => String(n).padStart(2, '0');

// YYYY-MM-DD aus einem Date-Objekt (lokal, nicht UTC — wir arbeiten mit Kalender­tagen)
const toISODate = (d) => `${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;

// Robustes Parsen von YYYY-MM-DD zu Date (lokal, Mitternacht)
function parseISODate(s) {
  if (!s) return null;
  const [y, m, d] = s.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

// ISO-Wochennummer und -Jahr zu einem Date (ISO 8601: Woche 1 enthält den 4. Januar,
// Woche beginnt am Montag).
function isoWochenInfo(d) {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = date.getUTCDay() || 7;               // 1 (Mo) .. 7 (So)
  date.setUTCDate(date.getUTCDate() + 4 - day);    // verschiebe auf den Donnerstag der Woche
  const jahr = date.getUTCFullYear();
  const yearStart = new Date(Date.UTC(jahr, 0, 1));
  const woche = Math.ceil((((date - yearStart) / 86400000) + 1) / 7);
  return { jahr, woche };
}

// Formatierter Schlüssel wie "2026-W18"
const wochenSchluessel = (jahr, woche) => `${jahr}-W${pad2(woche)}`;

// Montag einer ISO-Woche als Date
function montagDerWoche(jahr, woche) {
  // 4. Januar liegt immer in ISO-Woche 1
  const viertJan = new Date(jahr, 0, 4);
  const tagOffset = ((viertJan.getDay() + 6) % 7); // Mo=0, So=6
  const montagDerErstenWoche = new Date(viertJan);
  montagDerErstenWoche.setDate(viertJan.getDate() - tagOffset);
  const res = new Date(montagDerErstenWoche);
  res.setDate(montagDerErstenWoche.getDate() + (woche - 1) * 7);
  return res;
}

// Wie viele ISO-Wochen hat ein Jahr (52 oder 53)
function wochenInJahr(jahr) {
  // Ein Jahr hat 53 ISO-Wochen, wenn der 1.1. oder 31.12. ein Donnerstag ist (bzw. Schaltjahre)
  const p = new Date(jahr, 0, 1).getDay();
  const isSchaltjahr = (jahr % 4 === 0 && jahr % 100 !== 0) || (jahr % 400 === 0);
  if (p === 4 || (isSchaltjahr && p === 3)) return 53;
  return 52;
}

// Nächste / vorherige ISO-Woche
function wocheNavigieren(jahr, woche, delta) {
  let j = jahr, w = woche + delta;
  while (w < 1) { j--; w += wochenInJahr(j); }
  while (w > wochenInJahr(j)) { w -= wochenInJahr(j); j++; }
  return { jahr: j, woche: w };
}

// Spencers Oster-Algorithmus (gregorianisch) — liefert Ostersonntag als Date
function osterDatum(jahr) {
  const a = jahr % 19;
  const b = Math.floor(jahr / 100);
  const c = jahr % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19*a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2*e + 2*i - h - k) % 7;
  const m = Math.floor((a + 11*h + 22*l) / 451);
  const monat = Math.floor((h + l - 7*m + 114) / 31);        // 3=März, 4=April
  const tag = ((h + l - 7*m + 114) % 31) + 1;
  return new Date(jahr, monat - 1, tag);
}

// Datum um n Tage verschieben
function addTage(d, n) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

// Alle gesetzlichen Feiertage Baden-Württemberg für ein Jahr als Map {YYYY-MM-DD: 'Feiertag-Name'}
function feiertageBW(jahr) {
  const f = {};
  const set = (d, name) => { f[toISODate(d)] = name; };
  const ostern = osterDatum(jahr);

  set(new Date(jahr, 0, 1),  'Neujahr');
  set(new Date(jahr, 0, 6),  'Heilige Drei Könige');        // BW spezifisch
  set(addTage(ostern, -2),   'Karfreitag');
  set(ostern,                'Ostersonntag');
  set(addTage(ostern, 1),    'Ostermontag');
  set(new Date(jahr, 4, 1),  'Tag der Arbeit');
  set(addTage(ostern, 39),   'Christi Himmelfahrt');
  set(addTage(ostern, 49),   'Pfingstsonntag');
  set(addTage(ostern, 50),   'Pfingstmontag');
  set(addTage(ostern, 60),   'Fronleichnam');                // BW spezifisch
  set(new Date(jahr, 9, 3),  'Tag der Deutschen Einheit');
  set(new Date(jahr, 10, 1), 'Allerheiligen');               // BW spezifisch
  set(new Date(jahr, 11, 25),'1. Weihnachtstag');
  set(new Date(jahr, 11, 26),'2. Weihnachtstag');
  return f;
}

// Daten aller Werktage (Mo–Do) einer gegebenen Woche inklusive Feiertag-Info
function wochenTageMitDatum(jahr, woche) {
  const mo = montagDerWoche(jahr, woche);
  const feiertage = feiertageBW(mo.getFullYear());
  // Feiertage des nachfolgenden Jahres kommen in Grenzfällen dazu (z. B. KW 52/53)
  if (mo.getFullYear() !== jahr) Object.assign(feiertage, feiertageBW(jahr));
  const nachJahr = addTage(mo, 3).getFullYear();
  if (nachJahr !== mo.getFullYear()) Object.assign(feiertage, feiertageBW(nachJahr));

  return WOCHENTAGE.map(t => {
    const d = addTage(mo, t.offset);
    const iso = toISODate(d);
    const kurzDatum = `${pad2(d.getDate())}.${pad2(d.getMonth()+1)}.`;
    const vollDatum = `${pad2(d.getDate())}.${pad2(d.getMonth()+1)}.${d.getFullYear()}`;
    return {
      ...t,
      datum: kurzDatum,
      vollDatum,
      iso,
      feiertag: feiertage[iso] || null,
    };
  });
}

// Aktive Urlaubs-/Krankheits-Einträge für einen konkreten Tag
function urlaubeAnTag(urlaube, arztId, isoDatum) {
  if (!isoDatum) return null;
  for (const u of (urlaube || [])) {
    if (u.arztId !== arztId) continue;
    if (isoDatum >= u.vonISO && isoDatum <= u.bisISO) return u;
  }
  return null;
}

const CHEF_STANDARD = {
  frohmut:   { mo: [{s:'07:00',e:'12:30'}], di: [{s:'15:00',e:'21:00'}], mi: [{s:'13:00',e:'18:00'}], do: [{s:'07:00',e:'09:00'}] },
  duerr:     { mo: [{s:'15:00',e:'21:00'}], di: [{s:'07:30',e:'10:30'}], mi: [{s:'08:00',e:'12:00'}], do: [{s:'08:00',e:'12:00'}] },
  beiche:    { mo: [{s:'13:00',e:'19:00'}], di: [{s:'07:00',e:'13:00'}], mi: [{s:'07:00',e:'11:00'}], do: [{s:'15:00',e:'21:00'}] },
  felix:     { mo: [{s:'14:00',e:'20:00'}], di: [{s:'11:00',e:'15:00'}], mi: [{s:'07:00',e:'13:00'}], do: [{s:'12:00',e:'18:00'}] },
  elsaesser: { mo: [{s:'13:00',e:'18:00'}], di: [{s:'15:00',e:'20:00'}], mi: [{s:'07:00',e:'12:00'}], do: [{s:'08:00',e:'11:00'}] },
  koenneke:  { mo: [{s:'07:00',e:'11:00'}], di: [{s:'07:00',e:'11:00'}], mi: [{s:'16:00',e:'21:00'}], do: [{s:'07:00',e:'12:00'}] },
};

// Normalbetrieb ab Mai — Anwesenheitszeiten pro Assi/FÄ.
// Format: { tag: { von, bis, flex?: true } } oder null für frei.
// Die Blöcke (inkl. 60 min Pause bei > 6h) werden automatisch aus diesen Zeiten erzeugt.
const ASSIS_NORMAL = {
  daniel:     { mo: { von:'07:00', bis:'15:30' },               di: { von:'08:00', bis:'16:30', flex:true }, mi: { von:'09:30', bis:'18:00' },               do: { von:'11:30', bis:'20:00' } },
  leo:        { mo: { von:'08:00', bis:'16:30', flex:true },    di: { von:'09:30', bis:'18:00' },             mi: { von:'08:00', bis:'16:30' },               do: { von:'10:30', bis:'19:00' } },
  caro:       { mo: { von:'09:30', bis:'18:00' },               di: { von:'10:30', bis:'19:00' },             mi: { von:'08:00', bis:'16:30', flex:true },    do: { von:'07:00', bis:'15:30' } },
  sarina:     { mo: { von:'09:00', bis:'19:00' },               di: { von:'07:00', bis:'14:30' },             mi: null,                                        do: { von:'08:00', bis:'14:00', flex:true } },
  christineK: { mo: null,                                        di: { von:'07:00', bis:'12:00' },             mi: { von:'10:00', bis:'18:00', flex:true },    do: null },
  tini:       { mo: { von:'07:00', bis:'14:00', flex:true },    di: { von:'07:00', bis:'10:00' },             mi: { von:'15:00', bis:'19:00' },               do: { von:'16:00', bis:'19:00' } },
  wittig:     { mo: { von:'07:00', bis:'11:00' },               di: { von:'13:00', bis:'17:00' },             mi: { von:'15:00', bis:'20:00' },               do: { von:'07:00', bis:'11:00' } },
};

// HB-Puffer (Krankheits-Puffer): letzte 2h des Tages, ein fester Assi pro Werktag.
// Standard-Status 'sprechstunde' = regulärer Sprechstundenblock im Zimmer.
// Bei Ausfall wird er auf 'aktiv' umgeschaltet und übernimmt Vertretung (HB statt Sprechstunde).
const PUFFER_DIENSTE = {
  mo: { arztId: 'daniel', dauerMin: 120 },
  di: { arztId: 'leo',    dauerMin: 120 },
  mi: { arztId: 'daniel', dauerMin: 120 },
  do: { arztId: 'caro',   dauerMin: 120 },
};

// VSS-Puffer: fix 12-14 Uhr, anderer Assi als HB-Puffer, nicht Flex-Tag-Träger.
// Standard-Status 'sprechstunde' = regulärer Sprechstundenblock im Zimmer (Flex-Arzt kümmert sich um VSS).
// Bei Flex-Arzt-Ausfall wird er auf 'aktiv' umgeschaltet und macht VSS (ohne Zimmer).
const VSS_PUFFER = {
  mo: { arztId: 'caro' },
  di: { arztId: 'caro' },
  mi: { arztId: 'leo' },
  do: { arztId: 'leo' },
};

const VSSP_START = '12:00';
const VSSP_ENDE  = '14:00';

// ============================================================
// HILFSFUNKTIONEN
// ============================================================

const zeitZuMin = (t) => { if (!t) return 0; const [h,m] = t.split(':').map(Number); return h*60 + (m||0); };
const minZuZeit = (m) => `${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
const blockMinuten = (b) => Math.max(0, zeitZuMin(b.e) - zeitZuMin(b.s));

const blockBrauchtZimmer = (b) => {
  if (b.label && KEIN_ZIMMER_LABELS.includes(b.label)) return false;
  // HB-Puffer: nur ohne Zimmer wenn aktiv (= Vertretung läuft, HB statt Sprechstunde)
  if (b.puffer && b.pufferStatus === 'aktiv') return false;
  // VSS-Puffer: nur ohne Zimmer wenn aktiv (= VSS läuft statt Sprechstunde)
  if (b.vssp && b.vsspStatus === 'aktiv') return false;
  // Default: beide Puffer-Arten laufen als Sprechstunde im Zimmer
  return true;
};

function arbeitsMinuten(eintrag) {
  if (!eintrag || eintrag.status !== 'arbeit' || !eintrag.blocks?.length) return 0;
  return eintrag.blocks.reduce((sum, b) => sum + blockMinuten(b), 0);
}

function spannweite(eintrag) {
  if (!eintrag || eintrag.status !== 'arbeit' || !eintrag.blocks?.length) return null;
  const s = Math.min(...eintrag.blocks.map(b => zeitZuMin(b.s)));
  const e = Math.max(...eintrag.blocks.map(b => zeitZuMin(b.e)));
  return { start: s, ende: e };
}

// Gaps zwischen Blöcken (sortiert)
function pausenLuecken(eintrag) {
  if (!eintrag || eintrag.status !== 'arbeit' || !eintrag.blocks?.length) return [];
  const sorted = [...eintrag.blocks].sort((a,b) => zeitZuMin(a.s) - zeitZuMin(b.s));
  const luecken = [];
  for (let i = 1; i < sorted.length; i++) {
    const s = zeitZuMin(sorted[i-1].e);
    const e = zeitZuMin(sorted[i].s);
    if (e > s) luecken.push({ s, e, min: e - s });
  }
  return luecken;
}

function pausenSumme(eintrag) {
  return pausenLuecken(eintrag).reduce((sum, l) => sum + l.min, 0);
}

function sollStundenMoDo(arzt) {
  // Vollzeit-Referenz Mo–Do = 30h (ergibt sich aus Stammdaten Ab-Mai-Plan).
  // Freitag (5h Sprechstunde + HB) und Samstag separat.
  return Math.round(30 * arzt.prozent / 100);
}

// ============================================================
// VALIDIERUNG
// ============================================================

function validateEintrag(eintrag, arzt) {
  const warnungen = [];
  if (!eintrag || eintrag.status !== 'arbeit') return warnungen;

  const arbeit = arbeitsMinuten(eintrag);
  if (arbeit > 10 * 60) {
    warnungen.push({
      level: 'fehler',
      text: `Arbeitszeit ${(arbeit/60).toFixed(1)}h > 10h (ArbZG §3)`,
      loesung: 'Blöcke kürzen oder auf mehrere Tage verteilen.'
    });
  }

  // Flex-Tage: Pause wird von Assi selbst gestaltet, keine Validierung
  if (eintrag.flex) return warnungen;

  if (arzt.pausenpflicht) {
    for (const b of eintrag.blocks) {
      if (blockMinuten(b) > 6 * 60) {
        warnungen.push({
          level: 'fehler',
          text: `Block ${b.s}–${b.e} ist ${(blockMinuten(b)/60).toFixed(1)}h ohne Pause (ArbZG §4)`,
          loesung: `Block bei ca. ${minZuZeit(zeitZuMin(b.s) + 4*60)} teilen und 60 min Pause einfügen.`
        });
      }
    }

    const pausen = pausenSumme(eintrag);
    if (arbeit > 6 * 60) {
      if (pausen < 60) {
        warnungen.push({
          level: 'fehler',
          text: `Arbeit ${(arbeit/60).toFixed(2)}h, Pause nur ${pausen} min (Soll: genau 60 min)`,
          loesung: `Zwischen zwei Blöcken eine Lücke von ${60 - pausen} min ergänzen.`
        });
      } else if (pausen > 60) {
        warnungen.push({
          level: 'fehler',
          text: `Arbeit ${(arbeit/60).toFixed(2)}h, Pause ${pausen} min (Soll: genau 60 min, ${pausen - 60} min zu lang)`,
          loesung: 'Blöcke näher zusammenrücken, bis Lücke genau 60 min beträgt.'
        });
      }
    } else if (pausen > 0 && pausen !== 60) {
      warnungen.push({
        level: 'fehler',
        text: `Arbeit ${(arbeit/60).toFixed(2)}h mit ${pausen} min Unterbrechung — bei Mehrblock-Tagen muss die Pause genau 60 min betragen.`,
        loesung: pausen < 60
          ? `Lücke um ${60 - pausen} min verlängern (auf genau 60 min) oder die Blöcke ohne Lücke zusammenlegen.`
          : `Lücke um ${pausen - 60} min verkürzen (auf genau 60 min) oder — falls die Arbeit unter 6h liegt — Blöcke ohne Lücke zusammenlegen.`
      });
    }
  }

  return warnungen;
}

function validateWoche(plan, aerzte) {
  const alle = [];
  for (const arzt of aerzte) {
    let wochenMin = 0;
    let flexTage = 0;
    for (const tag of WOCHENTAGE) {
      const e = plan[arzt.id]?.[tag.id];
      if (!e) continue;
      if (e.status === 'arbeit') {
        wochenMin += arbeitsMinuten(e);
        const w = validateEintrag(e, arzt);
        w.forEach(x => alle.push({ arztId: arzt.id, tag: tag.id, ...x }));
      }
      if (e.flex) flexTage++;
    }
    if (arzt.rolle !== 'chef') {
      const soll = sollStundenMoDo(arzt);
      const ist = wochenMin / 60;
      if (Math.abs(ist - soll) > 2) {
        alle.push({
          arztId: arzt.id,
          level: 'warnung',
          text: `Mo–Do: ${ist.toFixed(1)}h / Soll ${soll}h (Δ ${(ist-soll>=0?'+':'')}${(ist-soll).toFixed(1)}h)`,
          loesung: ist < soll
            ? `Zusätzliche ${(soll-ist).toFixed(1)}h Sprechstunde einplanen (z. B. längere Tagesblöcke).`
            : `Arbeitszeit um ${(ist-soll).toFixed(1)}h reduzieren oder auf Freitag/Samstag verschieben.`
        });
      }
      if (flexTage === 0) alle.push({ arztId: arzt.id, level: 'warnung', text: 'Kein Flex-Tag (HB) in dieser Woche', loesung: 'Einen Werktag als HB-Tag markieren.' });
      if (flexTage > 1)  alle.push({ arztId: arzt.id, level: 'warnung', text: `${flexTage} Flex-Tage (Soll: genau 1)`, loesung: `An ${flexTage - 1} Tag(en) den HB-Haken entfernen.` });
    }
  }

  for (const tag of WOCHENTAGE) {
    // === CHEF-ABDECKUNG ===
    const chefBloecke = [];
    for (const a of aerzte.filter(x => x.rolle === 'chef')) {
      const e = plan[a.id]?.[tag.id];
      if (e?.status === 'arbeit') e.blocks.forEach(b => chefBloecke.push({ s: zeitZuMin(b.s), e: zeitZuMin(b.e), arzt: a }));
    }
    chefBloecke.sort((a,b) => a.s - b.s);
    const chefMerged = [];
    for (const b of chefBloecke) {
      if (chefMerged.length && b.s <= chefMerged[chefMerged.length-1].e) {
        chefMerged[chefMerged.length-1].e = Math.max(chefMerged[chefMerged.length-1].e, b.e);
      } else chefMerged.push({ s: b.s, e: b.e });
    }
    let zeiger = 7*60;
    for (const b of chefMerged) {
      if (b.s > zeiger) {
        const luecke = b.s - zeiger;
        const abends = zeiger >= 17*60;
        const limit = abends ? 180 : 120;
        if (luecke > limit) {
          alle.push({
            arztId: null, tag: tag.id, level: 'warnung',
            text: `${(luecke/60).toFixed(1)}h ohne Chef (${minZuZeit(zeiger)}–${minZuZeit(b.s)})`,
            loesung: 'Chef-Sprechstunde in diesem Zeitfenster erweitern oder neu anlegen.'
          });
        }
      }
      zeiger = Math.max(zeiger, b.e);
    }
    if (zeiger < 21*60) {
      const luecke = 21*60 - zeiger;
      if (luecke > 180) {
        alle.push({
          arztId: null, tag: tag.id, level: 'warnung',
          text: `${(luecke/60).toFixed(1)}h ohne Chef (${minZuZeit(zeiger)}–21:00)`,
          loesung: 'Abendsprechstunde eines Chefs verlängern.'
        });
      }
    }

    // === BESETZUNGS-ZIELE (aus BESETZUNGS_ZIELE-Tabelle) ===
    // Sammle alle "echten" Praxis-Anwesenheits-Blöcke (Flex-Tage und aktive HB-Puffer
    // zählen nicht als Praxis-Anwesenheit).
    const alleArzteBloecke = [];
    for (const a of aerzte) {
      const e = plan[a.id]?.[tag.id];
      if (e?.status !== 'arbeit') continue;
      if (a.rolle !== 'chef' && ASSIS_NORMAL[a.id]?.[tag.id]?.flex) continue;
      for (const b of (e.blocks || [])) {
        if (b.puffer && b.pufferStatus === 'aktiv') continue;
        alleArzteBloecke.push({ s: zeitZuMin(b.s), e: zeitZuMin(b.e), arzt: a });
      }
    }

    // Für jedes Ziel-Fenster: minimale gleichzeitige Arztanzahl prüfen
    // (in 30-Min-Raster, um einzelne Mini-Gaps zu erkennen).
    for (const ziel of BESETZUNGS_ZIELE) {
      const zs = zeitZuMin(ziel.start);
      const ze = zeitZuMin(ziel.ende);
      let minAnzahl = Infinity;
      let minSlotStart = zs;
      let chefInFensterVorhanden = false;
      const assisOhneChef = new Set();
      for (let m = zs; m < ze; m += 30) {
        const s = m, e = m + 30;
        const imSlot = alleArzteBloecke.filter(x => x.s < e && x.e > s);
        const ids = new Set(imSlot.map(x => x.arzt.id));
        if (ids.size < minAnzahl) { minAnzahl = ids.size; minSlotStart = s; }
        const chefImSlot = imSlot.some(x => x.arzt.rolle === 'chef');
        if (chefImSlot) chefInFensterVorhanden = true;
        if (!chefImSlot) imSlot.filter(x => x.arzt.rolle !== 'chef').forEach(x => assisOhneChef.add(x.arzt.kurz));
      }
      if (minAnzahl < ziel.ziel) {
        // 21-Uhr-Ziel ist Praxis-Policy (Öffnungszeit) → Fehler.
        // Alle anderen Unterbesetzungen → Warnung.
        const istSchliesszeit = ziel.ende === '21:00';
        alle.push({
          arztId: null, tag: tag.id,
          level: istSchliesszeit ? 'fehler' : 'warnung',
          text: `${ziel.start}–${ziel.ende} (${ziel.label}): nur ${minAnzahl}/${ziel.ziel} Ärzt:innen anwesend (Minimum ${minZuZeit(minSlotStart)})`,
          loesung: istSchliesszeit
            ? 'Chef-Spätschicht bis 21:00 ergänzen oder Assi-Dienst verlängern.'
            : 'Sprechstunde eines weiteren Arztes in dieses Zeitfenster ziehen (verschieben statt verlängern).'
        });
      }
      if (ziel.chefBevorzugt && !chefInFensterVorhanden && assisOhneChef.size > 0) {
        alle.push({
          arztId: null, tag: tag.id, level: 'warnung',
          text: `${ziel.start}–${ziel.ende} (${ziel.label}): kein Chef anwesend (nur ${[...assisOhneChef].join(', ')})`,
          loesung: 'Chef-Spätschicht vorziehen, um Nachtarbeitszuschlag beim Assistenten zu vermeiden. Zuschlagspflicht beginnt i. d. R. ab 20:00 (prüfen Sie den geltenden Tarif).'
        });
      }
    }
  }
  return alle;
}

// ============================================================
// VERTRETUNGS-ENGINE — Lückenanalyse & Vorschlagsgenerator
// ============================================================

// Ziel-Besetzung pro Zeitfenster (feiner als vorher, 7 Blöcke über den Tag).
// Diese Tabelle treibt zwei Dinge:
//   1. Den Vertretungs-Assistenten (erkennt Unterbesetzungs-Lücken und schlägt
//      Verschiebungen/Einspringen vor).
//   2. Die Wochenvalidierung (validateWoche) — jedes nicht erreichte Ziel wird
//      als Warnung angezeigt, ein verletztes 21-Uhr-Ziel zusätzlich als Fehler.
// Fenster mit chefBevorzugt=true lösen eine Chef-Präferenz aus (Nachtarbeits-
// zuschlags-Vermeidung ab i.d.R. 20 Uhr im MFA-Tarif).
const BESETZUNGS_ZIELE = [
  { start: '07:00', ende: '08:00', ziel: 1, label: 'Frühstart',    chefBevorzugt: false },
  { start: '08:00', ende: '11:00', ziel: 3, label: 'Kern-Vormittag', chefBevorzugt: false },
  { start: '11:00', ende: '12:00', ziel: 2, label: 'Spät-Vormittag', chefBevorzugt: false },
  { start: '12:00', ende: '14:00', ziel: 1, label: 'Mittag',       chefBevorzugt: false },
  { start: '14:00', ende: '18:00', ziel: 3, label: 'Kern-Nachmittag', chefBevorzugt: false },
  { start: '18:00', ende: '19:00', ziel: 2, label: 'Spät-Nachmittag', chefBevorzugt: false },
  { start: '19:00', ende: '21:00', ziel: 1, label: 'Spätschicht',  chefBevorzugt: true  },
];

// Arbeitet dieser Arzt im Slot [s,e)?
function arbeitetImSlot(eintrag, tagId, arzt, s, e) {
  if (eintrag?.status !== 'arbeit') return false;
  if (arzt.rolle !== 'chef' && ASSIS_NORMAL[arzt.id]?.[tagId]?.flex) return false;
  for (const b of (eintrag.blocks || [])) {
    if (b.puffer && b.pufferStatus === 'aktiv') continue; // HB-aktiv = draußen
    const bs = zeitZuMin(b.s), be = zeitZuMin(b.e);
    if (bs < e && be > s) return true;
  }
  return false;
}

// Besetzung pro 30-Min-Slot berechnen
function analysiereBesetzung(plan, tagId) {
  const slots = [];
  for (let m = 7*60; m < 21*60; m += 30) {
    const s = m, e = m + 30;
    let anzahl = 0, chefDa = false;
    const anwesende = [];
    for (const arzt of AERZTE) {
      const eintrag = plan[arzt.id]?.[tagId];
      if (arbeitetImSlot(eintrag, tagId, arzt, s, e)) {
        anzahl++;
        anwesende.push(arzt.id);
        if (arzt.rolle === 'chef') chefDa = true;
      }
    }
    let ziel = 0, zielLabel = null, chefBenoetigt = false;
    for (const z of BESETZUNGS_ZIELE) {
      const zs = zeitZuMin(z.start), ze = zeitZuMin(z.ende);
      if (s >= zs && e <= ze) { ziel = z.ziel; zielLabel = z.label; chefBenoetigt = !!z.chefBevorzugt; break; }
    }
    slots.push({ s, e, anzahl, chefDa, ziel, zielLabel, chefBenoetigt, anwesende });
  }
  return slots;
}

// Zusammenhängende Unterbesetzungs-Slots zu Lücken bündeln
function findeLuecken(slots) {
  const luecken = [];
  let akt = null;
  const close = () => { if (akt) { luecken.push(akt); akt = null; } };
  for (const slot of slots) {
    if (slot.ziel === 0) { close(); continue; }
    const unter = slot.anzahl < slot.ziel;
    const chefFehlt = slot.chefBenoetigt && !slot.chefDa;
    if (unter || chefFehlt) {
      if (!akt) {
        akt = { s: slot.s, e: slot.e, ziel: slot.ziel, zielLabel: slot.zielLabel,
                minAnzahl: slot.anzahl, chefFehlt, typ: (chefFehlt && !unter) ? 'chef' : 'anzahl' };
      } else {
        akt.e = slot.e;
        akt.minAnzahl = Math.min(akt.minAnzahl, slot.anzahl);
        akt.chefFehlt = akt.chefFehlt || chefFehlt;
      }
    } else close();
  }
  close();
  return luecken;
}

// 11h-Ruhezeit gegenüber Vor-/Folgetag prüfen
function ruhezeitOk(plan, arzt, tagId, neuerStart, neuerEnde) {
  const idx = WOCHENTAGE.findIndex(t => t.id === tagId);
  if (idx < 0) return true;
  if (idx > 0) {
    const eV = plan[arzt.id]?.[WOCHENTAGE[idx-1].id];
    if (eV?.status === 'arbeit' && eV.blocks?.length) {
      const maxEnde = Math.max(...eV.blocks.map(b => zeitZuMin(b.e)));
      if ((24*60 + neuerStart - maxEnde) < 11*60) return false;
    }
  }
  if (idx < WOCHENTAGE.length - 1) {
    const eF = plan[arzt.id]?.[WOCHENTAGE[idx+1].id];
    if (eF?.status === 'arbeit' && eF.blocks?.length) {
      const minStart = Math.min(...eF.blocks.map(b => zeitZuMin(b.s)));
      if ((24*60 + minStart - neuerEnde) < 11*60) return false;
    }
  }
  return true;
}

function wochenMinutenOhne(plan, arztId, ohneTag) {
  let sum = 0;
  for (const t of WOCHENTAGE) if (t.id !== ohneTag) sum += arbeitsMinuten(plan[arztId]?.[t.id]);
  return sum;
}

// Wie viele Minuten der Blöcke fallen in [luS, luE)?
function overlapMinutenInBlocks(blocks, luS, luE) {
  let sum = 0;
  for (const b of blocks) {
    if (b.puffer && b.pufferStatus === 'aktiv') continue; // HB-aktiv = nicht in Praxis
    const bs = zeitZuMin(b.s), be = zeitZuMin(b.e);
    sum += Math.max(0, Math.min(be, luE) - Math.max(bs, luS));
  }
  return sum;
}

// Schweregrad-Punkte für Brüche (je niedriger, desto eher akzeptabel)
const BRUCH_PUNKTE = { klein: 1, mittel: 2, gross: 3 };

// Verschiebung: alle Blöcke um delta verschieben, Gesamtarbeitszeit bleibt identisch.
// Liefert einen bewerteten Kandidaten oder null, wenn hart unmöglich.
function bewerteVerschiebung(plan, tagId, arzt, origBlocks, delta, luS, luE) {
  if (delta === 0) return null;
  const neueBlocks = origBlocks.map(b => ({
    ...b,
    s: minZuZeit(zeitZuMin(b.s) + delta),
    e: minZuZeit(zeitZuMin(b.e) + delta),
  }));
  // Öffnungszeiten 07:00–21:00 einhalten (hart)
  const neuStart = Math.min(...neueBlocks.map(b => zeitZuMin(b.s)));
  const neuEnde  = Math.max(...neueBlocks.map(b => zeitZuMin(b.e)));
  if (neuStart < 7*60 || neuEnde > 21*60) return null;

  // ArbZG-Fehler hart ausschließen (Pausenstruktur wandert mit; Probleme kommen meist durch Öffnungszeit-Überschreitung)
  const testEintrag = { status: 'arbeit', blocks: neueBlocks, flex: false };
  const warnungen = validateEintrag(testEintrag, arzt);
  if (warnungen.some(w => w.level === 'fehler')) return null;

  // Ruhezeit Vor-/Folgetag (hart, gesetzlich)
  if (!ruhezeitOk(plan, arzt, tagId, neuStart, neuEnde)) return null;

  // Gewinn gegenüber Originalplanung
  const origAbdeckung = overlapMinutenInBlocks(origBlocks, luS, luE);
  const neueAbdeckung = overlapMinutenInBlocks(neueBlocks, luS, luE);
  const gewinn = neueAbdeckung - origAbdeckung;
  if (gewinn <= 0) return null;

  // Brüche sammeln
  const brueche = [];
  const absDelta = Math.abs(delta);
  if (absDelta >= 180)      brueche.push({ id: 'delta', schwere: 'gross',  text: `Schicht um ${(absDelta/60).toFixed(1)}h verschoben` });
  else if (absDelta >= 120) brueche.push({ id: 'delta', schwere: 'mittel', text: `Schicht um ${(absDelta/60).toFixed(1)}h verschoben` });
  else if (absDelta >= 60)  brueche.push({ id: 'delta', schwere: 'klein',  text: `Schicht um ${absDelta} min verschoben` });
  // absDelta 30–59: minimale Verschiebung, kein Bruch

  const gesamtBedarf = luE - luS;
  const abdeckungAnteil = neueAbdeckung / gesamtBedarf;
  if (abdeckungAnteil < 0.5)       brueche.push({ id: 'abdeckung', schwere: 'mittel', text: `Lücke nur zu ${Math.round(abdeckungAnteil*100)}% abgedeckt` });
  else if (abdeckungAnteil < 1.0)  brueche.push({ id: 'abdeckung', schwere: 'klein',  text: `Lücke zu ${Math.round(abdeckungAnteil*100)}% abgedeckt (Rest bleibt offen)` });

  if (arzt.rolle !== 'chef' && luS >= 19*60) {
    brueche.push({ id: 'spaet-chef', schwere: 'mittel', text: 'Assi/FÄ in Spätschicht statt Chef (Nachtzuschlag-Risiko)' });
  }
  for (const w of warnungen.filter(w => w.level === 'warnung')) {
    brueche.push({ id: 'arbzg-warn', schwere: 'mittel', text: `ArbZG-Hinweis: ${w.text}` });
  }

  const bruchPunkte = brueche.reduce((s, b) => s + BRUCH_PUNKTE[b.schwere], 0);

  // Lesbare Verschiebungs-Beschreibung
  const richtung = delta > 0 ? 'später' : 'früher';
  const origStartStr = minZuZeit(Math.min(...origBlocks.map(b => zeitZuMin(b.s))));
  const origEndeStr  = minZuZeit(Math.max(...origBlocks.map(b => zeitZuMin(b.e))));
  const neuStartStr  = minZuZeit(neuStart);
  const neuEndeStr   = minZuZeit(neuEnde);
  const kommentar = `Dienst ${origStartStr}–${origEndeStr} → ${neuStartStr}–${neuEndeStr} (${absDelta} min ${richtung})`;

  return {
    id: `v-${tagId}-${arzt.id}-${delta}`,
    arztId: arzt.id, arzt, tagId, typ: 'verschieben',
    delta, originalBlocks: origBlocks, neueBlocks,
    lueckeS: luS, lueckeE: luE,
    lueckeAbdeckung: neueAbdeckung, lueckeGewinn: gewinn, lueckeVoll: abdeckungAnteil >= 1.0,
    brueche, bruchPunkte, stufe: bruchPunkte,
    flexAufgehoben: false,
    kommentar,
  };
}

// Einspringen: neuer Dienst an einem sonst freien Tag (Mehrarbeit).
function bewerteEinspringen(plan, tagId, arzt, luS, luE, istFlexTag) {
  const dauer = luE - luS;
  let neueBlocks;
  if (dauer > 6*60 && arzt.pausenpflicht) {
    const mitte = luS + Math.round((dauer - 60) / 2 / 30) * 30;
    neueBlocks = [
      { s: minZuZeit(luS), e: minZuZeit(mitte) },
      { s: minZuZeit(mitte + 60), e: minZuZeit(luE) },
    ];
  } else {
    neueBlocks = [{ s: minZuZeit(luS), e: minZuZeit(luE) }];
  }

  const testEintrag = { status: 'arbeit', blocks: neueBlocks, flex: false };
  const warnungen = validateEintrag(testEintrag, arzt);
  if (warnungen.some(w => w.level === 'fehler')) return null;
  if (!ruhezeitOk(plan, arzt, tagId, luS, luE)) return null;

  const brueche = [];
  if (istFlexTag) brueche.push({ id: 'flex-auf', schwere: 'mittel', text: 'Flex-Tag wird aufgehoben — Hausbesuche entfallen' });
  else            brueche.push({ id: 'einspringen', schwere: 'mittel', text: 'Einspringen an einem freien Tag (Mehrarbeit)' });

  if (arzt.rolle !== 'chef') {
    const sollWoche = sollStundenMoDo(arzt) * 60;
    const tagMin = neueBlocks.reduce((s,b) => s + blockMinuten(b), 0);
    const neuWoche = wochenMinutenOhne(plan, arzt.id, tagId) + tagMin;
    if (neuWoche > sollWoche + 2*60) {
      const ueber = neuWoche - sollWoche;
      const sch = ueber > 4*60 ? 'gross' : 'mittel';
      brueche.push({ id: 'teilzeit', schwere: sch, text: `Teilzeit-Soll überschritten: +${(ueber/60).toFixed(1)} h/Woche` });
    }
  }

  if (arzt.rolle !== 'chef' && luS >= 19*60) {
    brueche.push({ id: 'spaet-chef', schwere: 'mittel', text: 'Assi/FÄ in Spätschicht statt Chef (Nachtzuschlag-Risiko)' });
  }

  for (const w of warnungen.filter(w => w.level === 'warnung')) {
    brueche.push({ id: 'arbzg-warn', schwere: 'mittel', text: `ArbZG-Hinweis: ${w.text}` });
  }

  const bruchPunkte = brueche.reduce((s, b) => s + BRUCH_PUNKTE[b.schwere], 0);
  const kommentar = `Einspringen ${minZuZeit(luS)}–${minZuZeit(luE)} (${(dauer/60).toFixed(1)} h Mehrarbeit)`;

  return {
    id: `e-${tagId}-${arzt.id}-${luS}-${luE}`,
    arztId: arzt.id, arzt, tagId, typ: 'einspringen',
    delta: 0, originalBlocks: [], neueBlocks,
    lueckeS: luS, lueckeE: luE,
    lueckeAbdeckung: dauer, lueckeGewinn: dauer, lueckeVoll: true,
    brueche, bruchPunkte, stufe: bruchPunkte,
    flexAufgehoben: istFlexTag,
    kommentar,
  };
}

// Alle Kandidaten für einen Arzt (Verschiebungen + ggf. Einspringen)
function generiereKandidatenFuerArzt(plan, tagId, arzt, luS, luE, abwesende) {
  if (abwesende.some(a => a.id === arzt.id)) return [];
  const eintrag = plan[arzt.id]?.[tagId];
  if (eintrag?.status === 'urlaub' || eintrag?.status === 'krank') return [];

  const istFlexTag = arzt.rolle !== 'chef' && ASSIS_NORMAL[arzt.id]?.[tagId]?.flex;
  const kandidaten = [];

  if (eintrag?.status === 'arbeit' && eintrag.blocks?.length && !istFlexTag) {
    const orig = [...eintrag.blocks].sort((a,b) => zeitZuMin(a.s) - zeitZuMin(b.s));
    const origStart = Math.min(...orig.map(b => zeitZuMin(b.s)));
    const origEnde  = Math.max(...orig.map(b => zeitZuMin(b.e)));
    // Bereits voll im Lücken-Zeitraum? Dann kann dieser Arzt nichts neu beitragen.
    if (overlapMinutenInBlocks(orig, luS, luE) >= (luE - luS)) return [];

    // Delta-Kandidaten: grobes Raster + gezielte Treffer
    const deltaSet = new Set();
    for (let d = -180; d <= 180; d += 30) if (d !== 0) deltaSet.add(d);
    // Gezielt: Start an Lücke ausrichten
    deltaSet.add(luS - origStart);
    deltaSet.add(luE - origEnde);
    // Mittel-Shift, damit Lücke mittig abgedeckt
    deltaSet.add(Math.round(((luS + luE)/2 - (origStart + origEnde)/2) / 30) * 30);

    for (const d of deltaSet) {
      if (d === 0) continue;
      const k = bewerteVerschiebung(plan, tagId, arzt, orig, d, luS, luE);
      if (k) kandidaten.push(k);
    }
  }

  // Einspringen: Tag war frei oder Arzt war Flex-Tag
  if (!eintrag || eintrag.status === 'frei' || istFlexTag) {
    const k = bewerteEinspringen(plan, tagId, arzt, luS, luE, istFlexTag);
    if (k) kandidaten.push(k);
  }

  return kandidaten;
}

// Pro Arzt bester Kandidat je Stufen-Klasse. So sieht der Nutzer pro Arzt max. 1 Eintrag
// pro Bruch-Punkte-Bucket — nicht 20 ähnliche Verschiebungen.
function reduziereProArzt(kandidaten) {
  const best = new Map(); // key: arztId|stufe → bester Kandidat
  for (const k of kandidaten) {
    const key = `${k.arztId}|${k.stufe}`;
    const ex = best.get(key);
    if (!ex
        || k.lueckeGewinn > ex.lueckeGewinn
        || (k.lueckeGewinn === ex.lueckeGewinn && Math.abs(k.delta) < Math.abs(ex.delta))) {
      best.set(key, k);
    }
  }
  // Zusätzlich: Wenn Arzt auf Stufe X einen 100%-Abdecker hat, ist Stufe Y > X mit
  // schlechterer Abdeckung überflüssig. Also filtern.
  const perArzt = new Map();
  for (const k of best.values()) {
    if (!perArzt.has(k.arztId)) perArzt.set(k.arztId, []);
    perArzt.get(k.arztId).push(k);
  }
  const finale = [];
  for (const liste of perArzt.values()) {
    liste.sort((a,b) => a.stufe - b.stufe);
    let bisherBesteAbdeckung = 0;
    for (const k of liste) {
      if (k.lueckeGewinn > bisherBesteAbdeckung) {
        finale.push(k);
        bisherBesteAbdeckung = k.lueckeGewinn;
      }
    }
  }
  return finale;
}

function generiereVertretungsVorschlaege(plan, tagId) {
  const abwesende = AERZTE.filter(a => {
    const e = plan[a.id]?.[tagId];
    return e?.status === 'urlaub' || e?.status === 'krank';
  });
  const slots = analysiereBesetzung(plan, tagId);
  const luecken = findeLuecken(slots);
  return luecken.map(luecke => {
    const alle = [];
    for (const arzt of AERZTE) {
      alle.push(...generiereKandidatenFuerArzt(plan, tagId, arzt, luecke.s, luecke.e, abwesende));
    }
    const reduziert = reduziereProArzt(alle);
    // Sortierung: Chef-für-Spätschicht-Bonus bei luecke.chefFehlt
    reduziert.sort((a, b) => {
      if (a.stufe !== b.stufe) return a.stufe - b.stufe;
      // Gleiche Stufe: Chef vor Assi bei Spätschicht
      if (luecke.s >= 19*60) {
        const aChef = a.arzt.rolle === 'chef' ? 0 : 1;
        const bChef = b.arzt.rolle === 'chef' ? 0 : 1;
        if (aChef !== bChef) return aChef - bChef;
      }
      // Volle Abdeckung vor Teilabdeckung
      if (a.lueckeVoll !== b.lueckeVoll) return a.lueckeVoll ? -1 : 1;
      // Weniger Delta ist besser
      return Math.abs(a.delta) - Math.abs(b.delta);
    });
    return { luecke, vorschlaege: reduziert };
  });
}

// ============================================================
// ZIMMERZUWEISUNG
// ============================================================

function autoZuweisen(planIn, tagId) {
  const plan = JSON.parse(JSON.stringify(planIn));
  const belegung = {};
  for (const zim of ZIMMER) belegung[zim] = [];

  // Alle Blöcke zurücksetzen (Auto-Zuweisung ist ein Neuwurf)
  for (const arzt of AERZTE) {
    const e = plan[arzt.id]?.[tagId];
    if (e?.status === 'arbeit' && e.blocks) {
      e.blocks = e.blocks.map(b => { const nb = { ...b }; delete nb.zimmer; return nb; });
    }
  }

  // Ärzte sammeln und sortieren
  const arbeitende = [];
  for (const arzt of AERZTE) {
    const e = plan[arzt.id]?.[tagId];
    if (e?.status !== 'arbeit' || !e.blocks?.length) continue;
    // Nur Blöcke, die ein Zimmer brauchen
    const brauchtZimmer = e.blocks.filter(blockBrauchtZimmer);
    if (brauchtZimmer.length === 0) continue;
    const minStart = Math.min(...brauchtZimmer.map(b => zeitZuMin(b.s)));
    arbeitende.push({ arzt, eintrag: e, brauchtZimmer, minStart });
  }
  arbeitende.sort((a, b) => {
    // Chefs zuerst
    const ra = a.arzt.rolle === 'chef' ? 0 : 1;
    const rb = b.arzt.rolle === 'chef' ? 0 : 1;
    if (ra !== rb) return ra - rb;
    // Unter gleicher Rolle: wenige Alternativen zuerst (Elsässer/Könneke vor Felix etc.)
    const la = a.arzt.zimmer?.length || 99;
    const lb = b.arzt.zimmer?.length || 99;
    if (la !== lb) return la - lb;
    return a.minStart - b.minStart;
  });

  const konfliktfrei = (zim, s, e, arztId) => {
    for (const bel of belegung[zim]) {
      if (s < bel.e && e > bel.s) return false;
      if (bel.arztId !== arztId) {
        if (s >= bel.e && s - bel.e < 30) return false;
        if (e <= bel.s && bel.s - e < 30) return false;
      }
    }
    return true;
  };

  for (const { arzt, brauchtZimmer } of arbeitende) {
    const praef = arzt.zimmer || [];
    const andere = ZIMMER.filter(z => !praef.includes(z));
    const kandidaten = [...praef, ...andere];
    const istAssi = arzt.rolle !== 'chef';
    const hatMehrereBloecke = brauchtZimmer.length >= 2;

    // Für Chefs oder Assis mit nur 1 Block: alles in ein Zimmer
    if (!istAssi || !hatMehrereBloecke) {
      let gewaehlt = null;
      for (const kand of kandidaten) {
        const passt = brauchtZimmer.every(b => konfliktfrei(kand, zeitZuMin(b.s), zeitZuMin(b.e), arzt.id));
        if (passt) { gewaehlt = kand; break; }
      }
      if (gewaehlt) {
        for (const b of brauchtZimmer) {
          b.zimmer = gewaehlt;
          belegung[gewaehlt].push({ arztId: arzt.id, s: zeitZuMin(b.s), e: zeitZuMin(b.e) });
        }
        continue;
      }
    }

    // Für Assis mit ≥ 2 Blöcken: bewusst 2 verschiedene Zimmer verwenden (min. 1 Wechsel/Tag).
    // Versuche: ersten Teil in Zimmer A, zweiten in Zimmer B
    if (istAssi && hatMehrereBloecke) {
      const sortiert = [...brauchtZimmer].map((b, idx) => ({ b, idx, s: zeitZuMin(b.s), e: zeitZuMin(b.e) }))
        .sort((a, c) => a.s - c.s);
      // Teile in zwei Gruppen (vor/nach Pausenmitte)
      const mittelpunkt = Math.floor(sortiert.length / 2);
      const gruppe1 = sortiert.slice(0, Math.max(1, mittelpunkt));
      const gruppe2 = sortiert.slice(Math.max(1, mittelpunkt));

      // Finde Zimmer für Gruppe 1
      let zimmer1 = null;
      for (const kand of kandidaten) {
        if (gruppe1.every(x => konfliktfrei(kand, x.s, x.e, arzt.id))) { zimmer1 = kand; break; }
      }
      // Finde anderes Zimmer für Gruppe 2 (nicht zimmer1)
      let zimmer2 = null;
      for (const kand of kandidaten) {
        if (kand === zimmer1) continue;
        if (gruppe2.every(x => konfliktfrei(kand, x.s, x.e, arzt.id))) { zimmer2 = kand; break; }
      }

      if (zimmer1 && zimmer2) {
        for (const x of gruppe1) {
          x.b.zimmer = zimmer1;
          belegung[zimmer1].push({ arztId: arzt.id, s: x.s, e: x.e });
        }
        for (const x of gruppe2) {
          x.b.zimmer = zimmer2;
          belegung[zimmer2].push({ arztId: arzt.id, s: x.s, e: x.e });
        }
        continue;
      }
      // Fallback: wenn zwei Zimmer nicht möglich, versuche ein gemeinsames
      if (zimmer1 && !zimmer2) {
        // Alle Blöcke in zimmer1, falls das klappt
        const allesInZimmer1 = brauchtZimmer.every(b => konfliktfrei(zimmer1, zeitZuMin(b.s), zeitZuMin(b.e), arzt.id));
        if (allesInZimmer1) {
          for (const b of brauchtZimmer) {
            b.zimmer = zimmer1;
            belegung[zimmer1].push({ arztId: arzt.id, s: zeitZuMin(b.s), e: zeitZuMin(b.e) });
          }
          continue;
        }
      }
    }

    // Finaler Fallback: Block-für-Block mit Präferenz auf bereits genutzte Zimmer
    for (const b of brauchtZimmer) {
      const s = zeitZuMin(b.s), e = zeitZuMin(b.e);
      const schonGenutzt = [...new Set(brauchtZimmer.filter(x => x.zimmer).map(x => x.zimmer))];
      const reihenfolge = [
        ...schonGenutzt,
        ...praef.filter(z => !schonGenutzt.includes(z)),
        ...ZIMMER.filter(z => !schonGenutzt.includes(z) && !praef.includes(z)),
      ];
      for (const kand of reihenfolge) {
        if (konfliktfrei(kand, s, e, arzt.id)) {
          b.zimmer = kand;
          belegung[kand].push({ arztId: arzt.id, s, e });
          break;
        }
      }
    }
  }

  return plan;
}

function zimmerProbleme(plan, tagId) {
  const probleme = [];
  const perZimmer = {};
  for (const zim of ZIMMER) perZimmer[zim] = [];
  for (const arzt of AERZTE) {
    const e = plan[arzt.id]?.[tagId];
    if (e?.status !== 'arbeit') continue;
    for (const b of (e.blocks || [])) {
      if (!blockBrauchtZimmer(b)) continue;
      if (b.zimmer && ZIMMER.includes(b.zimmer)) {
        perZimmer[b.zimmer].push({ arztId: arzt.id, s: zeitZuMin(b.s), e: zeitZuMin(b.e) });
      }
    }
  }
  for (const [zim, blocks] of Object.entries(perZimmer)) {
    blocks.sort((a,b) => a.s - b.s);
    for (let i = 0; i < blocks.length; i++) {
      for (let j = i+1; j < blocks.length; j++) {
        const a = blocks[i], b = blocks[j];
        if (a.s < b.e && a.e > b.s && a.arztId !== b.arztId) {
          probleme.push({
            level: 'fehler',
            text: `${zim}: Überlappung ${minZuZeit(a.s)}–${minZuZeit(a.e)} (${AERZTE.find(x=>x.id===a.arztId)?.kurz}) / ${minZuZeit(b.s)}–${minZuZeit(b.e)} (${AERZTE.find(x=>x.id===b.arztId)?.kurz})`
          });
        }
      }
      if (i > 0) {
        const prev = blocks[i-1], cur = blocks[i];
        if (prev.arztId !== cur.arztId) {
          const lucke = cur.s - prev.e;
          if (lucke < 30 && lucke >= 0) {
            probleme.push({
              level: 'warnung',
              text: `${zim}: nur ${lucke} min Wechselzeit zwischen ${AERZTE.find(x=>x.id===prev.arztId)?.kurz} und ${AERZTE.find(x=>x.id===cur.arztId)?.kurz} um ${minZuZeit(cur.s)}`
            });
          }
        }
      }
    }
  }

  // Regel: Assis sollen pro Tag GENAU EINEN Zimmerwechsel haben (also 2 Zimmer total, wenn ≥ 2 Blöcke).
  // Mehr als 1 Wechsel = Fehler, 0 Wechsel bei ≥ 2 Blöcken = Warnung.
  for (const arzt of AERZTE.filter(a => a.rolle !== 'chef')) {
    const e = plan[arzt.id]?.[tagId];
    if (e?.status !== 'arbeit') continue;
    const zimmerBloecke = (e.blocks || []).filter(b => b.zimmer && blockBrauchtZimmer(b));
    if (zimmerBloecke.length < 2) continue;
    const unterschiedliche = new Set(zimmerBloecke.map(b => b.zimmer));
    if (unterschiedliche.size === 1) {
      probleme.push({
        level: 'warnung',
        text: `${arzt.kurz}: ganztägig in ${zimmerBloecke[0].zimmer} — Soll: genau 1 Zimmerwechsel pro Tag`
      });
    } else if (unterschiedliche.size > 2) {
      probleme.push({
        level: 'fehler',
        text: `${arzt.kurz}: ${unterschiedliche.size} verschiedene Zimmer (${[...unterschiedliche].join(', ')}) — Soll: max. 2 Zimmer / 1 Wechsel pro Tag`
      });
    }
  }

  return probleme;
}

// Alternativen für unzugeordnete Blöcke mit Konfliktbeschreibung
function diskrepanzAnalyse(plan, tagId) {
  const problemBloecke = [];

  for (const arzt of AERZTE) {
    const e = plan[arzt.id]?.[tagId];
    if (e?.status !== 'arbeit') continue;
    for (const b of (e.blocks || [])) {
      if (!blockBrauchtZimmer(b)) continue;
      if (b.zimmer) continue;

      const s = zeitZuMin(b.s), e2 = zeitZuMin(b.e);
      const alternativen = [];

      for (const zim of ZIMMER) {
        const konflikte = [];
        for (const andere of AERZTE) {
          if (andere.id === arzt.id) continue;
          const ae = plan[andere.id]?.[tagId];
          if (ae?.status !== 'arbeit') continue;
          for (const ab of (ae.blocks || [])) {
            if (ab.zimmer !== zim) continue;
            const as = zeitZuMin(ab.s), aee = zeitZuMin(ab.e);
            if (s < aee && e2 > as) {
              konflikte.push({ typ: 'ueberlapp', arzt: andere, text: `überlappt ${minZuZeit(as)}–${minZuZeit(aee)} mit ${andere.kurz}` });
            } else if (s >= aee && s - aee < 30) {
              konflikte.push({ typ: 'wechsel', arzt: andere, text: `nur ${s - aee} min nach ${andere.kurz} (Ende ${minZuZeit(aee)})` });
            } else if (e2 <= as && as - e2 < 30) {
              konflikte.push({ typ: 'wechsel', arzt: andere, text: `nur ${as - e2} min vor ${andere.kurz} (Start ${minZuZeit(as)})` });
            }
          }
        }
        const praef = arzt.zimmer?.includes(zim);
        alternativen.push({ zimmer: zim, konflikte, praef });
      }

      alternativen.sort((a, b) => {
        if (a.konflikte.length !== b.konflikte.length) return a.konflikte.length - b.konflikte.length;
        if (a.praef !== b.praef) return a.praef ? -1 : 1;
        return 0;
      });

      problemBloecke.push({ arzt, block: b, alternativen: alternativen.slice(0, 4) });
    }
  }

  return problemBloecke;
}

// ============================================================
// INITIALPLAN
// ============================================================

function eintragAusChef(arztId, tagId) {
  const def = CHEF_STANDARD[arztId]?.[tagId];
  if (!def) return { status: 'frei', blocks: [], flex: false };
  return { status: 'arbeit', blocks: def.map(b => ({ s: b.s, e: b.e })), flex: false };
}

// Baut einen Eintrag aus Anwesenheit {von, bis, flex?}.
// Bei > 6h Anwesenheit wird automatisch eine 1h Pause eingefügt,
// so dass Netto-Arbeit = Anwesenheit - 60 min beträgt.
// Wenn flex=true, wird der Block nicht geteilt und das Label 'HBR' (gesamter Tag Hausbesuch/VSS) gesetzt.
// Wenn vssp=true, wird ein VSSP-Block 12-14 Uhr gesetzt, Pause liegt dann außerhalb 12-14.
function eintragAusNormal(arztId, tagId) {
  const def = ASSIS_NORMAL[arztId]?.[tagId];
  if (!def) return { status: 'frei', blocks: [], flex: false };

  const startMin = zeitZuMin(def.von);
  const endeMin = zeitZuMin(def.bis);
  const anwesenheit = endeMin - startMin;

  // Flex-Tag
  if (def.flex) {
    return {
      status: 'arbeit',
      flex: true,
      blocks: [{ s: def.von, e: def.bis, label: 'HBR' }],
    };
  }

  const vsspTraeger = VSS_PUFFER[tagId]?.arztId === arztId;
  const vsspStart = zeitZuMin(VSSP_START);
  const vsspEnde  = zeitZuMin(VSSP_ENDE);

  // VSSP-Träger: 12–14 ist VSSP, Pause muss außerhalb liegen
  if (vsspTraeger && startMin < vsspEnde && endeMin > vsspStart) {
    return buildVSSPEintrag(def, startMin, endeMin, anwesenheit);
  }

  // Krankheits-Puffer-Träger: letzte 2h sind Puffer-Block
  const puffer = PUFFER_DIENSTE[tagId];
  const istPufferTraeger = puffer?.arztId === arztId;

  // Normaler Aufbau: Pause bei > 6h, sonst ein Block
  if (anwesenheit <= 6 * 60) {
    const blocks = [{ s: def.von, e: def.bis }];
    if (istPufferTraeger) return applyKrankPuffer(blocks, puffer.dauerMin);
    return { status: 'arbeit', flex: false, blocks };
  }

  // > 6h: Pause in der Mitte, 30-min-Raster
  const pauseDauer = 60;
  const arbeitszeit = anwesenheit - pauseDauer;
  const ersterBlockMin = Math.round(arbeitszeit / 2 / 30) * 30;
  const pauseStart = startMin + ersterBlockMin;
  const pauseEnde  = pauseStart + pauseDauer;

  const blocks = [
    { s: minZuZeit(startMin), e: minZuZeit(pauseStart) },
    { s: minZuZeit(pauseEnde), e: minZuZeit(endeMin) },
  ];

  if (istPufferTraeger) return applyKrankPuffer(blocks, puffer.dauerMin);
  return { status: 'arbeit', flex: false, blocks };
}

// Hilfsfunktion: VSSP-Eintrag bauen — Pause so platzieren, dass sie nicht 12-14 Uhr überschneidet
function buildVSSPEintrag(def, startMin, endeMin, anwesenheit) {
  const vsspStart = zeitZuMin(VSSP_START);
  const vsspEnde  = zeitZuMin(VSSP_ENDE);
  const pauseDauer = 60;

  // Einfacher Fall: ≤ 6h Anwesenheit, Pause nicht nötig
  if (anwesenheit <= 6 * 60) {
    // VSSP-Block einfügen, Rest als Sprechstunde
    return buildBlocksMitVSSP(startMin, endeMin, vsspStart, vsspEnde, null);
  }

  // > 6h: Pause muss eingefügt werden, darf aber 12-14 nicht berühren.
  // Strategie: Pause nach 14:00 versuchen (nachmittags mittig), sonst vor 12:00.
  const nachVSSPArbeitMin = endeMin - vsspEnde;
  const vorVSSPArbeitMin = vsspStart - startMin;

  let pauseStart;
  // Präferenz: Pause im Nachmittag, ca. mittig zwischen VSSP-Ende und Arbeitsende
  // Aber mindestens 60 min Arbeit vor und 60 min Arbeit nach der Pause, wenn möglich
  if (nachVSSPArbeitMin >= pauseDauer + 60) {
    // Mittig im Nachmittag, 30-min-Raster
    const nettoNach = nachVSSPArbeitMin - pauseDauer;
    const vorPauseMin = Math.round(nettoNach / 2 / 30) * 30;
    pauseStart = vsspEnde + Math.max(30, vorPauseMin);
  } else if (vorVSSPArbeitMin >= pauseDauer + 60) {
    // Nicht genug nach VSSP, Pause vor VSSP
    const nettoVor = vorVSSPArbeitMin - pauseDauer;
    const vorPauseMin = Math.round(nettoVor / 2 / 30) * 30;
    pauseStart = startMin + Math.max(30, vorPauseMin);
  } else if (nachVSSPArbeitMin >= pauseDauer) {
    // Zur Not unmittelbar nach VSSP
    pauseStart = vsspEnde;
  } else {
    // Zur Not unmittelbar vor VSSP
    pauseStart = vsspStart - pauseDauer;
  }

  const pauseEnde = pauseStart + pauseDauer;
  return buildBlocksMitVSSP(startMin, endeMin, vsspStart, vsspEnde, { s: pauseStart, e: pauseEnde });
}

// Fügt Sprechstunden-Blöcke, VSSP-Block und optional eine Pause zusammen
function buildBlocksMitVSSP(startMin, endeMin, vsspStart, vsspEnde, pause) {
  // Alle Zeitpunkte sammeln und Blöcke dazwischen erzeugen
  const markierungen = [startMin, vsspStart, vsspEnde, endeMin];
  if (pause) { markierungen.push(pause.s, pause.e); }
  const uniq = [...new Set(markierungen)].sort((a,b) => a-b);

  const blocks = [];
  for (let i = 0; i < uniq.length - 1; i++) {
    const s = uniq[i], e = uniq[i+1];
    if (s < startMin || e > endeMin) continue; // außerhalb Anwesenheit
    // Ist das Intervall eine Pause?
    if (pause && s === pause.s && e === pause.e) continue; // Pause = Lücke
    // Ist das Intervall das VSSP-Fenster?
    if (s === vsspStart && e === vsspEnde) {
      blocks.push({ s: minZuZeit(s), e: minZuZeit(e), vssp: true, vsspStatus: 'sprechstunde' });
    } else if (s < e) {
      blocks.push({ s: minZuZeit(s), e: minZuZeit(e) });
    }
  }
  return { status: 'arbeit', flex: false, blocks };
}

// Hilfsfunktion: Krankheits-Puffer als letzte dauerMin eines Tages einrichten
function applyKrankPuffer(blocks, dauerMin) {
  const letzter = blocks[blocks.length - 1];
  const endeMin = zeitZuMin(letzter.e);
  const startMin = zeitZuMin(letzter.s);
  const letzterDauer = endeMin - startMin;

  if (letzterDauer <= dauerMin) {
    // Ganzer letzter Block wird Puffer
    blocks[blocks.length - 1] = { ...letzter, puffer: true, pufferStatus: 'sprechstunde' };
  } else {
    const schnitt = endeMin - dauerMin;
    blocks[blocks.length - 1] = { s: letzter.s, e: minZuZeit(schnitt) };
    blocks.push({ s: minZuZeit(schnitt), e: letzter.e, puffer: true, pufferStatus: 'sprechstunde' });
  }
  return { status: 'arbeit', flex: false, blocks };
}

function initialPlan() {
  const p = {};
  for (const arzt of AERZTE) {
    p[arzt.id] = {};
    for (const tag of WOCHENTAGE) {
      if (arzt.rolle === 'chef') p[arzt.id][tag.id] = eintragAusChef(arzt.id, tag.id);
      else p[arzt.id][tag.id] = eintragAusNormal(arzt.id, tag.id);
    }
  }
  return p;
}

// ============================================================
// KOMPONENTEN
// ============================================================

function ZelleInhalt({ eintrag }) {
  if (!eintrag || eintrag.status === 'frei') return <span className="text-stone-400 italic text-sm">frei</span>;
  if (eintrag.status === 'urlaub')   return <span className="text-orange-600 font-medium text-sm">Urlaub</span>;
  if (eintrag.status === 'krank')    return <span className="text-red-700 font-medium text-sm">krank</span>;
  if (eintrag.status === 'feiertag') return <span className="text-stone-400 italic text-sm">{eintrag.feiertag || 'Feiertag'}</span>;

  const sorted = [...(eintrag.blocks || [])].sort((a,b) => zeitZuMin(a.s) - zeitZuMin(b.s));
  const zeilen = [];
  if (eintrag.flex) zeilen.push(<div key="hb" className="text-accent-700 font-semibold text-xs tracking-wide mb-1">HB TAG</div>);

  for (let i = 0; i < sorted.length; i++) {
    const b = sorted[i];
    const istHbPuffer = b.puffer;
    const hbAktiv = istHbPuffer && b.pufferStatus === 'aktiv';
    const istVssPuffer = b.vssp;
    const vssAktiv = istVssPuffer && b.vsspStatus === 'aktiv';

    let klasse = 'text-stone-800';
    if (istHbPuffer) klasse = hbAktiv ? 'text-violet-800 font-medium' : 'text-stone-800';
    if (istVssPuffer) klasse = vssAktiv ? 'text-sky-800 font-medium' : 'text-stone-800';

    zeilen.push(
      <div key={`b${i}`} className={`text-sm tabular-nums leading-snug ${klasse}`}>
        {b.s}–{b.e}
        {istHbPuffer && (
          <span className={`ml-1 text-[10px] font-semibold tracking-wide px-1 rounded ${
            hbAktiv ? 'bg-violet-600 text-white' : 'bg-stone-200 text-stone-700'
          }`}>
            HB-Puffer{hbAktiv ? ' · aktiv' : ''}
          </span>
        )}
        {istVssPuffer && (
          <span className={`ml-1 text-[10px] font-semibold tracking-wide px-1 rounded ${
            vssAktiv ? 'bg-sky-600 text-white' : 'bg-stone-200 text-stone-700'
          }`}>
            VSS-Puffer{vssAktiv ? ' · aktiv' : ''}
          </span>
        )}
        {b.label && !istHbPuffer && !istVssPuffer && <span className="ml-1 text-stone-600 font-medium">{b.label}</span>}
        {b.zimmer && <span className="ml-1 text-stone-400 text-[11px]">· {b.zimmer}</span>}
      </div>
    );
    if (i < sorted.length - 1) {
      const lEnde = zeitZuMin(b.e);
      const rStart = zeitZuMin(sorted[i+1].s);
      if (rStart > lEnde) {
        const gap = rStart - lEnde;
        zeilen.push(
          <div key={`p${i}`} className="text-stone-500 text-xs italic">
            {minZuZeit(lEnde)}–{minZuZeit(rStart)} Pause <span className="text-stone-400">({gap} min)</span>
          </div>
        );
      }
    }
  }
  return <div className="space-y-0.5">{zeilen}</div>;
}

function EditorModal({ eintrag, arzt, tag, onSave, onClose }) {
  const [state, setState] = useState(() => {
    const base = eintrag || { status: 'frei', blocks: [], flex: false };
    return {
      status: base.status || 'frei',
      blocks: base.blocks ? base.blocks.map(b => ({ ...b })) : [],
      flex: !!base.flex,
    };
  });

  const addBlock = () => setState(s => ({ ...s, blocks: [...s.blocks, { s: '08:00', e: '12:00', label: '', zimmer: '' }] }));
  const updBlock = (i, patch) => setState(s => ({ ...s, blocks: s.blocks.map((b,idx) => idx===i ? {...b, ...patch} : b) }));
  const delBlock = (i) => setState(s => ({ ...s, blocks: s.blocks.filter((_,idx) => idx !== i) }));

  const arbeit = state.status === 'arbeit' ? state.blocks.reduce((sum, b) => sum + blockMinuten(b), 0) : 0;
  const pausen = state.status === 'arbeit' ? pausenSumme({ status: 'arbeit', blocks: state.blocks }) : 0;

  // Live-Hinweise
  const hinweise = [];
  if (state.status === 'arbeit' && arzt.pausenpflicht) {
    if (arbeit > 6*60) {
      if (pausen === 60) hinweise.push({ typ: 'ok', text: `Pause ${pausen} min bei ${(arbeit/60).toFixed(2)}h Arbeit — korrekt.` });
      else if (pausen < 60) hinweise.push({ typ: 'fehler', text: `Pause ${pausen} min — fehlen ${60 - pausen} min zur Pflicht-Stunde.` });
      else hinweise.push({ typ: 'fehler', text: `Pause ${pausen} min — ${pausen - 60} min zu lang. Exakt 60 min erforderlich.` });
    } else if (arbeit > 0 && pausen > 0 && pausen !== 60) {
      hinweise.push({ typ: 'fehler', text: `Pause ${pausen} min — bei Mehrblock-Tagen muss die Lücke genau 60 min betragen (oder 0 min, wenn die Blöcke direkt aneinander anschließen).` });
    } else if (arbeit > 0 && pausen === 60 && arbeit <= 6*60) {
      hinweise.push({ typ: 'ok', text: `Pause ${pausen} min — korrekt.` });
    }
  }

  const save = () => {
    const clean = { ...state };
    if (state.status !== 'arbeit') {
      clean.blocks = []; clean.flex = false;
    } else {
      clean.blocks = state.blocks.map(b => {
        const nb = { s: b.s, e: b.e };
        if (b.label) nb.label = b.label;
        if (b.zimmer) nb.zimmer = b.zimmer;
        if (b.puffer) { nb.puffer = true; nb.pufferStatus = b.pufferStatus || 'sprechstunde'; }
        if (b.vssp)   { nb.vssp = true;   nb.vsspStatus   = b.vsspStatus   || 'sprechstunde'; }
        return nb;
      });
    }
    onSave(clean);
  };

  return (
    <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-stone-50 rounded-lg shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="border-b border-stone-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="font-display text-xl font-semibold text-stone-900">{arzt.name}</h3>
            <p className="text-stone-500 text-sm">{tag.label}, {tag.datum} · {arzt.rolle === 'chef' ? 'Chef' : arzt.rolle === 'facharzt' ? 'Fachärztin' : 'Assistenz'} · {arzt.prozent}%</p>
          </div>
          <button onClick={onClose} className="text-stone-500 hover:text-stone-900"><X size={20}/></button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold tracking-wide text-stone-500 uppercase mb-2">Status</label>
            <div className="grid grid-cols-4 gap-2">
              {['arbeit','frei','urlaub','krank'].map(st => (
                <button key={st} onClick={() => setState(s => ({ ...s, status: st }))}
                  className={`px-3 py-2 rounded text-sm font-medium transition-colors ${
                    state.status === st ? 'bg-stone-900 text-stone-50' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}>
                  {st === 'arbeit' ? 'Arbeit' : st === 'frei' ? 'Frei' : st === 'urlaub' ? 'Urlaub' : 'Krank'}
                </button>
              ))}
            </div>
          </div>

          {state.status === 'arbeit' && (
            <>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold tracking-wide text-stone-500 uppercase">Zeitblöcke</label>
                  <div className="text-xs text-stone-600">
                    Arbeit: <span className="font-semibold tabular-nums">{(arbeit/60).toFixed(2)} h</span>
                    {pausen > 0 && <span className="ml-3 text-stone-500">Pause: <span className="tabular-nums">{pausen} min</span></span>}
                  </div>
                </div>
                <div className="space-y-2">
                  {state.blocks.length === 0 && <p className="text-sm text-stone-400 italic">Noch keine Blöcke.</p>}
                  {state.blocks.map((b, i) => {
                    const brauchtZim = blockBrauchtZimmer(b);
                    const istPuffer = !!b.puffer;
                    const istVssp = !!b.vssp;
                    return (
                      <div key={i} className={`rounded border p-2 space-y-2 ${
                        istPuffer ? 'bg-violet-50 border-violet-200'
                        : istVssp ? 'bg-sky-50 border-sky-200'
                        : 'bg-white border-stone-200'
                      }`}>
                        <div className="flex items-center gap-2">
                          <input type="time" value={b.s} onChange={e => updBlock(i, { s: e.target.value })}
                            className="px-2 py-1 border border-stone-300 rounded text-sm bg-white tabular-nums w-28"/>
                          <span className="text-stone-400">–</span>
                          <input type="time" value={b.e} onChange={e => updBlock(i, { e: e.target.value })}
                            className="px-2 py-1 border border-stone-300 rounded text-sm bg-white tabular-nums w-28"/>
                          <span className="text-xs text-stone-500 tabular-nums flex-1 text-right">{(blockMinuten(b)/60).toFixed(2)} h</span>
                          <button onClick={() => delBlock(i)} className="text-stone-400 hover:text-red-600"><Trash2 size={16}/></button>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          {!istVssp && (
                            <label className="flex items-center gap-1.5 text-xs text-stone-700 cursor-pointer">
                              <input type="checkbox" checked={istPuffer} onChange={e => {
                                const patch = { puffer: e.target.checked };
                                if (e.target.checked) {
                                  patch.pufferStatus = b.pufferStatus || 'sprechstunde';
                                  patch.label = '';
                                } else {
                                  patch.pufferStatus = undefined;
                                }
                                updBlock(i, patch);
                              }} className="w-3.5 h-3.5"/>
                              <span className="font-semibold text-violet-800">HB-Puffer</span>
                            </label>
                          )}
                          {!istPuffer && (
                            <label className="flex items-center gap-1.5 text-xs text-stone-700 cursor-pointer">
                              <input type="checkbox" checked={istVssp} onChange={e => {
                                const patch = { vssp: e.target.checked };
                                if (e.target.checked) {
                                  patch.vsspStatus = b.vsspStatus || 'sprechstunde';
                                  patch.label = '';
                                } else {
                                  patch.vsspStatus = undefined;
                                }
                                updBlock(i, patch);
                              }} className="w-3.5 h-3.5"/>
                              <span className="font-semibold text-sky-800">VSS-Puffer</span>
                            </label>
                          )}
                          {istPuffer && (
                            <div className="flex items-center gap-1">
                              {[
                                { k: 'sprechstunde', label: 'Sprechstunde' },
                                { k: 'aktiv',        label: 'HB aktiv' },
                              ].map(o => (
                                <button key={o.k} onClick={() => updBlock(i, { pufferStatus: o.k, zimmer: o.k === 'aktiv' ? '' : b.zimmer })}
                                  className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                                    b.pufferStatus === o.k
                                      ? (o.k === 'aktiv' ? 'bg-violet-600 text-white' : 'bg-stone-700 text-white')
                                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                                  }`}>
                                  {o.label}
                                </button>
                              ))}
                            </div>
                          )}
                          {istVssp && (
                            <div className="flex items-center gap-1">
                              {[
                                { k: 'sprechstunde', label: 'Sprechstunde' },
                                { k: 'aktiv',        label: 'VSS aktiv' },
                              ].map(o => (
                                <button key={o.k} onClick={() => updBlock(i, { vsspStatus: o.k, zimmer: o.k === 'aktiv' ? '' : b.zimmer })}
                                  className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                                    b.vsspStatus === o.k
                                      ? (o.k === 'aktiv' ? 'bg-sky-600 text-white' : 'bg-stone-700 text-white')
                                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                                  }`}>
                                  {o.label}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                        {!istPuffer && !istVssp && (
                          <div className="flex items-center gap-2">
                            <select value={b.label || ''} onChange={e => {
                              const neuesLabel = e.target.value;
                              const patch = { label: neuesLabel };
                              if (KEIN_ZIMMER_LABELS.includes(neuesLabel)) patch.zimmer = '';
                              updBlock(i, patch);
                            }}
                            className="px-2 py-1 border border-stone-300 rounded text-sm bg-white flex-1">
                              <option value="">— Sprechstunde (Praxis) —</option>
                              <option value="HBR">HBR · Hausbesuch Runde</option>
                              <option value="HBA">HBA · Hausbesuch Akut</option>
                              <option value="VSS">VSS · Videosprechstunde</option>
                              <option value="ST">ST · Spätsprechstunde</option>
                            </select>
                            <select value={b.zimmer || ''} onChange={e => updBlock(i, { zimmer: e.target.value })}
                              disabled={!brauchtZim}
                              className="px-2 py-1 border border-stone-300 rounded text-sm bg-white flex-1 disabled:bg-stone-100 disabled:text-stone-400">
                              <option value="">{brauchtZim ? '— Zimmer —' : 'kein Zimmer nötig'}</option>
                              {brauchtZim && ZIMMER.map(z => <option key={z} value={z}>{z}</option>)}
                            </select>
                          </div>
                        )}
                        {(istPuffer && b.pufferStatus === 'sprechstunde') && (
                          <select value={b.zimmer || ''} onChange={e => updBlock(i, { zimmer: e.target.value })}
                            className="px-2 py-1 border border-stone-300 rounded text-sm bg-white w-full">
                            <option value="">— Zimmer —</option>
                            {ZIMMER.map(z => <option key={z} value={z}>{z}</option>)}
                          </select>
                        )}
                        {(istVssp && b.vsspStatus === 'sprechstunde') && (
                          <select value={b.zimmer || ''} onChange={e => updBlock(i, { zimmer: e.target.value })}
                            className="px-2 py-1 border border-sky-300 rounded text-sm bg-white w-full">
                            <option value="">— Zimmer —</option>
                            {ZIMMER.map(z => <option key={z} value={z}>{z}</option>)}
                          </select>
                        )}
                      </div>
                    );
                  })}
                </div>
                <button onClick={addBlock} className="mt-2 text-sm text-brand-700 hover:text-brand-800 flex items-center gap-1 font-medium">
                  <Plus size={14}/> Block hinzufügen
                </button>
              </div>

              {hinweise.length > 0 && (
                <div className="space-y-1.5">
                  {hinweise.map((h, i) => (
                    <div key={i} className={`text-xs p-2 rounded flex items-start gap-2 ${
                      h.typ === 'ok' ? 'bg-emerald-50 text-emerald-800' :
                      h.typ === 'fehler' ? 'bg-red-50 text-red-800' : 'bg-amber-50 text-amber-800'
                    }`}>
                      {h.typ === 'ok' ? <CheckCircle2 size={14}/> : <AlertCircle size={14}/>}
                      <span>{h.text}</span>
                    </div>
                  ))}
                </div>
              )}

              {arzt.rolle !== 'chef' && (
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={state.flex} onChange={e => setState(s => ({ ...s, flex: e.target.checked }))}
                    className="w-4 h-4"/>
                  <span className="text-sm text-stone-800"><span className="text-accent-700 font-semibold">HB-Tag</span> (Flex-Tag)</span>
                </label>
              )}
            </>
          )}
        </div>

        <div className="border-t border-stone-200 px-6 py-4 flex justify-end gap-2 bg-stone-100/60">
          <button onClick={onClose} className="px-4 py-2 text-sm text-stone-600 hover:text-stone-900">Abbrechen</button>
          <button onClick={save} className="px-4 py-2 text-sm bg-stone-900 text-stone-50 rounded hover:bg-stone-800">Speichern</button>
        </div>
      </div>
    </div>
  );
}

function Kennzahl({ icon, label, wert, detail, akzent }) {
  const farbe = akzent === 'rot' ? 'text-red-700' : akzent === 'gruen' ? 'text-emerald-700' : 'text-stone-900';
  return (
    <div className="bg-stone-50 border border-stone-200 rounded-lg px-4 py-3">
      <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-stone-500 uppercase">{icon} {label}</div>
      <div className={`font-display text-2xl font-semibold mt-1 ${farbe}`}>{wert}</div>
      <div className="text-xs text-stone-500">{detail}</div>
    </div>
  );
}

function ZimmerGantt({ plan, tagId, onAuto, onEdit, onZuweisen }) {
  const pxProMin = 1.6;
  const startMin = 7 * 60;
  const endeMin = 21 * 60;
  const gesamtBreite = (endeMin - startMin) * pxProMin;

  const perZimmer = {};
  const externe = []; // HBR/HBA/VSS
  for (const zim of ZIMMER) perZimmer[zim] = [];
  for (const arzt of AERZTE) {
    const e = plan[arzt.id]?.[tagId];
    if (e?.status !== 'arbeit') continue;
    for (const b of (e.blocks || [])) {
      const item = { arzt, b, s: zeitZuMin(b.s), e: zeitZuMin(b.e) };
      if (!blockBrauchtZimmer(b)) {
        externe.push(item);
      } else if (b.zimmer && ZIMMER.includes(b.zimmer)) {
        perZimmer[b.zimmer].push(item);
      }
    }
  }

  const probleme = zimmerProbleme(plan, tagId);
  const diskrepanzen = diskrepanzAnalyse(plan, tagId);

  const rotMarker = {};
  for (const zim of ZIMMER) {
    const bl = [...perZimmer[zim]].sort((a,b) => a.s - b.s);
    rotMarker[zim] = [];
    for (let i = 1; i < bl.length; i++) {
      const prev = bl[i-1], cur = bl[i];
      if (prev.arzt.id !== cur.arzt.id) {
        const luecke = cur.s - prev.e;
        if (luecke < 30 && luecke >= 0) rotMarker[zim].push({ s: prev.e, e: cur.s });
        else if (luecke < 0) rotMarker[zim].push({ s: cur.s, e: prev.e, ueberlapp: true });
      }
    }
  }

  const stundenMarker = [];
  for (let h = 7; h <= 21; h++) stundenMarker.push({ h, x: (h*60 - startMin) * pxProMin });

  return (
    <div className="bg-stone-50 border border-stone-200 rounded-lg overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-stone-200">
        <div className="text-xs font-semibold tracking-widest text-stone-600 uppercase">
          Zimmerbelegung {WOCHENTAGE.find(t => t.id === tagId)?.label}
        </div>
        <button onClick={onAuto}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-500 text-stone-900 rounded text-xs font-semibold hover:bg-brand-600 shadow-sm">
          <Wand2 size={13}/> Neu zuweisen
        </button>
      </div>

      <div className="overflow-x-auto">
        <div style={{ minWidth: gesamtBreite + 140 }}>
          <div className="flex border-b border-stone-200 bg-stone-100">
            <div className="w-[140px] shrink-0 px-3 py-2 text-[11px] font-semibold tracking-wide text-stone-500 uppercase">Ressource</div>
            <div className="relative" style={{ width: gesamtBreite, height: 28 }}>
              {stundenMarker.map(m => (
                <div key={m.h} className="absolute top-0 bottom-0 border-l border-stone-300 flex items-end pb-1 pl-1 text-[10px] text-stone-500 tabular-nums"
                  style={{ left: m.x }}>
                  {m.h}:00
                </div>
              ))}
            </div>
          </div>

          {ZIMMER.map((zim, idx) => {
            const items = [...perZimmer[zim]].sort((a,b) => a.s - b.s);
            const marker = rotMarker[zim];
            return (
              <div key={zim} className={`flex ${idx % 2 ? 'bg-stone-50' : 'bg-white'} border-b border-stone-100`}>
                <div className="w-[140px] shrink-0 px-3 py-2 flex items-center text-sm font-medium text-stone-700 border-r border-stone-200">
                  {zim}
                </div>
                <div className="relative" style={{ width: gesamtBreite, height: 44 }}>
                  {stundenMarker.map(m => (
                    <div key={m.h} className="absolute top-0 bottom-0 border-l border-stone-100" style={{ left: m.x }}/>
                  ))}
                  {items.map((it, i) => {
                    const farbe = ARZT_FARBEN[it.arzt.id];
                    const x = (it.s - startMin) * pxProMin;
                    const w = (it.e - it.s) * pxProMin;
                    const istHbPuffer = it.b.puffer;
                    const istVssPuffer = it.b.vssp;
                    const badgeText = istHbPuffer ? 'HB' : istVssPuffer ? 'VSS' : '';
                    return (
                      <div key={i}
                        onClick={() => onEdit(it.arzt.id, tagId)}
                        className={`absolute top-1 bottom-1 ${farbe?.bg} ${farbe?.text} border-l-4 rounded px-1.5 py-0.5 cursor-pointer hover:brightness-95 overflow-hidden ${
                          istHbPuffer ? 'border-violet-600 ring-1 ring-violet-300'
                          : istVssPuffer ? 'border-sky-600 ring-1 ring-sky-300'
                          : farbe?.border
                        }`}
                        style={{ left: x, width: w }}
                        title={`${it.arzt.name}: ${it.b.s}–${it.b.e}${it.b.label ? ' ' + it.b.label : ''}${badgeText ? ' (' + badgeText + '-Puffer)' : ''}`}>
                        <div className="text-[11px] font-semibold leading-tight truncate">
                          {it.arzt.kurz}{badgeText ? ` · ${badgeText}` : ''}
                        </div>
                        {w > 70 && <div className="text-[10px] leading-tight tabular-nums opacity-80 truncate">{it.b.s}–{it.b.e}{it.b.label ? ' ' + it.b.label : ''}</div>}
                      </div>
                    );
                  })}
                  {marker.map((m, i) => (
                    <div key={`m${i}`} className="absolute top-0 bottom-0 bg-red-500/25 border-x border-red-500"
                      style={{ left: (m.s - startMin) * pxProMin, width: Math.max(3, (m.e - m.s) * pxProMin) }}
                      title={m.ueberlapp ? 'Überlappung!' : 'Wechselzeit < 30 min'}/>
                  ))}
                </div>
              </div>
            );
          })}

          {/* Extern/Hausbesuch/Video/Puffer-Reserve */}
          {externe.length > 0 && (
            <div className="flex bg-accent-50/60 border-t-2 border-b border-accent-200">
              <div className="w-[140px] shrink-0 px-3 py-2 flex items-center text-sm font-medium text-accent-800 border-r border-accent-200">
                <Home size={13} className="mr-1"/> Ohne Zimmer
              </div>
              <div className="relative" style={{ width: gesamtBreite, height: 44 }}>
                {stundenMarker.map(m => (
                  <div key={m.h} className="absolute top-0 bottom-0 border-l border-stone-100" style={{ left: m.x }}/>
                ))}
                {externe.sort((a,b) => a.s - b.s).map((it, i) => {
                  const farbe = ARZT_FARBEN[it.arzt.id];
                  const x = (it.s - startMin) * pxProMin;
                  const w = (it.e - it.s) * pxProMin;
                  const istPuffer = it.b.puffer;
                  const istVssp = it.b.vssp;
                  const spezialKlasse = istPuffer
                    ? 'bg-violet-100 text-violet-950 border-violet-600'
                    : istVssp ? 'bg-sky-100 text-sky-950 border-sky-600'
                    : `${farbe?.bg} ${farbe?.text} ${farbe?.border}`;
                  const etikett = istPuffer ? 'HB-Puffer' : istVssp ? 'VSS-Puffer' : (it.b.label || '');
                  return (
                    <div key={i}
                      onClick={() => onEdit(it.arzt.id, tagId)}
                      className={`absolute top-1 bottom-1 ${spezialKlasse} border-l-4 rounded px-1.5 py-0.5 cursor-pointer hover:brightness-95 overflow-hidden`}
                      style={{ left: x, width: w }}
                      title={`${it.arzt.name}: ${it.b.s}–${it.b.e}${etikett ? ' ' + etikett : ''}`}>
                      <div className="text-[11px] font-semibold leading-tight truncate">
                        {it.arzt.kurz}{etikett ? ` ${etikett}` : ''}
                      </div>
                      {w > 70 && <div className="text-[10px] leading-tight tabular-nums opacity-80 truncate">{it.b.s}–{it.b.e}</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Diskrepanzen */}
      {diskrepanzen.length > 0 && (
        <div className="border-t-2 border-amber-300 bg-amber-50/60 px-4 py-3">
          <div className="flex items-center gap-2 mb-2">
            <Lightbulb size={15} className="text-amber-700"/>
            <div className="text-xs font-semibold tracking-widest text-amber-900 uppercase">
              {diskrepanzen.length} Block{diskrepanzen.length === 1 ? '' : 'ö'}cke ohne Zimmer · Lösungsvorschläge
            </div>
          </div>
          <div className="space-y-2">
            {diskrepanzen.map((d, i) => {
              const farbe = ARZT_FARBEN[d.arzt.id];
              return (
                <div key={i} className="bg-white rounded border border-amber-200 p-3">
                  <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className={`inline-block w-2 h-2 rounded-sm ${farbe?.dot}`}/>
                      <span className="font-medium text-sm text-stone-900">{d.arzt.name}</span>
                      <span className="text-sm text-stone-600 tabular-nums">{d.block.s}–{d.block.e}</span>
                      {d.block.label && <span className="text-xs text-stone-500">{d.block.label}</span>}
                    </div>
                    <span className="text-xs text-stone-500">Ursache: kein Zimmer ohne Konflikt frei</span>
                  </div>
                  <div className="space-y-2">
                    {(() => {
                      const konform = d.alternativen.filter(a => a.konflikte.length === 0);
                      const mitVerstoss = d.alternativen.filter(a => a.konflikte.length > 0);
                      return (
                        <>
                          {konform.length > 0 && (
                            <div>
                              <div className="text-[10px] font-semibold tracking-wide uppercase text-emerald-700 mb-1">
                                Regelkonform · {konform.length} Option{konform.length === 1 ? '' : 'en'}
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                                {konform.map((alt, j) => (
                                  <button key={j}
                                    onClick={() => onZuweisen(d.arzt.id, d.block, alt.zimmer)}
                                    className="text-left px-2 py-1.5 rounded border border-emerald-300 bg-emerald-50/60 hover:bg-emerald-100 text-xs">
                                    <span className="font-medium text-stone-900">
                                      {alt.zimmer}
                                      {alt.praef && <span className="ml-1 text-amber-700 text-[10px]">★ Präferenz</span>}
                                    </span>
                                    <span className="ml-1 text-emerald-700 text-[10px]">frei</span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                          {mitVerstoss.length > 0 && (
                            <div>
                              <div className="text-[10px] font-semibold tracking-wide uppercase text-amber-800 mb-1">
                                Mit Regelverstoß · {mitVerstoss.length} Option{mitVerstoss.length === 1 ? '' : 'en'}
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                                {mitVerstoss.map((alt, j) => (
                                  <button key={j}
                                    onClick={() => onZuweisen(d.arzt.id, d.block, alt.zimmer)}
                                    className="text-left px-2 py-1.5 rounded border border-stone-200 bg-white hover:bg-stone-50 text-xs">
                                    <div className="flex items-center justify-between">
                                      <span className="font-medium text-stone-900">
                                        {alt.zimmer}
                                        {alt.praef && <span className="ml-1 text-amber-700 text-[10px]">★ Präferenz</span>}
                                      </span>
                                      <span className="text-amber-700 text-[10px]">
                                        {alt.konflikte.length} Konflikt{alt.konflikte.length === 1 ? '' : 'e'}
                                      </span>
                                    </div>
                                    <div className="text-[10px] text-stone-500 mt-0.5">
                                      {alt.konflikte[0].text}
                                    </div>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                          {konform.length === 0 && mitVerstoss.length === 0 && (
                            <div className="text-[11px] text-stone-500 italic">Keine Zimmer verfügbar – andere Optionen unten prüfen.</div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                  <div className="text-[11px] text-stone-500 mt-2 space-y-0.5">
                    <div className="font-semibold">Regelkonforme Alternativen ohne Zimmerzuweisung:</div>
                    <div>· Block auf <span className="font-medium">HBR/HBA/VSS</span> umstellen (Hausbesuch/Video braucht kein Zimmer)</div>
                    <div>· Zeitfenster verschieben, bis ein Zimmer frei wird</div>
                    <div>· Anderen Arzt im gewünschten Zimmer in ein freies Zimmer umsetzen</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Zimmer-Konflikt-Regelprüfung */}
      {probleme.length > 0 && (
        <div className="px-4 py-3 border-t border-stone-200">
          <div className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-2">Zimmer-Konflikte</div>
          <ul className="space-y-1">
            {probleme.map((p, i) => (
              <li key={i} className="text-xs flex items-start gap-2">
                <span className={p.level === 'fehler' ? 'text-red-600' : 'text-amber-700'}>{p.level === 'fehler' ? '●' : '○'}</span>
                <span className="text-stone-700">{p.text}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Legende */}
      <div className="px-4 py-3 border-t border-stone-200 bg-stone-50">
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] items-center">
          {AERZTE.filter(a => plan[a.id]?.[tagId]?.status === 'arbeit').map(a => {
            const farbe = ARZT_FARBEN[a.id];
            return (
              <span key={a.id} className="inline-flex items-center gap-1">
                <span className={`inline-block w-2.5 h-2.5 rounded-sm ${farbe?.dot}`}/>
                <span className="text-stone-700 font-medium">{a.kurz}</span>
                <span className="text-stone-400">·</span>
                <span className="text-stone-500">{a.name.replace('Dr. med. ','').replace('Dr. ','')}</span>
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// URLAUBS-TAB
// ============================================================

function UrlaubsTab({ urlaube, setUrlaube, logEintrag, onJumpToWeek }) {
  const heute = toISODate(new Date());
  const [formArztId, setFormArztId] = useState(AERZTE[0]?.id || '');
  const [formStatus, setFormStatus] = useState('urlaub');
  const [formVon, setFormVon] = useState(heute);
  const [formBis, setFormBis] = useState(heute);
  const [formKommentar, setFormKommentar] = useState('');

  const hinzufuegen = () => {
    if (!formArztId || !formVon || !formBis) return;
    if (formVon > formBis) { alert('Der Von-Tag liegt nach dem Bis-Tag.'); return; }
    const arzt = AERZTE.find(a => a.id === formArztId);
    const id = `u-${formArztId}-${formVon}-${Date.now()}`;
    setUrlaube(prev => [...prev, {
      id, arztId: formArztId, status: formStatus,
      vonISO: formVon, bisISO: formBis,
      kommentar: formKommentar || undefined,
    }]);
    const [vJ, vM, vD] = formVon.split('-');
    const [bJ, bM, bD] = formBis.split('-');
    logEintrag(`${arzt.kurz}: ${formStatus === 'urlaub' ? 'Urlaub' : 'Krank'} ${vD}.${vM}.${vJ} – ${bD}.${bM}.${bJ}`);
    setFormKommentar('');
  };

  const loeschen = (id) => {
    const u = urlaube.find(x => x.id === id);
    if (!u) return;
    if (!confirm('Eintrag löschen?')) return;
    setUrlaube(prev => prev.filter(x => x.id !== id));
    const arzt = AERZTE.find(a => a.id === u.arztId);
    logEintrag(`${arzt?.kurz || u.arztId}: ${u.status === 'urlaub' ? 'Urlaub' : 'Krank'} ${u.vonISO} – ${u.bisISO} entfernt`);
  };

  // Sortiere nach von-Datum, zukünftige zuerst
  const jetztISO = toISODate(new Date());
  const sortiert = [...urlaube].sort((a, b) => a.vonISO.localeCompare(b.vonISO));
  const zukunft = sortiert.filter(u => u.bisISO >= jetztISO);
  const vergangenheit = sortiert.filter(u => u.bisISO < jetztISO).reverse();

  // Gruppiere nach Arzt für die Jahresübersicht unten
  const proArzt = {};
  for (const u of urlaube) (proArzt[u.arztId] ??= []).push(u);
  for (const arr of Object.values(proArzt)) arr.sort((a, b) => a.vonISO.localeCompare(b.vonISO));

  const renderListe = (liste, titel, leer) => (
    <div className="bg-stone-50 border border-stone-200 rounded-lg overflow-hidden">
      <div className="px-5 py-3 border-b border-stone-200 bg-stone-100/60">
        <h3 className="text-xs font-semibold tracking-widest text-stone-600 uppercase">{titel}</h3>
      </div>
      {liste.length === 0 ? (
        <div className="px-5 py-6 text-center text-sm text-stone-500 italic">{leer}</div>
      ) : (
        <ul className="divide-y divide-stone-100">
          {liste.map(u => {
            const arzt = AERZTE.find(a => a.id === u.arztId);
            const farbe = ARZT_FARBEN[u.arztId];
            const von = parseISODate(u.vonISO);
            const bis = parseISODate(u.bisISO);
            const tage = Math.round((bis - von) / 86400000) + 1;
            const vonInfo = isoWochenInfo(von);
            const bisInfo = isoWochenInfo(bis);
            const mehrereKW = vonInfo.jahr !== bisInfo.jahr || vonInfo.woche !== bisInfo.woche;
            const fmt = (d) => `${pad2(d.getDate())}.${pad2(d.getMonth()+1)}.${d.getFullYear()}`;
            return (
              <li key={u.id} className="px-5 py-3 flex items-start gap-3 hover:bg-stone-50/80">
                <span className={`inline-block w-2 h-2 rounded-sm mt-1.5 ${farbe?.dot}`}/>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-stone-900 text-sm">{arzt?.name || u.arztId}</span>
                    <span className={`text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded ${
                      u.status === 'urlaub' ? 'bg-orange-100 text-orange-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {u.status === 'urlaub' ? 'Urlaub' : 'Krank'}
                    </span>
                    <span className="text-xs text-stone-500">
                      {tage} {tage === 1 ? 'Tag' : 'Tage'}
                    </span>
                  </div>
                  <div className="text-sm text-stone-700 tabular-nums mt-0.5">
                    {fmt(von)} – {fmt(bis)}
                    {' · '}
                    <button
                      onClick={() => onJumpToWeek(vonInfo.jahr, vonInfo.woche)}
                      className="text-brand-700 hover:text-brand-800 hover:underline">
                      KW {vonInfo.woche}/{vonInfo.jahr}
                    </button>
                    {mehrereKW && (
                      <>
                        {' – '}
                        <button
                          onClick={() => onJumpToWeek(bisInfo.jahr, bisInfo.woche)}
                          className="text-brand-700 hover:text-brand-800 hover:underline">
                          KW {bisInfo.woche}/{bisInfo.jahr}
                        </button>
                      </>
                    )}
                  </div>
                  {u.kommentar && <div className="text-xs text-stone-500 mt-0.5 italic">{u.kommentar}</div>}
                </div>
                <button onClick={() => loeschen(u.id)} className="p-1 text-stone-400 hover:text-red-600" title="Eintrag löschen">
                  <Trash2 size={14}/>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Neueintrag */}
      <div className="bg-stone-50 border border-stone-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3 border-b border-stone-200 flex items-center gap-2">
          <Umbrella size={16} className="text-brand-700"/>
          <h2 className="font-display text-lg font-semibold text-stone-900">Urlaub / Krankheit eintragen</h2>
        </div>
        <div className="p-5 grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block text-[10px] font-semibold tracking-widest text-stone-500 uppercase mb-1">Person</label>
            <select value={formArztId} onChange={e => setFormArztId(e.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded bg-white text-sm">
              {AERZTE.map(a => <option key={a.id} value={a.id}>{a.name} ({a.kurz})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-semibold tracking-widest text-stone-500 uppercase mb-1">Art</label>
            <div className="grid grid-cols-2 gap-1 bg-stone-100 rounded p-1">
              {['urlaub', 'krank'].map(s => (
                <button key={s} onClick={() => setFormStatus(s)}
                  className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                    formStatus === s ? (s === 'urlaub' ? 'bg-orange-500 text-white' : 'bg-red-500 text-white') : 'text-stone-600 hover:bg-stone-200'
                  }`}>
                  {s === 'urlaub' ? 'Urlaub' : 'Krank'}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-semibold tracking-widest text-stone-500 uppercase mb-1">Von</label>
            <input type="date" value={formVon} onChange={e => setFormVon(e.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded bg-white text-sm tabular-nums"/>
          </div>
          <div>
            <label className="block text-[10px] font-semibold tracking-widest text-stone-500 uppercase mb-1">Bis (einschl.)</label>
            <input type="date" value={formBis} onChange={e => setFormBis(e.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded bg-white text-sm tabular-nums"/>
          </div>
          <div>
            <button onClick={hinzufuegen}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-brand-500 text-stone-900 rounded text-sm font-semibold hover:bg-brand-600 shadow-sm">
              <Plus size={15}/> Hinzufügen
            </button>
          </div>
          <div className="md:col-span-5">
            <label className="block text-[10px] font-semibold tracking-widest text-stone-500 uppercase mb-1">Kommentar (optional, bleibt intern)</label>
            <input type="text" value={formKommentar} onChange={e => setFormKommentar(e.target.value)}
              placeholder={'z. B. „Familienurlaub Italien"'} maxLength={120}
              className="w-full px-3 py-2 border border-stone-300 rounded bg-white text-sm"/>
          </div>
        </div>
        <div className="px-5 pb-4 text-xs text-stone-500 leading-relaxed">
          Urlaubseinträge gelten für ganze Tage und überblenden den Wochenplan automatisch in allen betroffenen Kalenderwochen.
          Feiertage (Baden-Württemberg) sind bereits eingeplant — du musst sie hier nicht extra eintragen.
        </div>
      </div>

      {renderListe(zukunft, 'Aktuell & bevorstehend', 'Keine offenen Urlaube oder Krankheitstage.')}
      {vergangenheit.length > 0 && renderListe(vergangenheit, `Vergangen · ${vergangenheit.length}`, '')}
    </div>
  );
}

// ============================================================
// JAHRESÜBERSICHT (KW-Raster mit Urlaubsmarkern)
// ============================================================

function JahresUebersicht({ urlaube, aktuellesJahr, onJumpToWeek }) {
  const [jahr, setJahr] = useState(aktuellesJahr);
  const anzWochen = wochenInJahr(jahr);
  const feier = feiertageBW(jahr);

  // Für jede KW und jeden Arzt zählen, wie viele Urlaubs-/Kranktage fallen
  const wochenZellen = {};
  for (let w = 1; w <= anzWochen; w++) {
    const montag = montagDerWoche(jahr, w);
    wochenZellen[w] = {};
    for (const arzt of AERZTE) wochenZellen[w][arzt.id] = { urlaub: 0, krank: 0 };
    for (let offset = 0; offset < 7; offset++) {
      const d = addTage(montag, offset);
      const iso = toISODate(d);
      for (const u of urlaube) {
        if (iso >= u.vonISO && iso <= u.bisISO) {
          const zelle = wochenZellen[w][u.arztId];
          if (zelle) zelle[u.status] = (zelle[u.status] || 0) + 1;
        }
      }
    }
  }

  // Feiertage pro Woche (Mo-Do zählen, weil das die Praxistage sind)
  const feiertageProWoche = {};
  for (let w = 1; w <= anzWochen; w++) {
    const montag = montagDerWoche(jahr, w);
    const fe = [];
    for (let offset = 0; offset < 4; offset++) {
      const d = addTage(montag, offset);
      const name = feier[toISODate(d)];
      if (name) fe.push({ name, wochentag: WOCHENTAGE[offset].label });
    }
    feiertageProWoche[w] = fe;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <h2 className="font-display text-xl font-semibold text-stone-900">Jahresübersicht</h2>
        <div className="flex items-center gap-1 bg-white border border-stone-200 rounded-lg p-1">
          <button onClick={() => setJahr(j => j - 1)} className="p-1 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded"><ChevronLeft size={16}/></button>
          <span className="font-display font-semibold text-stone-900 tabular-nums px-3">{jahr}</span>
          <button onClick={() => setJahr(j => j + 1)} className="p-1 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded"><ChevronRight size={16}/></button>
        </div>
        <span className="text-xs text-stone-500">{anzWochen} Kalenderwochen · Feiertage nach Baden-Württemberg</span>
      </div>

      <div className="bg-stone-50 border border-stone-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-stone-100">
                <th className="sticky left-0 bg-stone-100 text-left px-3 py-2 border-r border-stone-200 min-w-[160px]">Arzt</th>
                {Array.from({ length: anzWochen }, (_, i) => i + 1).map(w => {
                  const hat = feiertageProWoche[w].length > 0;
                  return (
                    <th key={w} className={`text-center px-1 py-2 border-r border-stone-200 font-medium tabular-nums min-w-[26px] ${hat ? 'bg-stone-200' : ''}`}>
                      <button onClick={() => onJumpToWeek(jahr, w)} className="hover:text-brand-700" title={hat ? feiertageProWoche[w].map(x => `${x.wochentag}: ${x.name}`).join('\n') : `KW ${w}`}>
                        {w}{hat && <span className="ml-0.5 text-stone-500">🏛</span>}
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {AERZTE.map(arzt => {
                const farbe = ARZT_FARBEN[arzt.id];
                return (
                  <tr key={arzt.id} className="border-t border-stone-200">
                    <td className="sticky left-0 bg-stone-50 px-3 py-1.5 border-r border-stone-200">
                      <div className="flex items-center gap-2">
                        <span className={`inline-block w-2 h-2 rounded-sm ${farbe?.dot}`}/>
                        <span className="font-medium text-stone-900 truncate">{arzt.kurz}</span>
                        <span className="text-stone-400 text-[10px]">{arzt.prozent}%</span>
                      </div>
                    </td>
                    {Array.from({ length: anzWochen }, (_, i) => i + 1).map(w => {
                      const z = wochenZellen[w][arzt.id];
                      const u = z.urlaub, k = z.krank;
                      let cls = '';
                      let inhalt = '';
                      if (u > 0 && k > 0) { cls = 'bg-red-200'; inhalt = `${u+k}`; }
                      else if (k > 0)     { cls = 'bg-red-100'; inhalt = `${k}`; }
                      else if (u >= 4)    { cls = 'bg-orange-300'; inhalt = `${u}`; }
                      else if (u > 0)     { cls = 'bg-orange-200'; inhalt = `${u}`; }
                      return (
                        <td key={w} className={`text-center px-1 py-1.5 border-r border-stone-100 tabular-nums ${cls}`}
                          title={(u||k) ? `${u} Urlaubstag(e), ${k} Kranktag(e)` : ''}>
                          {inhalt}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-xs text-stone-500 flex items-center gap-4 flex-wrap">
        <span className="font-semibold text-stone-700">Legende:</span>
        <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 bg-orange-200"/> Urlaub 1–3 Tage</span>
        <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 bg-orange-300"/> Urlaub ≥ 4 Tage</span>
        <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 bg-red-100"/> Krank</span>
        <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 bg-red-200"/> Urlaub + krank</span>
        <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 bg-stone-200"/> Feiertag in KW</span>
      </div>
    </div>
  );
}

// ============================================================
// DRUCK-ANSICHTEN (DIN A4 Querformat)
// ============================================================

// Wochenplan als Druck-Tabelle (Arzt × Mo–Do + Ist/Soll).
// Nutzt die gleichen derived-Daten wie der Bildschirm, aber mit
// hart kontrastreichem, auf Papier lesbarem Styling.
function DruckWochenplan({ plan, tageInfo, aktuelleWoche }) {
  const hexFarben = {
    frohmut:'#ef4444', duerr:'#8b5cf6', beiche:'#eab308', felix:'#f97316',
    elsaesser:'#3b82f6', koenneke:'#84cc16', wittig:'#8b5e3c',
    caro:'#f43f5e', daniel:'#10b981', leo:'#06b6d4', sarina:'#6366f1',
    christineK:'#ec4899', tini:'#f59e0b',
  };

  const renderZelle = (arztId, tagId) => {
    const e = plan[arztId]?.[tagId];
    if (!e || e.status === 'frei') return <span style={{ color:'#888', fontStyle:'italic' }}>frei</span>;
    if (e.status === 'urlaub')   return <strong style={{ color:'#c2410c' }}>Urlaub</strong>;
    if (e.status === 'krank')    return <strong style={{ color:'#b91c1c' }}>krank</strong>;
    if (e.status === 'feiertag') return <em style={{ color:'#555' }}>{e.feiertag || 'Feiertag'}</em>;
    const sorted = [...(e.blocks || [])].sort((a,b) => zeitZuMin(a.s) - zeitZuMin(b.s));
    return (
      <div>
        {e.flex && <div style={{ fontWeight:600, fontSize:'9pt', color:'#2e8c99' }}>HB-TAG</div>}
        {sorted.map((b, i) => {
          const zeilen = [];
          zeilen.push(
            <div key={i} style={{ fontVariantNumeric:'tabular-nums', fontSize:'9.5pt' }}>
              <strong>{b.s}–{b.e}</strong>
              {b.label && <span style={{ marginLeft:'3pt', color:'#2e8c99' }}>{b.label}</span>}
              {b.puffer && <span style={{ marginLeft:'3pt', color:'#6d28d9', fontWeight:600 }}>HB-Puffer</span>}
              {b.vssp && <span style={{ marginLeft:'3pt', color:'#0369a1', fontWeight:600 }}>VSS-Puffer</span>}
              {b.zimmer && <span style={{ marginLeft:'3pt', color:'#333c4e', opacity:0.7 }}>· {b.zimmer}</span>}
            </div>
          );
          if (i < sorted.length - 1) {
            const gap = zeitZuMin(sorted[i+1].s) - zeitZuMin(b.e);
            if (gap > 0) zeilen.push(
              <div key={`p${i}`} style={{ fontSize:'8pt', color:'#888', fontStyle:'italic' }}>
                {b.e}–{sorted[i+1].s} Pause
              </div>
            );
          }
          return zeilen;
        })}
      </div>
    );
  };

  const summe = (arzt) => {
    let min = 0;
    for (const t of WOCHENTAGE) {
      const e = plan[arzt.id]?.[t.id];
      if (e?.status === 'arbeit') min += arbeitsMinuten(e);
    }
    return min / 60;
  };

  return (
    <div className="print-page" style={{ padding:'0', color:'#000' }}>
      <header style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', borderBottom:'0.75pt solid #333c4e', paddingBottom:'3mm', marginBottom:'4mm' }}>
        <div>
          <div style={{ fontSize:'10pt', color:'#747474', textTransform:'uppercase', letterSpacing:'0.1em', fontWeight:600 }}>Dienstplan · citypraxis</div>
          <div style={{ fontSize:'20pt', fontWeight:600, color:'#333c4e' }}>
            KW {aktuelleWoche.woche} · {aktuelleWoche.jahr}
          </div>
          <div style={{ fontSize:'10pt', color:'#555b66' }}>
            {tageInfo[0].vollDatum} – {tageInfo[3].vollDatum}
          </div>
        </div>
        <div style={{ textAlign:'right', fontSize:'8pt', color:'#747474' }}>
          Gedruckt am {new Date().toLocaleDateString('de-DE')} {new Date().toLocaleTimeString('de-DE', { hour:'2-digit', minute:'2-digit' })}
        </div>
      </header>

      <table className="print-table">
        <thead>
          <tr>
            <th style={{ width:'38mm', textAlign:'left' }}>Arzt</th>
            {tageInfo.map(t => (
              <th key={t.id} style={{ textAlign:'left' }}>
                {t.label}<br/>
                <span style={{ fontWeight:400, fontSize:'8.5pt', color:'#555b66' }}>{t.vollDatum}</span>
                {t.feiertag && <div style={{ fontSize:'8pt', color:'#555b66', fontWeight:500 }}>{t.feiertag}</div>}
              </th>
            ))}
            <th style={{ width:'18mm', textAlign:'right' }}>Summe</th>
          </tr>
        </thead>
        <tbody>
          <tr className="print-sub">
            <td colSpan={6} style={{ fontSize:'8.5pt', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.08em', color:'#6d8f00' }}>
              Chefs
            </td>
          </tr>
          {AERZTE.filter(a => a.rolle === 'chef').map(arzt => (
            <tr key={arzt.id}>
              <td>
                <span className="print-dot" style={{ background: hexFarben[arzt.id] }}/>
                <strong>{arzt.name}</strong><br/>
                <span style={{ fontSize:'8.5pt', color:'#555b66' }}>{arzt.prozent}% · {arzt.zimmer?.join(', ') || '—'}</span>
              </td>
              {tageInfo.map(t => <td key={t.id}>{renderZelle(arzt.id, t.id)}</td>)}
              <td style={{ textAlign:'right', fontVariantNumeric:'tabular-nums' }}><strong>{summe(arzt).toFixed(1)} h</strong></td>
            </tr>
          ))}

          <tr className="print-sub">
            <td colSpan={6} style={{ fontSize:'8.5pt', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.08em', color:'#555b66' }}>
              Fachärztin &amp; Assistent:innen
            </td>
          </tr>
          {AERZTE.filter(a => a.rolle !== 'chef').map(arzt => {
            const ist = summe(arzt);
            const soll = sollStundenMoDo(arzt);
            const diff = ist - soll;
            return (
              <tr key={arzt.id}>
                <td>
                  <span className="print-dot" style={{ background: hexFarben[arzt.id] }}/>
                  <strong>{arzt.name}</strong><br/>
                  <span style={{ fontSize:'8.5pt', color:'#555b66' }}>{arzt.prozent}% · {arzt.rolle === 'facharzt' ? 'FÄ' : 'Assi'}</span>
                </td>
                {tageInfo.map(t => <td key={t.id}>{renderZelle(arzt.id, t.id)}</td>)}
                <td style={{ textAlign:'right', fontVariantNumeric:'tabular-nums' }}>
                  <strong>{ist.toFixed(1)} h</strong><br/>
                  <span style={{ fontSize:'8pt', color: Math.abs(diff) <= 2 ? '#6d8f00' : '#b91c1c' }}>
                    Soll {soll} h
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <footer style={{ marginTop:'4mm', fontSize:'8pt', color:'#747474', borderTop:'0.25pt solid #d1d1d1', paddingTop:'2mm' }}>
        <strong style={{ color:'#2e8c99' }}>HBR</strong> Hausbesuch Runde · <strong style={{ color:'#2e8c99' }}>HBA</strong> Akut · <strong style={{ color:'#2e8c99' }}>VSS</strong> Video-Sprechstunde · <strong style={{ color:'#2e8c99' }}>ST</strong> Spät-Sprechstunde · <strong style={{ color:'#6d28d9' }}>HB-Puffer</strong> letzte 2 h · <strong style={{ color:'#0369a1' }}>VSS-Puffer</strong> 12–14 Uhr · Mo–Do 07:00–21:00
      </footer>
    </div>
  );
}

// Zimmerplan-Druckansicht: der angezeigte Tag als Gantt-artiges Raster,
// ein Zimmer pro Zeile, plus eine Zeile für Termine ohne Zimmer (HB/VSS).
function DruckZimmerplan({ plan, tagId, tageInfo }) {
  const tag = tageInfo.find(t => t.id === tagId) || WOCHENTAGE.find(t => t.id === tagId);
  const hexFarben = {
    frohmut:'#ef4444', duerr:'#8b5cf6', beiche:'#eab308', felix:'#f97316',
    elsaesser:'#3b82f6', koenneke:'#84cc16', wittig:'#8b5e3c',
    caro:'#f43f5e', daniel:'#10b981', leo:'#06b6d4', sarina:'#6366f1',
    christineK:'#ec4899', tini:'#f59e0b',
  };
  const hexBg = {
    frohmut:'#fecaca', duerr:'#ddd6fe', beiche:'#fef08a', felix:'#fed7aa',
    elsaesser:'#bfdbfe', koenneke:'#d9f99d', wittig:'#dfc4a8',
    caro:'#fecdd3', daniel:'#a7f3d0', leo:'#a5f3fc', sarina:'#c7d2fe',
    christineK:'#fbcfe8', tini:'#fde68a',
  };

  const startMin = 7 * 60;
  const endeMin = 21 * 60;
  const gesamt = endeMin - startMin;

  const perZimmer = {};
  const externe = [];
  for (const zim of ZIMMER) perZimmer[zim] = [];
  for (const arzt of AERZTE) {
    const e = plan[arzt.id]?.[tagId];
    if (e?.status !== 'arbeit') continue;
    for (const b of (e.blocks || [])) {
      const item = { arzt, b, s: zeitZuMin(b.s), e: zeitZuMin(b.e) };
      if (!blockBrauchtZimmer(b)) externe.push(item);
      else if (b.zimmer && ZIMMER.includes(b.zimmer)) perZimmer[b.zimmer].push(item);
    }
  }

  const stundenMarker = [];
  for (let h = 7; h <= 21; h++) stundenMarker.push(h);

  const renderRow = (label, items, key) => (
    <div className="print-gantt-row" key={key}>
      <div className="print-gantt-label">{label}</div>
      <div className="print-gantt-track">
        {stundenMarker.map(h => {
          const x = ((h * 60 - startMin) / gesamt) * 100;
          return (
            <div key={h} style={{
              position:'absolute', top:0, bottom:0, left: `${x}%`,
              borderLeft: h === 7 ? 'none' : '0.25pt solid #ccc',
              fontSize:'6.5pt', color:'#747474',
              padding:'0.5mm 0.5mm',
            }}>{h}:00</div>
          );
        })}
        {items.sort((a,b) => a.s - b.s).map((it, i) => {
          const left  = ((it.s - startMin) / gesamt) * 100;
          const width = ((it.e - it.s) / gesamt) * 100;
          const badge = it.b.puffer ? 'HB-Puffer' : it.b.vssp ? 'VSS-Puffer' : (it.b.label || '');
          return (
            <div key={i} className="print-gantt-block" style={{
              left: `${left}%`, width: `${width}%`,
              background: hexBg[it.arzt.id] || '#eee',
              borderLeftColor: hexFarben[it.arzt.id] || '#444',
              color:'#1a1a1a',
            }}>
              <div style={{ fontWeight:600 }}>{it.arzt.kurz}{badge ? ' · '+badge : ''}</div>
              <div style={{ fontVariantNumeric:'tabular-nums', fontSize:'7pt', opacity:0.75 }}>{it.b.s}–{it.b.e}</div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="print-page">
      <header style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', borderBottom:'0.75pt solid #333c4e', paddingBottom:'3mm', marginBottom:'4mm' }}>
        <div>
          <div style={{ fontSize:'10pt', color:'#747474', textTransform:'uppercase', letterSpacing:'0.1em', fontWeight:600 }}>Zimmerplan · citypraxis</div>
          <div style={{ fontSize:'20pt', fontWeight:600, color:'#333c4e' }}>
            {tag?.label}
            {tag?.vollDatum && <span style={{ fontWeight:400, fontSize:'14pt', marginLeft:'6pt', color:'#555b66' }}>{tag.vollDatum}</span>}
          </div>
          {tag?.feiertag && <div style={{ fontSize:'10pt', color:'#b91c1c', fontWeight:600 }}>🏛 {tag.feiertag}</div>}
        </div>
        <div style={{ textAlign:'right', fontSize:'8pt', color:'#747474' }}>
          Gedruckt am {new Date().toLocaleDateString('de-DE')} {new Date().toLocaleTimeString('de-DE', { hour:'2-digit', minute:'2-digit' })}
        </div>
      </header>

      {ZIMMER.map(zim => renderRow(zim, perZimmer[zim], zim))}
      {externe.length > 0 && renderRow('Ohne Zimmer', externe, '__ext__')}

      <div style={{ marginTop:'4mm', display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:'2mm', fontSize:'8.5pt' }}>
        {AERZTE.filter(a => plan[a.id]?.[tagId]?.status === 'arbeit').map(a => (
          <div key={a.id} style={{ display:'flex', alignItems:'center', gap:'3pt' }}>
            <span style={{ display:'inline-block', width:'8pt', height:'8pt', background: hexFarben[a.id], borderRadius:'1pt' }}/>
            <strong>{a.kurz}</strong>
            <span style={{ color:'#555b66' }}>{a.name.replace('Dr. ','')}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// HAUPT
// ============================================================

export default function Schichtplan() {
  // === Aktive Kalenderwoche ===
  const [aktuelleWoche, setAktuelleWoche] = useState(() => isoWochenInfo(new Date()));
  const wochenKey = wochenSchluessel(aktuelleWoche.jahr, aktuelleWoche.woche);
  const tageInfo = useMemo(
    () => wochenTageMitDatum(aktuelleWoche.jahr, aktuelleWoche.woche),
    [aktuelleWoche.jahr, aktuelleWoche.woche]
  );

  // === Mehrwochen-Store ===
  // plaene[wochenKey] = { [arztId]: { mo: {…}, di: {…}, … } } — reiner Plan,
  // OHNE Urlaub/Krank. Urlaub kommt aus der separaten urlaube-Liste dazu.
  const [plaene, setPlaene] = useState({});
  // urlaube: [{ id, arztId, vonISO, bisISO, status: 'urlaub'|'krank', kommentar? }]
  const [urlaube, setUrlaube] = useState([]);
  const [editing, setEditing] = useState(null);
  const [tab, setTab] = useState('woche');
  const [zimmerTag, setZimmerTag] = useState('mo');
  const [loaded, setLoaded] = useState(false);
  const [verlauf, setVerlauf] = useState([]);
  // Vertretungs-Assistent: abgelehnte Vorschlag-IDs (Session-State, nicht persistiert)
  const [abgelehnt, setAbgelehnt] = useState(() => new Set());
  // Pro Lücke: wie viele Stufen wurden schon freigegeben? (Session-State)
  const [stufenAuf, setStufenAuf] = useState({}); // { lueckeKey: maxStufe }
  // Zeitpunkt der letzten Datei-Sicherung (persistiert, damit App erkennen kann,
  // wann das letzte Mal ein Backup heruntergeladen wurde)
  const [letztesBackup, setLetztesBackup] = useState(null);
  // Druck-Modus: welche Ansicht soll gedruckt werden? ('wochenplan' | 'zimmerplan' | null)
  const [druckAnsicht, setDruckAnsicht] = useState(null);
  // Versteckter File-Input für Import
  const importInputRef = useRef(null);
  // Sicherungs-Menü im Header auf/zu
  const [sicherungsMenuOffen, setSicherungsMenuOffen] = useState(false);

  // === Ableitung: Plan für die aktuelle Woche ===
  // (1) wenn wir die Woche noch nie angepackt haben, vorbelegen mit der Mai-Vorlage
  // (2) mit Urlauben & Feiertagen überblenden → das ist der "plan" für UI & Validierung
  const rohPlan = plaene[wochenKey] || initialPlan();

  const plan = useMemo(() => {
    const result = {};
    for (const arzt of AERZTE) {
      result[arzt.id] = {};
      for (const tag of tageInfo) {
        const basis = rohPlan[arzt.id]?.[tag.id] || { status: 'frei', blocks: [], flex: false };
        // Feiertag schlägt zuerst zu
        if (tag.feiertag) {
          result[arzt.id][tag.id] = { status: 'feiertag', blocks: [], flex: false, feiertag: tag.feiertag };
          continue;
        }
        // Dann Urlaub/Krankheit
        const u = urlaubeAnTag(urlaube, arzt.id, tag.iso);
        if (u) {
          result[arzt.id][tag.id] = { status: u.status, blocks: [], flex: false, urlaubId: u.id };
          continue;
        }
        result[arzt.id][tag.id] = basis;
      }
    }
    return result;
  }, [rohPlan, urlaube, tageInfo]);

  const setPlan = (updater) => {
    setPlaene(prev => {
      const currentRaw = prev[wochenKey] || initialPlan();
      const next = typeof updater === 'function' ? updater(currentRaw) : updater;
      return { ...prev, [wochenKey]: next };
    });
  };

  // Änderungen werden hier protokolliert (Persistenz erfolgt zentral über den
  // v12-Effekt, nicht mehr pro logEintrag).
  const logEintrag = (text) => {
    const ts = new Date().toISOString();
    setVerlauf(v => [{ ts, text, wochenKey }, ...v].slice(0, 200));
  };

  // Kurzbeschreibung einer Plan-Änderung für das Log
  const beschreibeDiff = (vorher, nachher, arzt, tag) => {
    const statusA = vorher?.status || 'frei';
    const statusB = nachher?.status || 'frei';
    if (statusA !== statusB) return `${arzt.kurz} ${tag.label}: ${statusA} → ${statusB}`;
    if (statusB !== 'arbeit') return `${arzt.kurz} ${tag.label}: geändert (${statusB})`;
    const blockA = JSON.stringify(vorher?.blocks || []);
    const blockB = JSON.stringify(nachher?.blocks || []);
    if (blockA !== blockB) {
      const nA = vorher?.blocks?.length || 0;
      const nB = nachher?.blocks?.length || 0;
      if (nA !== nB) return `${arzt.kurz} ${tag.label}: ${nA} → ${nB} Block${nB===1?'':'e'}`;
      return `${arzt.kurz} ${tag.label}: Zeiten/Zuordnung geändert`;
    }
    if ((vorher?.flex || false) !== (nachher?.flex || false)) {
      return `${arzt.kurz} ${tag.label}: ${nachher?.flex ? 'als HB-Tag markiert' : 'HB-Tag entfernt'}`;
    }
    return `${arzt.kurz} ${tag.label}: geringfügig geändert`;
  };

  // Laden beim Start: neuer Mehrwochen-Key v12, mit Migration vom alten KW21-Key v11
  useEffect(() => {
    (async () => {
      try {
        if (!window.storage) { setLoaded(true); return; }
        const r = await window.storage.get('schichtplan:v12');
        if (r?.value) {
          const data = JSON.parse(r.value);
          if (data.plaene)        setPlaene(data.plaene);
          if (data.urlaube)       setUrlaube(data.urlaube);
          if (data.verlauf)       setVerlauf(data.verlauf);
          if (data.letztesBackup) setLetztesBackup(data.letztesBackup);
        } else {
          // Migration: alter Einzel-KW-Plan unter der aktuellen Woche einhängen
          const alt = await window.storage.get('schichtplan:kw21:v11');
          if (alt?.value) {
            const altPlan = JSON.parse(alt.value);
            const jetzt = isoWochenInfo(new Date());
            setPlaene({ [wochenSchluessel(jetzt.jahr, jetzt.woche)]: altPlan });
          }
          const hv = await window.storage.get('schichtplan:verlauf');
          if (hv?.value) setVerlauf(JSON.parse(hv.value));
        }
      } catch (e) {}
      setLoaded(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Speichern bei jeder Änderung an Plänen, Urlauben oder Verlauf
  useEffect(() => {
    if (!loaded) return;
    if (!window.storage) return;
    const payload = JSON.stringify({ plaene, urlaube, verlauf, letztesBackup });
    window.storage.set('schichtplan:v12', payload).catch(() => {});
  }, [plaene, urlaube, verlauf, letztesBackup, loaded]);

  const verstoesse = useMemo(() => validateWoche(plan, AERZTE), [plan]);
  const verstoesseJeZelle = useMemo(() => {
    const m = {};
    for (const v of verstoesse) {
      if (v.arztId && v.tag) {
        const k = `${v.arztId}:${v.tag}`;
        (m[k] ??= []).push(v);
      }
    }
    return m;
  }, [verstoesse]);

  const saveEintrag = (arztId, tagId, eintrag) => {
    const arzt = AERZTE.find(a => a.id === arztId);
    const tag = tageInfo.find(t => t.id === tagId) || WOCHENTAGE.find(t => t.id === tagId);
    const vorher = plan[arztId]?.[tagId];

    // Wenn Urlaub/Krank gewählt wurde: Eintrag in die urlaube-Liste schreiben
    // (eintägig, nur dieser Tag). Die bestehende Rohplanung bleibt unberührt.
    if ((eintrag.status === 'urlaub' || eintrag.status === 'krank') && tag?.iso) {
      const id = `u-${arztId}-${tag.iso}-${Date.now()}`;
      setUrlaube(prev => [
        // bestehenden Urlaub an diesem Tag entfernen
        ...prev.filter(u => !(u.arztId === arztId && tag.iso >= u.vonISO && tag.iso <= u.bisISO && (u.vonISO === u.bisISO))),
        { id, arztId, vonISO: tag.iso, bisISO: tag.iso, status: eintrag.status },
      ]);
      logEintrag(`${arzt.kurz} ${tag.label} ${tag.datum || ''}: ${eintrag.status === 'urlaub' ? 'Urlaub' : 'krank'} eingetragen`);
      setEditing(null);
      return;
    }

    // Wenn vorher Urlaub/Krank war und jetzt Arbeit/Frei: Urlaubs­einträge entfernen
    if ((vorher?.status === 'urlaub' || vorher?.status === 'krank') && tag?.iso) {
      setUrlaube(prev => prev.filter(u => !(u.arztId === arztId && tag.iso >= u.vonISO && tag.iso <= u.bisISO && u.vonISO === u.bisISO)));
    }

    setPlan(p => ({ ...p, [arztId]: { ...p[arztId], [tagId]: eintrag } }));
    logEintrag(beschreibeDiff(vorher, eintrag, arzt, tag));
    setEditing(null);
  };

  const zuruecksetzen = () => {
    if (confirm(`Plan KW ${aktuelleWoche.woche}/${aktuelleWoche.jahr} auf Normalbetrieb-Vorlage zurücksetzen?`)) {
      setPlaene(prev => {
        const n = { ...prev };
        delete n[wochenKey];
        return n;
      });
      logEintrag(`KW ${aktuelleWoche.woche}/${aktuelleWoche.jahr}: auf Vorlage zurückgesetzt`);
    }
  };

  const zimmerAutoAlle = () => setPlan(p => {
    let neu = p;
    for (const t of WOCHENTAGE) neu = autoZuweisen(neu, t.id);
    return neu;
  });

  const zimmerAutoTag = (tagId) => setPlan(p => autoZuweisen(p, tagId));

  // Blockweise Zuweisung aus Diskrepanzen-Panel
  const zuweisenBlock = (arztId, block, zimmer) => {
    setPlan(p => {
      const neu = JSON.parse(JSON.stringify(p));
      const e = neu[arztId]?.[zimmerTag];
      if (e?.blocks) {
        const treffer = e.blocks.find(b => b.s === block.s && b.e === block.e && (b.label || '') === (block.label || ''));
        if (treffer) treffer.zimmer = zimmer;
      }
      return neu;
    });
  };

  // Auto-Lauf beim Öffnen des Zimmerplan-Tabs
  useEffect(() => {
    if (tab !== 'zimmer') return;
    // Prüfe, ob es ungenutzte Blöcke gibt, die Zimmer brauchen
    const hasUnzugeordnet = AERZTE.some(a => {
      const e = plan[a.id]?.[zimmerTag];
      if (e?.status !== 'arbeit') return false;
      return (e.blocks || []).some(b => blockBrauchtZimmer(b) && !b.zimmer);
    });
    const hasAnyAssignment = AERZTE.some(a => {
      const e = plan[a.id]?.[zimmerTag];
      if (e?.status !== 'arbeit') return false;
      return (e.blocks || []).some(b => b.zimmer);
    });
    // Nur auto, wenn NICHTS zugewiesen ist (vermeidet Überschreiben manueller Zuweisungen)
    if (hasUnzugeordnet && !hasAnyAssignment) {
      setPlan(p => autoZuweisen(p, zimmerTag));
    }
  }, [tab, zimmerTag]); // eslint-disable-line

  const statPro = (arzt) => {
    let min = 0;
    for (const t of WOCHENTAGE) {
      const e = plan[arzt.id]?.[t.id];
      if (e?.status === 'arbeit') min += arbeitsMinuten(e);
    }
    return { ist: min/60, soll: sollStundenMoDo(arzt) };
  };

  const exportCSV = () => {
    const rows = [['Arzt','Rolle','%','Mo','Di','Mi','Do','Ist-h','Soll-h']];
    for (const arzt of AERZTE) {
      const z = WOCHENTAGE.map(t => {
        const e = plan[arzt.id]?.[t.id];
        if (!e || e.status === 'frei') return 'frei';
        if (e.status === 'urlaub')   return 'Urlaub';
        if (e.status === 'krank')    return 'krank';
        if (e.status === 'feiertag') return `Feiertag${e.feiertag ? ' ('+e.feiertag+')' : ''}`;
        const sorted = [...e.blocks].sort((a,b) => zeitZuMin(a.s) - zeitZuMin(b.s));
        const parts = [];
        if (e.flex) parts.push('HB Tag');
        for (let i = 0; i < sorted.length; i++) {
          const b = sorted[i];
          parts.push(`${b.s}-${b.e}${b.label ? ' '+b.label : ''}${b.zimmer ? ' @'+b.zimmer : ''}`);
          if (i < sorted.length - 1) {
            const gap = zeitZuMin(sorted[i+1].s) - zeitZuMin(b.e);
            if (gap > 0) parts.push(`${b.e}-${sorted[i+1].s} Pause`);
          }
        }
        return parts.join('; ');
      });
      const ist = WOCHENTAGE.reduce((s, t) => s + arbeitsMinuten(plan[arzt.id]?.[t.id]), 0) / 60;
      rows.push([arzt.name, arzt.rolle, arzt.prozent, ...z, ist.toFixed(1), arzt.rolle === 'chef' ? '' : sollStundenMoDo(arzt)]);
    }
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Dienstplan-KW${aktuelleWoche.woche}-${aktuelleWoche.jahr}.csv`;
    a.click();
  };

  // =========== SICHERUNG: Export & Import =============================
  // Gesamter Stand als JSON-Datei → Download. Kann auf beliebigen USB-Stick,
  // iCloud, Dropbox oder einfach im Downloads-Ordner liegen und per Drag&Drop
  // oder 'Wiederherstellen' auf einem anderen Gerät importiert werden.
  const sicherungExportieren = () => {
    const payload = {
      typ: 'citypraxis-dienstplan',
      version: 1,
      exportiertAm: new Date().toISOString(),
      daten: { plaene, urlaube, verlauf },
    };
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    const d = new Date();
    a.download = `Dienstplan-Sicherung-${d.getFullYear()}${pad2(d.getMonth()+1)}${pad2(d.getDate())}-${pad2(d.getHours())}${pad2(d.getMinutes())}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setLetztesBackup(new Date().toISOString());
    logEintrag('Sicherung heruntergeladen');
    setSicherungsMenuOffen(false);
  };

  const sicherungImportieren = async (file) => {
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (data.typ !== 'citypraxis-dienstplan') {
        alert('Die Datei sieht nicht wie eine Dienstplan-Sicherung aus.');
        return;
      }
      const d = data.daten || data;
      const bestaetigung = confirm(
        `Wiederherstellen aus "${file.name}"?\n\n` +
        `Die aktuelle Planung auf diesem Gerät wird ersetzt durch:\n` +
        `• ${Object.keys(d.plaene || {}).length} geplante Woche(n)\n` +
        `• ${(d.urlaube || []).length} Urlaubs-/Krankheits-Eintrag/e\n\n` +
        `Tipp: lade vorher eine Sicherung herunter ("Sichern"), falls du die ` +
        `aktuellen Daten behalten willst.`
      );
      if (!bestaetigung) return;
      if (d.plaene)  setPlaene(d.plaene);
      if (d.urlaube) setUrlaube(d.urlaube);
      if (d.verlauf) setVerlauf(d.verlauf);
      logEintrag(`Sicherung wiederhergestellt: ${file.name}`);
      setSicherungsMenuOffen(false);
    } catch (e) {
      alert('Datei konnte nicht gelesen werden: ' + e.message);
    }
  };

  const importTrigger = () => importInputRef.current?.click();
  const importAusDialog = (e) => {
    const f = e.target.files?.[0];
    if (f) sicherungImportieren(f);
    e.target.value = ''; // damit dieselbe Datei erneut wählbar wäre
  };

  // Wie alt ist die letzte Sicherung? (In Tagen, für das Mahn-Banner)
  const tageSeitSicherung = useMemo(() => {
    if (!letztesBackup) return null;
    const t = (Date.now() - new Date(letztesBackup).getTime()) / 86400000;
    return Math.floor(t);
  }, [letztesBackup]);

  // =========== DRUCKEN ================================================
  // Setzt den Druck-Modus auf die gewünschte Ansicht, wartet einen Tick,
  // dann löst es window.print() aus. Der dritte Baustein (@media print CSS
  // + die PrintAnsicht-Komponente) sorgt für das saubere DIN-A4-Layout.
  const drucken = (ansicht) => {
    setDruckAnsicht(ansicht);
    // warte den nächsten Render-Frame ab, damit das Print-Markup steht
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.print();
        // nach dem Druckdialog zurücksetzen (auch wenn abgebrochen)
        setTimeout(() => setDruckAnsicht(null), 500);
      });
    });
  };

  const chefs = AERZTE.filter(a => a.rolle === 'chef');
  const assis = AERZTE.filter(a => a.rolle !== 'chef');

  const unzugeordnetGesamt = useMemo(() => {
    let n = 0;
    for (const arzt of AERZTE) for (const t of WOCHENTAGE) {
      const e = plan[arzt.id]?.[t.id];
      if (e?.status === 'arbeit') n += (e.blocks || []).filter(b => blockBrauchtZimmer(b) && !b.zimmer).length;
    }
    return n;
  }, [plan]);

  return (
    <div className="min-h-screen bg-stone-50 font-sans text-stone-800">
      <header className="bg-stone-50 border-b border-stone-200">
        <div className="max-w-[1600px] mx-auto px-6 py-5 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-5 flex-wrap">
            <div>
              <h1 className="font-display text-3xl font-semibold text-stone-900 tracking-tight">Dienstplan</h1>
              <p className="text-stone-500 text-sm mt-0.5">
                citypraxis · Mo–Do · {tageInfo[0].vollDatum} – {tageInfo[3].vollDatum}
              </p>
            </div>
            <div className="flex items-center gap-1 bg-white border border-stone-200 rounded-lg p-1 shadow-sm">
              <button
                onClick={() => setAktuelleWoche(w => wocheNavigieren(w.jahr, w.woche, -1))}
                className="p-1.5 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded"
                title="Vorherige Woche">
                <ChevronLeft size={18}/>
              </button>
              <div className="px-3 py-1 text-center min-w-[9rem]">
                <div className="text-[10px] uppercase tracking-widest text-stone-500 font-semibold">Kalenderwoche</div>
                <div className="font-display font-semibold text-stone-900 tabular-nums text-lg leading-tight">
                  KW {aktuelleWoche.woche} · {aktuelleWoche.jahr}
                </div>
              </div>
              <button
                onClick={() => setAktuelleWoche(w => wocheNavigieren(w.jahr, w.woche, 1))}
                className="p-1.5 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded"
                title="Nächste Woche">
                <ChevronRight size={18}/>
              </button>
              <button
                onClick={() => setAktuelleWoche(isoWochenInfo(new Date()))}
                className="px-2 py-1 text-[11px] font-medium text-brand-700 hover:text-brand-800 hover:bg-brand-50 rounded border-l border-stone-200 ml-1"
                title="Zur aktuellen Woche springen">
                Heute
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={zimmerAutoAlle}
              className="flex items-center gap-2 px-4 py-2 bg-brand-500 text-stone-900 rounded text-sm font-semibold hover:bg-brand-600 shadow-sm"
              title="Zimmer automatisch für die ganze Woche zuweisen">
              <Wand2 size={15}/> Zimmer auto
            </button>

            <div className="flex items-center bg-white border border-stone-300 rounded shadow-sm overflow-hidden">
              <button onClick={() => drucken(tab === 'zimmer' ? 'zimmerplan' : 'wochenplan')}
                className="flex items-center gap-2 px-4 py-2 text-sm text-stone-800 hover:bg-stone-100"
                title="Aktuelle Ansicht ausdrucken (DIN A4)">
                <Printer size={15}/> Drucken
              </button>
              <div className="w-px self-stretch bg-stone-300"/>
              <button onClick={() => drucken('wochenplan')}
                className="px-2 py-2 text-xs text-stone-500 hover:bg-stone-100"
                title="Wochenplan drucken">WP</button>
              <button onClick={() => drucken('zimmerplan')}
                className="px-2 py-2 text-xs text-stone-500 hover:bg-stone-100 border-l border-stone-200"
                title="Zimmerplan des angezeigten Tages drucken">ZP</button>
            </div>

            {/* Sichern-Menü */}
            <div className="relative">
              <button onClick={() => setSicherungsMenuOffen(v => !v)}
                className={`flex items-center gap-2 px-4 py-2 rounded text-sm font-semibold shadow-sm border
                  ${tageSeitSicherung !== null && tageSeitSicherung >= 14
                    ? 'bg-orange-100 border-orange-400 text-orange-900 hover:bg-orange-200'
                    : 'bg-white border-stone-300 text-stone-800 hover:bg-stone-100'}`}
                title="Backup / Wiederherstellen">
                <Save size={15}/> Sichern
                {tageSeitSicherung !== null && tageSeitSicherung >= 14 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 bg-orange-500 text-white rounded">!</span>
                )}
              </button>
              {sicherungsMenuOffen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setSicherungsMenuOffen(false)}/>
                  <div className="absolute right-0 mt-2 w-80 bg-white border border-stone-200 rounded-lg shadow-xl z-40 overflow-hidden">
                    <div className="px-4 py-3 bg-stone-50 border-b border-stone-200">
                      <div className="text-xs font-semibold tracking-widest text-stone-500 uppercase">Sicherung</div>
                      <div className="text-[11px] text-stone-500 mt-0.5">
                        {letztesBackup
                          ? `Letzte Sicherung: ${new Date(letztesBackup).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'})} um ${new Date(letztesBackup).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})} Uhr${tageSeitSicherung !== null ? ` (${tageSeitSicherung} Tag${tageSeitSicherung===1?'':'e'} her)` : ''}`
                          : 'Noch keine Sicherungs-Datei erstellt.'}
                      </div>
                    </div>
                    <button onClick={sicherungExportieren}
                      className="w-full text-left px-4 py-3 hover:bg-stone-50 border-b border-stone-100 flex items-start gap-3">
                      <Download size={16} className="text-brand-700 mt-0.5 shrink-0"/>
                      <div>
                        <div className="text-sm font-medium text-stone-900">Als Datei sichern (.json)</div>
                        <div className="text-[11px] text-stone-500 mt-0.5">Lade alle Wochen, Zimmer, Urlaube und den Verlauf als einzelne Datei herunter. Abspeichern auf USB-Stick, iCloud, Dropbox, Google Drive …</div>
                      </div>
                    </button>
                    <button onClick={importTrigger}
                      className="w-full text-left px-4 py-3 hover:bg-stone-50 border-b border-stone-100 flex items-start gap-3">
                      <Upload size={16} className="text-brand-700 mt-0.5 shrink-0"/>
                      <div>
                        <div className="text-sm font-medium text-stone-900">Aus Datei wiederherstellen</div>
                        <div className="text-[11px] text-stone-500 mt-0.5">Importiere eine frühere Sicherungs-Datei. Auf dem aktuellen Gerät wird der bisherige Stand überschrieben (nach Rückfrage).</div>
                      </div>
                    </button>
                    <button onClick={exportCSV}
                      className="w-full text-left px-4 py-3 hover:bg-stone-50 flex items-start gap-3">
                      <HardDrive size={16} className="text-stone-500 mt-0.5 shrink-0"/>
                      <div>
                        <div className="text-sm font-medium text-stone-900">CSV-Export dieser Woche</div>
                        <div className="text-[11px] text-stone-500 mt-0.5">Tabellenformat zum Öffnen in Excel oder Numbers — nur die angezeigte Kalenderwoche.</div>
                      </div>
                    </button>
                  </div>
                </>
              )}
            </div>

            <button onClick={zuruecksetzen} className="px-4 py-2 text-sm text-stone-500 hover:text-stone-800">KW zurücksetzen</button>

            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              onChange={importAusDialog}
              className="hidden"
            />
          </div>
        </div>

        <div className="max-w-[1600px] mx-auto px-6 flex items-center gap-1 no-print">
          {[
            { id: 'woche',   label: 'Wochenplan', icon: <Calendar size={14}/> },
            { id: 'zimmer',  label: 'Zimmerplan', icon: <Grid3x3 size={14}/> },
            { id: 'urlaub',  label: `Urlaub${urlaube.length ? ' · ' + urlaube.length : ''}`, icon: <Umbrella size={14}/> },
            { id: 'uebersicht', label: 'Jahresübersicht', icon: <CalendarDays size={14}/> },
            { id: 'verlauf', label: `Verlauf${verlauf.length ? ' · ' + verlauf.length : ''}`, icon: <Clock size={14}/> },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
                tab === t.id ? 'border-brand-500 text-stone-900' : 'border-transparent text-stone-500 hover:text-stone-800'
              }`}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </header>

      {/* Backup-Erinnerungs-Banner — erscheint ab 14 Tagen ohne Sicherung oder wenn nie eine Sicherung erstellt wurde */}
      {loaded && (letztesBackup == null || (tageSeitSicherung !== null && tageSeitSicherung >= 14)) && (
        <div className="max-w-[1600px] mx-auto px-6 pt-4 no-print">
          <div className="bg-orange-50 border border-orange-200 rounded-lg px-4 py-3 flex items-center gap-3 flex-wrap">
            <Save size={18} className="text-orange-600 shrink-0"/>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-orange-900">
                {letztesBackup == null
                  ? 'Noch keine Sicherung erstellt'
                  : `Letzte Sicherung ist ${tageSeitSicherung} Tage alt`}
              </div>
              <div className="text-xs text-orange-800/80 mt-0.5">
                Lade den aktuellen Stand als Datei herunter, damit du deine Planung nicht verlierst (z. B. beim Wechsel auf ein anderes Gerät oder bei geleertem Browser-Cache).
              </div>
            </div>
            <button onClick={sicherungExportieren}
              className="px-3 py-1.5 bg-orange-500 text-white rounded text-xs font-semibold hover:bg-orange-600 flex items-center gap-1.5">
              <Download size={13}/> Jetzt sichern
            </button>
          </div>
        </div>
      )}

      <div className="max-w-[1600px] mx-auto px-6 py-4 grid grid-cols-2 md:grid-cols-4 gap-3 no-print">
        <Kennzahl icon={<Users size={16}/>} label="Ärzte" wert="13" detail="6 Chefs · 1 FÄ · 6 Assis"/>
        <Kennzahl icon={<Home size={16}/>} label="Zimmer" wert="7" detail="+ Sono + EKG (Funktion)"/>
        <Kennzahl icon={<AlertCircle size={16}/>} label="Verstöße" wert={String(verstoesse.filter(v => v.level === 'fehler').length)}
          detail={`${verstoesse.filter(v => v.level === 'warnung').length} Warnungen`}
          akzent={verstoesse.filter(v => v.level === 'fehler').length > 0 ? 'rot' : 'gruen'}/>
        <Kennzahl icon={<Grid3x3 size={16}/>} label="Ohne Zimmer" wert={String(unzugeordnetGesamt)}
          detail="Blöcke ohne Zuweisung" akzent={unzugeordnetGesamt > 0 ? 'rot' : 'gruen'}/>
      </div>

      <main className="max-w-[1600px] mx-auto px-6 pb-8 space-y-6">
        {tab === 'woche' && (
          <>
            {(() => {
              // Abwesenheiten pro Tag sammeln
              const abwesend = {};
              for (const tag of tageInfo) {
                abwesend[tag.id] = [];
                for (const arzt of AERZTE) {
                  const e = plan[arzt.id]?.[tag.id];
                  if (e?.status === 'urlaub' || e?.status === 'krank') {
                    abwesend[tag.id].push({ arzt, status: e.status });
                  }
                }
              }
              const tageMitAbwesenheit = tageInfo.filter(t => abwesend[t.id].length > 0);
              if (tageMitAbwesenheit.length === 0) return null;
              return (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Info size={18} className="text-amber-700 mt-0.5 shrink-0"/>
                    <div className="flex-1">
                      <div className="font-medium text-amber-900 text-sm mb-2">Abwesenheiten — Umplanungshinweise</div>
                      <ul className="space-y-1.5">
                        {tageMitAbwesenheit.map(tag => {
                          const pd = PUFFER_DIENSTE[tag.id];
                          const pufferArzt = pd ? AERZTE.find(a => a.id === pd.arztId) : null;
                          const pufferEintrag = pufferArzt ? plan[pufferArzt.id]?.[tag.id] : null;
                          const pufferBlock = pufferEintrag?.blocks?.find(b => b.puffer);
                          const pufferVerfuegbar = pufferArzt && pufferEintrag?.status === 'arbeit'
                            && !abwesend[tag.id].some(ab => ab.arzt.id === pufferArzt.id)
                            && !!pufferBlock;
                          const hbPufferAktiv = pufferBlock?.pufferStatus === 'aktiv';

                          const vd = VSS_PUFFER[tag.id];
                          const vsspArzt = vd ? AERZTE.find(a => a.id === vd.arztId) : null;
                          const vsspEintrag = vsspArzt ? plan[vsspArzt.id]?.[tag.id] : null;
                          const vsspBlock = vsspEintrag?.blocks?.find(b => b.vssp);
                          const vsspVerfuegbar = vsspArzt && vsspEintrag?.status === 'arbeit'
                            && !abwesend[tag.id].some(ab => ab.arzt.id === vsspArzt.id)
                            && !!vsspBlock;
                          const vssPufferAktiv = vsspBlock?.vsspStatus === 'aktiv';

                          const flexAusfall = abwesend[tag.id].some(ab => {
                            const normal = ASSIS_NORMAL[ab.arzt.id]?.[tag.id];
                            return normal?.flex === true;
                          });

                          return (
                            <li key={tag.id} className="text-xs text-stone-700 flex items-start gap-2 flex-wrap">
                              <span className="font-semibold text-amber-900">{tag.label}:</span>
                              <span>
                                {abwesend[tag.id].map(ab => {
                                  const normal = ASSIS_NORMAL[ab.arzt.id]?.[tag.id];
                                  return (
                                    <span key={ab.arzt.id} className="mr-2">
                                      {ab.arzt.kurz} ({ab.status === 'urlaub' ? 'Urlaub' : 'krank'}{normal?.flex ? ', Flex-Tag' : ''})
                                    </span>
                                  );
                                })}
                              </span>
                              {pufferArzt && (
                                <span className="text-stone-500">
                                  HB-Puffer: {pufferArzt.kurz}
                                  {!pufferVerfuegbar && <span className="text-red-700 ml-1">· n.v.</span>}
                                  {hbPufferAktiv && <span className="text-violet-700 ml-1">· aktiv 🏠</span>}
                                </span>
                              )}
                              {pufferVerfuegbar && !hbPufferAktiv && (
                                <button onClick={() => {
                                  const neu = JSON.parse(JSON.stringify(pufferEintrag));
                                  const pb = neu.blocks.find(b => b.puffer);
                                  if (pb) { pb.pufferStatus = 'aktiv'; pb.zimmer = ''; }
                                  saveEintrag(pufferArzt.id, tag.id, neu);
                                }}
                                className="px-2 py-0.5 bg-violet-600 text-white rounded text-[10px] font-medium hover:bg-violet-700">
                                  HB-Puffer aktivieren
                                </button>
                              )}
                              {hbPufferAktiv && (
                                <button onClick={() => {
                                  const neu = JSON.parse(JSON.stringify(pufferEintrag));
                                  const pb = neu.blocks.find(b => b.puffer);
                                  if (pb) pb.pufferStatus = 'sprechstunde';
                                  saveEintrag(pufferArzt.id, tag.id, neu);
                                }}
                                className="px-2 py-0.5 bg-stone-200 text-stone-700 rounded text-[10px] font-medium hover:bg-stone-300">
                                  zurück
                                </button>
                              )}

                              {vsspArzt && (
                                <span className="text-stone-500 ml-2">
                                  VSS-Puffer: {vsspArzt.kurz}
                                  {!vsspVerfuegbar && <span className="text-red-700 ml-1">· n.v.</span>}
                                  {vssPufferAktiv && <span className="text-sky-700 ml-1">· aktiv 📹</span>}
                                </span>
                              )}
                              {vsspVerfuegbar && !vssPufferAktiv && flexAusfall && (
                                <button onClick={() => {
                                  const neu = JSON.parse(JSON.stringify(vsspEintrag));
                                  const vb = neu.blocks.find(b => b.vssp);
                                  if (vb) { vb.vsspStatus = 'aktiv'; vb.zimmer = ''; }
                                  saveEintrag(vsspArzt.id, tag.id, neu);
                                }}
                                className="px-2 py-0.5 bg-sky-600 text-white rounded text-[10px] font-medium hover:bg-sky-700">
                                  VSS-Puffer aktivieren
                                </button>
                              )}
                              {vssPufferAktiv && (
                                <button onClick={() => {
                                  const neu = JSON.parse(JSON.stringify(vsspEintrag));
                                  const vb = neu.blocks.find(b => b.vssp);
                                  if (vb) vb.vsspStatus = 'sprechstunde';
                                  saveEintrag(vsspArzt.id, tag.id, neu);
                                }}
                                className="px-2 py-0.5 bg-stone-200 text-stone-700 rounded text-[10px] font-medium hover:bg-stone-300">
                                  zurück
                                </button>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                      <div className="text-[11px] text-stone-500 mt-2">
                        <span className="font-semibold text-violet-800">HB-Puffer</span> = letzte 2 h eines festen Assis, normal Sprechstunde im Zimmer. Bei Ausfall: Hausbesuche/Vertretung ohne Zimmer.{' '}
                        <span className="font-semibold text-sky-800">VSS-Puffer</span> = 12–14 Uhr eines festen Assis, normal Sprechstunde im Zimmer. Bei Flex-Tag-Ausfall: Videosprechstunde ohne Zimmer.
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {(() => {
              const tageMitAbw = tageInfo.filter(t =>
                AERZTE.some(a => {
                  const e = plan[a.id]?.[t.id];
                  return e?.status === 'urlaub' || e?.status === 'krank';
                })
              );
              if (tageMitAbw.length === 0) return null;

              const proTag = tageMitAbw.map(t => ({
                tag: t,
                gruppen: generiereVertretungsVorschlaege(plan, t.id),
              })).filter(x => x.gruppen.length > 0);
              if (proTag.length === 0) return null;

              const anwendenVorschlag = (tagId, v) => {
                const arzt = AERZTE.find(a => a.id === v.arztId);
                const alt = plan[arzt.id]?.[tagId];
                const neu = {
                  status: 'arbeit',
                  blocks: v.neueBlocks.map(b => ({ ...b })),
                  flex: v.flexAufgehoben ? false : !!alt?.flex,
                };
                const tag = WOCHENTAGE.find(t => t.id === tagId);
                setPlan(p => ({ ...p, [arzt.id]: { ...p[arzt.id], [tagId]: neu } }));
                logEintrag(`Vertretung: ${arzt.kurz} ${tag.label} — ${v.kommentar}`);
              };

              const ablehnen = (id) => setAbgelehnt(prev => { const n = new Set(prev); n.add(id); return n; });
              const stufeFreigeben = (key, stufe) => setStufenAuf(prev => ({ ...prev, [key]: stufe }));
              const alleAbgelehnteZuruecksetzen = () => {
                setAbgelehnt(new Set());
                setStufenAuf({});
              };

              // Zählen: wie viele Vorschläge insgesamt, wie viele abgelehnt
              let totalVorschlaege = 0, totalAbgelehnt = 0;
              for (const { gruppen } of proTag) for (const g of gruppen) for (const v of g.vorschlaege) {
                totalVorschlaege++;
                if (abgelehnt.has(v.id)) totalAbgelehnt++;
              }

              const stufenLabel = (s) => {
                if (s === 0) return 'Keine Regelbrüche';
                if (s === 1) return '1 kleiner Regelbruch';
                if (s <= 3) return `${s} kleinere Regelbrüche`;
                if (s <= 5) return `${s} Regelbrüche (mittel)`;
                return `${s} Regelbrüche (viele Kompromisse)`;
              };
              const stufenFarbe = (s) => {
                if (s === 0) return { bg: 'bg-emerald-50/70', border: 'border-emerald-200', text: 'text-emerald-900', dot: 'bg-emerald-500' };
                if (s <= 2)  return { bg: 'bg-amber-50/70',  border: 'border-amber-200',  text: 'text-amber-900',  dot: 'bg-amber-500' };
                if (s <= 4)  return { bg: 'bg-orange-50/70', border: 'border-orange-200', text: 'text-orange-900', dot: 'bg-orange-500' };
                return { bg: 'bg-red-50/70', border: 'border-red-200', text: 'text-red-900', dot: 'bg-red-500' };
              };

              return (
                <div className="bg-stone-50 border border-stone-200 rounded-lg overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-stone-200 bg-gradient-to-r from-brand-50 to-transparent">
                    <div className="flex items-center gap-2">
                      <Wand2 size={16} className="text-brand-700"/>
                      <h2 className="font-display text-lg font-semibold text-stone-900">Vertretungs-Assistent</h2>
                      <span className="text-xs text-stone-500">· Verschiebungen ohne Veränderung der Gesamtarbeitszeit</span>
                    </div>
                    {totalAbgelehnt > 0 && (
                      <button onClick={alleAbgelehnteZuruecksetzen}
                        className="text-xs text-stone-500 hover:text-stone-900 underline underline-offset-2">
                        {totalAbgelehnt} abgelehnt · zurücksetzen
                      </button>
                    )}
                  </div>
                  <div className="divide-y divide-stone-100">
                    {proTag.map(({ tag, gruppen }) => (
                      <div key={tag.id} className="px-5 py-4">
                        <div className="text-xs font-semibold tracking-wide text-stone-500 uppercase mb-3">{tag.label}</div>
                        <div className="space-y-4">
                          {gruppen.map((g, gi) => {
                            const l = g.luecke;
                            const lueckeKey = `${tag.id}-${gi}`;
                            const istAbend = l.s >= 19*60;
                            const anzahlText = l.typ === 'chef'
                              ? `Kein Chef in ${minZuZeit(l.s)}–${minZuZeit(l.e)}`
                              : `Nur ${l.minAnzahl}/${l.ziel} Ärzte in ${minZuZeit(l.s)}–${minZuZeit(l.e)} (${l.zielLabel})`;

                            // Vorschläge nach Stufe bündeln, abgelehnte ausfiltern
                            const offeneProStufe = {};
                            const alleStufen = new Set();
                            for (const v of g.vorschlaege) {
                              alleStufen.add(v.stufe);
                              if (!abgelehnt.has(v.id)) (offeneProStufe[v.stufe] ??= []).push(v);
                            }
                            const stufenListe = [...alleStufen].sort((a,b) => a-b);
                            const aktiveStufe = stufenListe.find(s => (offeneProStufe[s]?.length ?? 0) > 0);
                            const explizit = stufenAuf[lueckeKey];
                            const maxSichtbar = explizit != null
                              ? Math.max(explizit, aktiveStufe ?? -1)
                              : (aktiveStufe ?? -1);
                            const zuZeigen = stufenListe.filter(s => s <= maxSichtbar && (offeneProStufe[s]?.length ?? 0) > 0);
                            const naechste = stufenListe.find(s => s > maxSichtbar && (offeneProStufe[s]?.length ?? 0) > 0);

                            return (
                              <div key={gi} className="bg-white rounded border border-stone-200 overflow-hidden">
                                <div className={`px-4 py-2.5 flex items-center gap-2 border-b border-stone-200 ${
                                  istAbend ? 'bg-indigo-50/60' : 'bg-amber-50/60'
                                }`}>
                                  <AlertCircle size={14} className={istAbend ? 'text-indigo-700' : 'text-amber-800'}/>
                                  <span className="text-sm font-medium text-stone-800">{anzahlText}</span>
                                  {l.chefFehlt && <span className="text-[10px] px-1.5 py-0.5 bg-indigo-600 text-white rounded font-semibold tracking-wide">CHEF-BONUS</span>}
                                </div>

                                {zuZeigen.length === 0 ? (
                                  <div className="px-4 py-3 text-xs text-stone-500 italic">
                                    {g.vorschlaege.length === 0
                                      ? 'Kein konfliktfreier Vorschlag möglich. Manuell prüfen — evtl. Öffnungszeit anpassen oder externe Vertretung.'
                                      : 'Alle Vorschläge abgelehnt. Oben rechts „zurücksetzen" klicken, falls doch jemand in Frage kommt.'}
                                  </div>
                                ) : (
                                  zuZeigen.map(stufe => {
                                    const f = stufenFarbe(stufe);
                                    return (
                                      <div key={stufe}>
                                        <div className={`px-4 py-1.5 text-[10px] font-semibold tracking-wide uppercase flex items-center gap-2 border-b ${f.bg} ${f.border} ${f.text}`}>
                                          <span className={`inline-block w-1.5 h-1.5 rounded-full ${f.dot}`}/>
                                          {stufenLabel(stufe)} <span className="opacity-60">· {offeneProStufe[stufe].length} {offeneProStufe[stufe].length === 1 ? 'Option' : 'Optionen'}</span>
                                        </div>
                                        <ul className="divide-y divide-stone-100">
                                          {offeneProStufe[stufe].map(v => {
                                            const farbe = ARZT_FARBEN[v.arztId];
                                            const neuStart = Math.min(...v.neueBlocks.map(b => zeitZuMin(b.s)));
                                            const neuEnde  = Math.max(...v.neueBlocks.map(b => zeitZuMin(b.e)));
                                            return (
                                              <li key={v.id} className="px-4 py-2.5 flex items-start gap-3 hover:bg-stone-50/60">
                                                <span className={`inline-block w-2 h-2 rounded-sm mt-1.5 ${farbe?.dot} shrink-0`}/>
                                                <div className="flex-1 min-w-0">
                                                  <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="text-sm font-medium text-stone-900">{v.arzt.name}</span>
                                                    <span className="text-[10px] uppercase tracking-wide text-stone-500 bg-stone-100 px-1.5 py-0.5 rounded">
                                                      {v.arzt.rolle === 'chef' ? 'Chef' : v.arzt.rolle === 'facharzt' ? 'FÄ' : 'Assi'} · {v.arzt.prozent}%
                                                    </span>
                                                    {v.typ === 'verschieben' && (
                                                      <span className="text-[10px] uppercase tracking-wide text-emerald-900 bg-emerald-100 px-1.5 py-0.5 rounded">
                                                        Verschieben ({v.delta > 0 ? '+' : ''}{v.delta} min)
                                                      </span>
                                                    )}
                                                    {v.typ === 'einspringen' && (
                                                      <span className="text-[10px] uppercase tracking-wide text-amber-900 bg-amber-100 px-1.5 py-0.5 rounded">
                                                        {v.flexAufgehoben ? 'Flex-Tag opfern' : 'Einspringen'}
                                                      </span>
                                                    )}
                                                    {v.lueckeVoll
                                                      ? <span className="text-[10px] uppercase tracking-wide text-stone-700 bg-emerald-100 px-1.5 py-0.5 rounded">Lücke 100%</span>
                                                      : <span className="text-[10px] uppercase tracking-wide text-stone-700 bg-stone-100 px-1.5 py-0.5 rounded">Lücke {Math.round(100*v.lueckeAbdeckung/(v.lueckeE-v.lueckeS))}%</span>
                                                    }
                                                  </div>
                                                  <div className="text-xs text-stone-700 mt-0.5 tabular-nums">
                                                    {v.kommentar}
                                                  </div>
                                                  {v.brueche.length > 0 && (
                                                    <div className="flex items-center gap-1.5 flex-wrap mt-1">
                                                      {v.brueche.map((b, bi) => (
                                                        <span key={bi} className={`text-[10px] px-1.5 py-0.5 rounded ${
                                                          b.schwere === 'gross' ? 'bg-red-50 text-red-800 border border-red-200'
                                                          : b.schwere === 'mittel' ? 'bg-amber-50 text-amber-900 border border-amber-200'
                                                          : 'bg-stone-50 text-stone-700 border border-stone-200'
                                                        }`}>
                                                          {b.text}
                                                        </span>
                                                      ))}
                                                    </div>
                                                  )}
                                                </div>
                                                <div className="flex items-center gap-1 shrink-0">
                                                  <button onClick={() => anwendenVorschlag(tag.id, v)}
                                                    className="px-3 py-1.5 bg-stone-900 text-stone-50 rounded text-xs font-medium hover:bg-stone-800">
                                                    Übernehmen
                                                  </button>
                                                  <button onClick={() => ablehnen(v.id)}
                                                    title="Vorschlag zurückstellen — nächste Option wird angezeigt"
                                                    className="px-2 py-1.5 text-stone-500 hover:text-red-700 hover:bg-red-50 rounded text-xs">
                                                    <X size={14}/>
                                                  </button>
                                                </div>
                                              </li>
                                            );
                                          })}
                                        </ul>
                                      </div>
                                    );
                                  })
                                )}

                                {naechste != null && (
                                  <div className="px-4 py-2.5 border-t border-stone-200 bg-stone-50 flex items-center justify-between gap-2">
                                    <span className="text-[11px] text-stone-500">
                                      Weitere Optionen verfügbar — brechen {naechste} Regel{naechste > 1 ? 'n' : ''} ({offeneProStufe[naechste].length})
                                    </span>
                                    <button onClick={() => stufeFreigeben(lueckeKey, naechste)}
                                      className="px-2.5 py-1 bg-white border border-stone-300 rounded text-[11px] font-medium text-stone-700 hover:bg-stone-100">
                                      Kompromiss zulassen →
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="px-5 py-3 text-[11px] text-stone-500 bg-stone-50 border-t border-stone-200 leading-relaxed">
                    <span className="font-semibold text-stone-700">Logik:</span>{' '}
                    Die Dienste werden verschoben, die Gesamtarbeitszeit jedes Arztes bleibt gleich.
                    Härtgrenzen sind ArbZG-Fehler (max. 10 h/Tag, 11 h Ruhezeit, 60 min Pause bei &gt;6 h) und die Öffnungszeit 07:00–21:00 — Vorschläge mit diesen Verstößen erscheinen nie.
                    Weiche Regeln (Chef in Spätschicht, voller Lückenschluss, Verschiebungsgröße, Teilzeit-Soll) werden als „Regelbrüche" markiert; mit <span className="font-semibold">Kompromiss zulassen</span> werden Optionen mit mehr Brüchen sichtbar. Einspringen (Mehrarbeit) gilt ebenfalls als Bruch.
                  </div>
                </div>
              );
            })()}

            <div className="bg-stone-50 border border-stone-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-stone-100 border-b border-stone-200">
                      <th className="sticky left-0 bg-stone-100 text-left px-4 py-3 text-xs font-semibold tracking-wide text-stone-500 uppercase w-48 border-r border-stone-200">Arzt</th>
                      {tageInfo.map(t => (
                        <th key={t.id} className={`text-left px-4 py-3 text-xs font-semibold tracking-wide uppercase min-w-[180px] ${t.feiertag ? 'bg-stone-200/70' : ''}`}>
                          <span className="text-stone-500">{t.label}</span>
                          <span className="text-stone-400 font-normal normal-case"> · {t.datum}</span>
                          {t.feiertag && (
                            <div className="text-[10px] normal-case font-medium text-stone-600 mt-0.5">🏛 {t.feiertag}</div>
                          )}
                        </th>
                      ))}
                      <th className="text-left px-4 py-3 text-xs font-semibold tracking-wide text-stone-500 uppercase w-24 bg-stone-100">Ist / Soll</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-brand-50/60">
                      <td colSpan={6} className="px-4 py-1.5 text-[11px] font-semibold tracking-widest text-brand-800 uppercase">Chefs · ohne Pausenpflicht</td>
                    </tr>
                    {chefs.map(arzt => {
                      const s = statPro(arzt);
                      return (
                        <tr key={arzt.id} className="border-t border-stone-200 hover:bg-stone-50/60">
                          <td className="sticky left-0 bg-stone-50 px-4 py-3 border-r border-stone-200 align-top">
                            <div className="flex items-center gap-2">
                              <span className={`inline-block w-2 h-2 rounded-sm ${ARZT_FARBEN[arzt.id]?.dot}`}/>
                              <div>
                                <div className="font-medium text-stone-900 text-sm">{arzt.name}</div>
                                <div className="text-stone-500 text-xs">{arzt.prozent}% · {arzt.zimmer?.join(', ') || '—'}</div>
                              </div>
                            </div>
                          </td>
                          {tageInfo.map(t => {
                            const e = plan[arzt.id]?.[t.id];
                            const fehler = verstoesseJeZelle[`${arzt.id}:${t.id}`] || [];
                            const istFeiertag = e?.status === 'feiertag';
                            return (
                              <td key={t.id} onClick={() => !istFeiertag && setEditing({ arztId: arzt.id, tag: t })}
                                className={`px-4 py-3 align-top border-r border-stone-100 group relative ${
                                  istFeiertag ? 'bg-stone-100/70 cursor-not-allowed' : 'cursor-pointer'
                                } ${fehler.length ? 'bg-red-50' : ''}`}>
                                <ZelleInhalt eintrag={e}/>
                                {!istFeiertag && <Edit3 size={12} className="absolute top-2 right-2 text-stone-300 opacity-0 group-hover:opacity-100"/>}
                              </td>
                            );
                          })}
                          <td className="px-4 py-3 align-top text-xs tabular-nums text-stone-600">
                            <div>{s.ist.toFixed(1)}h</div>
                            <div className="text-stone-400">—</div>
                          </td>
                        </tr>
                      );
                    })}

                    <tr className="bg-stone-100">
                      <td colSpan={6} className="px-4 py-1.5 text-[11px] font-semibold tracking-widest text-stone-600 uppercase">Fachärztin & Assistent:innen · ArbZG-pflichtig</td>
                    </tr>
                    {assis.map(arzt => {
                      const s = statPro(arzt);
                      const diff = s.ist - s.soll;
                      const diffFarbe = Math.abs(diff) <= 2 ? 'text-emerald-700' : 'text-red-700';
                      return (
                        <tr key={arzt.id} className="border-t border-stone-200 hover:bg-stone-50/60">
                          <td className="sticky left-0 bg-stone-50 px-4 py-3 border-r border-stone-200 align-top">
                            <div className="flex items-center gap-2">
                              <span className={`inline-block w-2 h-2 rounded-sm ${ARZT_FARBEN[arzt.id]?.dot}`}/>
                              <div>
                                <div className="font-medium text-stone-900 text-sm">{arzt.name}</div>
                                <div className="text-stone-500 text-xs">{arzt.prozent}% · {arzt.rolle === 'facharzt' ? 'FÄ' : 'Assi'}</div>
                              </div>
                            </div>
                          </td>
                          {tageInfo.map(t => {
                            const e = plan[arzt.id]?.[t.id];
                            const fehler = verstoesseJeZelle[`${arzt.id}:${t.id}`] || [];
                            const istFeiertag = e?.status === 'feiertag';
                            return (
                              <td key={t.id} onClick={() => !istFeiertag && setEditing({ arztId: arzt.id, tag: t })}
                                className={`px-4 py-3 align-top border-r border-stone-100 group relative ${
                                  istFeiertag ? 'bg-stone-100/70 cursor-not-allowed' : 'cursor-pointer'
                                } ${fehler.length ? 'bg-red-50' : ''}`}>
                                <ZelleInhalt eintrag={e}/>
                                {fehler.length > 0 && (
                                  <div className="absolute bottom-1 right-2 text-red-600 text-[10px] flex items-center gap-1">
                                    <AlertCircle size={10}/> {fehler.length}
                                  </div>
                                )}
                                {!istFeiertag && <Edit3 size={12} className="absolute top-2 right-2 text-stone-300 opacity-0 group-hover:opacity-100"/>}
                              </td>
                            );
                          })}
                          <td className={`px-4 py-3 align-top text-xs tabular-nums ${diffFarbe}`}>
                            <div className="font-semibold">{s.ist.toFixed(1)}h</div>
                            <div className="text-stone-400">{s.soll}h</div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {verstoesse.length > 0 ? (
              <div className="bg-stone-50 border border-stone-200 rounded-lg p-5">
                <h2 className="font-display text-xl font-semibold text-stone-900 mb-3 flex items-center gap-2">
                  <AlertCircle size={18} className="text-red-600"/> Regelprüfung & Lösungsvorschläge
                </h2>
                <ul className="space-y-3">
                  {verstoesse.map((v, i) => {
                    const arzt = AERZTE.find(a => a.id === v.arztId);
                    const tag = WOCHENTAGE.find(t => t.id === v.tag);
                    return (
                      <li key={i} className={`text-sm p-3 rounded border ${
                        v.level === 'fehler' ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200'
                      }`}>
                        <div className="flex items-start gap-2">
                          <span className={v.level === 'fehler' ? 'text-red-600' : 'text-amber-700'}>
                            {v.level === 'fehler' ? '●' : '○'}
                          </span>
                          <div className="flex-1">
                            <div className="text-stone-800">
                              {arzt ? <span className="font-medium">{arzt.name}</span> : <span className="font-medium">{tag?.label}</span>}
                              {arzt && tag ? <span className="text-stone-500"> · {tag.label}</span> : null}
                              <span className="text-stone-400"> — </span>
                              {v.text}
                            </div>
                            {v.loesung && (
                              <div className="text-xs text-stone-600 mt-1 flex items-start gap-1">
                                <Lightbulb size={12} className="mt-0.5 shrink-0"/> <span>{v.loesung}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-5 flex items-center gap-3">
                <CheckCircle2 size={20} className="text-emerald-700"/>
                <span className="text-emerald-900">Alle Regeln eingehalten.</span>
              </div>
            )}

            <div className="text-xs text-stone-500 leading-relaxed">
              <span className="font-semibold text-stone-700">Legende:</span>{' '}
              <span className="text-accent-700 font-semibold">HBR</span> Hausbesuch Runde ·
              <span className="text-accent-700 font-semibold ml-2">HBA</span> Akut ·
              <span className="text-accent-700 font-semibold ml-2">VSS</span> Videosprechstunde (individuell) ·
              <span className="text-accent-700 font-semibold ml-2">ST</span> Spätsprechstunde.{' '}
              <span className="text-violet-800 font-semibold ml-2">HB-Puffer</span> letzte 2h, bei Ausfall Hausbesuche ·
              <span className="text-sky-800 font-semibold ml-2">VSS-Puffer</span> 12–14 Uhr, bei Flex-Ausfall VSS.{' '}
              Beide Puffer laufen im Normalbetrieb als reguläre Sprechstunde im Zimmer.
              Arbeitszeit = Summe der Blöcke. Flex-Tage: Pause regelt Assistent selbst.
            </div>
          </>
        )}

        {tab === 'zimmer' && (
          <>
            <div className="flex items-center gap-1 bg-stone-50 border border-stone-200 rounded-lg p-1 w-fit flex-wrap">
              {tageInfo.map(t => (
                <button key={t.id} onClick={() => setZimmerTag(t.id)}
                  className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
                    zimmerTag === t.id ? 'bg-brand-500 text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                  } ${t.feiertag ? 'opacity-60' : ''}`}>
                  {t.label} <span className="opacity-60">{t.datum}</span>
                  {t.feiertag && <span className="ml-1 text-[10px]">🏛</span>}
                </button>
              ))}
            </div>

            <ZimmerGantt
              plan={plan}
              tagId={zimmerTag}
              onAuto={() => zimmerAutoTag(zimmerTag)}
              onEdit={(arztId, tagId) => setEditing({ arztId, tag: tageInfo.find(t => t.id === tagId) })}
              onZuweisen={zuweisenBlock}
            />

            <div className="text-xs text-stone-500 leading-relaxed">
              <span className="font-semibold text-stone-700">Automatik:</span>{' '}
              Beim ersten Öffnen eines Tages werden Zimmer anhand von Chef-Präferenz und Regeln automatisch verteilt.
              Reihenfolge: Chefs vor Assistenten, Ärzte mit wenigen Alternativen (Elsässer, Könneke) zuerst.
              Angestrebt wird ein Zimmer pro Arzt pro Tag (auch über die Pause hinweg).
              Manuelle Anpassungen bleiben erhalten; „Neu zuweisen" setzt den Tag zurück und verteilt neu.
              HB-/VSS-Blöcke erscheinen in der Zeile „Extern".
            </div>
          </>
        )}

        {tab === 'urlaub' && (
          <UrlaubsTab
            urlaube={urlaube}
            setUrlaube={setUrlaube}
            logEintrag={logEintrag}
            onJumpToWeek={(jahr, woche) => { setAktuelleWoche({ jahr, woche }); setTab('woche'); }}
          />
        )}

        {tab === 'uebersicht' && (
          <JahresUebersicht
            urlaube={urlaube}
            aktuellesJahr={aktuelleWoche.jahr}
            onJumpToWeek={(jahr, woche) => { setAktuelleWoche({ jahr, woche }); setTab('woche'); }}
          />
        )}

        {tab === 'verlauf' && (
          <div className="bg-stone-50 border border-stone-200 rounded-lg overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200">
              <div>
                <h2 className="font-display text-xl font-semibold text-stone-900 flex items-center gap-2">
                  <Clock size={18}/> Änderungs-Verlauf
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">Jede Plan-Änderung wird hier protokolliert. Älteste Einträge werden nach 200 Zeilen verworfen.</p>
              </div>
              {verlauf.length > 0 && (
                <button onClick={() => {
                  if (confirm('Gesamten Verlauf löschen?')) {
                    setVerlauf([]);
                  }
                }}
                className="text-xs text-stone-500 hover:text-red-700">Verlauf löschen</button>
              )}
            </div>
            {verlauf.length === 0 ? (
              <div className="px-5 py-8 text-center text-stone-500 text-sm italic">
                Noch keine Änderungen erfasst.
              </div>
            ) : (
              <ol className="divide-y divide-stone-100">
                {verlauf.map((v, i) => {
                  const d = new Date(v.ts);
                  const datum = d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' });
                  const zeit = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
                  return (
                    <li key={i} className="px-5 py-2.5 flex items-start gap-3 hover:bg-stone-100/50">
                      <span className="text-[10px] text-stone-400 tabular-nums pt-0.5 w-24 shrink-0">
                        {datum} · {zeit}
                      </span>
                      <span className="text-sm text-stone-800">{v.text}</span>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        )}
      </main>

      {editing && (
        <EditorModal
          eintrag={plan[editing.arztId]?.[editing.tag.id]}
          arzt={AERZTE.find(a => a.id === editing.arztId)}
          tag={editing.tag}
          onSave={(e) => saveEintrag(editing.arztId, editing.tag.id, e)}
          onClose={() => setEditing(null)}
        />
      )}

      {/* Druck-Fragment: unsichtbar am Bildschirm (print-only via CSS), nur beim Drucken aktiv */}
      {druckAnsicht === 'wochenplan' && (
        <div className="print-only">
          <DruckWochenplan plan={plan} tageInfo={tageInfo} aktuelleWoche={aktuelleWoche}/>
        </div>
      )}
      {druckAnsicht === 'zimmerplan' && (
        <div className="print-only">
          <DruckZimmerplan plan={plan} tagId={zimmerTag} tageInfo={tageInfo}/>
        </div>
      )}
    </div>
  );
}
