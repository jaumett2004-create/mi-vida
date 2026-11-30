import * as THREE from 'three';

/**
 * Recalcula normales suaves uniendo vértices que están en la misma posición.
 * Evita "costuras" visibles en las piezas extruidas y en los tornos.
 */
export function smoothNormals(geo, eps = 1e-5) {
  const pos = geo.attributes.position;
  const n = pos.count;
  const ids = new Int32Array(n);
  const map = new Map();
  const acc = [];
  for (let i = 0; i < n; i++) {
    const k = `${Math.round(pos.getX(i) / eps)},${Math.round(pos.getY(i) / eps)},${Math.round(pos.getZ(i) / eps)}`;
    let id = map.get(k);
    if (id === undefined) {
      id = acc.length / 3;
      map.set(k, id);
      acc.push(0, 0, 0);
    }
    ids[i] = id;
  }
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const ab = new THREE.Vector3();
  const cb = new THREE.Vector3();
  const index = geo.index;
  const triCount = index ? index.count / 3 : n / 3;
  for (let t = 0; t < triCount; t++) {
    const ia = index ? index.getX(t * 3) : t * 3;
    const ib = index ? index.getX(t * 3 + 1) : t * 3 + 1;
    const ic = index ? index.getX(t * 3 + 2) : t * 3 + 2;
    a.fromBufferAttribute(pos, ia);
    b.fromBufferAttribute(pos, ib);
    c.fromBufferAttribute(pos, ic);
    cb.subVectors(c, b);
    ab.subVectors(a, b);
    cb.cross(ab); // ponderado por área
    for (const v of [ia, ib, ic]) {
      const o = ids[v] * 3;
      acc[o] += cb.x;
      acc[o + 1] += cb.y;
      acc[o + 2] += cb.z;
    }
  }
  const normals = new Float32Array(n * 3);
  const tmp = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const o = ids[i] * 3;
    tmp.set(acc[o], acc[o + 1], acc[o + 2]).normalize();
    normals[i * 3] = tmp.x;
    normals[i * 3 + 1] = tmp.y;
    normals[i * 3 + 2] = tmp.z;
  }
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  return geo;
}

/** Escala y desplaza las coordenadas de textura (para variar la veta en cada pieza). */
export function transformUV(geo, su = 1, sv = 1, du = 0, dv = 0) {
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * su + du, uv.getY(i) * sv + dv);
  }
  uv.needsUpdate = true;
  return geo;
}

/** Deforma cada vértice con una función (x, y, z) -> [x, y, z]. */
export function deform(geo, fn) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const [x, y, z] = fn(pos.getX(i), pos.getY(i), pos.getZ(i));
    pos.setXYZ(i, x, y, z);
  }
  pos.needsUpdate = true;
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Cápsula que se estrecha: radio r1 arriba (en y=0) y r2 abajo (en y=-len).
 * Hecha con LatheGeometry (como un torno de alfarero).
 */
export function taperedCapsule(r1, r2, len, radial = 32, capSeg = 10, midSeg = 10) {
  const pts = [];
  for (let i = 0; i <= capSeg; i++) {
    const a = -Math.PI / 2 + (i / capSeg) * (Math.PI / 2);
    pts.push(new THREE.Vector2(Math.max(0, r2 * Math.cos(a)), -len + r2 * Math.sin(a)));
  }
  for (let i = 1; i < midSeg; i++) {
    const t = i / midSeg;
    // ligera curva tipo músculo
    const bulge = Math.sin(t * Math.PI) * 0.06 * (r1 + r2) * 0.5;
    pts.push(new THREE.Vector2(r2 + (r1 - r2) * t + bulge, -len + len * t));
  }
  for (let i = 0; i <= capSeg; i++) {
    const a = (i / capSeg) * (Math.PI / 2);
    pts.push(new THREE.Vector2(Math.max(0, r1 * Math.cos(a)), r1 * Math.sin(a)));
  }
  return smoothNormals(new THREE.LatheGeometry(pts, radial));
}

/** Extruye una forma 2D con biseles suaves y la centra en profundidad. */
export function bevelExtrude(shape, depth, bevel, segments = 5) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.85,
    bevelSegments: segments,
    curveSegments: 24,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}
