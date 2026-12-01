// Ropa, pelo y barba del maniquí.
//
// Cada prenda es una "funda" de la pieza de madera que cubre: se copia su forma, se infla
// unos milímetros hacia fuera y se recorta donde acaba la prenda (manga corta, camisa por
// fuera…). La funda se cuelga de la propia pieza, así que respira, se encorva y cambia de
// complexión con el maniquí. Cuellos, solapas, corbata y tapetas se "pintan" sobre esa
// misma funda (una región un poco más inflada), por eso se pegan al pecho sin flotar.
import * as THREE from 'three';
import { rng } from './textures.js';
import { chestGeometry } from './mannequin.js';

let HI_CHEST = null; // pecho con más detalle, para que los bordes de la ropa salgan limpios
const hiChest = () => (HI_CHEST ??= chestGeometry(150, 144));

// ---------- Geometría: fundas ----------

/**
 * Funda de una geometría.
 *  offset(x,y,z): cuánto se infla (en metros) en cada punto
 *  keep(x,y,z):   qué triángulos se conservan (todos sus vértices deben cumplirlo)
 */
export function shell(geo, { offset = 0.01, keep = () => true, jitter = 0, seed = 1 } = {}) {
  const src = geo.index ? geo.toNonIndexed() : geo;
  const pos = src.attributes.position;
  const nor = src.attributes.normal;
  const uv = src.attributes.uv;
  const off = typeof offset === 'function' ? offset : () => offset;
  const rand = rng(seed);
  const P = [];
  const N = [];
  const U = [];
  const noise = new Map();
  for (let i = 0; i < pos.count; i += 3) {
    let ok = true;
    for (let k = 0; k < 3 && ok; k++) ok = keep(pos.getX(i + k), pos.getY(i + k), pos.getZ(i + k));
    if (!ok) continue;
    for (let k = 0; k < 3; k++) {
      const x = pos.getX(i + k);
      const y = pos.getY(i + k);
      const z = pos.getZ(i + k);
      let o = off(x, y, z);
      if (jitter) {
        // pequeño relieve aleatorio pero igual en vértices repetidos (sin grietas)
        const key = `${Math.round(x * 2e3)},${Math.round(y * 2e3)},${Math.round(z * 2e3)}`;
        if (!noise.has(key)) noise.set(key, (rand() - 0.5) * jitter);
        o += noise.get(key);
      }
      P.push(x + nor.getX(i + k) * o, y + nor.getY(i + k) * o, z + nor.getZ(i + k) * o);
      N.push(nor.getX(i + k), nor.getY(i + k), nor.getZ(i + k));
      if (uv) U.push(uv.getX(i + k), uv.getY(i + k));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.computeBoundingSphere();
  return g;
}

/** Punto más adelantado (z máxima) de una geometría cerca de (x, y). */
function frontZ(geo, x0, y0, r = 0.012) {
  const p = geo.attributes.position;
  let best = -Infinity;
  for (let i = 0; i < p.count; i++) {
    if (Math.abs(p.getX(i) - x0) < r && Math.abs(p.getY(i) - y0) < r) best = Math.max(best, p.getZ(i));
  }
  return best === -Infinity ? 0.1 : best;
}

/**
 * La tela no copia el corte curvo de abajo del pecho de madera: lo que queda por debajo de ese
 * corte cae recto hasta la cintura, como una camiseta de verdad.
 */
function drape(geo, offset, bottom = -0.07) {
  const arch = (x) => 0.085 * Math.max(0, 1 - (x / 0.14) ** 2);
  const p = geo.attributes.position;
  const n = geo.attributes.normal;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    if (y < arch(x / (1 + offset * 6)) + offset + 0.006) {
      p.setY(i, bottom);
      v.set(x, 0, z).normalize();
      n.setXYZ(i, v.x, 0.0, v.z);
    }
  }
  p.needsUpdate = true;
  n.needsUpdate = true;
  geo.computeBoundingSphere();
  return geo;
}

// Regiones útiles en coordenadas del pecho (y: 0 abajo … 0,33 arriba; z > 0 delante)
const FRONT = (z) => z > 0.02;
/** Escote en V: ancho w arriba (yt) que se estrecha hasta un punto en yb. */
const inV = (x, y, yt, yb, w) => y <= yt + 0.02 && y >= yb && Math.abs(x) <= (w * (y - yb)) / (yt - yb);
const inTri = (x, y, [a, b, c]) => {
  const s = (p, q, r) => (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1]);
  const pt = [x, y];
  const d1 = s(pt, a, b);
  const d2 = s(pt, b, c);
  const d3 = s(pt, c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
};

/** Ángulo alrededor de la cabeza: 0 delante, 1 detrás. */
const around = (x, z) => Math.abs(Math.atan2(x, z)) / Math.PI;

// ---------- Texturas de tela y pelo ----------

function canvasTex(size, draw, { color = false, repeat = [1, 1] } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  draw(ctx, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 4;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function noiseFill(ctx, size, seed, fn) {
  const d = ctx.createImageData(size, size);
  const rand = rng(seed);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const v = Math.max(0, Math.min(255, fn(x, y, rand) * 255));
      const i = (y * size + x) * 4;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 255;
    }
  }
  ctx.putImageData(d, 0, 0);
}

const TEX = {};
function fabricBump(kind) {
  if (TEX[kind]) return TEX[kind];
  const make = {
    // algodón: grano fino
    algodon: () => canvasTex(128, (ctx, n) => noiseFill(ctx, n, 3, (x, y, r) => 0.55 + (r() - 0.5) * 0.5), { repeat: [10, 10] }),
    // punto de jersey: canalé vertical con "uves"
    punto: () =>
      canvasTex(128, (ctx, n) =>
        noiseFill(ctx, n, 5, (x, y, r) => {
          const col = x % 8;
          const v = Math.abs(((y + (col < 4 ? col : 8 - col) * 2) % 8) - 4) / 4;
          return 0.35 + 0.45 * v + (r() - 0.5) * 0.15;
        }), { repeat: [14, 18] }),
    // lana de abrigo: sarga en diagonal
    lana: () => canvasTex(128, (ctx, n) => noiseFill(ctx, n, 7, (x, y, r) => 0.45 + 0.3 * Math.sin(((x + y) / 6) * Math.PI) + (r() - 0.5) * 0.35), { repeat: [10, 10] }),
    // traje: sarga muy fina
    traje: () => canvasTex(128, (ctx, n) => noiseFill(ctx, n, 9, (x, y, r) => 0.5 + 0.18 * Math.sin(((x + y) / 3) * Math.PI) + (r() - 0.5) * 0.12), { repeat: [14, 14] }),
    // pelo: mechones verticales
    pelo: () =>
      canvasTex(256, (ctx, n) => {
        const rand = rng(11);
        ctx.fillStyle = '#808080';
        ctx.fillRect(0, 0, n, n);
        for (let i = 0; i < 900; i++) {
          const x = rand() * n;
          ctx.strokeStyle = `rgba(${rand() < 0.5 ? '255,255,255' : '0,0,0'},${0.15 + rand() * 0.3})`;
          ctx.lineWidth = 0.6 + rand() * 1.4;
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.bezierCurveTo(x + (rand() - 0.5) * 12, n * 0.33, x + (rand() - 0.5) * 12, n * 0.66, x + (rand() - 0.5) * 8, n);
          ctx.stroke();
        }
      }, { repeat: [3, 1] }),
    // barba de tres días: puntitos sobre transparente
    sombra: () =>
      canvasTex(256, (ctx, n) => {
        const rand = rng(13);
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, n, n);
        for (let i = 0; i < 5200; i++) {
          ctx.fillStyle = `rgba(255,255,255,${0.35 + rand() * 0.6})`;
          ctx.fillRect(rand() * n, rand() * n, 1.3, 1.3 + rand() * 1.5);
        }
      }, { repeat: [4, 4] }),
  };
  TEX[kind] = make[kind]();
  return TEX[kind];
}

/** Camiseta gastada: color apagado, manchas y bolitas. */
function wornMap(base) {
  return canvasTex(
    256,
    (ctx, n) => {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, n, n);
      const rand = rng(21);
      for (let i = 0; i < 18; i++) {
        const x = rand() * n;
        const y = rand() * n;
        const r = 6 + rand() * 26;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        const light = rand() < 0.55;
        g.addColorStop(0, light ? 'rgba(230,225,205,0.22)' : 'rgba(40,35,25,0.25)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      const d = ctx.getImageData(0, 0, n, n);
      for (let i = 0; i < d.data.length; i += 4) {
        const k = (rand() - 0.5) * 22;
        d.data[i] += k;
        d.data[i + 1] += k;
        d.data[i + 2] += k;
      }
      ctx.putImageData(d, 0, 0);
    },
    { color: true, repeat: [3, 3] },
  );
}

const fabric = (color, kind = 'algodon', extra = {}) =>
  new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.92,
    sheen: 1,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.35),
    bumpMap: fabricBump(kind),
    bumpScale: kind === 'punto' ? 2.2 : 1.1,
    side: THREE.DoubleSide,
    ...extra,
  });

const button = (color = '#e9e4da') => new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.6 });

// ---------- Colores de pelo ----------
export const HAIR_COLORS = {
  negro: '#17120f',
  castano_oscuro: '#33221a',
  castano: '#5a3a24',
  rubio: '#a98450',
  pelirrojo: '#7e3519',
  canoso: '#8c8983',
};

// ---------- Prendas ----------

const OUTFITS = {
  'camiseta-gastada': (w) => {
    const mat = fabric('#ffffff', 'algodon', { map: wornMap('#6d705e') });
    w.torso(mat, { offset: 0.013, jitter: 0.004, hem: -0.055 });
    w.sleeves(mat, { offset: 0.013, length: 'corta', jitter: 0.004 });
    w.crewNeck(fabric('#5f6251'), { r: 0.062, stretch: 1.16, droop: 0.012 });
  },
  camiseta: (w) => {
    const mat = fabric('#f1eee6');
    w.torso(mat, { offset: 0.010, hem: -0.035 });
    w.sleeves(mat, { offset: 0.010, length: 'corta' });
    w.crewNeck(fabric('#e2ded4'), { r: 0.058 });
  },
  polo: (w) => {
    const mat = fabric('#2d4282', 'traje');
    const torso = w.torso(mat, { offset: 0.011, hem: -0.03 });
    w.sleeves(mat, { offset: 0.011, length: 'corta', cuff: fabric('#24356c', 'punto') });
    // tapeta con dos botones y cuello de polo
    w.patch(torso.body, fabric('#3a52a0', 'traje'), (x, y, z) => FRONT(z) && Math.abs(x) < 0.013 && y > 0.235, 0.013);
    w.buttons(torso.body, [0.3, 0.262], 0.0, '#e8e4dc');
    w.collarRing(fabric('#24356c', 'punto'), { r: 0.058, h: 0.03 });
    w.collarFlaps(torso.body, mat, [[0.013, 0.335], [0.066, 0.33], [0.03, 0.272]], 0.016);
  },
  'camisa-jersey': (w) => {
    const jersey = fabric('#6b2a36', 'punto');
    const torso = w.torso(jersey, { offset: 0.013, hem: -0.045, hemBand: fabric('#5a222d', 'punto') });
    w.sleeves(jersey, { offset: 0.013, length: 'larga', cuff: fabric('#5a222d', 'punto') });
    w.crewNeck(fabric('#5a222d', 'punto'), { r: 0.064 });
    const shirt = fabric('#f3f1ec');
    w.collarRing(shirt, { r: 0.057, h: 0.04 });
    w.collarFlaps(torso.body, shirt, [[0.007, 0.338], [0.05, 0.338], [0.02, 0.288]], 0.017);
    w.trousers(fabric('#b9a27f', 'traje'), { offset: 0.012 });
  },
  abrigo: (w) => {
    const coat = fabric('#a8784a', 'lana');
    const torso = w.torso(coat, { offset: 0.024, hem: -0.12 });
    w.sleeves(coat, { offset: 0.022, length: 'larga', cuff: fabric('#946840', 'lana') });
    w.skirt(coat, { top: -0.02, bottom: -0.46, r0: 0.168, r1: 0.205 });
    // jersey gris en el escote y solapas anchas
    w.patch(torso.body, fabric('#6f7176', 'punto'), (x, y, z) => FRONT(z) && inV(x, y, 0.335, 0.13, 0.06), 0.026);
    w.patch(torso.body, fabric('#8f6339', 'lana'), (x, y, z) => FRONT(z) && y > 0.13 && inV(x, y, 0.335, 0.1, 0.12) && !inV(x, y, 0.335, 0.13, 0.06), 0.027);
    w.collarRing(coat, { r: 0.07, h: 0.06, flare: 0.012 });
    for (const x of [-0.045, 0.045]) w.buttons(torso.body, [0.11, 0.05], x, '#3b2a1c', 0, 0.0085);
    w.trousers(fabric('#2e3036', 'traje'), { offset: 0.012 });
  },
  traje: (w) => {
    const suit = fabric('#2c3038', 'traje');
    const torso = w.torso(suit, { offset: 0.017, hem: -0.07 });
    w.sleeves(suit, { offset: 0.016, length: 'larga', cuffShirt: true });
    w.skirt(suit, { top: -0.02, bottom: -0.17, r0: 0.158, r1: 0.168 });
    // tres piezas: chaleco en V, camisa blanca, corbata, solapas y pañuelo
    const vest = fabric('#3b404a', 'traje');
    w.patch(torso.body, vest, (x, y, z) => FRONT(z) && inV(x, y, 0.335, 0.05, 0.085), 0.019);
    w.patch(torso.body, fabric('#f4f2ee'), (x, y, z) => FRONT(z) && inV(x, y, 0.335, 0.17, 0.05), 0.021);
    w.patch(torso.body, fabric('#6c1f2b', 'traje', { sheen: 0.6, roughness: 0.6 }), (x, y, z) => FRONT(z) && y > 0.105 && y < 0.322 && Math.abs(x) < (y > 0.29 ? 0.013 : 0.007 + (0.29 - y) * 0.04), 0.023);
    w.patch(torso.body, fabric('#23262d', 'traje'), (x, y, z) => FRONT(z) && y > 0.14 && inV(x, y, 0.335, 0.03, 0.125) && !inV(x, y, 0.335, 0.05, 0.085), 0.02);
    w.patch(torso.body, fabric('#f4f2ee'), (x, y, z) => FRONT(z) && x > 0.075 && x < 0.11 && y > 0.235 && y < 0.255, 0.019);
    w.buttons(torso.body, [0.08, 0.11, 0.14], 0, '#1d2026', 0.002, 0.0055);
    w.collarRing(fabric('#f4f2ee'), { r: 0.057, h: 0.042 });
    w.trousers(suit, { offset: 0.013 });
  },
};

// ---------- Pelo y barba ----------

/** Línea del pelo: altura (en la cabeza) por encima de la cual hay pelo, según el ángulo. */
function hairline(a, back) {
  if (a < 0.5) return 0.05 - 0.055 * Math.pow(a / 0.5, 1.4);
  return -0.005 + (back + 0.005) * ((a - 0.5) / 0.5);
}

const HAIR = {
  rapado: { offset: () => 0.0022, back: -0.072, jitter: 0, buzz: true },
  corto: { offset: (x, y) => 0.009 + Math.max(0, y - 0.03) * 0.09, back: -0.072, jitter: 0.004 },
  medio: { offset: (x, y) => 0.012 + Math.max(0, y - 0.0) * 0.16, back: -0.1, jitter: 0.006 },
  largo: { offset: (x, y) => 0.012 + Math.max(0, y - 0.0) * 0.14, back: -0.105, jitter: 0.006, long: true },
};

const BEARD = {
  sombra: { offset: () => 0.0016, stubble: true },
  corta: { offset: () => 0.0065, jitter: 0.003 },
  larga: { offset: (x, y, z) => 0.008 + Math.max(0, -0.06 - y) * 0.75 + (z > 0.04 ? Math.max(0, -0.07 - y) * 0.3 : 0), jitter: 0.004 },
};

// ---------- El armario ----------

export class Wardrobe {
  constructor(mannequin) {
    this.m = mannequin;
    this.n = mannequin.named;
    this.items = [];
    this.key = '';
  }

  /** Viste al maniquí: { outfit, hair, beard, hairColor }. */
  apply({ outfit = 'ninguna', hair = 'ninguno', beard = 'ninguna', hairColor = 'castano' } = {}) {
    const key = `${outfit}|${hair}|${beard}|${hairColor}`;
    if (key === this.key) return;
    this.key = key;
    this.clear();
    OUTFITS[outfit]?.(this);
    const color = HAIR_COLORS[hairColor] ?? HAIR_COLORS.castano;
    if (HAIR[hair]) this.hair(HAIR[hair], color);
    if (BEARD[beard]) this.beard(BEARD[beard], color);
  }

  clear() {
    for (const m of this.items) {
      m.parent?.remove(m);
      m.geometry.dispose();
    }
    this.items = [];
  }

  _add(parent, geo, mat, { cast = true } = {}) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    parent.add(mesh);
    this.items.push(mesh);
    return mesh;
  }

  // --- piezas de ropa ---

  /** Torso: pecho, cintura y parte de la cadera (hasta hem). */
  torso(mat, { offset, hem = -0.04, jitter = 0, hemBand = null }) {
    const n = this.n;
    const body = drape(shell(hiChest(), { offset, jitter, seed: 2 }), offset);
    this._add(n.chest, body, mat);
    // tela que une el pecho con la cadera (tapa la rótula de la cintura y sigue la barriga)
    const k = 1 + offset * 9;
    const pts = [
      [0.088, -0.112],
      [0.092, -0.06],
      [0.094, 0.0],
      [0.094, 0.06],
      [0.092, 0.11],
      [0.086, 0.15],
    ].map(([r, y]) => new THREE.Vector2(r * k, y));
    const bridge = new THREE.LatheGeometry(pts, 56);
    bridge.scale(1, 1, 0.9);
    bridge.computeVertexNormals();
    this._add(n.waist, bridge, mat);
    this._add(n.pelvis, shell(n.pelvis.geometry, { offset, jitter, seed: 4, keep: (x, y) => y > hem }), mat);
    if (hemBand) this._add(n.pelvis, shell(n.pelvis.geometry, { offset: offset + 0.002, keep: (x, y) => y > hem && y < hem + 0.028 }), hemBand);
    return { body };
  }

  /** Mangas: cortas (media parte superior del brazo) o largas (hasta la muñeca). */
  sleeves(mat, { offset, length = 'corta', jitter = 0, cuff = null, cuffShirt = false }) {
    const n = this.n;
    for (const s of ['L', 'R']) {
      this._add(n[`shoulderBall${s}`], shell(n[`shoulderBall${s}`].geometry, { offset: offset * 0.75, jitter }), mat);
      if (length === 'corta') {
        const end = -0.1;
        this._add(n[`upperArm${s}`], shell(n[`upperArm${s}`].geometry, { offset: (x, y) => offset + 0.002 + Math.max(0, -y - 0.04) * 0.08, jitter, keep: (x, y) => y > end }), mat);
        if (cuff) this._add(n[`upperArm${s}`], shell(n[`upperArm${s}`].geometry, { offset: offset + 0.0045, keep: (x, y) => y > end && y < end + 0.018 }), cuff);
      } else {
        this._add(n[`upperArm${s}`], shell(n[`upperArm${s}`].geometry, { offset, jitter }), mat);
        this._add(n[`elbowBall${s}`], this._tube(0.04 + offset * 0.8, 0.055), mat);
        const end = -0.185;
        this._add(n[`foreArm${s}`], shell(n[`foreArm${s}`].geometry, { offset: (x, y) => offset + Math.max(0, -y - 0.1) * 0.05, jitter, keep: (x, y) => y > end }), mat);
        if (cuff) this._add(n[`foreArm${s}`], shell(n[`foreArm${s}`].geometry, { offset: offset + 0.004, keep: (x, y) => y > end && y < end + 0.022 }), cuff);
        if (cuffShirt) this._add(n[`foreArm${s}`], shell(n[`foreArm${s}`].geometry, { offset: offset - 0.004, keep: (x, y) => y > end - 0.016 && y < end + 0.004 }), fabric('#f4f2ee'));
      }
    }
  }

  /** Tubo liso que tapa una rodilla o un codo (la tela no copia la bola de la articulación). */
  _tube(r, half) {
    const pts = [
      [r * 0.97, -half],
      [r, -half * 0.4],
      [r, half * 0.4],
      [r * 0.97, half],
    ].map(([a, b]) => new THREE.Vector2(a, b));
    const g = new THREE.LatheGeometry(pts, 40);
    g.computeVertexNormals();
    return g;
  }

  /** Pantalón: cadera, muslos, rodillas y piernas hasta el tobillo. */
  trousers(mat, { offset }) {
    const n = this.n;
    this._add(n.pelvis, shell(n.pelvis.geometry, { offset: offset - 0.002 }), mat);
    for (const s of ['L', 'R']) {
      this._add(n[`hipBall${s}`], shell(n[`hipBall${s}`].geometry, { offset }), mat);
      this._add(n[`thigh${s}`], shell(n[`thigh${s}`].geometry, { offset }), mat);
      this._add(n[`kneeBall${s}`], this._tube(0.054 + offset * 0.8, 0.07), mat);
      // pierna algo acampanada abajo
      this._add(n[`shin${s}`], shell(n[`shin${s}`].geometry, { offset: (x, y) => offset + Math.max(0, -y - 0.12) * 0.07, keep: (x, y) => y > -0.315 }), mat);
    }
  }

  /** Faldón (abrigo o chaqueta) que cae desde la cadera. */
  skirt(mat, { top, bottom, r0, r1 }) {
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      pts.push(new THREE.Vector2(r0 + (r1 - r0) * t * t * 0.6 + (r1 - r0) * t * 0.4, top + (bottom - top) * t));
    }
    pts.reverse();
    const g = new THREE.LatheGeometry(pts, 48);
    g.scale(1, 1, 0.78);
    g.computeVertexNormals();
    this._add(this.n.pelvis, g, mat);
  }

  /** Cuello redondo (de camiseta o jersey): un pequeño aro alrededor del cuello. */
  crewNeck(mat, { r = 0.06, stretch = 1, droop = 0 }) {
    const g = new THREE.TorusGeometry(r, 0.0085, 10, 48);
    g.rotateX(Math.PI / 2);
    g.scale(stretch, 1, 0.86);
    const m = this._add(this.n.chest, g, mat);
    m.position.set(0, 0.326 - droop, -0.004 + droop * 0.6);
    m.rotation.x = droop ? 0.12 : 0;
  }

  /** Cuello alto (de camisa, polo o abrigo): un anillo abierto. */
  collarRing(mat, { r = 0.057, h = 0.035, flare = 0 }) {
    const g = new THREE.LatheGeometry([new THREE.Vector2(r, 0), new THREE.Vector2(r + flare, h)], 40);
    g.scale(1, 1, 0.88);
    const m = this._add(this.n.chest, g, mat);
    m.position.set(0, 0.305, -0.006);
  }

  /** Picos del cuello (camisa o polo): dos triángulos pegados al pecho. */
  collarFlaps(body, mat, tri, extra) {
    const left = tri.map(([x, y]) => [x, y]);
    const right = tri.map(([x, y]) => [-x, y]);
    this.patch(body, mat, (x, y, z) => FRONT(z) && (inTri(x, y, left) || inTri(x, y, right)), extra, 0);
  }

  /** Región "pintada" sobre la funda del torso (corbata, solapas, tapeta…). */
  patch(bodyShell, mat, keep, offset) {
    const g = shell(hiChest(), { offset, keep });
    if (g.attributes.position.count) this._add(this.n.chest, g, mat, { cast: false });
    void bodyShell;
  }

  /** Botones sobre el pecho, a la altura indicada. */
  buttons(bodyShell, ys, x = 0, color = '#e9e4da', lift = 0, r = 0.0045) {
    const mat = button(color);
    for (const y of ys) {
      const z = frontZ(bodyShell, x, y) + lift + 0.003;
      const g = new THREE.SphereGeometry(r, 12, 8);
      g.scale(1, 1, 0.45);
      const m = this._add(this.n.chest, g, mat, { cast: false });
      m.position.set(x, y, z);
    }
  }

  // --- pelo y barba ---

  hair(def, color) {
    const head = this.n.head;
    const mat = new THREE.MeshPhysicalMaterial({
      color,
      roughness: def.buzz ? 0.85 : 0.55,
      sheen: 0.8,
      sheenRoughness: 0.4,
      sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.4),
      bumpMap: fabricBump('pelo'),
      bumpScale: def.buzz ? 0.6 : 2.2,
      side: THREE.DoubleSide,
    });
    const keep = (x, y, z) => y > hairline(around(x, z), def.back);
    this._add(head, shell(head.geometry, { offset: def.offset, keep, jitter: def.jitter, seed: 31 }), mat);
    if (def.long) {
      // melena que cae por detrás y por los lados hasta los hombros
      const pts = [
        [0.104, -0.245],
        [0.11, -0.2],
        [0.108, -0.12],
        [0.103, -0.05],
        [0.098, 0.005],
      ].map(([r, y]) => new THREE.Vector2(r, y));
      const g = new THREE.LatheGeometry(pts, 40, Math.PI - 1.9, 3.8);
      g.scale(1, 1, 1.12);
      g.computeVertexNormals();
      const m = this._add(head, g, mat);
      m.position.z = -0.008;
    }
  }

  beard(def, color) {
    const head = this.n.head;
    const keep = (x, y, z) => {
      const a = around(x, z);
      if (a > 0.6) return false;
      const top = a < 0.14 ? -0.06 : -0.018 - (a - 0.14) * 0.03;
      return y < top;
    };
    const mat = def.stubble
      ? new THREE.MeshStandardMaterial({ color, roughness: 1, alphaMap: fabricBump('sombra'), transparent: true, opacity: 0.85, depthWrite: false })
      : new THREE.MeshPhysicalMaterial({
          color,
          roughness: 0.7,
          sheen: 0.6,
          sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.35),
          bumpMap: fabricBump('pelo'),
          bumpScale: 2.5,
          side: THREE.DoubleSide,
        });
    this._add(head, shell(head.geometry, { offset: def.offset, keep, jitter: def.jitter || 0, seed: 41 }), mat, { cast: !def.stubble });
  }
}
