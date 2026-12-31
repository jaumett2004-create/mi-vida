// Formularios: cada uno se describe en FORMS y openForm los dibuja, valida y guarda.
(function () {
  'use strict';
  const B = window.Biz;
  const { el, toast, dateLong } = window.UI;
  const dialog = document.getElementById('dialog');
  const store = () => window.App.store;
  const find = (c, id) => store().data[c].find((r) => r.id === id);

  const appOptions = () => [['', 'General (todo el negocio)'], ...store().data.apps.map((a) => [a.id, a.name])];
  const CATEGORIES = {
    income: ['Suscripciones', 'Ventas', 'Publicidad', 'Servicios', 'Otros'],
    expense: ['Servicios', 'Tiendas de apps', 'Marketing', 'Diseño', 'Dominios', 'Impuestos y gestoría', 'Equipo', 'Otros'],
  };
  const PLATFORMS = ['Instagram', 'TikTok', 'X', 'YouTube', 'LinkedIn', 'Facebook', 'Threads', 'Reddit', 'Discord', 'Product Hunt', 'Otra'];
  const list = (a) => a.map((v) => [v, v]);
  const appField = { key: 'appId', label: 'App', type: 'select', options: appOptions };

  const FORMS = {
    app: {
      coll: 'apps', title: 'app', nuevo: 'Nueva app',
      fields: [
        { key: 'name', label: 'Nombre', required: true, max: 60 },
        { key: 'phase', label: 'Fase', type: 'select', options: () => Object.entries(B.PHASES), init: 'idea' },
        { key: 'description', label: 'Qué hace', type: 'textarea', max: 400 },
        { key: 'webUrl', label: 'Web o tienda', type: 'url', placeholder: 'miapp.com' },
        { key: 'repoUrl', label: 'Despacho', type: 'url', placeholder: 'miapp.com/despacho', hint: 'Si lo pones, al tocar la app se abre su despacho.' },
        { key: 'color', label: 'Color', type: 'color', init: () => store().data.apps.length % 8 },
        { key: 'icon', label: 'Letras o emoji del icono', max: 4, hint: 'Vacío: la primera letra del nombre.' },
        { key: 'notes', label: 'Notas', type: 'textarea', rows: 4 },
      ],
      warn: (r) => `Se borrarán también sus tareas y redes. Los movimientos y documentos se conservan y pasan a General. Si solo quieres retirarla, cambia la fase a Cerrada.`,
      async remove(r) {
        const s = store();
        for (const c of ['money', 'docs']) for (const x of s.data[c].filter((y) => y.appId === r.id)) await s.put(c, { ...x, appId: null });
        for (const c of ['tasks', 'socials']) for (const x of s.data[c].filter((y) => y.appId === r.id)) await s.remove(c, x.id);
        await s.remove('apps', r.id);
        location.hash = 'apps';
      },
      after: (r, isNew) => { if (isNew) location.hash = r.repoUrl ? 'apps' : `app-${r.id}`; },
    },
    money: {
      coll: 'money', title: 'movimiento', nuevo: 'Nuevo movimiento',
      fields: [
        { key: 'type', label: 'Tipo', type: 'segment', options: () => [['expense', 'Gasto'], ['income', 'Ingreso']], init: 'expense' },
        { key: 'concept', label: 'Concepto', required: true, max: 100, placeholder: 'Servidor, suscripciones…' },
        { key: 'cents', label: 'Importe (€)', type: 'amount', required: true, hint: 'Sin IVA si lo declaras, para que el beneficio sea real.' },
        { key: 'date', label: 'Fecha', type: 'date', required: true, init: () => window.App.today() },
        appField,
        { key: 'category', label: 'Categoría', type: 'select', options: (v) => list(CATEGORIES[v.type || 'expense']) },
        { key: 'repeat', label: 'Se repite', type: 'select', options: () => [['none', 'No'], ['monthly', 'Cada mes'], ['yearly', 'Cada año']], init: 'none' },
        { key: 'until', label: 'Hasta (vacío: sigue activo)', type: 'date', show: (v) => v.repeat !== 'none' },
        { key: 'pending', label: (v) => (v.type === 'income' ? 'Todavía no lo he cobrado' : 'Todavía no lo he pagado'), type: 'check', show: (v) => v.repeat === 'none', hint: 'No cuenta en el beneficio hasta que quites la marca.' },
        { key: 'invoice', label: 'Nº de factura', max: 40 },
        { key: 'file', label: 'Factura', type: 'file' },
      ],
      check: (v) => (v.repeat !== 'none' && v.until && v.until < v.date ? { until: 'Tiene que ser posterior a la fecha de inicio.' } : {}),
      current: (r) => find('docs', r.docId),
      async save(r, file) {
        if (r.repeat === 'none') r.until = ''; else r.pending = false;
        if (!file) return r;
        const doc = find('docs', r.docId) || { id: B.newId(), kind: 'factura', url: '', expires: '' };
        const old = doc.fileId;
        await store().put('docs', { ...doc, title: `Factura: ${r.concept}`, appId: r.appId, date: r.date, ...file });
        if (old) await store().removeFile(old);
        return { ...r, docId: doc.id };
      },
      warn: (r) => (find('docs', r.docId) ? 'La factura adjunta se queda en Documentos.' : r.repeat !== 'none' ? 'Desaparecerá también de los meses pasados. Si solo has dejado de pagarlo, pon una fecha en "Hasta".' : 'No se puede deshacer.'),
    },
    task: {
      coll: 'tasks', title: 'tarea', nuevo: 'Nueva tarea',
      fields: [
        { key: 'text', label: 'Tarea', required: true, max: 200 }, appField,
        { key: 'due', label: 'Fecha límite', type: 'date' },
        { key: 'done', label: 'Hecha', type: 'check' },
      ],
    },
    doc: {
      coll: 'docs', title: 'documento', nuevo: 'Nuevo documento',
      fields: [
        { key: 'kind', label: 'Tipo', type: 'select', options: () => Object.entries(B.DOC_KINDS), init: 'terminos' },
        { key: 'title', label: 'Nombre', required: true, max: 120 }, appField,
        { key: 'file', label: 'Archivo', type: 'file' },
        { key: 'url', label: 'O un enlace', type: 'url', placeholder: 'miapp.com/privacidad' },
        { key: 'expires', label: 'Caduca', type: 'date', hint: 'Te avisaré 30 días antes.' },
      ],
      check: (v, r, hasFile) => (!hasFile && !v.url && !r.fileId ? { url: 'Añade un archivo o un enlace.' } : {}),
      current: (r) => (r.fileId ? r : null),
      async save(r, file) {
        if (!file) return { date: window.App.today(), ...r };
        r.oldFile = r.fileId;
        return { ...r, ...file, date: window.App.today() };
      },
      warn: (r) => (r.fileId ? 'El archivo se borra para siempre.' : 'No se puede deshacer.'),
      async remove(r) { await store().remove('docs', r.id); if (r.fileId) await store().removeFile(r.fileId); },
    },
    social: {
      coll: 'socials', title: 'red social', nuevo: 'Nueva red social',
      fields: [
        { key: 'platform', label: 'Red', type: 'select', options: () => list(PLATFORMS), init: 'Instagram' },
        { key: 'handle', label: 'Usuario', required: true, max: 80, placeholder: '@miapp' }, appField,
        { key: 'url', label: 'Enlace', type: 'url', placeholder: 'instagram.com/miapp' },
        { key: 'followers', label: 'Seguidores hoy', type: 'count', hint: 'Cada vez que lo actualizas se guarda la evolución.' },
      ],
      load: (r) => ({ followers: (r.history || []).at(-1)?.count ?? '' }),
      async save(r) {
        const { followers, ...rest } = r;
        const history = rest.history || []; const today = window.App.today();
        if (followers === '' || followers === history.at(-1)?.count) return { ...rest, history };
        return { ...rest, history: [...history.filter((h) => h.date !== today), { date: today, count: followers }] };
      },
    },
  };

  let open = null; // formulario abierto, para recuperarlo si la página se recarga

  function openForm(name, { id = null, preset = {}, draft = null } = {}) {
    const def = FORMS[name];
    const rec = id ? find(def.coll, id) : null;
    if (id && !rec) return;
    const start = { ...preset, ...rec, ...(rec && def.load ? def.load(rec) : {}), ...draft };
    const values = {};
    const rows = def.fields.map((f) => ({ f, ...control(f, start, values, id || 'new') }));
    const title = rec ? `Editar ${def.title}` : def.nuevo;
    const failure = el('p', { className: 'error', aria: { live: 'polite' } });
    const submit = el('button', { className: 'primary', textContent: rec ? 'Guardar' : 'Añadir' });
    const current = rec && def.current ? def.current(rec) : null;

    const form = el('form', { noValidate: true },
      el('header', {}, el('h2', { id: 'dialog-title', textContent: title }), el('button', { type: 'button', className: 'quiet', textContent: 'Cerrar', onclick: () => dialog.close() })),
      el('div', { className: 'fields' }, rows.map((r) => r.row)),
      failure,
      el('footer', {}, rec ? el('button', { type: 'button', className: 'danger', textContent: 'Borrar', onclick: () => removeRecord(def, rec) }) : null, submit));

    function sync() {
      for (const r of rows) values[r.f.key] = r.read();
      for (const r of rows) {
        r.row.hidden = r.f.show ? !r.f.show(values) : false;
        if (r.refresh) r.refresh(values);
      }
      open = { name, id, preset, draft: Object.fromEntries(rows.filter((r) => r.f.type !== 'file').map((r) => [r.f.key, r.raw ? r.raw() : values[r.f.key]])) };
    }
    form.addEventListener('input', sync);
    form.addEventListener('change', sync);
    if (current && current.fileId) rows.find((r) => r.f.type === 'file').row.append(el('a', { href: store().fileUrl(current.fileId), target: '_blank', rel: 'noopener', textContent: `Ver ${current.fileName || 'archivo actual'}` }));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (submit.disabled) return;
      sync();
      failure.textContent = '';
      const file = rows.find((r) => r.f.type === 'file')?.read() || null;
      const errors = {};
      for (const { f } of rows) {
        const v = values[f.key];
        if (f.show && !f.show(values)) continue;
        if (v === null && f.type !== 'file') errors[f.key] = { amount: 'Escribe un importe, por ejemplo 12,50.', url: 'Escribe una dirección como miapp.com.', count: 'Escribe un número entero.', date: 'Esa fecha no es válida.' }[f.type];
        else if (f.required && (v === '' || v === undefined)) errors[f.key] = f.type === 'amount' ? 'Escribe un importe, por ejemplo 12,50.' : 'Rellena este campo.';
      }
      if (def.check) for (const [k, t] of Object.entries(def.check(values, rec || {}, Boolean(file)))) errors[k] = errors[k] || t;
      for (const r of rows) r.error(errors[r.f.key] || '');
      const bad = rows.find((r) => errors[r.f.key]);
      if (bad) { bad.focus(); return; }

      submit.disabled = true;
      submit.textContent = file ? 'Subiendo…' : 'Guardando…';
      try {
        const latest = rec ? find(def.coll, rec.id) || rec : { id: B.newId(), ...preset };
        const clean = { ...values };
        delete clean.file;
        if ('appId' in clean) clean.appId = clean.appId || null;
        const uploaded = file ? { fileId: await store().upload(file), fileName: file.name, size: file.size } : null;
        let next = { ...latest, ...clean };
        if (def.save) next = await def.save(next, uploaded);
        const { oldFile, ...final } = next;
        await store().put(def.coll, final);
        if (oldFile) await store().removeFile(oldFile);
        dialog.close();
        toast(rec ? 'Guardado' : 'Añadido');
        if (def.after) def.after(final, !rec);
      } catch (err) {
        failure.textContent = err.message;
        submit.disabled = false;
        submit.textContent = rec ? 'Guardar' : 'Añadir';
      }
    });

    dialog.replaceChildren(form);
    sync();
    if (!dialog.open) dialog.showModal();
    const first = rows.find((r) => r.f.required);
    if (!rec && first) first.focus();
  }
  dialog.addEventListener('close', () => { open = null; dialog.replaceChildren(); });

  // Un campo: su fila, cómo leerlo y cómo mostrar su error.
  function control(f, start, values, scope) {
    const id = `f-${f.key}`;
    const init = start[f.key] ?? (typeof f.init === 'function' ? f.init() : f.init) ?? '';
    const err = el('span', { className: 'error', id: `${id}-e` });
    const hint = f.hint ? el('span', { className: 'hint', textContent: f.hint }) : null;
    const text = el('span', { textContent: typeof f.label === 'function' ? f.label(start) : f.label });
    const refreshLabel = typeof f.label === 'function' ? (v) => { text.textContent = f.label(v); } : null;
    const mark = (node) => (t) => { err.textContent = t; node.setAttribute('aria-invalid', String(Boolean(t))); if (t) node.setAttribute('aria-describedby', err.id); };

    if (f.type === 'segment' || f.type === 'color') {
      const options = f.type === 'color' ? Array.from({ length: 8 }, (_, i) => [i, `Color ${i + 1}`]) : f.options();
      const inputs = options.map(([v, t]) => el('input', { type: 'radio', name: id, value: v, checked: String(v) === String(init), aria: f.type === 'color' ? { label: t } : {} }));
      const row = el('fieldset', { className: `field ${f.type}` }, el('legend', {}, text),
        el('div', {}, inputs.map((input, i) => el('label', { className: f.type === 'color' ? `c${i}` : '' }, input, f.type === 'color' ? null : el('span', { textContent: options[i][1] })))));
      const read = () => { const v = (inputs.find((i) => i.checked) || inputs[0]).value; return f.type === 'color' ? Number(v) : v; };
      return { row, read, error: () => {}, focus: () => inputs[0].focus() };
    }

    let node; let read; let raw; let refresh = refreshLabel;
    if (f.type === 'select') {
      node = el('select', { id });
      const fill = (v) => {
        const opts = f.options(v); const signature = opts.join('|');
        if (node.dataset.sig === signature) return;
        const keep = node.dataset.sig === undefined ? String(init) : node.value;
        node.dataset.sig = signature;
        node.replaceChildren(...opts.map(([value, t]) => el('option', { value, textContent: t })));
        if (opts.some(([value]) => value === keep)) node.value = keep;
        // Un valor que ya no está en la lista se conserva: no se cambia un dato sin querer.
        else if (keep && f.key !== 'category') { node.append(el('option', { value: keep, textContent: keep })); node.value = keep; }
        values[f.key] = node.value;
      };
      fill(start);
      refresh = fill;
      read = () => node.value;
    } else if (f.type === 'textarea') {
      node = el('textarea', { id, rows: f.rows || 2, value: init, maxLength: f.max || 5000 });
      read = () => node.value.trim();
    } else if (f.type === 'check') {
      node = el('input', { id, type: 'checkbox', checked: Boolean(init) });
      read = () => node.checked;
      return { row: el('div', { className: 'field check' }, el('label', {}, node, text), hint), read, refresh, error: () => {}, focus: () => node.focus() };
    } else if (f.type === 'file') {
      node = el('input', { id, type: 'file', accept: window.Store.accept, disabled: !store().canUpload });
      const name = el('span', { textContent: 'PDF, imagen o CSV, hasta 32 MB' });
      const drop = el('label', { className: 'drop' }, node, name);
      node.addEventListener('change', () => { name.textContent = node.files[0] ? node.files[0].name : 'PDF, imagen o CSV, hasta 32 MB'; });
      drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
      drop.addEventListener('dragleave', () => drop.classList.remove('over'));
      drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); if (e.dataTransfer.files.length) { node.files = e.dataTransfer.files; node.dispatchEvent(new Event('change', { bubbles: true })); } });
      return { row: el('div', { className: 'field wide' }, text, drop, err), read: () => node.files[0] || null, error: mark(node), focus: () => node.focus() };
    } else {
      const shown = f.type === 'amount' && typeof init === 'number' ? (init / 100).toFixed(2).replace('.', ',') : init;
      node = el('input', { id, value: shown, type: f.type === 'date' ? 'date' : 'text', placeholder: f.placeholder || '', autocomplete: 'off', inputMode: { amount: 'decimal', count: 'numeric', url: 'url' }[f.type] || 'text' });
      if (f.max) node.maxLength = f.max;
      raw = () => node.value;
      read = {
        amount: () => (node.value.trim() ? B.parseAmount(node.value) : ''),
        url: () => B.normalizeUrl(node.value),
        count: () => { const t = node.value.replace(/[.\s]/g, ''); return t === '' ? '' : /^\d{1,12}$/.test(t) ? Number(t) : null; },
        date: () => (node.validity.badInput || (node.value && !B.isDate(node.value)) ? null : node.value),
      }[f.type] || (() => node.value.trim());
    }
    const wide = f.type === 'textarea' || ['name', 'concept', 'text', 'title'].includes(f.key);
    return { row: el('div', { className: `field${wide ? ' wide' : ''}` }, el('label', { htmlFor: id }, text), node, hint, err), read, raw, refresh, error: mark(node), focus: () => node.focus() };
  }

  async function removeRecord(def, rec) {
    const name = rec.name || rec.concept || rec.text || rec.title || rec.handle;
    if (!await confirmBox(`¿Borrar "${name}"?`, def.warn ? def.warn(rec) : 'No se puede deshacer.', 'Borrar')) return;
    try {
      if (def.remove) await def.remove(rec); else await store().remove(def.coll, rec.id);
      dialog.close();
      toast('Borrado');
    } catch (e) { dialog.querySelector('p.error').textContent = e.message; }
  }

  function confirmBox(title, text, action) {
    return new Promise((resolve) => {
      const box = el('dialog', { className: 'confirm', aria: { label: title } },
        el('h2', { textContent: title }), el('p', { textContent: text }),
        el('footer', {}, el('button', { type: 'button', textContent: 'Cancelar', autofocus: true, onclick: () => box.close() }),
          el('button', { type: 'button', className: 'danger solid', textContent: action, onclick: () => box.close('yes') })));
      box.addEventListener('close', () => { box.remove(); resolve(box.returnValue === 'yes'); });
      document.body.append(box);
      box.showModal();
    });
  }

  window.Forms = { openForm, confirmBox, draft: () => open };
})();
