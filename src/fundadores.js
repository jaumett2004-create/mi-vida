// Página privada «Fundadores» (konsta-app.pages.dev/fundadores). Usa la sesión de Konsta de este navegador;
// quién puede verla y a quién se puede escribir lo decide el robot (supabase/functions/mi-vida/escribir.js).
import { createClient } from '@supabase/supabase-js';
import { CLOUD } from './config.js';
import { FROM, deviceOf, gmailLink, mailtoLink } from './fundadores-textos.js';

const sb = createClient(CLOUD.url, CLOUD.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
const out = document.getElementById('out');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const day = (iso) => new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
const device = deviceOf(navigator);
let people = [];
const opened = {}; // qué correo se acaba de abrir para cada Nº: 'A' o 'B'
const asking = {}; // qué se está confirmando en cada tarjeta: 'wrote' u 'off'

async function call(body = {}, route = 'fundadores') {
  const { data } = await sb.auth.getSession();
  if (!data?.session) throw Object.assign(new Error(), { login: true });
  const r = await fetch(`${CLOUD.url}/functions/v1/mi-vida/${route}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: CLOUD.key, Authorization: `Bearer ${data.session.access_token}` },
    body: JSON.stringify(body),
  });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401) throw Object.assign(new Error(), { login: true });
  if (!r.ok || !d.ok) throw new Error(d.error || 'No se ha podido leer.');
  return d;
}

function problem(e) {
  out.innerHTML = e.login
    ? '<p class="msg">Primero entra en Konsta con tu cuenta, en este mismo navegador. Después vuelve aquí.</p><p class="mid"><a class="btn main" href="./">Ir a Konsta</a></p>'
    : `<p class="msg bad">${navigator.onLine ? esc(e.message || 'Algo ha fallado.') : 'Sin conexión.'}</p><p class="mid"><button class="btn" data-reload>Probar otra vez</button></p>`;
}

async function load() {
  try {
    people = (await call()).people;
    paint();
    keyCard('desk');
    keyCard('portal');
  } catch (e) {
    problem(e);
  }
}

function status(p) {
  if (p.off_at) return `Se dio de baja el ${day(p.off_at)}: no se le escribe más.`;
  if (!p.feedback && p.welcome_sent_at) return 'Ya tiene su bienvenida, y no dio permiso para más correos.';
  if (p.wait_until) return `Espera al ${day(p.wait_until)} para volver a escribirle.`;
  return '';
}

function buttons(p) {
  if (asking[p.no] === 'off')
    return `<p class="ask">¿Darle de baja? No podrás volver a escribirle desde aquí. Seguirá siendo Fundador.</p>
      <div class="row"><button class="btn red" data-do="off">Sí, dar de baja</button><button class="btn" data-no>Cancelar</button></div>`;
  if (asking[p.no] === 'wrote') {
    const kinds = opened[p.no] ? [opened[p.no]] : ['A', 'B'].filter((k) => p.can[k]);
    return `<p class="ask">${kinds.length > 1 ? '¿Qué correo le has enviado?' : `¿Seguro que le has dado a Enviar en Gmail? Se apuntará la fecha de hoy.`}</p>
      <div class="row">${kinds.map((k) => `<button class="btn main" data-do="wrote" data-kind="${k}">${kinds.length > 1 ? (k === 'A' ? 'El de opinión' : 'La bienvenida') : 'Sí, enviado'}</button>`).join('')}<button class="btn" data-no>Cancelar</button></div>
      ${device === 'ios' && opened[p.no] ? `<p class="alt"><a href="${esc(mailtoLink(p, opened[p.no]))}">¿No se ha abierto Gmail? Prueba con otra app de correo</a></p>` : ''}`;
  }
  const any = p.can.A || p.can.B;
  const mail = (k, name) => (p.can[k] ? `<a class="btn main" data-open="${k}" href="${esc(gmailLink(p, k, device))}"${device === 'pc' ? ' target="_blank" rel="noopener noreferrer"' : ''}>${name}</a>` : `<button class="btn" disabled>${name}</button>`);
  const from = any && device !== 'pc' ? `<p class="from">Antes de enviar, mira que en «De:» pone <b>${FROM}</b>. Si sale otra cuenta, tócala y cámbiala.</p>` : '';
  return `${from}<div class="row">${p.feedback ? mail('A', 'Escribir') : ''}${mail('B', 'Bienvenida')}<button class="btn" data-ask="wrote"${any ? '' : ' disabled'}>Ya le escribí</button>${!p.off_at ? '<button class="btn quiet" data-ask="off">Baja</button>' : ''}</div>`;
}

const card = (p) => `<section data-no-card="${p.no}">
  <div class="who"><b>Nº ${p.no}</b><span class="tag">Fundador</span></div>
  <p class="mail">${esc(p.email)}</p>
  <dl>
    <dt>Deja pedir opinión</dt><dd>${p.feedback ? `Sí${p.feedback_at ? `, ${day(p.feedback_at)}` : ''}` : 'No'}</dd>
    <dt>Bienvenida</dt><dd>${p.welcome_sent_at ? `Enviada, ${day(p.welcome_sent_at)}` : 'Sin enviar'}</dd>
    <dt>Último correo</dt><dd>${p.last_mail_at ? day(p.last_mail_at) : 'Ninguno'}</dd>
  </dl>
  ${status(p) ? `<p class="why">${status(p)}</p>` : ''}
  ${buttons(p)}
  <p class="err bad" role="alert"></p>
</section>`;

function paint() {
  out.innerHTML = `<p class="help">Toca <b>Escribir</b> o <b>Bienvenida</b> y se abre Gmail con el correo hecho. ${device === 'pc' ? `Antes de enviar, mira que en «De:» ponga <b>${FROM}</b>.` : ''} Después vuelve y toca <b>Ya le escribí</b>.</p>
    ${people.length ? people.map(card).join('') : '<p class="msg">Todavía no hay más Fundadores con cuenta.</p>'}
    <section id="desk" hidden></section>
    <section id="portal" hidden></section>`;
}

// ---- Las llaves del Despacho y del Portal: se crean o se cambian aquí, porque aquí solo entra el dueño ----
const KEYS = { desk: ['Despacho', 'despacho-llave'], portal: ['Portal', 'portal-llave'] };
async function keyCard(which, step = '', made) {
  const [name, route] = KEYS[which];
  const box = document.getElementById(which);
  if (!box) return;
  const head = `<div class="who"><b>Llave del ${name}</b></div>`;
  try {
    if (step === 'new') made = await call({ action: 'nueva' }, route);
    const at = (made ??= await call({}, route)).creada;
    if (made.llave)
      box.innerHTML = `${head}<p class="why">Guárdala ahora: no se vuelve a enseñar. No la mandes por ningún chat ni la pongas en un enlace.</p><p class="key" data-key>${esc(made.llave)}</p><div class="row"><button class="btn main" data-which="${which}" data-desk="copy">Copiar</button><button class="btn" data-which="${which}" data-desk="done">Ya la he guardado</button></div>`;
    else if (step === 'ask')
      box.innerHTML = `${head}<p class="ask">${at ? '¿Cambiar la llave? La de ahora dejará de valer en todos tus aparatos y tendrás que escribir la nueva.' : '¿Crear la llave? Solo se enseña una vez: ten a mano dónde guardarla.'}</p><div class="row"><button class="btn main" data-which="${which}" data-desk="new">${at ? 'Sí, cambiarla' : 'Sí, crearla'}</button><button class="btn" data-which="${which}" data-desk="">Cancelar</button></div>`;
    else box.innerHTML = `${head}<p class="why">${at ? `Creada el ${day(at)}. Si la pierdes o crees que alguien la ha visto, cámbiala.` : 'Todavía no hay llave. La necesitas para abrir el ' + name + '.'}</p><div class="row"><button class="btn" data-which="${which}" data-desk="ask">${at ? 'Cambiar llave' : 'Crear llave'}</button></div>`;
  } catch (e) {
    if (e.login) return problem(e);
    box.innerHTML = `${head}<p class="why">${esc(e.message || 'No se ha podido leer.')}</p><div class="row"><button class="btn" data-which="${which}" data-desk="">Probar otra vez</button></div>`;
  }
  box.hidden = false;
}

out.addEventListener('click', async (e) => {
  const t = e.target.closest('a, button');
  if (!t) return;
  if ('reload' in t.dataset) return load();
  if (t.dataset.desk === 'copy') {
    const key = t.closest('section').querySelector('[data-key]');
    try {
      await navigator.clipboard.writeText(key.textContent);
      t.textContent = 'Copiada';
    } catch {
      getSelection().selectAllChildren(key); // si no deja copiar sola, se queda marcada
    }
    return;
  }
  if ('desk' in t.dataset) {
    t.disabled = true;
    return keyCard(t.dataset.which, t.dataset.desk);
  }
  const box = t.closest('[data-no-card]');
  const p = box && people.find((x) => x.no === +box.dataset.noCard);
  if (!p) return;
  const redraw = () => {
    box.outerHTML = card(people.find((x) => x.no === p.no));
  };
  if (t.dataset.open) {
    opened[p.no] = t.dataset.open;
    asking[p.no] = 'wrote';
    setTimeout(redraw, 300); // después de que se abra Gmail
  } else if (t.dataset.ask) {
    asking[p.no] = t.dataset.ask;
    redraw();
  } else if ('no' in t.dataset) {
    delete asking[p.no];
    delete opened[p.no];
    redraw();
  } else if (t.dataset.do) {
    box.querySelectorAll('button').forEach((b) => (b.disabled = true));
    try {
      const d = await call({ no: p.no, action: t.dataset.do, kind: t.dataset.kind });
      people = people.map((x) => (x.no === p.no ? d.person : x));
      delete asking[p.no];
      delete opened[p.no];
      redraw();
    } catch (err) {
      if (err.login) return problem(err);
      box.querySelectorAll('button').forEach((b) => (b.disabled = false));
      box.querySelector('.err').textContent = err.message || 'No se ha podido guardar.';
    }
  }
});
load();
