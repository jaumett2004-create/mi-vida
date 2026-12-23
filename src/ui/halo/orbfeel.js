// El tacto del orbe: muelles que lo hunden, lo estiran y lo hacen temblar como gelatina.
// Solo cuentas (sin pantalla): orb.js lo dibuja. Medidas en radios del orbe, con la «y» hacia arriba.

const K = 210; // fuerza del muelle
const DAMP = 9; // cuánto se frena (bajo = tiembla más)
const HOLD = 0.26; // segundos quieto antes de empezar a cargar
const FULL = 1.15; // segundos hasta la carga completa
const lim = (n, a, b) => Math.max(a, Math.min(b, n));

export function makeFeel() {
  const s = {
    x: 0, y: 0, vx: 0, vy: 0, // desplazamiento
    z: 1, vz: 0, // tamaño
    q: 0, vq: 0, ax: 1, ay: 0, // aplastado, y en qué dirección
    fx: 0, fy: 0, press: 0, // dedo
    charge: 0, burst: 0, vb: 0,
    sx: 0, sy: 0, wx: 0, wy: 0, // giro que le das al arrastrar
    rip: Array.from({ length: 4 }, () => ({ x: 0, y: 0, age: 9, amp: 0 })),
  };
  let held = false;
  let t = 0;
  let from = [0, 0];
  let path = 0;
  let far = 0;
  let next = 0;
  const ripple = (x, y, amp) => {
    Object.assign(s.rip[next], { x, y, age: 0, amp });
    next = (next + 1) % s.rip.length;
  };
  const step = (dt) => {
    let gx = 0;
    let gy = 0;
    if (held) {
      t += dt;
      const dx = s.fx - from[0];
      const dy = s.fy - from[1];
      const soft = 0.36 / (1 + 1.3 * Math.hypot(dx, dy)); // cuanto más tiras, más se resiste
      gx = dx * soft;
      gy = dy * soft;
      if (far < 0.22 && t > HOLD) s.charge = Math.min(1, s.charge + dt / FULL);
      else if (far >= 0.22) s.charge = Math.max(0, s.charge - dt * 3);
    } else s.charge = Math.max(0, s.charge - dt * 5);
    s.press += ((held ? 1 : 0) - s.press) * (1 - Math.exp(-dt * (held ? 26 : 9)));
    const spring = (p, v, goal) => {
      s[v] += ((goal - s[p]) * K - s[v] * DAMP) * dt;
      s[p] += s[v] * dt;
    };
    spring('x', 'vx', gx);
    spring('y', 'vy', gy);
    spring('z', 'vz', held ? 0.955 - 0.075 * s.charge : 1);
    spring('q', 'vq', 0);
    s.vb += (-s.burst * 46 - s.vb * 7) * dt;
    s.burst += s.vb * dt;
    s.x = lim(s.x, -0.3, 0.3);
    s.y = lim(s.y, -0.3, 0.3);
    s.z = lim(s.z, 0.8, 1.15);
    s.q = lim(s.q, -0.2, 0.2);
    s.burst = lim(s.burst, 0, 0.32);
    s.sx += s.wx * dt;
    s.sy += s.wy * dt;
    const f = Math.exp(-dt * 1.5);
    s.wx *= f;
    s.wy *= f;
    for (const r of s.rip) r.age += dt;
  };
  return Object.assign(s, {
    down(x, y) {
      held = true;
      t = path = far = 0;
      from = [x, y];
      s.fx = x;
      s.fy = y;
      const d = Math.hypot(x, y);
      s.ax = d < 0.05 ? 1 : x / d;
      s.ay = d < 0.05 ? 0 : y / d;
      s.vx -= x * 1.5; // tocas un lado y se aparta hacia el otro
      s.vy -= y * 1.5;
      s.vz -= 1.5;
      s.vq -= 2.2 * Math.min(1, d + 0.25);
      ripple(x, y, 1);
    },
    move(x, y) {
      if (!held) return;
      const dx = x - s.fx;
      const dy = y - s.fy;
      s.fx = lim(x, -1.6, 1.6);
      s.fy = lim(y, -1.6, 1.6);
      far = Math.max(far, Math.hypot(x - from[0], y - from[1]));
      s.wx = lim(s.wx + dx * 2.6, -7, 7);
      s.wy = lim(s.wy + dy * 2.6, -7, 7);
      path += Math.hypot(dx, dy);
      if (path > 0.42 && Math.hypot(x, y) < 1) {
        path = 0;
        ripple(x, y, 0.55);
      }
    },
    /** Suelta. Devuelve la fuerza del estallido (0 si ha sido un toque o un arrastre). */
    up(quiet = false) {
      if (!held) return 0;
      held = false;
      const power = quiet || s.charge < 0.12 ? 0 : s.charge;
      if (power) {
        s.vz += 2 + 4.5 * power;
        s.vb += 2 + 3.4 * power;
        ripple(s.fx, s.fy, 1 + power * 0.7);
        ripple(0, 0, 0.6 + power * 0.6);
      }
      return power;
    },
    step(dt) {
      for (let left = Math.min(dt, 0.1); left > 1e-4; left -= 1 / 120) step(Math.min(left, 1 / 120));
    },
    held: () => held,
    dragged: () => far >= 0.22,
    active: () => held || s.rip.some((r) => r.amp && r.age < 1.8) || Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.z - 1) + Math.abs(s.q) + s.burst > 0.003 || Math.abs(s.wx) + Math.abs(s.wy) > 0.05,
    /** Matriz (por columnas) que deshace el estirón: el dibujo mira «de dónde viene» cada punto. */
    matrix() {
      const squash = (nx, ny, k) => {
        const a = 1 / (1 + k);
        const b = 1 + k * 0.5;
        return [a * nx * nx + b * ny * ny, (a - b) * nx * ny, a * ny * ny + b * nx * nx];
      };
      const d = Math.hypot(s.x, s.y);
      const [a, b, c] = squash(d ? s.x / d : 1, d ? s.y / d : 0, d * 0.75);
      const [e, f, g] = squash(s.ax, s.ay, s.q);
      return [(a * e + b * f) / s.z, (b * e + c * f) / s.z, (a * f + b * g) / s.z, (b * f + c * g) / s.z];
    },
  });
}
