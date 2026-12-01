// Maniquí articulado de madera, como los de las tiendas de bellas artes.
// Medidas en metros (altura total ≈ 1,78 m). Mira hacia +Z (hacia la cámara).
import * as THREE from 'three';
import { createWoodTextures, createScratchTexture } from './textures.js';
import { smoothNormals, transformUV, deform, taperedCapsule, bevelExtrude } from './geometryUtils.js';

const V2 = THREE.Vector2;

// ---------- Piezas ----------

/** Cabeza ovalada lisa, sin cara: un "huevo" hecho en el torno. */
function headGeometry() {
  const pts = [];
  const a = 0.122; // media altura
  const b = 0.083; // radio
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const th = -Math.PI / 2 + (i / steps) * Math.PI;
    const s = Math.sin(th);
    // más estrecha abajo (barbilla) y más llena arriba (cráneo)
    const r = b * Math.cos(th) * (1 + 0.13 * s) * (1 - 0.06 * Math.max(0, -s));
    pts.push(new V2(Math.max(0, r), a * s));
  }
  const g = new THREE.LatheGeometry(pts, 56);
  // un poco más profunda que ancha, y la barbilla adelantada
  deform(g, (x, y, z) => [x, y, z * 1.13 + Math.max(0, -y) * 0.12]);
  return smoothNormals(g);
}

/** Perfil suave (radio, altura) a partir de unos pocos puntos de control. */
function profile(points, samples = 48) {
  const curve = new THREE.SplineCurve(points.map(([r, y]) => new V2(r, y)));
  return curve.getSpacedPoints(samples).map((p) => new V2(Math.max(0, p.x), p.y));
}

/** Pecho en bloque con el corte curvo de las costillas abajo (exportado para la ropa). */
export function chestGeometry(samples = 48, radial = 64) {
  const pts = profile([
    [0, -0.004], [0.075, 0.0], [0.11, 0.02], [0.135, 0.08], [0.158, 0.17],
    [0.17, 0.235], [0.162, 0.282], [0.125, 0.312], [0.06, 0.326], [0, 0.33],
  ], samples);
  const g = new THREE.LatheGeometry(pts, radial);
  deform(g, (x, y, z) => {
    // corte curvo: arco de las costillas que sube en el centro
    const arch = 0.085 * Math.max(0, 1 - Math.pow(x / 0.14, 2));
    if (y < arch) y = arch + (y - arch) * 0.15;
    // sección ovalada, pecho algo adelantado y espalda más plana
    const zz = z * (z > 0 ? 0.66 : 0.56);
    const pec = z > 0 ? 0.014 * Math.sin(Math.min(1, Math.max(0, (y - 0.1) / 0.2)) * Math.PI) : 0;
    // hombros un poco cuadrados
    const sq = 1 + 0.05 * Math.max(0, (y - 0.2) / 0.1);
    return [x * sq, y, zz + pec];
  });
  transformUV(g, 2, 1.1, 0.31, 0.12);
  return smoothNormals(g);
}

/** Cadera en bloque. */
function pelvisGeometry() {
  const pts = profile([
    [0, -0.118], [0.055, -0.114], [0.095, -0.096], [0.126, -0.06], [0.142, -0.015],
    [0.138, 0.03], [0.12, 0.056], [0.075, 0.07], [0, 0.074],
  ]);
  const g = new THREE.LatheGeometry(pts, 64);
  deform(g, (x, y, z) => {
    // entrepierna: la parte de abajo sube un poco en el centro
    const crotch = -0.118 + 0.03 * Math.max(0, 1 - Math.pow(x / 0.06, 2));
    if (y < crotch) y = crotch;
    return [x, y, z * (z > 0 ? 0.68 : 0.74)];
  });
  transformUV(g, 2, 0.8, 0.57, 0.4);
  return smoothNormals(g);
}

/** Mano en forma de paleta (manopla). */
function handGeometry(side = 1) {
  const s = new THREE.Shape();
  s.moveTo(-0.022, 0.0);
  s.quadraticCurveTo(0, 0.006, 0.022, 0.0);
  s.bezierCurveTo(0.034, -0.04, 0.036, -0.1, 0.031, -0.135);
  s.quadraticCurveTo(0.024, -0.165, 0, -0.165);
  s.quadraticCurveTo(-0.024, -0.165, -0.031, -0.135);
  s.bezierCurveTo(-0.036, -0.1, -0.034, -0.04, -0.022, 0.0);
  const g = bevelExtrude(s, 0.012, 0.009, 4);
  // dedos ligeramente curvados hacia la palma
  deform(g, (x, y, z) => {
    const t = Math.max(0, (-y - 0.07) / 0.1);
    return [x, y, z - side * t * t * 0.025];
  });
  g.translate(0, -0.012, 0);
  g.rotateY(Math.PI / 2); // la palma mira hacia el cuerpo
  transformUV(g, 3, 3, 0.2, 0.7);
  return smoothNormals(g);
}

/** Pie: cuña de perfil, extruida a lo ancho. */
function footGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-0.04, -0.075);
  s.lineTo(0.145, -0.075);
  s.quadraticCurveTo(0.165, -0.075, 0.163, -0.06);
  s.quadraticCurveTo(0.15, -0.045, 0.075, -0.032);
  s.quadraticCurveTo(0.02, -0.018, -0.02, -0.022);
  s.quadraticCurveTo(-0.05, -0.028, -0.05, -0.055);
  s.quadraticCurveTo(-0.05, -0.075, -0.04, -0.075);
  const g = bevelExtrude(s, 0.042, 0.018, 5);
  g.rotateY(-Math.PI / 2); // la punta hacia delante (+Z)
  transformUV(g, 3, 3, 0.4, 0.1);
  return smoothNormals(g);
}

// ---------- Material de madera ----------

export function createWoodMaterial(woodKey = 'haya') {
  const tex = createWoodTextures(woodKey);
  const mat = new THREE.MeshPhysicalMaterial({
    map: tex.map,
    roughnessMap: tex.roughnessMap,
    roughness: 0.62,
    bumpMap: tex.bumpMap,
    bumpScale: 0.6,
    clearcoat: 0.3,
    clearcoatRoughness: 0.32,
    metalness: 0,
  });
  // Desgaste: arañazos, color apagado y más aspereza cuando la media es baja
  const wear = { value: 0 };
  const scratches = createScratchTexture();
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWear = wear;
    shader.uniforms.uScratch = { value: scratches };
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'uniform float uWear;\nuniform sampler2D uScratch;\nvoid main() {')
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        float scr = texture2D(uScratch, vMapUv * 1.7).r * uWear;
        float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lum) * vec3(1.0, 0.93, 0.85), uWear * 0.35);
        diffuseColor.rgb *= 1.0 - uWear * 0.22;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.56, 0.5) * (lum + 0.35), scr * 0.85);`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        roughnessFactor = min(1.0, roughnessFactor + scr * 0.5);`,
      );
  };
  mat.userData.wear = wear;
  return mat;
}

// ---------- Maniquí ----------

export class Mannequin {
  constructor({ wood = 'haya' } = {}) {
    this.root = new THREE.Group();
    this.root.name = 'maniqui';
    this.joints = {};
    this.woodKey = wood;
    this.material = createWoodMaterial(wood);
    this.wear = this.material.userData.wear;
    this.metal = new THREE.MeshStandardMaterial({ color: 0xc9bfae, metalness: 1, roughness: 0.32 });
    this.slotMat = new THREE.MeshStandardMaterial({ color: 0x1a1410, metalness: 0.6, roughness: 0.6 });
    this.parts = { arms: [], legs: [], neck: [], balls: [] };
    this.named = {}; // piezas con nombre (para colocar la ropa, el pelo y la barba)
    this._uvSeed = 0;
    this._build();
    this.time = 0;
    // Estado actual (se mueve suave hacia el objetivo)
    this.look = { physique: 0, posture: 0, polish: 0 };
    this.target = { physique: 0, posture: 0, polish: 0 };
    this.gesture = { t: -1, kind: 'brazo' };
    this.setStats({});
    this._snap();
  }

  _mesh(geo, mat = this.material) {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  _pivot(name, parent, x, y, z = 0) {
    const g = new THREE.Group();
    g.name = name;
    g.position.set(x, y, z);
    parent.add(g);
    this.joints[name] = g;
    return g;
  }

  /** Pieza alargada con veta desplazada para que no se repita igual. */
  _limb(parent, r1, r2, len, yStart = 0) {
    const g = taperedCapsule(r1, r2, len);
    this._uvSeed += 0.37;
    transformUV(g, 1, 0.6 + len, this._uvSeed % 1, (this._uvSeed * 1.7) % 1);
    const m = this._mesh(g);
    m.position.y = yStart;
    parent.add(m);
    return m;
  }

  /** Rótula esférica + tornillos metálicos a los lados. */
  _ball(parent, r, screwSides = []) {
    const g = new THREE.SphereGeometry(r, 36, 24);
    this._uvSeed += 0.23;
    transformUV(g, 1.5, 1, this._uvSeed % 1, 0);
    const m = this._mesh(g);
    parent.add(m);
    for (const side of screwSides) this._screw(m, r, side);
    return m;
  }

  _screw(parent, r, side) {
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.0072, 0.0078, 0.004, 20), this.metal);
    head.rotation.z = Math.PI / 2;
    head.position.x = side * (r - 0.0004);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.0016, 0.011, 0.0016), this.slotMat);
    slot.position.x = side * (r + 0.0017);
    slot.rotation.x = 0.6;
    head.castShadow = false;
    parent.add(head, slot);
  }

  _build() {
    const J = this;
    const root = this.root;

    // --- Cadera ---
    const pelvis = J._pivot('pelvis', root, 0, 0.95);
    this.named.pelvis = J._mesh(pelvisGeometry());
    pelvis.add(this.named.pelvis);

    // --- Cintura (pieza ovalada estrecha) ---
    const waist = J._pivot('waist', pelvis, 0, 0.085);
    this.parts.waist = J._ball(waist, 0.07);

    // --- Pecho ---
    const chest = J._pivot('chest', waist, 0, 0.035);
    this.parts.chest = J._mesh(chestGeometry());
    chest.add(this.parts.chest);

    // --- Cuello y cabeza ---
    const neck = J._pivot('neck', chest, 0, 0.315, -0.005);
    this.parts.neck.push(J._limb(neck, 0.04, 0.046, 0.07, 0.07));
    const head = J._pivot('head', neck, 0, 0.09, 0.008);
    const headMesh = J._mesh(headGeometry());
    headMesh.position.set(0, 0.112, 0.004);
    headMesh.rotation.x = -0.08;
    head.add(headMesh);
    this.named.head = headMesh;
    this.named.chest = this.parts.chest;
    this.named.waist = this.parts.waist;
    this.named.neck = this.parts.neck[0];

    // --- Brazos ---
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const shoulder = J._pivot(`shoulder${side}`, chest, s * 0.2, 0.255, -0.005);
      this.parts.balls.push((this.named[`shoulderBall${side}`] = J._ball(shoulder, 0.053, [s])));
      this.parts.arms.push((this.named[`upperArm${side}`] = J._limb(shoulder, 0.047, 0.036, 0.2, -0.04)));
      const elbow = J._pivot(`elbow${side}`, shoulder, 0, -0.29);
      this.parts.balls.push((this.named[`elbowBall${side}`] = J._ball(elbow, 0.04, [1, -1])));
      this.parts.arms.push((this.named[`foreArm${side}`] = J._limb(elbow, 0.037, 0.027, 0.18, -0.035)));
      const wrist = J._pivot(`wrist${side}`, elbow, 0, -0.25);
      J._ball(wrist, 0.03, [s]);
      wrist.add(J._mesh(handGeometry(s)));
      // pulgar
      const thumb = J._limb(wrist, 0.0115, 0.0095, 0.045, -0.035);
      thumb.position.z = 0.03;
      thumb.rotation.x = -0.35;
    }

    // --- Piernas ---
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const hip = J._pivot(`hip${side}`, pelvis, s * 0.08, -0.06);
      this.parts.balls.push((this.named[`hipBall${side}`] = J._ball(hip, 0.07, [s])));
      this.parts.legs.push((this.named[`thigh${side}`] = J._limb(hip, 0.074, 0.05, 0.28, -0.045)));
      const knee = J._pivot(`knee${side}`, hip, 0, -0.4);
      this.parts.balls.push((this.named[`kneeBall${side}`] = J._ball(knee, 0.055, [1, -1])));
      this.parts.legs.push((this.named[`shin${side}`] = J._limb(knee, 0.051, 0.034, 0.3, -0.045)));
      const ankle = J._pivot(`ankle${side}`, knee, 0, -0.4);
      J._ball(ankle, 0.036, [s]);
      ankle.add(J._mesh(footGeometry()));
    }

    // Posición inicial de pie, relajada
    this.restPose = {
      pelvis: [0, 0, 0],
      waist: [0.02, 0, 0],
      chest: [-0.02, 0, 0],
      neck: [0.05, 0, 0],
      head: [-0.04, 0, 0],
      shoulderL: [0.04, 0, 0.1],
      shoulderR: [0.04, 0, -0.1],
      elbowL: [-0.18, 0, 0.02],
      elbowR: [-0.18, 0, -0.02],
      wristL: [0, 0, -0.05],
      wristR: [0, 0, 0.05],
      hipL: [0, 0, 0.035],
      hipR: [0, 0, -0.035],
      kneeL: [0.03, 0, 0],
      kneeR: [0.03, 0, 0],
      ankleL: [-0.03, -0.12, -0.035],
      ankleR: [-0.03, 0.12, 0.035],
    };
    this.applyPose(this.restPose);
  }

  applyPose(pose) {
    for (const [name, [x, y, z]] of Object.entries(pose)) {
      this.joints[name]?.rotation.set(x, y, z);
    }
  }

  /**
   * Recibe los stats (0-100) y fija hacia dónde debe ir el maniquí.
   *  - physique (Físico): complexión
   *  - posture (media de Mente y Disciplina): encorvado ↔ erguido
   *  - polish (media global): madera mate y arañada ↔ pulida y barnizada
   */
  setStats({ fisico = 30, mente = 30, disciplina = 30, media = 30 }) {
    const n = (v) => THREE.MathUtils.clamp((v - 30) / 55, 0, 1); // 30 → 0 · 85 → 1
    this.target.physique = n(fisico);
    this.target.posture = n((mente + disciplina) / 2);
    this.target.polish = n(media);
  }

  /** Cambia el tipo de madera (abedul, haya, roble, nogal, wengué). */
  setWood(key) {
    if (!key || key === this.woodKey) return;
    this.woodKey = key;
    const tex = createWoodTextures(key);
    const m = this.material;
    for (const k of ['map', 'roughnessMap', 'bumpMap']) {
      m[k]?.dispose();
      m[k] = tex[k];
    }
    m.needsUpdate = true;
  }

  /** Salta al objetivo sin animación (al abrir la app). */
  _snap() {
    Object.assign(this.look, this.target);
    this._applyLook(0);
  }

  /** Gesto de celebración al completar un desafío. */
  celebrate(kind) {
    this.gesture = { t: 0, kind: kind ?? (Math.random() < 0.5 ? 'brazo' : 'enderezarse') };
  }

  _applyLook(breath) {
    const { physique: f, posture: p, polish: q } = this.look;
    const L = THREE.MathUtils.lerp;
    const P = this.parts;

    // ---- Físico: complexión ----
    const shoulderW = L(0.178, 0.222, f);
    this.joints.shoulderL.position.x = shoulderW;
    this.joints.shoulderR.position.x = -shoulderW;
    P.chest.scale.set(L(0.88, 1.12, f), 1 + 0.006 * breath, L(0.96, 1.08, f) * (1 + 0.012 * breath));
    const armR = L(0.82, 1.2, f);
    const legR = L(0.86, 1.14, f);
    for (const m of P.arms) m.scale.set(armR, 1, armR);
    for (const m of P.legs) m.scale.set(legR, 1, legR);
    for (const m of P.neck) m.scale.set(L(0.9, 1.12, f), 1, L(0.9, 1.12, f));
    const ballS = L(0.92, 1.08, f);
    for (const m of P.balls) m.scale.setScalar(ballS);
    // cintura: con poco físico, algo de barriga; con mucho, cintura marcada
    P.waist.scale.set(L(1.5, 1.22, f), L(1.04, 0.95, f), L(1.5, 1.0, f));
    P.waist.position.z = L(0.022, 0, f);

    // ---- Gesto ----
    const g = this.gesture;
    let env = 0;
    if (g.t >= 0) {
      const T = 2.8;
      const x = g.t / T;
      env = x < 0.3 ? smooth(x / 0.3) : x < 0.7 ? 1 : smooth(1 - (x - 0.7) / 0.3);
    }
    const raise = g.kind === 'brazo' ? env : 0;
    // al celebrar, se endereza aunque esté encorvado
    const pp = L(p, 1, env * 0.85);

    // ---- Postura (Mente + Disciplina) ----
    const R = this.restPose;
    const slouch = 1 - pp;
    const pose = {};
    for (const k of Object.keys(R)) pose[k] = [...R[k]];
    pose.waist[0] += L(0.12, -0.03, pp);
    pose.chest[0] += L(0.24, -0.07, pp) - 0.012 * breath;
    pose.neck[0] += L(0.22, -0.01, pp);
    pose.head[0] += L(0.3, -0.07, pp) + 0.01 * breath - 0.12 * raise;
    const lean = pose.waist[0] + pose.chest[0];
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      // los brazos cuelgan por gravedad aunque el pecho se incline
      pose[`shoulder${side}`][0] += -lean * 0.85 + slouch * 0.12;
      pose[`shoulder${side}`][2] += s * (0.008 * breath - slouch * 0.04);
      this.joints[`shoulder${side}`].position.y = 0.255 - slouch * 0.022;
      this.joints[`shoulder${side}`].position.z = -0.005 + slouch * 0.03;
    }
    pose.kneeL[0] += slouch * 0.07;
    pose.kneeR[0] += slouch * 0.07;
    pose.hipL[0] -= slouch * 0.05;
    pose.hipR[0] -= slouch * 0.05;
    pose.ankleL[0] -= slouch * 0.02;
    pose.ankleR[0] -= slouch * 0.02;

    // brazo derecho arriba (gesto de victoria)
    pose.shoulderR[2] -= 2.55 * raise;
    pose.shoulderR[0] -= 0.25 * raise;
    pose.elbowR[0] += 0.05 * raise;
    pose.elbowR[2] -= 0.35 * raise;
    pose.wristR[2] -= 0.2 * raise;
    pose.waist[2] += 0.04 * raise;
    this.applyPose(pose);

    // balanceo casi imperceptible
    this.joints.pelvis.rotation.z = 0.006 * Math.sin(this.time * 0.4);
    this.joints.waist.rotation.z += -0.006 * Math.sin(this.time * 0.4);

    // ---- Acabado de la madera (media global) ----
    const m = this.material;
    m.roughness = L(0.95, 0.42, q);
    m.clearcoat = L(0.0, 0.85, q);
    m.clearcoatRoughness = L(0.6, 0.07, q);
    m.bumpScale = L(1.3, 0.45, q);
    this.wear.value = L(1, 0, q);
  }

  update(dt) {
    this.time += dt;
    const k = 1 - Math.exp(-dt * 1.6); // transición suave (~2 s)
    for (const key of Object.keys(this.look)) this.look[key] += (this.target[key] - this.look[key]) * k;
    if (this.gesture.t >= 0) {
      this.gesture.t += dt;
      if (this.gesture.t > 2.8) this.gesture.t = -1;
    }
    const breath = Math.sin(this.time * 1.35); // ~13 respiraciones por minuto
    this._applyLook(breath);
  }
}

const smooth = (x) => x * x * (3 - 2 * x);
