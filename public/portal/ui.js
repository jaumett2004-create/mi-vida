// Piezas de pantalla: elementos, iconos, formatos, gráfico y avisos.
(function () {
  'use strict';
  const B = window.Biz;

  // Crea un elemento. El texto siempre entra como texto, nunca como HTML.
  function el(tag, props = {}, ...children) {
    const { data, aria, ...rest } = props;
    const node = Object.assign(document.createElement(tag), rest);
    Object.assign(node.dataset, data);
    for (const [k, v] of Object.entries(aria || {})) node.setAttribute(`aria-${k}`, v);
    node.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
    return node;
  }
  function svg(tag, attrs = {}, ...children) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    node.append(...children);
    return node;
  }

  const ICONS = {
    inicio: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z', apps: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    dinero: 'M4 20V10M10 20V4M16 20v-7M21 20H3', tareas: 'M4 6l2 2 3-4M4 14l2 2 3-4M13 7h7M13 15h7',
    documentos: 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6', redes: 'M4 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0M15 5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M15 19a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M9.500 10.500l6-4M9.500 13.500l6 4',
  };
  const icon = (name) => svg('svg', { viewBox: '0 0 24 24', class: 'icon', 'aria-hidden': 'true' }, svg('path', { d: ICONS[name] }));

  // ---------- Formatos ----------
  const euro = (cents) => {
    const whole = cents % 100 === 0;
    return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', useGrouping: 'always', minimumFractionDigits: whole ? 0 : 2 }).format(cents / 100).replace('-', '−');
  };
  const number = (n) => new Intl.NumberFormat('es-ES', { useGrouping: 'always' }).format(n);
  const fmt = (options) => (iso) => new Intl.DateTimeFormat('es-ES', options).format(B.toDate(iso.length === 7 ? `${iso}-01` : iso));
  const dateLong = fmt({ day: 'numeric', month: 'short', year: 'numeric' });
  const monthName = fmt({ month: 'long' });
  const monthYear = fmt({ month: 'long', year: 'numeric' });
  const monthShort = (iso) => fmt({ month: 'short' })(iso).slice(0, 3);
  const capital = (s) => s[0].toUpperCase() + s.slice(1);
  function due(iso, today) {
    const days = B.diffDays(today, iso);
    if (days === 0) return 'Hoy';
    if (days === 1) return 'Mañana';
    if (days === -1) return 'Ayer';
    if (days < 0) return `Hace ${-days} días`;
    return days < 7 ? capital(fmt({ weekday: 'long' })(iso)) : dateLong(iso);
  }

  function appIcon(app, small) {
    const label = app ? (app.icon || app.name.trim()).slice(0, app.icon ? 4 : 1).toUpperCase() : 'G';
    return el('span', { className: `app-icon${small ? ' small' : ''} ${app ? `c${(app.color || 0) % 8}` : 'general'}`, textContent: label, aria: { hidden: 'true' } });
  }

  // ---------- Gráfico de 12 meses: ingresos arriba, gastos abajo, beneficio en línea ----------
  const watcher = new ResizeObserver((entries) => entries.forEach((e) => e.target.draw && e.target.draw()));
  function chart(series) {
    const tip = el('div', { className: 'tip', hidden: true });
    const plot = el('div', { className: 'plot' });
    const box = el('div', { className: 'chart' },
      el('div', { className: 'legend' }, ...[['income', 'Ingresos'], ['expense', 'Gastos'], ['profit', 'Beneficio']].map(([c, t]) => el('span', { className: c, textContent: t }))),
      plot, tip);

    plot.draw = () => {
      const w = plot.clientWidth;
      if (!w || plot.dataset.w === String(w)) return;
      plot.dataset.w = w;
      const h = plot.clientHeight;
      const left = 52; const bottom = 24; const top = 10;
      const high = Math.max(...series.map((s) => s.income)); const low = Math.max(...series.map((s) => s.expense));
      const step = niceStep((high + low) / 4);
      const max = Math.max(step, Math.ceil(high / step) * step); const min = -Math.ceil(low / step) * step;
      const y = (v) => top + ((max - v) / (max - min)) * (h - top - bottom);
      const band = (w - left) / series.length;
      const x = (i) => left + band * (i + 0.5);
      const bar = Math.min(24, band * 0.56);
      const root = svg('svg', { width: w, height: h, role: 'img', 'aria-label': 'Ingresos, gastos y beneficio de los últimos 12 meses. Los datos están en la tabla de debajo.' });

      for (let v = min; v <= max; v += step) {
        root.append(svg('line', { x1: left, x2: w, y1: y(v), y2: y(v), class: v === 0 ? 'zero' : 'grid' }), label(left - 8, y(v) + 4, number(v / 100).replace('-', '−'), 'end'));
      }
      series.forEach((s, i) => {
        if (s.income) root.append(column(x(i), bar, y(0) - 1, y(s.income), 'income'));
        if (s.expense) root.append(column(x(i), bar, y(0) + 1, y(-s.expense), 'expense'));
        if (band > 34 || i % 2 === 1) root.append(label(x(i), h - 4, monthShort(s.month), 'middle'));
      });
      root.append(svg('polyline', { points: series.map((s, i) => `${x(i)},${y(s.profit)}`).join(' '), class: 'line' }));
      series.forEach((s, i) => root.append(svg('circle', { cx: x(i), cy: y(s.profit), r: 4, class: 'dot' })));
      const cursor = svg('line', { y1: top, y2: h - bottom, class: 'cursor', visibility: 'hidden' });
      root.append(cursor);
      root.addEventListener('pointermove', (e) => {
        const i = Math.max(0, Math.min(series.length - 1, Math.floor((e.clientX - root.getBoundingClientRect().left - left) / band)));
        const s = series[i];
        cursor.setAttribute('x1', x(i)); cursor.setAttribute('x2', x(i)); cursor.setAttribute('visibility', 'visible');
        tip.replaceChildren(el('strong', { textContent: capital(monthYear(s.month)) }), ...[['Ingresos', s.income], ['Gastos', s.expense], ['Beneficio', s.profit]].map(([t, v]) => el('span', {}, t, el('b', { textContent: euro(v) }))));
        tip.hidden = false;
        tip.style.left = `${Math.max(0, Math.min(w - tip.offsetWidth, x(i) - tip.offsetWidth / 2))}px`;
      });
      root.addEventListener('pointerleave', () => { tip.hidden = true; cursor.setAttribute('visibility', 'hidden'); });
      plot.replaceChildren(root);
    };
    watcher.observe(plot);
    return box;
  }
  const label = (x, y, text, anchor) => { const t = svg('text', { x, y, 'text-anchor': anchor }); t.textContent = text; return t; };
  function niceStep(cents) {
    const raw = Math.max(cents, 1000); const p = 10 ** Math.floor(Math.log10(raw));
    return [1, 2, 5, 10].map((k) => k * p).find((s) => s >= raw);
  }
  // Barra con la punta redondeada y la base recta.
  function column(cx, w, from, to, cls) {
    const r = Math.min(4, Math.abs(to - from)); const d = to < from ? 1 : -1; const l = cx - w / 2; const e = cx + w / 2;
    return svg('path', { class: cls, d: `M${l} ${from}V${to + r * d}Q${l} ${to} ${l + r} ${to}H${e - r}Q${e} ${to} ${e} ${to + r * d}V${from}Z` });
  }

  let toastTimer;
  function toast(text) {
    const box = document.getElementById('toast');
    box.textContent = text;
    box.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove('on'), 4000);
  }

  window.UI = { el, svg, icon, euro, number, dateLong, monthName, monthYear, capital, due, appIcon, chart, toast };
})();
