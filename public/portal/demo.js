// Datos inventados para el modo ejemplo. Nunca se guardan.
window.demoData = function (today) {
  'use strict';
  const { addMonths, addDays } = window.Biz;
  const ago = (months, day = 5) => `${addMonths(today, -months).slice(0, 7)}-${String(day).padStart(2, '0')}`;
  const apps = [
    { id: 'gym', name: 'Gym Log', phase: 'live', color: 0, icon: '', description: 'Registro de entrenamientos con temporizador de descansos.', webUrl: 'https://example.com/', repoUrl: '', legalSkip: ['cookies'], notes: '' },
    { id: 'recetas', name: 'Recetario', phase: 'live', color: 1, icon: '', description: 'Menú semanal y lista de la compra automática.', webUrl: 'https://example.com/', repoUrl: '', legalSkip: [], notes: '' },
    { id: 'gastos', name: 'Gastos en pareja', phase: 'testing', color: 2, icon: '', description: 'Reparte los gastos de casa sin discutir.', webUrl: '', repoUrl: '', legalSkip: [], notes: '' },
    { id: 'plantas', name: 'Riego', phase: 'building', color: 3, icon: '', description: 'Te avisa de qué planta toca regar.', webUrl: '', repoUrl: '', legalSkip: [], notes: '' },
  ];
  let n = 0;
  const m = (type, concept, euros, date, appId, o = {}) => ({
    id: `m${n += 1}`, type, concept, cents: Math.round(euros * 100), date, appId,
    category: type === 'income' ? 'Suscripciones' : 'Servicios', repeat: 'none', until: '', pending: false, invoice: '', ...o,
  });
  const gym = [210, 265, 240, 330, 395, 420, 510, 480, 560, 640, 705, 790];
  const recetas = [0, 0, 0, 45, 90, 120, 110, 165, 190, 175, 230, 260];
  const money = [
    ...gym.map((v, i) => m('income', 'Suscripciones App Store', v, ago(11 - i, 1), 'gym')),
    ...recetas.filter(Boolean).map((v, i) => m('income', 'Suscripciones Google Play', v, ago(8 - i, 1), 'recetas')),
    m('income', 'Patrocinio', 60, ago(3, 1), 'gym', { repeat: 'monthly', category: 'Publicidad' }),
    m('expense', 'Servidor', 24, ago(11, 1), 'gym', { repeat: 'monthly' }),
    m('expense', 'API de recetas', 39, ago(8, 1), 'recetas', { repeat: 'monthly' }),
    m('expense', 'Apple Developer', 99, addDays(addMonths(today, -12), 9), null, { repeat: 'yearly', category: 'Tiendas de apps' }),
    m('expense', 'Herramientas de IA', 45, ago(10, 1), null, { repeat: 'monthly' }),
    m('expense', 'Diseño del icono', 180, ago(7, 14), 'recetas', { category: 'Diseño', docId: 'd4' }),
    m('expense', 'Anuncios de lanzamiento', 640, ago(5, 20), 'gym', { category: 'Marketing' }),
    m('expense', 'Pruebas con usuarios', 75, ago(0, 1), 'gastos', { category: 'Otros' }),
    m('income', 'Licencia para gimnasio', 350, addDays(today, -41), 'gym', { category: 'Ventas', pending: true, invoice: '2026-014' }),
  ];
  const tasks = [
    ['Responder a la revisión de App Store', 'gym', -1], ['Presentar el IVA del trimestre', null, 5], ['Pantalla de reparto por porcentajes', 'gastos', 2],
    ['Grabar vídeo del menú semanal', 'recetas', 3], ['Pedir presupuesto para textos legales', 'recetas', 8], ['Avisos de riego en segundo plano', 'plantas', ''],
  ].map(([text, appId, due], i) => ({ id: `t${i}`, text, appId, due: due === '' ? '' : addDays(today, due), done: false }))
    .concat({ id: 't9', text: 'Subir la versión 2.3', appId: 'gym', due: '', done: true });
  const docs = [
    ['terminos', 'Términos de Gym Log', 'gym'], ['privacidad', 'Privacidad de Gym Log', 'gym'], ['aviso', 'Aviso legal de Gym Log', 'gym'],
    ['privacidad', 'Privacidad de Recetario', 'recetas'], ['factura', 'Factura del icono', 'recetas'], ['contrato', 'Seguro de responsabilidad civil', null],
  ].map(([kind, title, appId], i) => ({ id: i === 4 ? 'd4' : `d${i}x`, kind, title, appId, url: 'https://example.com/', date: ago(6), expires: kind === 'contrato' ? addDays(today, 18) : '', fileId: '', fileName: '' }));
  const grow = (list) => list.map((count, i) => ({ date: i === list.length - 1 ? addDays(today, -2) : ago(list.length - i, 10), count }));
  const socials = [
    { id: 's1', platform: 'Instagram', handle: '@gymlog.app', appId: 'gym', url: 'https://example.com/', history: grow([820, 990, 1240, 1410, 1890]) },
    { id: 's2', platform: 'TikTok', handle: '@gymlog', appId: 'gym', url: 'https://example.com/', history: grow([2100, 2600, 4900, 5200, 6050]) },
    { id: 's3', platform: 'Instagram', handle: '@recetario.app', appId: 'recetas', url: 'https://example.com/', history: grow([310, 420, 415, 530]) },
    { id: 's4', platform: 'X', handle: '@hagoapps', appId: null, url: 'https://example.com/', history: grow([140, 180, 260]) },
  ];
  return { apps, money, tasks, docs, socials };
};
