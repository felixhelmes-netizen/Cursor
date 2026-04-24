// Shim für window.storage: die Artifact-Umgebung auf claude.ai stellt eine
// asynchrone key-value-API bereit (window.storage.get/set). Außerhalb dieser
// Umgebung (z. B. lokal im Browser, als Standalone-HTML, als PWA) existiert
// sie nicht — dann spiegeln wir die API auf localStorage, damit der Schichtplan
// seine Daten (Pläne, Verlauf) genauso persistent ablegen kann.
//
// API-Kontrakt (Teilmenge):
//   await window.storage.get(key)   -> { value: string } | null
//   await window.storage.set(key, value) -> Promise<void>
//   await window.storage.delete(key)     -> Promise<void>
//
// Wichtig: NICHT überschreiben, falls window.storage schon existiert. So
// bleibt derselbe Code im Artifact UND als Standalone lauffähig.

(function installStorageShim() {
  if (typeof window === 'undefined') return;
  if (window.storage && typeof window.storage.get === 'function') return;

  const LS = (() => {
    try {
      const t = '__shim_test__';
      window.localStorage.setItem(t, '1');
      window.localStorage.removeItem(t);
      return window.localStorage;
    } catch {
      return null;
    }
  })();

  const memory = new Map();

  const api = {
    async get(key) {
      try {
        const raw = LS ? LS.getItem(key) : (memory.has(key) ? memory.get(key) : null);
        if (raw == null) return null;
        return { value: raw };
      } catch {
        return null;
      }
    },
    async set(key, value) {
      try {
        if (LS) LS.setItem(key, String(value));
        else memory.set(key, String(value));
      } catch (e) {
        // QuotaExceededError o.ä. leise ignorieren, Daten bleiben zur Laufzeit erhalten
        memory.set(key, String(value));
      }
    },
    async delete(key) {
      try {
        if (LS) LS.removeItem(key);
        memory.delete(key);
      } catch {}
    },
  };

  window.storage = api;
})();
