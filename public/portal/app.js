// Pantallas y navegación.
(function () {
  'use strict';
  const B = window.Biz;
  const { el, icon, euro, number, dateLong, monthName, capital, due, appIcon, chart, toast } = window.UI;
  const { openForm, confirmBox } = window.Forms;
  const $ = (id) => document.getElementById(id);
  const today = () => B.iso(new Date());

  let real = null; // los datos de verdad, mientras se mira el ejemplo
  const ui = { period: 'month', moneyApp: 'all', moneyType: 'all', taskApp: 'all', docApp: 'all', draft: '', showDone: false, more: 60 };
  const App = window.App = { store: null, today };
  const data = () => App.store.data;
  const appOf = (id) => data().apps.find((a) => a.id === id) || null;
  const appName = (id) => (appOf(id) ? appOf(id).name : 'General');

  const SECTIONS = { inicio: 'Inicio', apps: 'Apps', dinero: 'Dinero', tareas: 'Tareas', documentos: 'Documentos', redes: 'Redes' };

  // ---------- Piezas ----------
  const button = (text, onclick, className = '') => el('button', { type: 'button', textContent: text, onclick, className });
  const add = (text, form, preset) => button(text, () => openForm(form, { preset }), 'add');
  const head = (title, ...actions) => el('header', { className: 'head' }, el('h1', { textContent: title }), el('div', { className: 'actions' }, actions));
  const block = (title, action, ...body) => el('section', { className: 'block' }, el('header', {}, el('h2', { textContent: title }), action), body);
  const nothing = (text) => el('p', { className: 'muted', textContent: text });
  const link = (url, text) => (url ? el('a', { href: url, target: '_blank', rel: 'noopener noreferrer', textContent: text }) : null);

  // Puerta de una app: su despacho si tiene uno; si no, su ficha aquí. El despacho pide su propia llave.
  // Si el despacho está en esta misma web, se abre en la misma ventana: en el iPhone no salta a Safari.
  const sameSite = (url) => { try { return new URL(url).origin === location.origin; } catch { return false; } };
  const door = (a, ...body) => el('a', !a.repoUrl ? { href: `#app-${a.id}` } : sameSite(a.repoUrl) ? { href: a.repoUrl } : { href: a.repoUrl, target: '_blank', rel: 'noopener noreferrer' }, body);
  const arrow = (a) => (sameSite(a.repoUrl) ? '' : ' ↗');
  const LIVE_FIRST = ['live', 'testing', 'building', 'idea'];
  function launcher(apps) {
    const own = apps.filter((a) => a.phase !== 'closed').sort((a, b) => LIVE_FIRST.indexOf(a.phase) - LIVE_FIRST.indexOf(b.phase) || a.name.localeCompare(b.name));
    return own.length ? el('nav', { className: 'doors', aria: { label: 'Tus apps' } }, own.map((a) => door(a, appIcon(a), el('span', { className: 'title', textContent: a.name }), el('span', { className: 'sub', textContent: a.repoUrl ? `Despacho${arrow(a)}` : 'Ficha' })))) : null;
  }

  function segment(name, options, value, onpick) {
    return el('div', { className: 'segment', role: 'group', aria: { label: name } }, options.map(([v, t]) =>
      el('button', { type: 'button', textContent: t, data: { key: `${name}-${v}` }, aria: { pressed: String(v === value) }, onclick: () => { onpick(v); render(); } })));
  }
  function appFilter(key) {
    const node = el('select', { data: { key: `filter-${key}` }, aria: { label: 'Filtrar por app' }, onchange: (e) => { ui[key] = e.target.value; render(); } },
      [['all', 'Todas las apps'], ['', 'Solo General'], ...data().apps.map((a) => [a.id, a.name])].map(([value, t]) => el('option', { value, textContent: t })));
    node.value = ui[key];
    if (node.selectedIndex < 0) { ui[key] = 'all'; node.value = 'all'; }
    return node;
  }
  const inApp = (key) => (r) => ui[key] === 'all' || (appOf(r.appId) ? r.appId : '') === ui[key];

  // Fila que abre su formulario al pulsarla.
  const row = (form, rec, lead, title, sub, end) => el('li', { className: 'row' }, lead,
    el('button', { type: 'button', className: 'open', data: { key: `${form}-${rec.id}` }, onclick: () => openForm(form, { id: rec.id }) },
      el('span', { className: 'title', textContent: title }), sub ? el('span', { className: 'sub', textContent: sub }) : null), end);

  function taskRow(t, hideApp) {
    const late = !t.done && t.due && t.due < today();
    const box = el('input', { type: 'checkbox', checked: t.done, data: { key: `check-${t.id}` }, aria: { label: `Hecha: ${t.text}` }, onchange: async (e) => {
      const done = e.target.checked;
      try { await App.store.put('tasks', { ...t, done }); toast(done ? 'Hecha' : 'Pendiente otra vez'); } catch (err) { toast(err.message); render(); }
    } });
    const node = row('task', t, box, t.text, hideApp ? '' : appName(t.appId), t.due && !t.done ? el('span', { className: late ? 'late' : 'muted', textContent: due(t.due, today()) }) : null);
    if (t.done) node.classList.add('done');
    return node;
  }
  const byDue = (a, b) => (a.due || '9999').localeCompare(b.due || '9999') || a.text.localeCompare(b.text);

  function moneyRow(m, hideApp) {
    const doc = data().docs.find((d) => d.id === m.docId);
    const sub = [hideApp ? null : appName(m.appId), dateLong(m.date), { monthly: 'cada mes', yearly: 'cada año' }[m.repeat], m.until ? `hasta ${dateLong(m.until)}` : null].filter(Boolean).join(', ');
    return row('money', m, hideApp ? null : appIcon(appOf(m.appId), true), m.concept, sub, el('span', { className: 'end' },
      doc && docUrl(doc) ? link(docUrl(doc), 'Factura') : null,
      m.pending ? el('span', { className: 'tag', textContent: m.type === 'income' ? 'Por cobrar' : 'Por pagar' }) : null,
      el('span', { className: `amount ${m.type}`, textContent: `${m.type === 'income' ? '+' : '−'}${euro(m.cents)}` })));
  }

  const docUrl = (d) => (d.fileId ? App.store.fileUrl(d.fileId) : d.url);
  function docRow(d, hideApp) {
    const expired = d.expires && d.expires < today();
    const sub = [d.title.startsWith(B.DOC_KINDS[d.kind]) ? null : B.DOC_KINDS[d.kind], hideApp ? null : appName(d.appId), d.date ? dateLong(d.date) : null].filter(Boolean).join(', ');
    return row('doc', d, hideApp ? null : appIcon(appOf(d.appId), true), d.title, sub, el('span', { className: 'end' },
      d.expires ? el('span', { className: expired ? 'late' : 'muted', textContent: expired ? 'Caducado' : `Caduca ${dateLong(d.expires)}` }) : null, link(docUrl(d), 'Abrir')));
  }

  function legalList(app) {
    return el('ul', { className: 'legal' }, Object.entries(B.LEGAL).map(([kind, name]) => {
      const doc = data().docs.find((d) => d.appId === app.id && d.kind === kind);
      const skipped = (app.legalSkip || []).includes(kind);
      const skip = async (on) => {
        const now = appOf(app.id); const rest = (now.legalSkip || []).filter((k) => k !== kind);
        try { await App.store.put('apps', { ...now, legalSkip: on ? [...rest, kind] : rest }); } catch (e) { toast(e.message); }
      };
      return el('li', { className: doc ? 'ok' : skipped ? 'skip' : 'missing' },
        el('span', { className: 'title', textContent: name }),
        el('span', { className: 'state', textContent: doc ? 'Listo' : skipped ? 'No aplica' : 'Falta' }),
        el('span', { className: 'end' }, doc
          ? [link(docUrl(doc), 'Abrir'), button('Editar', () => openForm('doc', { id: doc.id }), 'quiet')]
          : skipped ? button('Sí aplica', () => skip(false), 'quiet')
            : [button('Añadir', () => openForm('doc', { preset: { kind, appId: app.id, title: `${name} de ${app.name}` } }), 'quiet'), button('No aplica', () => skip(true), 'quiet')]));
    }));
  }

  function socialRow(s, hideApp) {
    const h = s.history || []; const last = h.at(-1); const prev = h.at(-2);
    const change = last && prev ? last.count - prev.count : null;
    return row('social', s, hideApp ? null : appIcon(appOf(s.appId), true), `${s.platform} ${s.handle}`, [hideApp ? null : appName(s.appId), last ? `actualizado ${due(last.date, today()).toLowerCase()}` : 'sin seguidores apuntados'].filter(Boolean).join(', '),
      el('span', { className: 'end' }, link(s.url, 'Abrir'), change !== null ? el('span', { className: 'muted', textContent: `${change < 0 ? '−' : '+'}${number(Math.abs(change))}` }) : null,
        last ? el('span', { className: 'amount', textContent: number(last.count) }) : null));
  }

  // ---------- Inicio ----------
  function welcome() {
    return el('section', { className: 'welcome' },
      el('div', { className: 'icons', aria: { hidden: 'true' } }, [0, 1, 2, 3, 4, 5].map((c) => el('span', { className: `app-icon c${c}` }))),
      el('h1', { textContent: 'Todas tus apps, como un negocio' }),
      el('p', { textContent: 'Lo que ganas, lo que gastas, lo que te falta por hacer y los papeles de cada app en un mismo sitio.' }),
      el('div', { className: 'actions' }, button('Añadir mi primera app', () => openForm('app'), 'primary'), App.store.mode !== 'demo' ? button('Ver un ejemplo', enterDemo) : null),
      App.store.mode !== 'demo' ? button('Importar una copia', importFile, 'quiet') : null);
  }

  function home() {
    const d = data(); const t = today();
    if (!d.apps.length && !d.money.length && !d.tasks.length && !d.docs.length && !d.socials.length) return welcome();
    const entries = B.expand(d.money, t);
    const p = B.period(ui.period, t);
    const now = B.totals(entries, p.from, p.to);
    const names = { month: `Beneficio de ${monthName(t)}`, year: `Beneficio de ${t.slice(0, 4)}`, all: 'Beneficio desde el principio' };
    const prev = p.prevFrom ? B.totals(entries, p.prevFrom, p.prevTo) : null;
    const prevText = prev && (prev.income || prev.expense) ? `${ui.period === 'month' ? capital(monthName(p.prevFrom)) : p.prevFrom.slice(0, 4)} cerró en ${euro(prev.profit)}.` : '';
    const fixed = B.fixed(d.money, t);
    const owed = d.money.filter((m) => m.pending && m.type === 'income').reduce((n, m) => n + m.cents, 0);
    const alerts = B.attention(d, t);
    const tasks = d.tasks.filter((x) => !x.done).sort(byDue);
    const series = B.series(entries, t, 12);
    const rows = B.byApp(entries, d.apps, p.from, p.to);
    const top = Math.max(1, ...rows.map((r) => Math.abs(r.profit)));

    return el('div', {},
      launcher(d.apps),
      el('section', { className: 'hero' },
        el('div', { className: 'sum' },
          segment('Periodo', [['month', 'Mes'], ['year', 'Año'], ['all', 'Total']], ui.period, (v) => { ui.period = v; }),
          el('h1', { textContent: names[ui.period] }),
          el('p', { className: 'figure', textContent: euro(now.profit) }),
          el('dl', { className: 'pair' }, el('div', { className: 'income' }, el('dt', { textContent: 'Ingresos' }), el('dd', { textContent: euro(now.income) })), el('div', { className: 'expense' }, el('dt', { textContent: 'Gastos' }), el('dd', { textContent: euro(now.expense) }))),
          prevText ? el('p', { className: 'muted', textContent: prevText }) : null,
          el('div', { className: 'actions' }, button('Añadir gasto', () => openForm('money', { preset: { type: 'expense' } }), 'primary'), button('Añadir ingreso', () => openForm('money', { preset: { type: 'income' } })))),
        el('div', {}, chart(series), el('details', {}, el('summary', { textContent: 'Ver los 12 meses en tabla' }),
          el('table', {}, el('thead', {}, el('tr', {}, ['Mes', 'Ingresos', 'Gastos', 'Beneficio'].map((x) => el('th', { textContent: x })))),
            el('tbody', {}, series.map((s) => el('tr', {}, [capital(monthName(s.month)), euro(s.income), euro(s.expense), euro(s.profit)].map((x) => el('td', { textContent: x }))))))))),
      el('dl', { className: 'strip' }, [['Entra fijo cada mes', euro(fixed.income)], ['Sale fijo cada mes', euro(fixed.expense)], ['Por cobrar', euro(owed)], ['Tareas pendientes', number(tasks.length)]].map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v })))),
      el('div', { className: 'cols' },
        block('Qué app te da dinero', null, rows.length ? el('ul', { className: 'bars' }, rows.map((r) => el('li', {},
          appIcon(r.app, true), r.app ? el('a', { href: `#app-${r.app.id}`, textContent: r.app.name }) : el('span', { textContent: 'General' }),
          (() => { const f = el('i', { className: r.profit < 0 ? 'expense' : 'income' }); f.style.width = `${(Math.abs(r.profit) / top) * 100}%`; return el('span', { className: 'bar' }, f); })(),
          el('b', { textContent: euro(r.profit) })))) : nothing('Sin movimientos en este periodo.')),
        block('Necesita tu atención', null, alerts.length ? el('ul', { className: 'alerts' }, alerts.slice(0, 7).map((a) => el('li', {}, a.form ? button(a.text, () => openForm(a.form, { id: a.id })) : el('a', { href: `#app-${a.appId}`, textContent: a.text }))),
          alerts.length > 7 ? el('li', { className: 'muted', textContent: `Y ${alerts.length - 7} más` }) : null) : nothing('Todo en orden: nada caducado, sin cobrar ni pendiente de papeles.')),
        block('Próximas tareas', add('Añadir tarea', 'task'), tasks.length ? el('ul', { className: 'rows' }, tasks.slice(0, 6).map((x) => taskRow(x))) : nothing('No tienes tareas pendientes.')),
        block('Últimos movimientos', el('a', { href: '#dinero', textContent: 'Ver todos' }), d.money.length ? el('ul', { className: 'rows' }, [...d.money].filter((m) => m.date <= t).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6).map((m) => moneyRow(m))) : nothing('Aún no has apuntado nada.'))),
      el('footer', { className: 'foot' }, button('CSV para la gestoría', exportCsv, 'quiet'), App.store.mode !== 'demo' ? [button('Exportar copia', exportCopy, 'quiet'), button('Importar copia', importFile, 'quiet'), button('Ver un ejemplo', enterDemo, 'quiet')] : null, App.store.mode === 'portal' ? button('Salir', leave, 'quiet') : null));
  }

  // ---------- Apps ----------
  function appsView() {
    const d = data(); const t = today(); const entries = B.expand(d.money, t); const all = B.period('all', t);
    return el('div', {}, head('Apps', button('Nueva app', () => openForm('app'), 'primary')),
      d.apps.length ? Object.entries(B.PHASES).reverse().sort(([a], [b]) => (a === 'closed') - (b === 'closed')).map(([phase, name]) => {
        const own = d.apps.filter((a) => a.phase === phase).sort((a, b) => a.name.localeCompare(b.name));
        return own.length ? block(name, null, el('ul', { className: 'apps' }, own.map((a) => {
          const total = B.totals(entries.filter((e) => e.appId === a.id), all.from, all.to);
          const open = d.tasks.filter((x) => x.appId === a.id && !x.done).length; const missing = B.missingLegal(a, d.docs).length;
          return el('li', {}, appIcon(a), el('div', {}, door(a, a.name), a.description ? el('p', { className: 'muted', textContent: a.description }) : null,
              a.repoUrl ? el('p', { className: 'more' }, el('span', { className: 'muted', textContent: `Abre su despacho${arrow(a)}` }), el('a', { href: `#app-${a.id}`, textContent: 'Ver ficha', aria: { label: `Ver ficha de ${a.name}` } })) : null),
            el('dl', {}, [['Beneficio', euro(total.profit)], ['Tareas', number(open)], ['Textos legales', `${4 - (a.legalSkip || []).length - missing} de ${4 - (a.legalSkip || []).length}`]].map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v })))));
        }))) : null;
      }) : nothing('Añade una app para empezar a llevar su dinero, tareas y papeles.'));
  }

  function appView(id) {
    const a = appOf(id); const d = data();
    if (!a) return el('div', {}, head('Esta app ya no existe'), el('a', { href: '#apps', textContent: 'Ver todas las apps' }));
    const own = (c) => d[c].filter((r) => r.appId === id);
    const entries = B.expand(own('money'), today()); const all = B.period('all', today()); const month = B.period('month', today());
    const total = B.totals(entries, all.from, all.to); const now = B.totals(entries, month.from, month.to);
    const tasks = own('tasks').sort((x, y) => x.done - y.done || byDue(x, y)); const money = own('money').sort((x, y) => y.date.localeCompare(x.date));
    const docs = own('docs').filter((x) => !B.LEGAL[x.kind]); const socials = own('socials');
    return el('div', {},
      el('header', { className: 'app-head' }, appIcon(a), el('div', {}, el('h1', { textContent: a.name }), el('p', { className: 'muted', textContent: [B.PHASES[a.phase], a.description].filter(Boolean).join('. ') })),
        el('div', { className: 'actions' }, link(a.webUrl, 'Abrir web'), a.repoUrl ? door(a, 'Ver despacho') : null, button('Editar app', () => openForm('app', { id })))),
      el('dl', { className: 'strip' }, [['Beneficio total', total.profit], ['Ingresos', total.income], ['Gastos', total.expense], ['Beneficio este mes', now.profit]].map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: euro(v) })))),
      el('div', { className: 'cols' },
        block('Dinero', add('Añadir movimiento', 'money', { appId: id }), money.length ? el('ul', { className: 'rows' }, money.slice(0, 8).map((m) => moneyRow(m, true))) : nothing('Apunta su primer gasto o ingreso.'),
          money.length > 8 ? el('a', { href: '#dinero', textContent: `Ver los ${money.length}`, onclick: () => { ui.moneyApp = id; ui.moneyType = 'all'; } }) : null),
        block('Tareas', add('Añadir tarea', 'task', { appId: id }), tasks.length ? el('ul', { className: 'rows' }, tasks.slice(0, 12).map((x) => taskRow(x, true))) : nothing('Escribe el siguiente paso.'),
          tasks.length > 12 ? el('a', { href: '#tareas', textContent: `Ver las ${tasks.length}`, onclick: () => { ui.taskApp = id; } }) : null),
        block('Textos legales', null, legalList(a)),
        block('Facturas y otros documentos', add('Añadir documento', 'doc', { appId: id, kind: 'contrato' }), docs.length ? el('ul', { className: 'rows' }, docs.map((x) => docRow(x, true))) : nothing('Las facturas que adjuntes a un movimiento salen aquí.')),
        block('Redes', add('Añadir red', 'social', { appId: id }), socials.length ? el('ul', { className: 'rows' }, socials.map((x) => socialRow(x, true))) : nothing('Añade sus perfiles para tenerlos a mano.')),
        block('Notas', button('Editar notas', () => openForm('app', { id }), 'add'), a.notes ? el('p', { className: 'notes', textContent: a.notes }) : nothing('Ideas, decisiones, claves de lo que has probado.'))));
  }

  // ---------- Dinero, tareas, documentos, redes ----------
  function moneyView() {
    const rows = data().money.filter(inApp('moneyApp')).filter((m) => ui.moneyType === 'all' || (ui.moneyType === 'pending' ? m.pending : ui.moneyType === 'repeat' ? m.repeat !== 'none' : m.type === ui.moneyType)).sort((a, b) => b.date.localeCompare(a.date));
    const total = B.totals(B.expand(rows, today()), '0000-01-01', '9999-12-31');
    return el('div', {}, head('Dinero', button('Añadir gasto', () => openForm('money', { preset: { type: 'expense' } }), 'primary'), button('Añadir ingreso', () => openForm('money', { preset: { type: 'income' } }))),
      el('div', { className: 'filters' }, segment('Movimientos', [['all', 'Todo'], ['income', 'Ingresos'], ['expense', 'Gastos'], ['repeat', 'Fijos'], ['pending', 'Pendiente']], ui.moneyType, (v) => { ui.moneyType = v; ui.more = 60; }), appFilter('moneyApp')),
      el('dl', { className: 'strip three' }, [['Ingresos', total.income], ['Gastos', total.expense], ['Beneficio', total.profit]].map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: euro(v) })))),
      rows.length ? el('ul', { className: 'rows' }, rows.slice(0, ui.more).map((m) => moneyRow(m))) : nothing('No hay movimientos con este filtro.'),
      rows.length > ui.more ? button('Ver más', () => { ui.more += 60; render(); }) : null,
      el('footer', { className: 'foot' }, button('CSV para la gestoría', exportCsv, 'quiet')));
  }

  function tasksView() {
    const t = today(); const tasks = data().tasks.filter(inApp('taskApp')).sort(byDue); const open = tasks.filter((x) => !x.done); const done = tasks.filter((x) => x.done);
    const groups = [['Atrasadas', (x) => x.due && x.due < t], ['Hoy', (x) => x.due === t], ['Más adelante', (x) => x.due > t], ['Sin fecha', (x) => !x.due]];
    const input = el('input', { value: ui.draft, placeholder: 'Escribe una tarea y pulsa Intro', maxLength: 200, data: { key: 'quick' }, aria: { label: 'Nueva tarea' }, autocomplete: 'off', oninput: (e) => { ui.draft = e.target.value; } });
    return el('div', {}, head('Tareas', appFilter('taskApp')),
      el('form', { className: 'quick', onsubmit: async (e) => {
        e.preventDefault();
        const text = ui.draft.trim();
        if (!text) return;
        ui.draft = ''; input.value = '';
        try { await App.store.put('tasks', { id: B.newId(), text, appId: ui.taskApp === 'all' ? null : ui.taskApp || null, due: '', done: false }); } catch (err) { ui.draft = text; toast(err.message); render(); }
      } }, input, el('button', { className: 'primary', textContent: 'Añadir tarea' })),
      groups.map(([name, test]) => { const g = open.filter(test); return g.length ? block(name, null, el('ul', { className: 'rows' }, g.map((x) => taskRow(x)))) : null; }),
      open.length ? null : nothing('No hay tareas pendientes.'),
      done.length ? el('details', { open: ui.showDone, ontoggle: (e) => { ui.showDone = e.target.open; } }, el('summary', { textContent: `Hechas (${done.length})` }), el('ul', { className: 'rows' }, done.slice(0, 200).map((x) => taskRow(x)))) : null);
  }

  function docsView() {
    const docs = data().docs.filter(inApp('docApp')).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const apps = data().apps.filter((a) => a.phase !== 'closed' && (ui.docApp === 'all' || ui.docApp === a.id));
    const group = (title, kinds, preset) => { const g = docs.filter((x) => kinds.includes(x.kind)); return block(title, add('Añadir', 'doc', { ...preset, appId: ui.docApp === 'all' ? null : ui.docApp || null }), g.length ? el('ul', { className: 'rows' }, g.map((x) => docRow(x))) : nothing('Nada por aquí todavía.')); };
    const loose = docs.filter((x) => B.LEGAL[x.kind] && !apps.some((a) => a.id === x.appId));
    return el('div', {}, head('Documentos', appFilter('docApp'), button('Añadir documento', () => openForm('doc'), 'primary')),
      el('div', { className: 'cols' }, apps.map((a) => el('section', { className: 'block' }, el('header', {}, el('h2', {}, appIcon(a, true), el('a', { href: `#app-${a.id}`, textContent: a.name })), el('span', { className: 'muted', textContent: 'Textos legales' })), legalList(a)))),
      loose.length ? block('Otros textos legales', null, el('ul', { className: 'rows' }, loose.map((x) => docRow(x)))) : null,
      group('Facturas', ['factura'], { kind: 'factura' }), group('Contratos y otros', ['contrato', 'otro'], { kind: 'contrato' }),
      el('p', { className: 'muted small', textContent: 'La lista de textos legales es una guía general. Lo que necesita cada app depende de sus datos y de dónde la vendas: consúltalo con un profesional.' }));
  }

  function socialsView() {
    const d = data(); const total = (rows) => rows.reduce((n, s) => n + ((s.history || []).at(-1)?.count || 0), 0);
    const groups = [...d.apps.map((a) => [a, d.socials.filter((s) => s.appId === a.id)]), [null, d.socials.filter((s) => !appOf(s.appId))]];
    return el('div', {}, head('Redes', button('Añadir red', () => openForm('social'), 'primary')),
      d.socials.length ? el('p', { className: 'lead' }, el('b', { textContent: number(total(d.socials)) }), ' seguidores entre todas') : nothing('Añade los perfiles de cada app. Apunta los seguidores de vez en cuando y verás cómo crecen.'),
      el('div', { className: 'cols' }, groups.map(([a, rows]) => (rows.length ? el('section', { className: 'block' }, el('header', {}, el('h2', {}, appIcon(a, true), a ? a.name : 'General'), el('span', { className: 'muted', textContent: number(total(rows)) })), el('ul', { className: 'rows' }, rows.map((s) => socialRow(s, true)))) : null))));
  }

  // ---------- Copias ----------
  async function save(filename, text, type) {
    if (window.claude && window.claude.use) {
      const downloads = await window.claude.use('downloads');
      if (!downloads) { toast('Desde aquí no se pueden descargar archivos.'); return; }
      try { await downloads.save({ filename, data: new Blob([text], { type }) }); } catch (e) { console.error(e); toast('No se ha descargado el archivo.'); }
      return;
    }
    const url = URL.createObjectURL(new Blob([text], { type }));
    el('a', { href: url, download: filename }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const exportCsv = () => save(`movimientos-${today()}.csv`, B.toCsv(data().money, data().apps, data().docs, today()), 'text/csv');
  const exportCopy = () => save(`mi-negocio-${today()}.json`, B.writeBackup(data()), 'application/json');
  function importFile() {
    const input = el('input', { type: 'file', accept: '.json,application/json', onchange: async () => {
      if (!input.files[0]) return;
      try {
        const incoming = B.readBackup(await input.files[0].text());
        const n = B.COLLECTIONS.reduce((sum, c) => sum + incoming[c].length, 0);
        if (!await confirmBox(`¿Importar ${number(n)} elementos?`, 'Se suman a lo que tienes. Si alguno ya existe, se queda la versión de la copia. Los archivos adjuntos no van dentro de la copia.', 'Importar')) return;
        toast('Importando…');
        for (const c of B.COLLECTIONS) for (const r of incoming[c]) await App.store.put(c, r);
        toast('Copia importada');
      } catch (e) { toast(e.message); }
    } });
    input.click();
  }

  // ---------- Ejemplo ----------
  function notice(text, action) { $('notice').replaceChildren(el('span', { textContent: text }), action || ''); $('notice').hidden = !text; }
  function enterDemo() { real = App.store; App.store = window.Store.demo(render); baseNotice(); location.hash = 'inicio'; render(); scrollTo(0, 0); }
  function leaveDemo() { App.store = real; real = null; baseNotice(); location.hash = 'inicio'; render(); }
  function baseNotice() {
    if (App.store.mode === 'demo') notice('Ejemplo con datos inventados. Nada se guarda.', button('Salir del ejemplo', leaveDemo));
    else if (App.store.mode === 'local') notice('Tus datos se guardan solo en este navegador. Exporta una copia de vez en cuando.');
    else notice('');
  }

  // ---------- Dibujar ----------
  function route() {
    const hash = location.hash.slice(1);
    if (hash.startsWith('app-')) return ['apps', () => appView(hash.slice(4))];
    return { apps: ['apps', appsView], dinero: ['dinero', moneyView], tareas: ['tareas', tasksView], documentos: ['documentos', docsView], redes: ['redes', socialsView] }[hash] || ['inicio', home];
  }
  function render() {
    if (!App.store) return;
    const [section, view] = route();
    const late = data().tasks.filter((t) => !t.done && t.due && t.due <= today()).length;
    const active = document.activeElement; const key = active?.dataset?.key; const at = active?.tagName === 'INPUT' && active.type === 'text' ? active.selectionStart : null;
    const openTable = document.querySelector('.hero details')?.open;
    $('nav').replaceChildren(...Object.entries(SECTIONS).map(([id, name]) => el('a', { href: `#${id}`, data: { key: `nav-${id}` }, aria: id === section ? { current: 'page' } : {} }, icon(id), el('span', { className: id === 'documentos' ? 'long' : '', textContent: name }),
      id === 'tareas' && late ? el('b', { className: 'badge', textContent: late, aria: { label: `${late} para hoy o atrasadas` } }) : null)));
    $('view').replaceChildren(view());
    if (openTable && document.querySelector('.hero details')) document.querySelector('.hero details').open = true;
    if (key) { const again = document.querySelector(`[data-key="${CSS.escape(key)}"]`); if (again) { again.focus({ preventScroll: true }); if (at !== null) again.setSelectionRange(at, at); } }
  }
  addEventListener('hashchange', () => { if (!App.store) return; ui.more = 60; render(); scrollTo(0, 0); $('view').focus({ preventScroll: true }); });
  let day = today();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && day !== today()) { day = today(); render(); } });

  // ---------- Llave (solo en el portal) ----------
  function lockView(text) {
    App.store = null; real = null; notice(''); $('nav').hidden = true; document.body.classList.add('locked');
    if ($('dialog').open) $('dialog').close();
    const input = el('input', { type: 'password', id: 'key', required: true, autocomplete: 'current-password', placeholder: 'Llave', aria: { label: 'Llave' } });
    const go = el('button', { className: 'primary', textContent: 'Entrar' });
    const error = el('p', { className: 'error', role: 'alert', textContent: text || '' });
    $('view').replaceChildren(el('form', { className: 'lock', onsubmit: async (e) => {
      e.preventDefault();
      if (!input.value.trim()) return;
      window.Store.setKey(input.value.trim());
      go.disabled = true; go.textContent = 'Comprobando…'; error.textContent = '';
      await start();
    } }, el('h1', { textContent: 'Mis apps' }), el('p', { className: 'muted', textContent: 'Escribe la llave del Portal. Se queda guardada en este aparato hasta que pulses «Salir».' }), input, go, error,
      el('p', { className: 'muted small', textContent: 'La llave se crea en la página Fundadores, abajo del todo. No es la misma que la del Despacho.' })));
  }
  async function leave() {
    if (!await confirmBox('¿Salir del portal?', 'En este aparato tendrás que volver a escribir la llave. Tus datos siguen guardados.', 'Salir')) return;
    App.store.leave(); lockView();
  }

  async function start(saved) {
    try {
      const ready = await window.Store.open(() => { if (App.store && App.store.mode !== 'demo') render(); }, (text) => notice(text), lockView);
      App.store = ready; $('nav').hidden = false; document.body.classList.remove('locked');
      baseNotice();
      if (saved && saved.ui) Object.assign(ui, saved.ui);
      render();
      if (saved && saved.form) openForm(saved.form.name, saved.form);
    } catch (e) {
      if (e.locked) { lockView(e.message); return; }
      console.error(e);
      $('view').replaceChildren(el('div', { className: 'welcome' }, el('h1', { textContent: 'No se han podido abrir tus datos' }), el('p', { textContent: e.message || 'Este navegador no permite guardar datos. Prueba con una ventana normal, no privada.' })));
    }
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => (real ? {} : { ui, form: window.Forms.draft() }));
  if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
})();
