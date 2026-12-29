// Datos de ejemplo de la demo (usadatum.pages.dev/demo/). Se ponen solo si este navegador no tiene
// nada guardado en la demo, o si son de otro día (para que «hoy» y la semana siempre cuadren).
// Es otra dirección distinta de la app (konsta-app.pages.dev): aquí no hay datos de nadie.
(function () {
  try {
    var K = 'mi-vida', M = 'konsta-demo';
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var key = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
    var day = function (o) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + o); return key(d); };
    var hoy = day(0);
    var mark = localStorage.getItem(M);
    if (localStorage.getItem(K) && !mark) return; // algo que no es nuestro: no se toca
    if (mark === hoy) return; // ya está la de hoy: se respeta lo que haya tocado el visitante
    var H = [
      ['h1', 'Beber agua al levantarme', 'mente', 'manana'],
      ['h2', 'Leer 10 páginas', 'mente', 'noche'],
      ['h3', 'Estirar', 'fisico', 'manana'],
      ['h4', '2 h de estudio', 'intelecto', 'tarde'],
      ['h5', 'Sin móvil en la cama', 'disciplina', 'noche'],
    ];
    var challenges = H.map(function (h) { return { id: h[0], title: h[1], stat: h[2], type: 'diario', when: h[3] }; });
    var completions = [], log = {}, n = 0;
    for (var o = -40; o <= 0; o++) {
      var dk = day(o);
      H.forEach(function (h, i) {
        var skip = o === 0 ? i > 1 : (o * 7 + i * 3) % 9 === 0 || (i === 4 && o % 4 === 0);
        if (!skip) completions.push({ id: 'c' + n++, challengeId: h[0], title: h[1], stat: h[2], type: 'diario', date: dk });
      });
      log[dk] = { sleep: [7.3, 6.8, 7.8, 7.1, 8, 6.5, 7.5][(o + 70) % 7] };
    }
    var ev = function (id, o, title, type, start, end) { return { id: id, title: title, type: type, date: day(o), start: start, end: end, allDay: false, done: false }; };
    var d = new Date(), wd = (d.getDay() + 6) % 7; // 0 = lunes
    var events = [];
    for (var w = 0; w < 7; w++) {
      var off = w - wd;
      if (w < 5) events.push(ev('e' + w + 'a', off, 'Clase', 'estudio', '09:00', '13:00'));
      if (w === 0 || w === 2 || w === 4) events.push(ev('e' + w + 'b', off, 'Gimnasio · piernas', 'entreno', '19:30', '20:30'));
      if (w === 1 || w === 3) events.push(ev('e' + w + 'c', off, 'Repaso Matemáticas', 'estudio', '17:00', '18:30'));
      if (w === 5) events.push(ev('e' + w + 'd', off, 'Cena con amigos', 'social', '21:00', '23:00'));
      if (w === 6) events.push(ev('e' + w + 'e', off, 'Comida familiar', 'personal', '14:00', '16:00'));
    }
    var past = new Date(); past.setDate(past.getDate() - 41);
    var state = {
      version: 2, createdAt: key(past), challenges: challenges, completions: completions, log: log, events: events,
      settings: { sound: false, onboarded: true, sleepAsked: hoy, health: true, week1: { a: 'demo', at: hoy }, lastWeekly: hoy, themeV: 2, accent: 'fuego', whenV: 1,
        tours: { hoy: true, habitos: true, agenda: true, tareas: true, sueno: true, entreno: true, dinero: true, notas: true, atpl: true },
        modules: { tareas: true, notas: false, estudios: false, entreno: false, sueno: true, dinero: false } },
    };
    localStorage.setItem(K, JSON.stringify(state));
    localStorage.setItem(M, hoy);
  } catch (e) { /* sin espacio: la app arranca vacía */ }
})();
