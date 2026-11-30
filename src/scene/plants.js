// Plantas: un ficus lyrata (árbol de interior de hoja de violín) y una sansevieria.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng } from './textures.js';

const shadowy = (m) => {
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};

/** Pinta toda una geometría de un color (para variar el verde hoja a hoja). */
function paint(geo, color) {
  const n = geo.attributes.position.count;
  const c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    c[i * 3] = color.r;
    c[i * 3 + 1] = color.g;
    c[i * 3 + 2] = color.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return geo;
}

/** Hoja de violín: ancha arriba, estrecha abajo, algo ahuecada y caída. */
function fiddleLeaf(scale) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(-0.045, 0.02, -0.07, 0.1, -0.06, 0.17);
  s.bezierCurveTo(-0.05, 0.23, 0.05, 0.23, 0.06, 0.17);
  s.bezierCurveTo(0.07, 0.1, 0.045, 0.02, 0, 0);
  const g = new THREE.ShapeGeometry(s, 8);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    // ahuecada por el centro (nervio) y con la punta caída
    p.setZ(i, x * x * 4 - Math.abs(x) * 0.15 - y * y * 0.9);
  }
  g.deleteAttribute('uv');
  g.scale(scale, scale, scale);
  g.computeVertexNormals();
  return g;
}

/** Ficus lyrata en una maceta grande de cerámica, apoyado en el suelo. */
export function buildFicus() {
  const rand = rng(17);
  const g = new THREE.Group();

  // maceta
  const potPts = [
    [0, 0], [0.14, 0], [0.155, 0.01], [0.175, 0.3], [0.185, 0.335], [0.17, 0.34], [0.16, 0.32],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const pot = new THREE.Mesh(
    new THREE.LatheGeometry(potPts, 48),
    new THREE.MeshPhysicalMaterial({ color: '#b9ad9c', roughness: 0.85, clearcoat: 0.1 }),
  );
  g.add(shadowy(pot));
  const soil = new THREE.Mesh(new THREE.CircleGeometry(0.162, 32), new THREE.MeshStandardMaterial({ color: '#1a120c', roughness: 1 }));
  soil.rotation.x = -Math.PI / 2;
  soil.position.y = 0.31;
  g.add(soil);

  // tronco ligeramente curvado
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.3, 0),
    new THREE.Vector3(0.02, 0.8, 0.01),
    new THREE.Vector3(-0.02, 1.3, 0.02),
    new THREE.Vector3(0.01, 1.72, 0),
  ]);
  const trunk = new THREE.Mesh(
    new THREE.TubeGeometry(trunkCurve, 40, 0.016, 10),
    new THREE.MeshStandardMaterial({ color: '#5b4a3a', roughness: 0.9 }),
  );
  g.add(shadowy(trunk));

  // hojas
  const leaves = [];
  const greens = ['#3d5e2b', '#4a6e33', '#365429', '#557a3a', '#42632f'];
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler(0, 0, 0, 'YXZ');
  const count = 58;
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const h = 0.75 + t * 1.05 + (rand() - 0.5) * 0.06;
    const p = trunkCurve.getPoint(Math.min(1, (h - 0.3) / 1.42));
    const ang = i * 2.399 + rand() * 0.4; // ángulo áureo: reparto natural
    const r = 0.02 + rand() * 0.06 * (1 - t * 0.5);
    const elev = 0.35 + rand() * 0.55 + t * 0.25;
    e.set(Math.PI / 2 - elev, ang, (rand() - 0.5) * 0.5);
    q.setFromEuler(e);
    const scale = 0.8 + rand() * 0.5 - t * 0.2;
    m.compose(new THREE.Vector3(p.x + Math.sin(ang) * r, h, p.z + Math.cos(ang) * r), q, new THREE.Vector3(1, 1, 1));
    const leaf = fiddleLeaf(scale).applyMatrix4(m);
    leaves.push(paint(leaf, new THREE.Color(greens[i % greens.length])));
  }
  const leafMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.42,
    clearcoat: 0.3,
    clearcoatRoughness: 0.4,
      side: THREE.DoubleSide,
  });
  const leafMesh = new THREE.Mesh(mergeGeometries(leaves), leafMat);
  // pivotamos las hojas desde la base del tronco para poder "mustiarlas"
  const leavesPivot = new THREE.Group();
  leavesPivot.position.y = 0.32;
  leafMesh.position.y = -0.32;
  leavesPivot.add(shadowy(leafMesh));
  g.add(leavesPivot);
  g.userData.leafMat = leafMat;
  g.userData.leaves = leavesPivot;
  return g;
}

/** Sansevieria (lengua de suegra) en maceta oscura pequeña. */
export function buildSansevieria() {
  const g = new THREE.Group();
  const potPts = [[0, 0], [0.06, 0], [0.075, 0.02], [0.085, 0.16], [0.09, 0.175], [0.08, 0.175], [0.075, 0.16]].map(
    ([x, y]) => new THREE.Vector2(x, y),
  );
  const pot = new THREE.Mesh(
    new THREE.LatheGeometry(potPts, 40),
    new THREE.MeshPhysicalMaterial({ color: '#2b2420', roughness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.4 }),
  );
  g.add(shadowy(pot));
  const rand = rng(8);
  const leafCols = ['#3f5a2c', '#4b6a33', '#36502a', '#56723a'];
  const leaves = [];
  for (let i = 0; i < 11; i++) {
    const h = 0.3 + rand() * 0.24;
    const w = 0.026 + rand() * 0.014;
    const s = new THREE.Shape();
    s.moveTo(-w, 0);
    s.quadraticCurveTo(-w * 1.3, h * 0.55, 0, h);
    s.quadraticCurveTo(w * 1.3, h * 0.55, w, 0);
    s.lineTo(-w, 0);
    const geo = new THREE.ShapeGeometry(s, 10);
    geo.deleteAttribute('uv');
    const pos = geo.attributes.position;
    for (let k = 0; k < pos.count; k++) pos.setZ(k, pos.getX(k) ** 2 * 6 + pos.getY(k) ** 2 * 0.25);
    const ang = rand() * Math.PI * 2;
    const r = 0.015 + rand() * 0.035;
    const mtx = new THREE.Matrix4().compose(
      new THREE.Vector3(Math.cos(ang) * r, 0.15, Math.sin(ang) * r),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(-(0.05 + rand() * 0.22), ang + Math.PI / 2, 0, 'YXZ')),
      new THREE.Vector3(1, 1, 1),
    );
    geo.applyMatrix4(mtx);
    geo.computeVertexNormals();
    leaves.push(paint(geo, new THREE.Color(leafCols[i % leafCols.length])));
  }
  const mesh = new THREE.Mesh(
    mergeGeometries(leaves),
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: THREE.DoubleSide }),
  );
  g.add(shadowy(mesh));
  return g;
}
