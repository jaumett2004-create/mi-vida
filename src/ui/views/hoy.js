// Pestaña HOY: stats, frase del día, misión sorpresa, registro rápido y desafíos.
import { STATS, statOf } from '../../state/stats.js';
import * as G from '../../state/game.js';
import { computeNightBriefing } from '../../state/briefing.js';
import { uid, uses } from '../../state/store.js';
import { phraseOfDay } from '../../state/phrases.js';
import { questionOfDay } from '../../state/questions.js';
import { dayStreak, weekStreak } from '../../state/habits.js';
import { secondsToMidnight } from '../../state/missions.js';
import { MOODS, WATER_GOAL, logXp } from '../../state/daylog.js';
import { shortDate } from '../../state/dates.js';
import { $, esc, fmt, toast, openSheet, closeSheet } from '../dom.js';
import { countUp, sfx } from '../fx.js';
import { ic, PART_IC } from '../icons.js';
import { habitList, bindHabitList, toggleHabit, openAmount as amountSheet } from '../habitrow.js';
import { nowPart, whenOf, WHEN } from '../../state/habitplus.js';
import { openDiary } from '../diary.js';
import { openPlanner, planSummary, openTaskEditor, openTasks } from '../planner.js';
import { quickMoney, quickStudy, quickTrain as quickTrainFlow, quickDiary } from '../quick.js';
import { todayPlan } from '../../state/studyplan.js';
import { kindOf } from '../../state/courses.js';
import { statsOfChallenge } from '../../state/statmap.js';
import { noteOfDay, PARTS, scoreCfg, SCORE_DEFAULT } from '../../state/dayscore.js';
import { dueMonth, monthName } from '../../state/wheel.js';
import { openWheelRate } from '../wheelview.js';
import { leftovers, suggestTasks } from '../../state/organizer.js';
import { addDays } from '../../state/dates.js';
import { itemsInRange } from '../../state/agenda.js';
import { LINKS, guessLink } from '../../state/habitlink.js';
import { ledger } from '../../state/game.js';
import { NOTE_MAX } from '../../state/insights.js';
import { openRankLadder } from '../ranks.js';
import { openBreathe } from '../breathe.js';

const rectOf = (el) => {
  const r = el?.getBoundingClientRect();
  return r ? { getBoundingClientRect: () => r } : null;
};

const hmShort = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ''}` : `${m} min`);

/** Nota del día como anillos (uno por parte, tipo reloj de actividad) con el número grande en el centro. */
const RINGS_DAY = ['#ff3b30', '#ff7a1a', '#ffb020', '#ffd84d'];
const RINGS_NIGHT = ['#5b7cff', '#8c7bff', '#c48bff', '#4fd8d0']; // de noche, los anillos van con el cielo
function scoreRings(nd) {
  const RING_COLORS = document.documentElement.dataset.period === 'noche' ? RINGS_NIGHT : RINGS_DAY;
  const R = [44, 35, 26, 17];
  const rings = PARTS.map((p, i) => {
    const c = 2 * Math.PI * R[i];
    const f = Math.max(0, Math.min(1, nd.parts[p.key].frac));
    const bg = `<circle r="${R[i]}" class="rg-bg" style="stroke:${RING_COLORS[i]}"/>`;
    return f > 0 ? `${bg}<circle r="${R[i]}" class="rg-fg" style="stroke:${RING_COLORS[i]};stroke-dasharray:${(c * f).toFixed(1)} ${c.toFixed(1)}"/>` : bg;
  }).join('');
  const legend = PARTS.map((p, i) => `<span class="sc-p" style="--rc:${RING_COLORS[i]}"><i>${ic(PART_IC[p.key])}</i><span class="sc-pn">${p.name.split(' / ')[0]}</span><b>${Math.round(nd.parts[p.key].frac * 100)}<small>%</small></b></span>`).join('');
  return `<span class="sc-rings"><svg viewBox="-50 -50 100 100" aria-hidden="true"><g transform="rotate(-90)">${rings}</g></svg></span>
    <span class="sc-main"><span class="sc-kick">Nota de hoy</span><b class="hero-num">${nd.score}</b><span class="sc-parts">${legend}</span></span>`;
}

export function createHoy(app) {
  let chType = 'diario';
  let editing = false;
  let timer = null;

  // ---------- Pintar ----------
  function render(d) {
    const st = app.state;
    const day = app.day;

    // Media y rango
    countUp($('media'), Math.round(d.media));
    $('rank-name').textContent = app.game ? d.rank.name : 'Media';
    $('rank').style.setProperty('--rc', app.game ? d.rank.color : 'var(--accent)');
    const breathed = !!st.breaths?.[day];
    $('breathe-cta').innerHTML = `<span>🫁</span><b>${breathed ? 'Hoy ya has respirado' : '¿Agobio? Respira 1 minuto'}</b><small>${breathed ? 'Repetir' : app.game ? '+15 XP 🧠' : 'Empezar'}</small>`;
    $('breathe-cta').classList.toggle('ok', breathed);

    // Briefing
    const b = G.briefing(d, day);
    $('brief').className = `brief${b.warn ? ' warn' : ''}`;
    $('brief').innerHTML = `<span class="brief-icon" style="--c:${b.stat.color}">${b.warn ? '⚠️' : b.icon ?? b.stat.icon}</span><span>${esc(b.text)}</span>`;

    // Stats
    const box = $('stats');
    const sig = STATS.map((s) => s.name).join('|');
    if (box.dataset.sig !== sig) {
      box.dataset.sig = sig;
      box.innerHTML = STATS.map(
        (s) => `<div class="schip" style="--c:${s.color}" data-stat="${s.key}">
          <span class="schip-top"><span>${s.icon} <span class="schip-name">${s.name}</span></span><b class="sv">0</b></span>
          <span class="schip-bar"><i></i></span></div>`,
      ).join('');
    }
    for (const s of STATS) {
      const el = box.querySelector(`[data-stat="${s.key}"]`);
      const v = d.values[s.key];
      countUp(el.querySelector('.sv'), Math.round(v));
      el.querySelector('i').style.width = `${v}%`;
      el.classList.toggle('low', s.key === b.stat.key);
    }

    // Frase o reto del día
    // Saludo, rachas y pregunta del día
    const h = new Date().getHours();
    const name = (st.settings.name || '').trim();
    const hi = document.documentElement.dataset.period === 'noche' ? 'Buenas noches' : h < 13 ? 'Buenos días' : 'Buenas tardes';
    const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
    const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    const dd = new Date(`${day}T12:00`);
    $('hoy-hello').innerHTML = `<div class="hh-top"><h2>${hi}${name ? `, <span class="hh-name">${esc(name)}</span>` : ''}</h2><button class="btn small td-btn" data-today aria-label="Ver lo que tengo por hacer hoy">${ic('list')}Por hacer</button></div><small>${DIAS[dd.getDay()][0].toUpperCase() + DIAS[dd.getDay()].slice(1)}, ${dd.getDate()} de ${MES[dd.getMonth()]} · esto es lo que importa hoy</small>`;
    const studyStreak = dayStreak(st.atpl.sessions.map((x) => x.date), day);
    const trainStreak = weekStreak(st.workouts.map((x) => x.date), day);
    $('streaks3').innerHTML = [
      ['flame', d.streak, d.streak === 1 ? 'día de hábitos' : 'días de hábitos'],
      uses(st, 'estudios') && ['book', studyStreak, studyStreak === 1 ? 'día estudiando' : 'días estudiando'],
      uses(st, 'entreno') && ['dumbbell', trainStreak, trainStreak === 1 ? 'semana entrenando' : 'semanas entrenando'],
    ]
      .filter(Boolean)
      .map(([i, n, l]) => `<div class="s3${n ? ' on' : ''}"><span>${ic(i)}</span><b>${n}</b><small>${l}</small></div>`)
      .join('');
    const q = questionOfDay(day);
    const answered = (st.log[day]?.note || '').includes(q);
    $('phrase').innerHTML = `<span class="kicker">${ic('bulb')}Para pensar hoy</span><p>${esc(q)}</p><small>${answered ? '✓ Respondida en tu diario' : 'Toca para responder (opcional)'}</small>`;

    // Nota del día
    const nd = noteOfDay(st, day);
    $('score-card').innerHTML = scoreRings(nd);

    // Misión sorpresa
    renderMission(d);

    // Aviso de modo vacaciones / enfermedad
    $('pause-banner').hidden = !d.pause;
    if (d.pause) {
      const r = G.PAUSE_REASONS.find((x) => x.key === d.pause.reason) ?? G.PAUSE_REASONS[0];
      $('pause-banner').innerHTML = `<span>${r.icon} <b>Modo ${r.name.toLowerCase()}</b> hasta el ${shortDate(d.pause.to)}: racha y stats a salvo.</span><button class="btn small" data-streak>Gestionar</button>`;
    }

    // Planifícame el día
    const ps = planSummary(app);
    $('plan-card').className = `plan-card${ps.has ? ' has' : ''}`;
    $('plan-card').innerHTML = `<span class="pc-ic">${ic('plan')}</span><span class="pc-main"><b>${esc(ps.title)}</b><small>${esc(ps.sub)}</small>${ps.has ? `<span class="pc-bar"><i style="width:${ps.pct * 100}%"></i></span>` : ''}</span><span class="pc-go">${ps.has ? 'Ver' : 'Planificar'}</span>`;

    // Accesos rápidos (lo que haces cada día, en un toque)
    const tmr = st.atpl.timer;
    const dlToday = G.dailiesOn(st, day);
    const pend = dlToday.filter((c) => !G.isDone(st, c, day)).length;
    const part = nowPart();
    const pendNow = dlToday.filter((c) => c.when === part && !G.isDone(st, c, day)).length;
    const habFrac = dlToday.length ? (dlToday.length - pend) / dlToday.length : 0;
    const spentToday = st.log[day]?.spend;
    const evToday = st.events.filter((e) => e.date === day && !e.deleted).length;
    const trainedToday = st.workouts.some((w) => w.date === day);
    const logged = !!st.log[day]?.mood;
    const studied = st.atpl.sessions.filter((s) => s.date === day).reduce((a, s) => a + s.minutes, 0);
    const Q = [
      ['habit', 'checkCircle', 'Hábito', pendNow ? `${whenOf(part).name}: ${pendNow} por hacer` : pend ? `${pend} por hacer` : '¡Todo hecho!', pend ? 'ring' : 'ok ring'],
      ['money', 'euro', 'Dinero', spentToday !== undefined && spentToday !== null && spentToday !== '' ? `${fmt(spentToday, 2)} € hoy` : 'Gasto o ingreso', ''],
      ['study', 'book', 'Estudio', tmr ? (tmr.mode === 'descanso' ? '☕ Descanso' : '● Pomodoro') : studied ? `✓ ${hmShort(studied)} hoy` : 'Pomodoro o apuntar', tmr ? 'live' : studied ? 'ok' : ''],
      ['train', 'dumbbell', 'Entreno', trainedToday ? '✓ Hecho hoy' : 'Apuntar', trainedToday ? 'ok' : ''],
      ['diary', 'journal', 'Diario', logged ? `✓ ${MOODS[st.log[day].mood - 1].icon}` : '¿Qué tal el día?', logged ? 'ok' : ''],
      ['event', 'calendar', 'Evento', evToday ? `${evToday} hoy` : 'Añadir', ''],
    ];
    const OFF = { money: 'dinero', study: 'estudios', train: 'entreno' };
    $('quick').innerHTML = Q.filter(([k]) => !OFF[k] || uses(st, OFF[k])).map(([k, icon, name, sub, cls]) => `<button class="qa ${cls}" data-qa="${k}"${k === 'habit' ? ` style="--p:${habFrac}"` : ''}><span class="qa-ic">${ic(icon)}</span><b>${name}</b><small>${sub}</small></button>`).join('');

    // Racha en peligro (como Duolingo): por la tarde-noche, si hoy aún no has marcado nada
    const doneToday = G.dayOk(st, day);
    const risk = !d.pause && d.streak >= 2 && !doneToday && new Date().getHours() >= 18;
    $('risk-banner').hidden = !risk;
    if (risk) $('risk-banner').innerHTML = `<span>🔥 <b>Tu racha de ${d.streak} días está en juego.</b> Te falta llegar al ${Math.round(G.streakMin(st) * 100)} % de tus hábitos de hoy${d.freezes ? ` (tienes ${d.freezes} 🧊 por si acaso)` : ''}.</span>`;

    // Tus 3 prioridades de hoy (las elegiste anoche en el cierre del día) y, por la noche, el cierre
    const b3 = st.big3?.[day] || [];
    const evening = new Date().getHours() >= 20;
    const plannedTomorrow = (st.big3?.[addDays(day, 1)] || []).length > 0;
    $('big3').hidden = !b3.length && !evening;
    // 🌙 por la noche: lo planeado para mañana (lo mismo que el briefing nocturno)
    const nb = evening ? computeNightBriefing(st, day) : null;
    const nightCard = nb
      ? `<div class="nb-card"><div class="stt-head"><b>${esc(nb.title.split(' · ')[0])}</b><small>tu agenda</small></div>${
          nb.empty
            ? `<p class="nb-empty">${esc(nb.body)}</p>`
            : `${nb.agenda.length ? `<ul class="nb-agenda">${nb.agenda.map((x) => `<li><span class="nb-h">${x.allDay ? 'Todo el día' : `${esc(x.start)}${x.end ? `<small>${esc(x.end)}</small>` : ''}`}</span><b>${esc(x.title)}</b></li>`).join('')}</ul>` : '<p class="nb-empty">Nada en la agenda.</p>'}${
                nb.extras.length ? `<ul class="nb-list">${nb.extras.map((l) => `<li>${ic(l.ic)}<span>${esc(l.text)}</span></li>`).join('')}</ul>` : ''
              }`
        }</div>`
      : '';
    $('big3').innerHTML = `${
      b3.length
        ? `<div class="stt-head"><b>🎯 Tus prioridades de hoy</b><small>${b3.filter((x) => x.done).length}/${b3.length}</small></div>
          <div class="stt-list">${b3.map((x, i) => `<button class="b3-item ${x.done ? 'done' : ''}" data-b3="${i}"><span class="b3-box"></span><b>${esc(x.text)}</b></button>`).join('')}</div>`
        : ''
    }${evening && !plannedTomorrow ? `<button class="b3-close" data-close-day>🌙 <b>Cierre del día</b><small>Mira cómo te ha ido y elige 3 prioridades para mañana · 1 min</small></button>` : ''}${nightCard}`;

    // Tareas que quedaron sin hacer: proponer recolocarlas
    const lo = leftovers(st, day);
    $('left-banner').hidden = !lo.length;
    if (lo.length) $('left-banner').innerHTML = `<span>📋 <b>${lo.length === 1 ? 'Quedó 1 tarea' : `Quedaron ${lo.length} tareas`} sin hacer</b> (${lo.slice(0, 2).map((e) => esc(e.title)).join(', ')}${lo.length > 2 ? '…' : ''}). ¿Las recoloco?</span><button class="btn small primary" data-relocate>Recolocar</button>`;

    // Rueda de la vida: a final o principio de mes
    const wm = dueMonth(st, day);
    $('wheel-banner').hidden = !wm;
    if (wm) $('wheel-banner').innerHTML = `<span>🎡 <b>¿Qué tal ${monthName(wm).split(' ')[0]}?</b> Puntúa tu rueda de la vida (1 minuto).</span><button class="btn small primary" data-wheel="${wm}">Puntuar</button>`;

    // Hoy te toca estudiar (del plan automático)
    const tp = todayPlan(st, day);
    const pending = tp.blocks.filter((b) => !b.complete);
    $('study-today').hidden = !tp.blocks.length || !uses(st, 'estudios');
    if (tp.blocks.length) {
      const subj = (id) => st.atpl.subjects.find((x) => x.id === id);
      $('study-today').innerHTML = `<div class="stt-head"><b>📚 Hoy te toca estudiar</b><small>${hmShort(tp.doneMin)} de ${hmShort(tp.total)}</small></div>
        <div class="stt-list">${tp.blocks
          .map((b) => {
            const s = subj(b.subjectId);
            return `<button class="stt-item ${b.complete ? 'done' : ''}" data-study="${b.subjectId}"><span>${b.complete ? '✓' : s?.code ? esc(s.code) : kindOf(s?.kind).icon}</span><b>${esc(s?.name ?? '')}</b><small>${b.complete ? 'Hecho' : hmShort(b.minutes - b.done)}</small></button>`;
          })
          .join('')}</div>${pending.length ? '' : '<p class="stt-ok">¡Plan de hoy completado! 🎉</p>'}`;
    }

    // Aviso de copia de seguridad (si ya sincronizas con la nube, no hace falta)
    const due = app.backupDue() && !(app.cloud?.user && app.cloud.status !== 'error');
    $('backup-banner').hidden = !due;
    if (due) {
      const last = st.settings.lastBackup;
      $('backup-banner').innerHTML = `<span>💾 ${last ? `Tu última copia es del ${shortDate(last)}` : 'Aún no has guardado ninguna copia'}. Guárdala por si cambias de iPad.</span><button class="btn small" data-backup>Guardar</button>`;
    }

    // Registro rápido
    const log = st.log[day];
    const parts = [];
    if (log?.sleep) parts.push(`😴 ${fmt(log.sleep, 1)} h`);
    if (log?.mood) parts.push(MOODS[log.mood - 1].icon);
    if (log?.water) parts.push(`💧 ${log.water}/${WATER_GOAL}`);
    if (log?.spend !== undefined && log?.spend !== null && log?.spend !== '') parts.push(`💶 ${fmt(log.spend, 2)} €`);
    if (log?.weight) parts.push(`⚖️ ${fmt(log.weight, 1)} kg`);
    if (log?.note) parts.push('✍️');
    $('quicklog').className = `quicklog${parts.length ? ' has' : ''}`;
    $('quicklog').innerHTML = parts.length
      ? `<span class="ql-label">${ic('journal')}Registro de hoy</span><span class="ql-vals">${parts.join('<i>·</i>')}</span><span class="ql-go">Editar</span>`
      : `<span class="ql-label">${ic('journal')}Registro rápido del día</span><span class="ql-vals muted">Sueño, ánimo, agua y gastos · 30 s</span><span class="ql-go">Apuntar</span>`;

    renderChallenges(d);
  }

  function renderMission(d) {
    const m = G.todayMission(app.state, app.day, d);
    const s = statOf(m.def.stat);
    const p = m.progress;
    let action;
    if (m.done) action = `<span class="m-done">✓ ¡Cumplida!${app.game ? ` +${m.reward} XP` : ''}</span>`;
    else if (p) action = `<span class="m-prog"><span class="m-bar"><i style="width:${(p.done / p.goal) * 100}%"></i></span><b>${fmt(p.done)}/${fmt(p.goal)}</b></span>`;
    else action = `<button class="btn small gold" data-mission>¡Hecho!</button>`;
    $('mission').className = `card-x mission${m.done ? ' done' : ''}`;
    $('mission').style.setProperty('--c', s.color);
    $('mission').innerHTML = `
      <span class="kicker">🎯 Misión sorpresa <span class="x2">×2</span></span>
      <p>${esc(m.def.text)}</p>
      <div class="m-foot">${action}<span class="m-reward">${m.done ? '' : `+${m.reward} XP ${s.icon}`}</span></div>
      <span class="m-time" id="m-time">${m.done ? 'Mañana, otra' : countdown()}</span>`;
  }

  const countdown = () => {
    const t = secondsToMidnight();
    const h = Math.floor(t / 3600);
    const m = Math.floor((t % 3600) / 60);
    const s = t % 60;
    return `⏳ ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const openGroups = new Set();
  function renderChallenges() {
    const st = app.state;
    $('ch-seg').innerHTML = G.TYPES.map((t) => {
      const list = st.challenges.filter((c) => c.type === t.key);
      const done = list.filter((c) => G.isDone(st, c, app.day)).length;
      return `<button data-type="${t.key}" class="${t.key === chType ? 'on' : ''}">${t.name} <small>${t.key === 'dejar' ? list.length : `${done}/${list.length}`}</small></button>`;
    }).join('');
    $('ch-edit').classList.toggle('on', editing);
    const list = st.challenges.filter((c) => c.type === chType);
    $('ch-list').classList.toggle('editing', editing);
    const empty = chType === 'dejar' ? 'Aquí van los hábitos que quieres dejar (fumar, redes por la noche…): cuenta los días sin. Crea uno con ＋.' : `No tienes desafíos ${G.TYPES.find((t) => t.key === chType).name.toLowerCase()}. Crea uno con ＋.`;
    $('ch-list').innerHTML = list.length ? habitList(app, list, { tools: editing, open: openGroups }) : `<p class="empty">${empty}</p>`;
  }

  // ---------- Acciones ----------
  const toggle = (id, el) => toggleHabit(app, id, el);
  const openAmount = (ch, el, after) => amountSheet(app, ch, el, after);

  /** "Por hacer": vistazo rápido, solo de hoy y solo para leer (los hábitos se marcan con un toque). */
  function openToday() {
    const box = openSheet({ title: '📋 Por hacer hoy', footer: false, body: '<div class="td"></div>' });
    const el = box.querySelector('.td');
    const paint = () => {
      const st = app.state;
      const day = app.day;
      const all = itemsInRange(st, day, addDays(day, 1));
      const exams = all.filter((i) => i.source === 'exam' && !i.done);
      const agenda = all.filter((i) => i.date === day && i.source !== 'exam');
      const big3 = (st.big3?.[day] || []).filter((b) => b.text);
      const dl = G.dailiesOn(st, day);
      const habits = dl;
      const sec = [];
      if (exams.length)
        sec.push(`<div class="td-exam">${exams.map((x) => `<p>⚠️ <b>${x.date === day ? 'Hoy' : 'Mañana'}</b>: ${esc(x.title)}</p>`).join('')}</div>`);
      if (big3.length)
        sec.push(`<h4>⭐ Tus 3 prioridades</h4><ul class="td-list">${big3.map((b) => `<li class="${b.done ? 'done' : ''}"><span class="td-t">${esc(b.text)}</span></li>`).join('')}</ul>`);
      if (agenda.length)
        sec.push(`<h4>🗓️ Agenda</h4><ul class="td-list">${agenda
          .map((i) => `<li class="${i.done ? 'done' : ''}"><span class="td-h">${i.allDay ? 'Todo el día' : esc(i.start)}</span><i class="td-dot" style="--c:${i.color}"></i><span class="td-t">${esc(i.title)}</span></li>`)
          .join('')}</ul>`);
      if (habits.length) sec.push(`<h4>✅ Hábitos <small>${dl.filter((c) => G.isDone(st, c, day)).length}/${dl.length}</small></h4><div class="td-habits">${habitList(app, habits, { cells: false })}</div>`);
      const sug = suggestTasks(st, day, 3);
      const nTasks = (st.tasks || []).filter((t) => !t.done).length;
      const tasksHtml = sug.length
        ? `<h4>💡 Tareas pendientes <small>${nTasks > sug.length ? `${sug.length} de ${nTasks}` : ''}</small></h4><p class="td-hint">Sin hora fija: hazlas cuando tengas un hueco.</p><ul class="td-list">${sug
            .map(
              (x) => `<li><button type="button" class="td-hab" data-tk="${x.task.id}" aria-label="Hecha: ${esc(x.task.title)}"><i class="td-check"></i><span class="td-t">${esc(x.task.title)}<em class="td-why ${x.urgent ? 'urg' : ''}">${x.at ? `🗓️ hoy a las ${esc(x.at)}` : esc(x.why)} · ${x.minutes >= 60 ? `${fmt(x.minutes / 60, 1)} h` : `${x.minutes} min`}</em></span></button></li>`,
            )
            .join('')}</ul>`
        : '';
      const tasksBar = `<div class="td-actions"><button type="button" class="btn small" data-tnew>＋ Añadir tarea</button>${nTasks ? '<button type="button" class="btn small" data-tall>📋 Ver todas</button><button type="button" class="btn small primary" data-torg>🗓️ Buscarles hueco</button>' : ''}</div>`;
      el.innerHTML = (sec.length ? sec.join('') : '<p class="td-free">🌤️ Día libre. Nada pendiente para hoy.</p>') + tasksHtml + tasksBar;
    };
    paint();
    bindHabitList(app, el, { after: paint, onGroup: () => {} });
    el.addEventListener('click', (e) => {
      const tb = e.target.closest('[data-tk], [data-tnew], [data-tall], [data-torg]');
      if (tb?.dataset.tk) {
        const id = tb.dataset.tk;
        const title = app.state.tasks.find((t) => t.id === id)?.title || '';
        app.act(
          (s) => {
            const t = s.tasks.find((x) => x.id === id);
            if (!t) return;
            t.done = true;
            t.doneDate = app.day;
          },
          { label: `✅ Tarea hecha: <b>${esc(title)}</b>` },
        );
        return paint();
      }
      if (tb?.dataset.tnew !== undefined) return openTaskEditor(app, null, openToday);
      if (tb?.dataset.tall !== undefined) return openTasks(app, () => openPlanner(app));
      if (tb?.dataset.torg !== undefined) return openPlanner(app);
    });
  }

  /** Desafío con cantidad: apuntar cuánto has hecho hoy (p. ej. 12 de 20 páginas). */
  function openChallengeEditor(id) {
    const c = app.state.challenges.find((x) => x.id === id);
    const v = c ?? { title: '', stat: 'fisico', xp: 30, type: chType };
    openSheet({
      title: c ? 'Editar desafío' : 'Nuevo desafío',
      body: `
        <label class="field">Qué vas a hacer<input name="title" required maxlength="60" value="${esc(v.title)}" placeholder="Ej.: Meditar 10 min" /></label>
        <div class="field">Tipo<div class="chips" data-radio="type">${G.TYPES.map((t) => `<button type="button" data-v="${t.key}" class="${t.key === v.type ? 'on' : ''}">${t.single}</button>`).join('')}</div><input type="hidden" name="type" value="${v.type}" /></div>
        <div class="field">Qué stats sube <small class="muted">(puedes elegir varias)</small><div class="chips stat-chips-pick" data-multi>${STATS.map((s) => `<button type="button" data-ms="${s.key}" style="--c:${s.color}" class="${statsOfChallenge(v).includes(s.key) ? 'on' : ''}">${s.icon} ${s.name}</button>`).join('')}</div></div>
        <div class="field" data-for="diario">Meta<div class="chips" data-radio="mode">${[['check', 'Hecho / no hecho'], ['amount', 'Con cantidad']].map(([k, n]) => `<button type="button" data-v="${k}" class="${(v.goal ? 'amount' : 'check') === k ? 'on' : ''}">${n}</button>`).join('')}</div><input type="hidden" name="mode" value="${v.goal ? 'amount' : 'check'}" /></div>
        <div class="row2" data-for="amount"><label class="field">Cantidad al día<input name="goalAmount" type="number" inputmode="numeric" min="1" value="${v.goal?.amount ?? 20}" /></label><label class="field">Unidad<input name="goalUnit" maxlength="16" value="${esc(v.goal?.unit ?? 'páginas')}" placeholder="páginas, vasos, km…" /></label></div>
        <div class="field" data-for="diario">Se completa solo con… <small class="muted">(lo que apuntes ese día, de cualquier asignatura o deporte)</small><div class="chips" data-radio="link">${[['', 'Nada'], ...LINKS.map((l) => [l.key, `${l.icon} ${l.name}`])].map(([k, n]) => `<button type="button" data-v="${k}" class="${(v.link?.kind || '') === k ? 'on' : ''}">${n}</button>`).join('')}</div><input type="hidden" name="link" value="${v.link?.kind || ''}" /></div>
        <label class="field" data-for="link">Minutos para darlo por hecho<input name="linkMin" type="number" inputmode="numeric" min="1" max="720" value="${v.link?.minutes ?? 60}" /><small class="muted" data-link-note></small></label>
        <div class="field" data-for="when">Cuándo lo haces<div class="chips" data-radio="when">${WHEN.map((w) => `<button type="button" data-v="${w.key}" class="${(v.when || '') === w.key ? 'on' : ''}">${w.icon} ${w.name}</button>`).join('')}</div><input type="hidden" name="when" value="${v.when || ''}" /></div>
        <label class="field" data-for="step">Cada toque suma<input name="goalStep" type="number" inputmode="numeric" min="1" value="${v.goal?.step ?? ''}" placeholder="Automático" /><small class="muted">En la lista, cada toque en el círculo suma esto (mantener pulsado = cantidad exacta).</small></label>
        <label class="field" data-for="quit">Llevas sin hacerlo desde<input name="quitFrom" type="date" value="${v.quitFrom || app.day}" max="${app.day}" /></label>
        <div class="field" data-for="semanal">Veces por semana<div class="chips" data-radio="target">${[1, 2, 3, 4, 5, 6, 7].map((n) => `<button type="button" data-v="${n}" class="${(v.target || 1) === n ? 'on' : ''}">${n}</button>`).join('')}</div><input type="hidden" name="target" value="${v.target || 1}" /></div>
        <details class="ed-more" data-for="more"${v.mini || v.cue || v.identity ? ' open' : ''}><summary><span>Más: plan B, cuándo y quién quieres ser <small class="muted">(opcional)</small></span></summary>
          <label class="field" data-for="mini">Plan B (versión mínima)<input name="mini" maxlength="40" value="${esc(v.mini || '')}" placeholder="Ej.: 2 páginas · 1 minuto · 5 flexiones" /><small class="muted">Para los días malos: cuenta como hecho, con la mitad de XP.</small></label>
          <label class="field">Después de… / cuándo exactamente<input name="cue" maxlength="50" value="${esc(v.cue || '')}" placeholder="Ej.: Después de desayunar" /></label>
          <label class="field">Quién quieres ser<input name="identity" maxlength="50" value="${esc(v.identity || '')}" placeholder="Ej.: Soy una persona que lee" /></label>
        </details>
        <label class="field" data-for="xp"><span data-xp-label>XP (y monedas) que da</span><input name="xp" type="number" inputmode="numeric" min="5" max="1000" step="5" value="${v.xp}" required /></label>
        <p class="note" data-xpnote>Orientación: 20–60 para diarios, 80–150 para semanales, 300–500 para épicos. En los semanales de varias veces, la XP es por cada vez.</p>`,
      onMount: (box) => {
        bindRadios(box);
        box.querySelector('[data-multi]').addEventListener('click', (e) => {
          const b = e.target.closest('[data-ms]');
          if (!b) return;
          const on = box.querySelectorAll('[data-multi] .on');
          if (b.classList.contains('on') && on.length === 1) return; // al menos una
          b.classList.toggle('on');
        });
        const sync = () => {
          const type = box.querySelector('[name=type]').value;
          const mode = box.querySelector('[name=mode]').value;
          box.querySelectorAll('[data-for=diario]').forEach((x) => (x.hidden = type !== 'diario'));
          box.querySelector('[data-for=amount]').hidden = !(type === 'diario' && mode === 'amount');
          box.querySelector('[data-for=semanal]').hidden = type !== 'semanal';
          box.querySelector('[data-for=when]').hidden = type !== 'diario' && type !== 'semanal';
          box.querySelector('[data-for=step]').hidden = !(type === 'diario' && mode === 'amount');
          box.querySelector('[data-for=quit]').hidden = type !== 'dejar';
          box.querySelector('[data-for=more]').hidden = type === 'dejar';
          box.querySelector('[data-for=mini]').hidden = !(type === 'diario' && mode === 'check');
          box.querySelector('[data-for=xp]').hidden = type === 'dejar';
          box.querySelector('[data-xpnote]').hidden = type === 'dejar';
          const link = box.querySelector('[name=link]').value;
          box.querySelector('[data-for=link]').hidden = !(type === 'diario' && link);
          const unit = box.querySelector('[name=goalUnit]').value;
          box.querySelector('[data-link-note]').textContent = mode === 'amount' && /^min/i.test(unit) ? 'Como tu meta va en minutos, se irá rellenando sola con los minutos que hagas.' : '';
          const t = +box.querySelector('[name=target]').value;
          box.querySelector('[data-xp-label]').textContent = type === 'semanal' && t > 1 ? 'XP (y monedas) cada vez' : 'XP (y monedas) que da';
        };
        box.addEventListener('change', sync);
        box.addEventListener('click', () => setTimeout(sync));
        // al escribir el nombre de un hábito nuevo, se propone el enlace (Estudiar 2 h → Estudio, 120 min)
        if (!c)
          box.querySelector('[name=title]').addEventListener('input', (e) => {
            const g = guessLink(e.target.value);
            const radio = box.querySelector('[data-radio=link]');
            if (radio.dataset.touched) return;
            box.querySelector('[name=link]').value = g?.kind || '';
            radio.querySelectorAll('[data-v]').forEach((b) => b.classList.toggle('on', b.dataset.v === (g?.kind || '')));
            if (g) box.querySelector('[name=linkMin]').value = g.minutes;
            sync();
          });
        box.querySelector('[data-radio=link]').addEventListener('click', (e) => e.target.closest('[data-v]') && (e.currentTarget.dataset.touched = '1'));
        sync();
      },
      onSubmit: (f, form) => {
        const stats = [...form.querySelectorAll('[data-multi] .on')].map((b) => b.dataset.ms);
        const data = { title: f.get('title').trim(), type: f.get('type'), stat: stats[0] || 'disciplina', stats, xp: Math.max(5, Math.min(1000, +f.get('xp') || 5)) };
        data.goal = data.type === 'diario' && f.get('mode') === 'amount' && +f.get('goalAmount') > 0 ? { amount: +f.get('goalAmount'), unit: f.get('goalUnit').trim() || 'veces' } : null;
        data.target = data.type === 'semanal' ? Math.max(1, Math.min(7, +f.get('target') || 1)) : undefined;
        data.link = data.type === 'diario' && f.get('link') ? { kind: f.get('link'), minutes: Math.max(1, Math.min(720, +f.get('linkMin') || 60)) } : null;
        if (data.goal && +f.get('goalStep') > 0) data.goal.step = +f.get('goalStep');
        data.when = data.type === 'diario' || data.type === 'semanal' ? f.get('when') || '' : '';
        data.mini = data.type === 'diario' && !data.goal ? String(f.get('mini') || '').trim() : '';
        data.cue = data.type === 'dejar' ? '' : String(f.get('cue') || '').trim();
        data.identity = data.type === 'dejar' ? '' : String(f.get('identity') || '').trim();
        if (data.type === 'dejar') {
          data.quitFrom = f.get('quitFrom') && f.get('quitFrom') <= app.day ? f.get('quitFrom') : app.day;
          data.xp = c?.xp || 30;
        }
        if (!data.title) return false;
        chType = data.type;
        app.act((st) => {
          if (c) Object.assign(st.challenges.find((x) => x.id === c.id), data);
          else st.challenges.push({ id: uid('d'), createdAt: app.day, ...data });
        }, { label: c ? 'Desafío actualizado.' : 'Desafío creado.' });
      },
      onDelete: c
        ? () => {
            app.act((st) => {
              st.challenges = st.challenges.filter((x) => x.id !== c.id);
            }, { label: `«${esc(c.title)}» borrado. Lo ganado con él se queda.` });
          }
        : null,
    });
  }

  function openQuickLog() {
    const day = app.day;
    const e = { ...(app.state.log[day] || {}) };
    const sleep = e.sleep ?? 7;
    const water = e.water ?? 0;
    openSheet({
      title: '📓 Registro de hoy',
      body: `
        <label class="field">✍️ Diario: una línea sobre hoy <span class="muted" data-note-n>${(e.note || '').length}/${NOTE_MAX}</span>
          <textarea name="note" rows="2" maxlength="${NOTE_MAX}" placeholder="Ej.: Buen día de estudio, salí a correr con Marta.">${esc(e.note || '')}</textarea></label>
        <div class="field">😴 Horas de sueño
          <div class="stepper" data-step="0.5" data-min="0" data-max="14"><button type="button" data-d="-1" aria-label="Menos">−</button><output>${fmt(sleep, 1)} h</output><button type="button" data-d="1" aria-label="Más">+</button><input type="hidden" name="sleep" value="${sleep}" /></div></div>
        <div class="field">Estado de ánimo
          <div class="moods" data-radio="mood">${MOODS.map((m) => `<button type="button" data-v="${m.v}" class="${e.mood === m.v ? 'on' : ''}" aria-label="${m.name}"><span>${m.icon}</span><small>${m.name}</small></button>`).join('')}</div>
          <input type="hidden" name="mood" value="${e.mood ?? ''}" /></div>
        <div class="field">💧 Vasos de agua <span class="muted" data-water-out>${water}/${WATER_GOAL}</span>
          <div class="glasses">${Array.from({ length: 10 }, (_, i) => `<button type="button" data-g="${i + 1}" class="${i < water ? 'on' : ''}" aria-label="${i + 1} vasos">${i < water ? '💧' : '○'}</button>`).join('')}</div>
          <input type="hidden" name="water" value="${water}" /></div>
        <div class="row2">
          <label class="field">💶 Gastos de hoy (€)<input name="spend" type="number" inputmode="decimal" min="0" step="0.01" value="${e.spend ?? ''}" placeholder="0,00" /><button type="button" class="link" data-zero>No he gastado nada</button></label>
          <label class="field">⚖️ Peso (kg, opcional)<input name="weight" type="number" inputmode="decimal" min="0" step="0.1" value="${e.weight ?? ''}" placeholder="—" /></label>
        </div>
        <p class="note">Dormir 7 h sube Físico y Mente · apuntar gastos sube Finanzas · 8 vasos de agua suben Físico.</p>`,
      submitLabel: 'Guardar registro',
      onMount: (box) => {
        bindRadios(box);
        bindSteppers(box);
        const note = box.querySelector('[name=note]');
        note.addEventListener('input', () => (box.querySelector('[data-note-n]').textContent = `${note.value.length}/${NOTE_MAX}`));
        box.querySelector('.glasses').addEventListener('click', (ev) => {
          const g = ev.target.closest('[data-g]');
          if (!g) return;
          const inp = box.querySelector('[name=water]');
          let n = +g.dataset.g;
          if (+inp.value === n) n -= 1;
          inp.value = n;
          box.querySelectorAll('[data-g]').forEach((b) => {
            const on = +b.dataset.g <= n;
            b.classList.toggle('on', on);
            b.textContent = on ? '💧' : '○';
          });
          box.querySelector('[data-water-out]').textContent = `${n}/${WATER_GOAL}`;
        });
        box.querySelector('[data-zero]').addEventListener('click', () => (box.querySelector('[name=spend]').value = 0));
      },
      onSubmit: (f) => {
        const num = (k) => (f.get(k) === '' || f.get(k) === null ? null : +String(f.get(k)).replace(',', '.'));
        const note = String(f.get('note') || '').trim().slice(0, NOTE_MAX);
        const entry = { sleep: num('sleep'), mood: num('mood'), water: num('water') || 0, spend: num('spend'), weight: num('weight'), ...(note ? { note } : {}) };
        const before = logXp(app.state.log[day]).reduce((a, x) => a + x.xp, 0);
        const after = logXp(entry).reduce((a, x) => a + x.xp, 0);
        app.act((st) => {
          st.log[day] = entry;
        }, { label: `📓 Registro guardado${after - before > 0 ? ` · +${after - before} XP` : ''}` });
        if (after > before) app.smallWin(rectOf($('quicklog')), `+${after - before} XP`, '#34d399');
      },
    });
  }

  // ---------- Eventos ----------
  $('ch-seg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-type]');
    if (!b) return;
    chType = b.dataset.type;
    renderChallenges(app.d);
  });
  bindHabitList(app, $('ch-list'), {
    onTools: (e, id) => {
      if (e.target.closest('[data-up]')) app.act((st) => G.moveChallenge(st, id, -1), { silent: true });
      else if (e.target.closest('[data-down]')) app.act((st) => G.moveChallenge(st, id, 1), { silent: true });
      else openChallengeEditor(id);
    },
    onGroup: (k) => {
      if (openGroups.has(k)) openGroups.delete(k);
      else openGroups.add(k);
      renderChallenges();
    },
  });
  $('ch-edit').addEventListener('click', () => {
    editing = !editing;
    renderChallenges(app.d);
    if (editing) toast('Modo edición: ↑↓ para ordenar, toca un desafío para cambiarlo.');
  });
  $('ch-new').addEventListener('click', () => openChallengeEditor(null));
  $('quicklog').addEventListener('click', openQuickLog);
  $('diary-btn').addEventListener('click', () => openDiary(app, { onWrite: openQuickLog }));
  $('rank').addEventListener('click', (e) => {
    if (!app.game) return; // sin modo juego, tocar la media sigue llevando a tus stats
    e.stopPropagation(); // si no, la tarjeta de stats de debajo también se lo toma y te cambia de pestaña
    openRankLadder(app);
  });
  $('breathe-cta').addEventListener('click', () => openBreathe(app));
  $('mission').addEventListener('click', (e) => {
    if (!e.target.closest('[data-mission]')) return;
    app._missionDone = true;
    const ok = app.act((st) => G.completeMission(st, app.day, true) || false, { label: null });
    if (ok === false) app._missionDone = false;
  });
  $('pause-banner').addEventListener('click', (e) => {
    if (e.target.closest('[data-streak]')) import('../streak.js').then((m) => m.openStreak(app));
  });
  $('big3').addEventListener('click', (e) => {
    const it = e.target.closest('[data-b3]');
    if (it) {
      const i = +it.dataset.b3;
      const done = !app.state.big3[app.day][i].done;
      app.act((st) => void (st.big3[app.day][i].done = done), { silent: true, label: done ? '🎯 Prioridad cumplida' : null });
      if (done) {
        app.smallWin(it, '✓', 'var(--accent)');
        if (app.state.big3[app.day].every((x) => x.done)) toast('🎯 <b>¡Las 3 prioridades de hoy, hechas!</b> Día bien aprovechado.', { kind: 'gold' });
      }
      return;
    }
    if (e.target.closest('[data-close-day]')) openCloseDay();
  });

  /** Cierre del día: resumen de hoy + 3 prioridades para mañana (estilo "Big 3"). */
  function openCloseDay() {
    const st = app.state;
    const day = app.day;
    const dailies = G.dailiesOn(st, day);
    const done = dailies.filter((c) => G.isDone(st, c, day)).length;
    const study = st.atpl.sessions.filter((s) => s.date === day).reduce((a, s) => a + s.minutes, 0);
    const workouts = st.workouts.filter((w) => w.date === day).length;
    const xp = Math.round(ledger(st).filter((x) => x.date === day).reduce((a, x) => a + x.xp, 0));
    const mood = st.log[day]?.mood;
    const pending = dailies.filter((c) => !G.isDone(st, c, day)).slice(0, 4);
    const tomorrow = addDays(day, 1);
    const prev = st.big3?.[tomorrow] || [];
    const lg = st.log[day] || {};
    openSheet({
      title: '🌙 Cierre del día',
      body: `
        <h4 style="margin-top:0">Registro de la noche</h4>
        <div class="field">⚡ ¿Qué tal de energía hoy?<div class="chips en-chips" data-radio="energy">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-v="${n}" class="${+lg.energy === n ? 'on' : ''}">${['🪫', '😮‍💨', '🙂', '💪', '⚡'][n - 1]} ${n}</button>`).join('')}</div><input type="hidden" name="energy" value="${lg.energy ?? ''}" /></div>
        <label class="field">✍️ Nota (opcional)<textarea name="note" rows="2" maxlength="${NOTE_MAX}" placeholder="Una línea sobre hoy">${esc(lg.note || '')}</textarea></label>
        <div class="cd-stats">
          <div><b>${done}/${dailies.length}</b><small>diarios</small></div>
          <div><b>${hmShort(study)}</b><small>de estudio</small></div>
          <div><b>${workouts}</b><small>${workouts === 1 ? 'entreno' : 'entrenos'}</small></div>
          <div><b>+${xp}</b><small>XP hoy</small></div>
        </div>
        ${mood ? '' : '<p class="note">📓 Aún no has apuntado cómo te sientes hoy: hazlo en el registro rápido.</p>'}
        ${pending.length ? `<p class="note">Te quedaron: ${pending.map((c) => esc(c.title)).join(', ')}. Mañana es otra oportunidad.</p>` : '<p class="note">✨ ¡Hiciste todos tus diarios!</p>'}
        <h4>Tus 3 prioridades para mañana</h4>
        <p class="note">Lo más importante, no todo. Si mañana haces estas 3, el día habrá valido la pena.</p>
        ${[0, 1, 2].map((i) => `<label class="field b3-field"><span>${i + 1}</span><input name="p${i}" maxlength="80" value="${esc(prev[i]?.text || '')}" placeholder="${['Ej.: Tema 7 de Constitucional', 'Ej.: Entrenar piernas', 'Ej.: Llamar a la abuela'][i]}" /></label>`).join('')}`,
      submitLabel: 'Guardar y a dormir 🌙',
      onMount: (box) => {
        bindRadios(box);
        bindSteppers(box);
      },
      onSubmit: (f) => {
        const energyV = +f.get('energy') || null;
        const noteV = String(f.get('note') || '').trim().slice(0, NOTE_MAX);
        const list = [0, 1, 2].map((i) => String(f.get(`p${i}`) || '').trim()).filter(Boolean).map((text) => ({ text, done: false }));
        const plan = dailies.find((c) => /planificar/i.test(c.title) && !G.isDone(st, c, day));
        app.act(
          (s) => {
            const e = (s.log[day] ??= { sleep: null, mood: null, water: 0, spend: null, weight: null });
            if (energyV) e.energy = energyV;
            if (noteV) e.note = noteV;
            else delete e.note;
            s.big3 = s.big3 || {};
            if (list.length) s.big3[tomorrow] = list;
            else delete s.big3[tomorrow];
            if (plan && list.length) G.toggleChallenge(s, plan.id, day); // cuenta como "Planificar el día siguiente"
          },
          { label: list.length ? `🌙 Mañana: ${list.length} ${list.length === 1 ? 'prioridad' : 'prioridades'}${plan ? ` · «${esc(plan.title)}» hecho` : ''}` : 'Cierre guardado' },
        );
      },
    });
  }

  // ---------- Accesos rápidos ----------
  /** Botón rápido «Hábito»: las mismas filas que en Hábitos, agrupadas por momento del día. */
  function quickHabit(type = null) {
    const st = app.state;
    const TYPES = G.TYPES.filter((t) => t.key !== 'dejar');
    const pendingOf = (t) => st.challenges.filter((c) => c.type === t && !G.isDone(st, c, app.day) && !G.skipped(st, c.id, app.day));
    let tp = type || TYPES.find((t) => pendingOf(t.key).length)?.key || 'diario';
    const box = openSheet({ title: '✅ Tus hábitos de hoy', footer: false, body: '<div class="qh2"></div>' });
    const el = box.querySelector('.qh2');
    const open = new Set();
    const paint = () => {
      const list = app.state.challenges.filter((c) => c.type === tp);
      el.innerHTML = `<div class="seg qh-seg">${TYPES.map((t) => `<button type="button" data-qt="${t.key}" class="${t.key === tp ? 'on' : ''}">${t.name} <small>${pendingOf(t.key).length}</small></button>`).join('')}</div>
        ${list.length ? habitList(app, list, { open }) : '<p class="empty small">No tienes de este tipo. Créalos en Hábitos.</p>'}
        <button type="button" class="btn small qh-all" data-qall>Ver todo en Hábitos ${ic('arrow')}</button>`;
    };
    paint();
    bindHabitList(app, el, {
      after: paint,
      onGroup: (k) => {
        if (open.has(k)) open.delete(k);
        else open.add(k);
        paint();
      },
    });
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-qt]');
      if (b) {
        tp = b.dataset.qt;
        return paint();
      }
      if (e.target.closest('[data-qall]')) {
        closeSheet();
        app.setTab('habitos');
      }
    });
  }

  $('plan-card').addEventListener('click', () => openPlanner(app));
  $('left-banner').addEventListener('click', (e) => {
    if (e.target.closest('[data-relocate]')) openPlanner(app, { mode: 'dia' });
  });
  $('wheel-banner').addEventListener('click', (e) => {
    const b = e.target.closest('[data-wheel]');
    if (b) openWheelRate(app, b.dataset.wheel);
  });
  $('score-card').addEventListener('click', () => openScore());
  $('stats-card').addEventListener('click', () => {
    app.setTab('perfil');
    app.views.perfil.goto?.('stats');
  });

  /** Nota del día: de dónde sale y cómo cambiar pesos y objetivos. */
  function openScore() {
    const nd = noteOfDay(app.state, app.day);
    const cfg = scoreCfg(app.state);
    openSheet({
      title: `Nota de hoy: ${nd.score}/100`,
      body: `
        <div class="sc-detail">${PARTS.map((p) => {
          const x = nd.parts[p.key];
          return `<div class="sc-row"><span><b>${p.icon} ${p.name}</b><small>${esc(x.detail)}</small></span><span class="sc-bar big"><em style="width:${Math.round(x.frac * 100)}%"></em></span><b>${Math.round(x.pts)}/${Math.round(x.max)}</b></div>`;
        }).join('')}</div>
        <h4>Pesos (%)</h4>
        <div class="row2">${PARTS.map((p) => `<label class="field">${p.icon} ${p.name}<input name="w_${p.key}" type="number" inputmode="numeric" min="0" max="100" value="${cfg.weights[p.key]}" /></label>`).join('')}</div>
        <h4>Objetivos</h4>
        <div class="row3"><label class="field">📚 Foco (min)<input name="focoMin" type="number" inputmode="numeric" min="0" max="900" value="${cfg.goals.focoMin}" /></label>
        <label class="field">🏋️ Entreno (min)<input name="entrenoMin" type="number" inputmode="numeric" min="0" max="600" value="${cfg.goals.entrenoMin}" /></label>
        <label class="field">😴 Sueño (h)<input name="suenoH" type="number" inputmode="decimal" min="0" max="14" step="0.5" value="${cfg.goals.suenoH}" /></label></div>
        <p class="note">De serie: hábitos 40, foco 25, entreno 20 y sueño 15. Si los pesos no suman 100, se ajustan solos en proporción.</p>`,
      submitLabel: 'Guardar',
      onSubmit: (f) => {
        const weights = Object.fromEntries(PARTS.map((p) => [p.key, Math.max(0, Math.min(100, +f.get(`w_${p.key}`) || 0))]));
        if (!Object.values(weights).some((v) => v > 0)) return toast('Algún peso tiene que ser mayor que 0'), false;
        const goals = { focoMin: Math.max(0, +f.get('focoMin') || SCORE_DEFAULT.goals.focoMin), entrenoMin: Math.max(0, +f.get('entrenoMin') || SCORE_DEFAULT.goals.entrenoMin), suenoH: Math.max(0, +String(f.get('suenoH')).replace(',', '.') || SCORE_DEFAULT.goals.suenoH) };
        app.act((st) => void (st.settings.score = { weights, goals }), { undoable: false, label: 'Nota del día ajustada.' });
      },
    });
  }
  $('hoy-hello').addEventListener('click', (e) => e.target.closest('[data-today]') && openToday());
  // el panel "Por hacer" (solo lectura) se cierra también tocando fuera
  $('sheet').addEventListener('click', (e) => {
    if (e.target === $('sheet') && $('sheet-box').querySelector('.td')) closeSheet();
  });
  $('phrase').addEventListener('click', () => {
    const q = questionOfDay(app.day);
    const cur = app.state.log[app.day]?.note || '';
    const prev = cur.includes(q) ? cur.split(`❓ ${q} `)[1]?.split(' · ')[0] || '' : '';
    openSheet({
      title: '💭 Para pensar hoy',
      body: `<p class="q-big">${esc(q)}</p><textarea name="a" rows="3" maxlength="240" placeholder="Escribe lo primero que se te ocurra…">${esc(prev)}</textarea><p class="note">Se guarda en tu diario de hoy. No hace falta que sea perfecto.</p>`,
      submitLabel: 'Guardar en mi diario',
      onSubmit: (f) => {
        const a = String(f.get('a') || '').trim();
        if (!a) return false;
        app.act(
          (st) => {
            const e = (st.log[app.day] ??= { sleep: null, mood: null, water: 0, spend: null, weight: null });
            const others = (e.note || '').split(' · ').filter((x) => x && !x.startsWith(`❓ ${q}`));
            e.note = [...others, `❓ ${q} ${a}`].join(' · ').slice(0, 600);
          },
          { label: '📓 Guardado en tu diario' },
        );
      },
    });
  });
  $('quick').addEventListener('click', (e) => {
    const b = e.target.closest('[data-qa]');
    if (!b) return;
    sfx.tap?.();
    const k = b.dataset.qa;
    if (k === 'habit') quickHabit();
    else if (k === 'money') quickMoney(app);
    else if (k === 'study') (app.state.atpl.timer ? app.views.atpl.quickPomodoro() : quickStudy(app));
    else if (k === 'train') quickTrainFlow(app);
    else if (k === 'diary') quickDiary(app);
    else if (k === 'event') app.views.agenda.quickEvent();
  });

  $('study-today').addEventListener('click', (e) => {
    const b = e.target.closest('[data-study]');
    if (b) app.views.atpl.studyNow(b.dataset.study);
  });
  $('backup-banner').addEventListener('click', (e) => {
    if (e.target.closest('[data-backup]')) app.exportBackup();
  });

  return {
    render,
    onShow() {
      clearInterval(timer);
      timer = setInterval(() => {
        if (app.tab !== 'hoy') return clearInterval(timer);
        const el = $('m-time');
        if (el && !el.textContent.startsWith('Mañana')) el.textContent = countdown();
      }, 1000);
    },
    openQuickLog,
    openChallengeEditor,
    openDiary: () => openDiary(app, { onWrite: openQuickLog }),
  };
}

// ---------- Controles reutilizables de las hojas ----------

/** Grupos de botones que funcionan como "elige uno" y guardan el valor en un campo oculto. */
export function bindRadios(box) {
  box.querySelectorAll('[data-radio]').forEach((group) => {
    const input = box.querySelector(`[name="${group.dataset.radio}"]`);
    group.addEventListener('click', (e) => {
      const b = e.target.closest('[data-v]');
      if (!b) return;
      group.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('on', x === b));
      input.value = b.dataset.v;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
  });
}

/** Botones − / + que cambian un número. */
export function bindSteppers(box) {
  box.querySelectorAll('.stepper').forEach((st) => {
    const input = st.querySelector('input');
    const out = st.querySelector('output');
    const step = +st.dataset.step || 1;
    const min = +(st.dataset.min ?? 0);
    const max = +(st.dataset.max ?? 999);
    const unit = out.textContent.replace(/[\d.,\s]+/, '').trim();
    st.addEventListener('click', (e) => {
      const b = e.target.closest('[data-d]');
      if (!b) return;
      const v = Math.min(max, Math.max(min, +input.value + step * +b.dataset.d));
      input.value = v;
      out.textContent = `${fmt(v, step < 1 ? 1 : 0)}${unit ? ` ${unit}` : ''}`;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
  });
}
