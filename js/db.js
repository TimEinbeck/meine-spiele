// Kleine Ablage für Bilder auf dem Gerät (IndexedDB). Ohne IndexedDB nur bis zum Schließen.
const DB = (() => {
  const mem = { paint: new Map(), photo: new Map() };
  const open = new Promise(res => {
    try {
      const r = indexedDB.open('spiele', 1);
      r.onupgradeneeded = () => { r.result.createObjectStore('paint', { keyPath: 'id' }); r.result.createObjectStore('photo', { keyPath: 'id' }); };
      r.onsuccess = () => res(r.result); r.onerror = r.onblocked = () => res(null);
    } catch { res(null); }
  });
  const run = async (st, mode, f, fb) => {
    const d = await open; if (!d) return fb(mem[st]);
    return new Promise((ok, no) => { const t = d.transaction(st, mode), q = f(t.objectStore(st)); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); });
  };
  return {
    all: st => run(st, 'readonly', s => s.getAll(), m => [...m.values()]).then(a => a.sort((x, y) => y.id - x.id)),
    put: (st, o) => run(st, 'readwrite', s => s.put(o), m => m.set(o.id, o)),
    del: (st, id) => run(st, 'readwrite', s => s.delete(id), m => m.delete(id))
  };
})();
