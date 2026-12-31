// Dónde viven los datos: en la nube de claude.ai, en la nube propia (portal, con llave), en este navegador (al abrirla suelta)
// o en memoria (ejemplo). Las cuatro variantes ofrecen lo mismo: put, remove, upload, removeFile, fileUrl.
(function () {
  'use strict';
  const { COLLECTIONS } = window.Biz;
  const empty = () => Object.fromEntries(COLLECTIONS.map((c) => [c, []]));

  const TYPES = {
    pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif',
    csv: 'text/csv', txt: 'text/plain', md: 'text/markdown',
  };
  const MAX_FILE = 32 * 1024 * 1024;
  function fileType(file) {
    const type = TYPES[file.name.split('.').pop().toLowerCase()];
    if (!type) throw new Error('Ese tipo de archivo no se admite. Guárdalo como PDF o imagen y vuelve a probar.');
    if (file.size > MAX_FILE) throw new Error('El archivo pasa de 32 MB. Redúcelo y vuelve a probar.');
    if (!file.size) throw new Error('El archivo está vacío.');
    return type;
  }

  async function cloud(onChange, onProblem) {
    const db = await window.claude.use('db');
    if (!db) throw new Error('No se puede abrir la base de datos. Comprueba que has entrado en tu cuenta y recarga la página.');
    const assets = await window.claude.use('assets');
    const data = empty();
    const confirmed = new Set();
    const queues = new Map();

    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => onProblem('Está tardando en responder. Tus datos siguen guardados; aparecerán cuando vuelva la conexión.'), 10000);
      for (const c of COLLECTIONS) {
        db.collection(c).onSnapshot((snap) => {
          data[c] = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
          if (!snap.metadata.fromCache) confirmed.add(c);
          // Hasta tener las cinco listas confirmadas no se enseña nada: podría parecer que faltan datos.
          if (confirmed.size < COLLECTIONS.length) return;
          clearTimeout(timer);
          resolve();
          onChange();
        }, (e) => {
          clearTimeout(timer);
          const err = new Error('Se ha perdido la conexión con tus datos. Recarga la página.');
          if (confirmed.size < COLLECTIONS.length) reject(err); else onProblem(err.message);
          console.error(c, e);
        });
      }
    });

    // Las escrituras de un mismo registro van en fila, nunca a la vez.
    function write(path, action) {
      const run = (queues.get(path) || Promise.resolve()).catch(() => {}).then(async () => {
        try { return await action(); } catch (e) {
          if (e.code !== 'unavailable') throw e;
          await new Promise((r) => setTimeout(r, 400 + Math.random() * 400));
          return action();
        }
      }).catch((e) => {
        console.error(path, e);
        throw new Error(e.code === 'quota_exceeded' ? 'No queda espacio para guardar más. Borra algo que no uses.' : 'No se ha podido guardar. Comprueba la conexión y vuelve a probar.');
      });
      queues.set(path, run);
      return run;
    }

    return {
      mode: 'cloud', data, canUpload: Boolean(assets),
      put: (c, rec) => write(`${c}/${rec.id}`, () => { const { id, ...body } = rec; return db.doc(`${c}/${id}`).set(body); }),
      remove: (c, id) => write(`${c}/${id}`, () => db.doc(`${c}/${id}`).delete()),
      async upload(file) {
        const type = fileType(file);
        try { return (await assets.upload(file, { type })).id; } catch (e) {
          console.error(e);
          throw new Error(e.code === 'unsupported_type' ? e.message : e.code === 'quota_or_state' ? 'No queda espacio para más archivos. Borra alguno que no uses.' : 'No se ha podido subir el archivo. Vuelve a probar.');
        }
      },
      removeFile: async (id) => { if (assets) await assets.delete(id); },
      fileUrl: (id) => `/_blob/${id}`,
    };
  }

  // Portal: habla con el robot de Supabase (supabase/functions/mi-vida/portal.js en el repositorio de Konsta).
  // La llave se guarda en el aparato; los datos, solo en memoria.
  const KEY = 'portal-llave';
  async function robot(onChange, onProblem, onLocked) {
    const { url, apikey } = window.PORTAL;
    const data = empty();
    let files = {}; let loaded = 0; let writes = 0;
    const key = () => localStorage.getItem(KEY) || '';
    const lock = (text) => { localStorage.removeItem(KEY); for (const c of COLLECTIONS) data[c] = []; files = {}; return Object.assign(new Error(text), { locked: true }); };
    async function call(action, more = {}) {
      let r;
      try { r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey }, body: JSON.stringify({ ...more, key: key(), action }) }); } catch { throw new Error('Sin conexión. Prueba otra vez en un momento.'); }
      const d = await r.json().catch(() => ({}));
      if (r.status === 403) { const e = lock(d.error || 'Llave incorrecta.'); if (loaded) { document.removeEventListener('visibilitychange', refresh); onLocked(e.message); } throw e; }
      if (!r.ok || !d.ok) throw new Error(d.error || 'La nube no contesta. Prueba más tarde.');
      return d;
    }
    async function load() {
      const before = writes;
      const d = await call('todo');
      if (before !== writes) return; // se ha guardado algo mientras tanto: lo que llega ya es viejo
      for (const c of COLLECTIONS) data[c] = d.datos[c] || [];
      files = d.archivos || {}; loaded = Date.now();
    }
    let refresh = null;
    if (!key()) throw lock('');
    await load();
    // al volver a la app: lo apuntado en otro aparato y enlaces de archivos nuevos (los de antes caducan)
    refresh = async () => {
      if (document.hidden || !key() || Date.now() - loaded < 20000 || document.querySelector('dialog[open]')) return;
      try { await load(); onChange(); } catch (e) { if (!e.locked) onProblem(e.message); }
    };
    document.addEventListener('visibilitychange', refresh);
    const change = async (action, c, id, more, apply) => { writes++; try { await call(action, { col: c, id, ...more }); } finally { writes++; } apply(); onChange(); };
    return {
      mode: 'portal', data, canUpload: true,
      put: (c, rec) => { const { id, ...datos } = rec; return change('guardar', c, id, { datos }, () => { data[c] = data[c].some((r) => r.id === id) ? data[c].map((r) => (r.id === id ? rec : r)) : [...data[c], rec]; }); },
      remove: (c, id) => change('quitar', c, id, {}, () => { data[c] = data[c].filter((r) => r.id !== id); }),
      async upload(file) {
        const type = fileType(file);
        const { id, url: to } = await call('subir', { tipo: type, bytes: file.size });
        const sent = await fetch(to, { method: 'PUT', headers: { 'Content-Type': type }, body: file }).catch(() => null);
        if (!sent || !sent.ok) throw new Error('No se ha podido subir el archivo. Vuelve a probar.');
        files[id] = (await call('archivo', { id })).url;
        return id;
      },
      removeFile: (id) => call('quitar-archivo', { id }),
      fileUrl: (id) => files[id] || '',
      leave: () => { document.removeEventListener('visibilitychange', refresh); lock(''); },
    };
  }

  const ask = (req) => new Promise((ok, no) => { req.onsuccess = () => ok(req.result); req.onerror = () => no(req.error); });

  async function local(onChange) {
    const open = indexedDB.open('mi-negocio', 1);
    open.onupgradeneeded = () => { for (const s of [...COLLECTIONS, 'files']) open.result.createObjectStore(s, s === 'files' ? undefined : { keyPath: 'id' }); };
    const db = await ask(open);
    const at = (s, mode) => db.transaction(s, mode).objectStore(s);
    const data = empty();
    const urls = new Map();
    for (const c of COLLECTIONS) data[c] = await ask(at(c).getAll());
    const [keys, blobs] = [await ask(at('files').getAllKeys()), await ask(at('files').getAll())];
    keys.forEach((k, i) => urls.set(k, URL.createObjectURL(blobs[i])));
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
    const reload = async (c) => { data[c] = await ask(at(c).getAll()); onChange(); };
    return {
      mode: 'local', data, canUpload: true,
      put: async (c, rec) => { await ask(at(c, 'readwrite').put(rec)); await reload(c); },
      remove: async (c, id) => { await ask(at(c, 'readwrite').delete(id)); await reload(c); },
      async upload(file) {
        const blob = new Blob([file], { type: fileType(file) });
        const id = window.Biz.newId();
        await ask(at('files', 'readwrite').put(blob, id));
        urls.set(id, URL.createObjectURL(blob));
        return id;
      },
      removeFile: (id) => ask(at('files', 'readwrite').delete(id)),
      fileUrl: (id) => urls.get(id) || '',
    };
  }

  function demo(onChange) {
    const data = window.demoData(window.Biz.iso(new Date()));
    const urls = new Map();
    return {
      mode: 'demo', data, canUpload: true,
      put: async (c, rec) => { data[c] = [...data[c].filter((r) => r.id !== rec.id), rec]; onChange(); },
      remove: async (c, id) => { data[c] = data[c].filter((r) => r.id !== id); onChange(); },
      async upload(file) { const id = window.Biz.newId(); urls.set(id, URL.createObjectURL(new Blob([file], { type: fileType(file) }))); return id; },
      removeFile: async () => {},
      fileUrl: (id) => urls.get(id) || '',
    };
  }

  window.Store = {
    accept: Object.keys(TYPES).map((t) => `.${t}`).join(','),
    open: (onChange, onProblem, onLocked) => (window.PORTAL ? robot(onChange, onProblem, onLocked) : window.claude && window.claude.use ? cloud(onChange, onProblem) : local(onChange)),
    setKey: (key) => localStorage.setItem(KEY, key),
    demo,
  };
})();
