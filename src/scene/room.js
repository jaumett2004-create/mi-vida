// Salón de noche con un gran ventanal a la ciudad: tarima oscura, paredes topo,
// rodapié blanco, cortinas de lino, alfombra, cuadros, aplique cálido (2700 K),
// consola oscura con planta y un ficus junto a la ventana.
import * as THREE from 'three';
import {
  createFloorTextures,
  createWallTextures,
  createWoodTextures,
  createArtLandscape,
  createArtStrokes,
  kelvinToColor,
  rng,
} from './textures.js';
import { createCityTextures } from './city.js';
import { buildFicus, buildSansevieria } from './plants.js';

const WHITE = new THREE.Color(1, 1, 1);
export const WALL_Z = -1.15; // pared del fondo
const WALL_T = 0.2; // grosor de la pared
const SIDE_X = 3.6;
const HEIGHT = 2.75;
const FRONT_Z = 7;

// Ventanal (en metros)
const WIN = { x0: -0.8, x1: 1.3, y0: 0.38, y1: 2.45 };

const shadowy = (m, cast = true, receive = true) => {
  m.castShadow = cast;
  m.receiveShadow = receive;
  return m;
};

export function buildRoom(scene) {
  const group = new THREE.Group();
  group.name = 'salon';
  scene.add(group);
  const warm = kelvinToColor(2700);

  // ---------- Suelo de tarima ----------
  const floorTex = createFloorTextures();
  const floorW = SIDE_X * 2;
  const floorD = FRONT_Z - WALL_Z;
  for (const t of Object.values(floorTex)) t.repeat.set(floorW / 1.1, floorD / 1.0);
  const floorMat = new THREE.MeshPhysicalMaterial({
    map: floorTex.map,
    roughnessMap: floorTex.roughnessMap,
    roughness: 0.5,
    bumpMap: floorTex.bumpMap,
    bumpScale: 0.8,
    clearcoat: 0.6,
    clearcoatRoughness: 0.14,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(floorW, floorD), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, (WALL_Z + FRONT_Z) / 2);
  group.add(shadowy(floor, false, true));

  // ---------- Pared del fondo con el hueco de la ventana ----------
  const wallTex = createWallTextures();
  wallTex.bumpMap.repeat.set(0.7, 0.7);
  const wallMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#6d635b'), // topo
    roughness: 0.93,
    bumpMap: wallTex.bumpMap,
    bumpScale: 0.5,
  });
  const wallShape = new THREE.Shape();
  wallShape.moveTo(-SIDE_X, 0);
  wallShape.lineTo(SIDE_X, 0);
  wallShape.lineTo(SIDE_X, HEIGHT);
  wallShape.lineTo(-SIDE_X, HEIGHT);
  wallShape.lineTo(-SIDE_X, 0);
  const hole = new THREE.Path();
  hole.moveTo(WIN.x0, WIN.y0);
  hole.lineTo(WIN.x0, WIN.y1);
  hole.lineTo(WIN.x1, WIN.y1);
  hole.lineTo(WIN.x1, WIN.y0);
  hole.lineTo(WIN.x0, WIN.y0);
  wallShape.holes.push(hole);
  const back = new THREE.Mesh(new THREE.ShapeGeometry(wallShape), wallMat);
  back.position.z = WALL_Z;
  group.add(shadowy(back, false, true));

  // Grosor del hueco (mochetas) y alféizar
  const revealMat = wallMat.clone();
  revealMat.color = new THREE.Color('#5f5650');
  const winW = WIN.x1 - WIN.x0;
  const winH = WIN.y1 - WIN.y0;
  const winCX = (WIN.x0 + WIN.x1) / 2;
  const top = new THREE.Mesh(new THREE.PlaneGeometry(winW, WALL_T), revealMat);
  top.rotation.x = Math.PI / 2;
  top.position.set(winCX, WIN.y1, WALL_Z - WALL_T / 2);
  group.add(shadowy(top, false, true));
  for (const [x, s] of [[WIN.x0, 1], [WIN.x1, -1]]) {
    const side = new THREE.Mesh(new THREE.PlaneGeometry(WALL_T, winH), revealMat);
    side.rotation.y = (s * Math.PI) / 2;
    side.position.set(x, WIN.y0 + winH / 2, WALL_Z - WALL_T / 2);
    group.add(shadowy(side, false, true));
  }
  const sillMat = new THREE.MeshPhysicalMaterial({ color: '#e4ddd1', roughness: 0.35, clearcoat: 0.4 });
  const sill = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.12, 0.035, WALL_T + 0.06), sillMat);
  sill.position.set(winCX, WIN.y0 - 0.0175, WALL_Z - WALL_T / 2 + 0.03);
  group.add(shadowy(sill, true, true));

  // ---------- Carpintería negra de la ventana ----------
  const frameMat = new THREE.MeshStandardMaterial({ color: '#141312', metalness: 0.5, roughness: 0.42 });
  const fz = WALL_Z - WALL_T + 0.05;
  const bar = (w, h, x, y) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), frameMat);
    m.position.set(x, y, fz);
    group.add(shadowy(m, true, true));
  };
  const fw = 0.055;
  bar(winW, fw, winCX, WIN.y0 + fw / 2);
  bar(winW, fw, winCX, WIN.y1 - fw / 2);
  bar(fw, winH, WIN.x0 + fw / 2, WIN.y0 + winH / 2);
  bar(fw, winH, WIN.x1 - fw / 2, WIN.y0 + winH / 2);
  const transomY = WIN.y1 - 0.48;
  bar(winW, 0.04, winCX, transomY);
  for (const k of [1, 2]) bar(0.04, winH, WIN.x0 + (winW * k) / 3, WIN.y0 + winH / 2);

  // Cristal: casi invisible, solo refleja un poco la habitación
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(winW, winH),
    new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      metalness: 0,
      roughness: 0.03,
      transparent: true,
      opacity: 0.1,
      envMapIntensity: 2.5,
      depthWrite: false,
    }),
  );
  glass.position.set(winCX, WIN.y0 + winH / 2, fz + 0.005);
  group.add(glass);

  // ---------- La ciudad, al otro lado ----------
  const city = createCityTextures();
  const cityW = 26;
  const cityH = 13;
  const cityZ = WALL_Z - 17;
  const cityGeo = new THREE.PlaneGeometry(cityW, cityH);
  // horizonte (60 % desde arriba) a la altura de los ojos ≈ 1 m
  const cityY = 1.0 + cityH * 0.1;
  const cityBase = new THREE.Mesh(cityGeo, new THREE.MeshBasicMaterial({ map: city.base }));
  cityBase.position.set(winCX, cityY, cityZ);
  group.add(cityBase);
  const cityLights = new THREE.Mesh(
    cityGeo,
    new THREE.MeshBasicMaterial({
      map: city.lights,
      color: new THREE.Color(2.6, 2.6, 2.6),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  cityLights.position.set(winCX, cityY, cityZ + 0.02);
  group.add(cityLights);

  // Luz fría de la ciudad y la luna que entra por la ventana (sin sombra)
  const moon = new THREE.DirectionalLight(new THREE.Color('#8ea3d8'), 0.22);
  moon.position.set(winCX - 1.5, 3.2, WALL_Z - 5);
  moon.target.position.set(0, 0.6, 0.5);
  group.add(moon, moon.target);

  // ---------- Paredes laterales y techo ----------
  for (const s of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.PlaneGeometry(floorD, HEIGHT), wallMat);
    side.rotation.y = (-s * Math.PI) / 2;
    side.position.set(s * SIDE_X, HEIGHT / 2, (WALL_Z + FRONT_Z) / 2);
    group.add(shadowy(side, false, true));
  }
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(floorW, floorD),
    new THREE.MeshStandardMaterial({ color: '#d8cfc2', roughness: 0.95 }),
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, HEIGHT, (WALL_Z + FRONT_Z) / 2);
  group.add(ceiling);

  // ---------- Rodapié blanco (sin pasar por la ventana) ----------
  const skirtMat = new THREE.MeshStandardMaterial({ color: '#ece6dc', roughness: 0.45 });
  const skirt = (x0, x1) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.11, 0.016), skirtMat);
    m.position.set((x0 + x1) / 2, 0.055, WALL_Z + 0.008);
    group.add(shadowy(m, false, true));
  };
  skirt(-SIDE_X, SIDE_X); // la ventana empieza por encima del rodapié
  for (const s of [-1, 1]) {
    const sk = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.11, floorD), skirtMat);
    sk.position.set(s * (SIDE_X - 0.008), 0.055, (WALL_Z + FRONT_Z) / 2);
    group.add(shadowy(sk, false, true));
  }

  // ---------- Cortinas de lino ----------
  const curtainMat = new THREE.MeshPhysicalMaterial({
    color: '#8f8a82',
    roughness: 0.95,
    sheen: 1,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color('#efe2c9'),
    bumpMap: createLinenTexture(),
    bumpScale: 1.2,
    side: THREE.DoubleSide,
  });
  const rodY = HEIGHT - 0.12;
  const curtainH = rodY - 0.015;
  const curtainL = curtain(curtainMat, 0.5, curtainH, WIN.x0 - 0.2, rodY, WALL_Z + 0.13, 6, 1);
  const curtainR = curtain(curtainMat, 0.5, curtainH, WIN.x1 + 0.2, rodY, WALL_Z + 0.13, 6, 2);
  group.add(curtainL, curtainR);
  const brass = new THREE.MeshStandardMaterial({ color: '#c9a36a', metalness: 1, roughness: 0.28 });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, winW + 1.1, 16), frameMat);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(winCX, rodY + 0.02, WALL_Z + 0.13);
  group.add(shadowy(rod, true, false));
  for (const s of [-1, 1]) {
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), brass);
    finial.position.set(winCX + s * (winW / 2 + 0.56), rodY + 0.02, WALL_Z + 0.13);
    group.add(finial);
  }

  // ---------- Alfombra ----------
  const rugTex = createRugTextures();
  const rugMat = new THREE.MeshPhysicalMaterial({
    map: rugTex.map,
    bumpMap: rugTex.bump,
    bumpScale: 2,
    roughness: 1,
    sheen: 0.6,
    sheenRoughness: 0.8,
    sheenColor: new THREE.Color('#d8c8b0'),
  });
  const rug = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.012, 1.7), rugMat);
  rug.position.set(0.15, 0.006, 0.25);
  group.add(shadowy(rug, false, true));

  // ---------- Cuadro sobre la consola ----------
  const picFrame = new THREE.MeshPhysicalMaterial({ color: '#0e0c0b', roughness: 0.38, clearcoat: 0.3 });
  const passe = new THREE.MeshStandardMaterial({ color: '#ece4d4', roughness: 0.9 });
  const addPicture = (art, w, h, x, y) => {
    const g = new THREE.Group();
    g.add(shadowy(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), picFrame)));
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.05, h - 0.05), passe);
    mat.position.z = 0.0155;
    g.add(shadowy(mat, false, true));
    const a = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.2, h - 0.2), new THREE.MeshStandardMaterial({ map: art, roughness: 0.8 }));
    a.position.z = 0.016;
    g.add(shadowy(a, false, true));
    g.position.set(x, y, WALL_Z + 0.016);
    group.add(g);
  };
  addPicture(createArtStrokes(), 0.5, 0.7, -2.3, 1.55);
  addPicture(createArtLandscape(), 0.62, 0.44, 2.6, 1.5);

  // ---------- Aplique de pared (a la derecha de la ventana) ----------
  const sconce = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.015, 32), brass);
  plate.rotation.x = Math.PI / 2;
  sconce.add(plate);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 12), brass);
  arm.rotation.x = Math.PI / 2;
  arm.position.z = 0.06;
  sconce.add(arm);
  const shadeMat = new THREE.MeshStandardMaterial({
    color: '#efe0c4',
    emissive: warm,
    emissiveIntensity: 1.3,
    roughness: 0.9,
    side: THREE.DoubleSide,
  });
  const shade = new THREE.Mesh(
    new THREE.LatheGeometry([new THREE.Vector2(0.075, -0.09), new THREE.Vector2(0.06, 0.07)], 40),
    shadeMat,
  );
  shade.position.z = 0.13;
  sconce.add(shade);
  const sconceX = -1.6;
  const sconceY = 1.8;
  sconce.position.set(sconceX, sconceY, WALL_Z);
  group.add(sconce);
  const sconceLight = new THREE.PointLight(warm, 1.1, 0, 2);
  sconceLight.position.set(sconceX, sconceY, WALL_Z + 0.13);
  group.add(sconceLight);

  // ---------- Consola oscura con planta y objetos ----------
  const consoleTex = createWoodTextures('wengue', 256, 31);
  const consoleMat = new THREE.MeshPhysicalMaterial({
    map: consoleTex.map,
    roughnessMap: consoleTex.roughnessMap,
    roughness: 0.5,
    clearcoat: 0.45,
    clearcoatRoughness: 0.2,
  });
  const cg = new THREE.Group();
  const ctop = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.035, 0.32), consoleMat);
  ctop.position.y = 0.8;
  cg.add(shadowy(ctop));
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.97, 0.025, 0.28), consoleMat);
  shelf.position.y = 0.16;
  cg.add(shadowy(shelf));
  for (const x of [-0.5, 0.5]) {
    for (const z of [-0.13, 0.13]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.8, 0.03), consoleMat);
      leg.position.set(x, 0.4, z);
      cg.add(shadowy(leg));
    }
  }
  const bookCols = ['#3c4a35', '#6b3e2a', '#c9b48f', '#2c2a2f', '#7a6a52'];
  let bx = -0.4;
  bookCols.forEach((c, i) => {
    const w = 0.03 + (i % 2) * 0.012;
    const h = 0.2 + ((i * 37) % 5) * 0.012;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.17), new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }));
    b.position.set(bx, 0.1725 + h / 2, 0);
    bx += w + 0.004;
    cg.add(shadowy(b));
  });
  // libros apilados sobre la consola y un cuenco de latón
  [['#2d3446', 0.24], ['#9a5a3e', 0.22], ['#d8cdb8', 0.2]].forEach(([c, w], i) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, 0.16), new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 }));
    b.position.set(0.2, 0.8325 + i * 0.03, 0);
    b.rotation.y = (i - 1) * 0.12;
    cg.add(shadowy(b));
  });
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.07, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), brass);
  bowl.scale.y = 0.45;
  bowl.position.set(0.2, 0.8175 + 0.09 + 0.032, 0);
  cg.add(shadowy(bowl));
  const sans = buildSansevieria();
  sans.position.set(-0.28, 0.8175, 0);
  cg.add(sans);
  cg.position.set(-2.2, 0, WALL_Z + 0.17);
  group.add(cg);

  // ---------- Ficus junto a la ventana ----------
  const ficus = buildFicus();
  ficus.position.set(1.72, 0, WALL_Z + 0.55);
  ficus.rotation.y = 0.6;
  group.add(ficus);

  // ---------- Desorden (aparece cuando la media es baja) y premios (cuando es alta) ----------
  const extras = buildExtras();
  group.add(extras.group);

  /**
   * La habitación refleja cómo te va: t = 0 (media 30) … 1 (media 85).
   * Cortinas, ficus, luces de la ciudad, desorden y una vela de premio.
   */
  const leafMat = ficus.userData.leafMat;
  const dryLeaf = new THREE.Color('#c9a866');
  const L = THREE.MathUtils.lerp;
  function setProgress(t) {
    // cortinas: casi cerradas cuando vas mal, abiertas de par en par cuando vas bien
    curtainL.position.x = L(WIN.x0 + 0.2, WIN.x0 - 0.2, t);
    curtainR.position.x = L(WIN.x1 - 0.2, WIN.x1 + 0.2, t);
    curtainL.scale.x = curtainR.scale.x = L(1.5, 1, t);
    // ficus mustio y amarillento ↔ verde y frondoso
    leafMat.color.copy(dryLeaf).lerp(WHITE, Math.min(1, t * 1.4));
    ficus.scale.set(1, L(0.9, 1.02, t), 1);
    ficus.userData.leaves.rotation.x = L(0.12, 0, t);
    cityLights.material.color.setScalar(L(1.7, 2.9, t));
    extras.update(t);
  }

  return { group, sconceLight, shadeMat, floorMat, cityLights, setProgress };
}

/** Cortina con pliegues: un plano ondulado colgado de la barra. */
function curtain(mat, width, height, cx, topY, z, folds, seed) {
  const rand = rng(seed);
  const geo = new THREE.PlaneGeometry(width, height, 90, 24);
  const phase = rand() * 6;
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = (y + height / 2) / height; // 0 abajo, 1 arriba
    const k = (x / width + 0.5) * folds * Math.PI * 2 + phase;
    const amp = 0.045 * (0.85 + 0.25 * (1 - t));
    const zz = Math.sin(k) * amp + Math.sin(k * 2.3 + 1.7) * amp * 0.25;
    // abajo se abre un poco
    pos.setXYZ(i, x * (1 + (1 - t) * 0.08), y, zz);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.position.set(cx, topY - height / 2, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Relieve de tejido de lino (hilos verticales y horizontales). */
function createLinenTexture() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const d = ctx.createImageData(size, size);
  const rand = rng(41);
  const colN = Array.from({ length: size }, () => rand());
  const rowN = Array.from({ length: size }, () => rand());
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const v = (0.5 + 0.25 * Math.sin(x * 1.6) * colN[x] + 0.2 * Math.sin(y * 1.6) * rowN[y] + (rand() - 0.5) * 0.15) * 255;
      const i = (y * size + x) * 4;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 255;
    }
  }
  ctx.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 12);
  return t;
}

/** Alfombra tipo kilim en tonos apagados (crema, terracota, azul noche, oliva). */
function createRugTextures() {
  const W = 1024;
  const H = 700;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#978b76';
  ctx.fillRect(0, 0, W, H);
  // bordes
  const bands = [
    [0, '#2d3446'],
    [26, '#978b76'],
    [38, '#9a5a3e'],
    [62, '#978b76'],
    [70, '#2d3446'],
  ];
  bands.forEach(([inset, col], i) => {
    const next = bands[i + 1]?.[0] ?? 82;
    ctx.fillStyle = col;
    ctx.fillRect(inset, inset, W - inset * 2, H - inset * 2);
    ctx.fillStyle = '#978b76';
    if (i === bands.length - 1) ctx.fillRect(next, next, W - next * 2, H - next * 2);
  });
  ctx.fillStyle = '#928670';
  ctx.fillRect(82, 82, W - 164, H - 164);
  // rombos
  const cols = ['#8a5a44', '#3a3f4c', '#6f7352', '#9a8466'];
  const step = 120;
  let k = 0;
  for (let y = 82 + step / 2; y < H - 82; y += step / 1.2) {
    for (let x = 82 + step / 2 + ((k % 2) * step) / 2; x < W - 82; x += step) {
      const col = cols[(Math.floor(x / step) + k) % cols.length];
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(x, y - 30);
      ctx.lineTo(x + 26, y);
      ctx.lineTo(x, y + 30);
      ctx.lineTo(x - 26, y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#928670';
      ctx.beginPath();
      ctx.moveTo(x, y - 12);
      ctx.lineTo(x + 10, y);
      ctx.lineTo(x, y + 12);
      ctx.lineTo(x - 10, y);
      ctx.closePath();
      ctx.fill();
    }
    k++;
  }
  // desgaste y fibras
  const img = ctx.getImageData(0, 0, W, H);
  const rand = rng(77);
  const bump = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < img.data.length; i += 4) {
    const px = (i / 4) % W;
    const n = (rand() - 0.5) * 26 + Math.sin(px * 0.9) * 6;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
    const b = 128 + n * 3;
    bump[i] = bump[i + 1] = bump[i + 2] = b;
    bump[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const cb = document.createElement('canvas');
  cb.width = W;
  cb.height = H;
  cb.getContext('2d').putImageData(new ImageData(bump, W, H), 0, 0);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const bmp = new THREE.CanvasTexture(cb);
  return { map, bump: bmp };
}

/** Objetos que aparecen o desaparecen según el progreso. */
function buildExtras() {
  const group = new THREE.Group();
  const items = []; // { obj, show: (t) => boolean }
  const add = (obj, show) => {
    obj.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    group.add(obj);
    items.push({ obj, show, s: 0 });
  };
  const mat = (color, roughness = 0.8) => new THREE.MeshStandardMaterial({ color, roughness });

  // --- Desorden ---
  // libros tirados junto a la consola
  [['#6b3e2a', -1.55, 0.25, 0.4], ['#2d3446', -1.35, 0.45, -0.5], ['#c9b48f', -1.7, 0.6, 1.1]].forEach(([c, x, z, r], i) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.15), mat(c));
    b.position.set(x, 0.015 + (i === 1 ? 0.0 : 0), z);
    b.rotation.y = r;
    add(b, (t) => t < 0.42 - i * 0.12);
  });
  // caja de pizza
  const pizza = new THREE.Group();
  const boxMat = mat('#b89466', 0.95);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.04, 0.34), boxMat);
  base.position.y = 0.02;
  pizza.add(base);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.006, 0.34), boxMat);
  lid.position.set(0, 0.06, -0.12);
  lid.rotation.x = -1.1;
  pizza.add(lid);
  pizza.position.set(-1.3, 0.012, 0.15);
  pizza.rotation.y = 0.5;
  add(pizza, (t) => t < 0.36);
  // camiseta arrugada sobre la alfombra
  const shirtGeo = new THREE.SphereGeometry(0.16, 24, 12);
  const pos = shirtGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = pos.getY(i);
    pos.setY(i, Math.max(0, y) * 0.28 + Math.sin(x * 40) * Math.cos(z * 35) * 0.012);
    pos.setX(i, x * (1.3 + Math.sin(z * 20) * 0.1));
  }
  shirtGeo.computeVertexNormals();
  const shirt = new THREE.Mesh(shirtGeo, new THREE.MeshPhysicalMaterial({ color: '#4f5a6b', roughness: 1, sheen: 1, sheenColor: new THREE.Color('#8a96a8') }));
  shirt.position.set(0.85, 0.012, 0.7);
  shirt.rotation.y = 0.8;
  add(shirt, (t) => t < 0.26);
  // taza en el suelo
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.036, 0.09, 24), mat('#e9e2d6', 0.4));
  mug.position.set(-1.0, 0.045, 0.45);
  add(mug, (t) => t < 0.5);

  // --- Premios ---
  // vela encendida sobre la consola (media alta)
  const candle = new THREE.Group();
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.11, 24), mat('#efe6d6', 0.6));
  wax.position.y = 0.055;
  candle.add(wax);
  const flame = new THREE.Mesh(
    new THREE.SphereGeometry(0.011, 12, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 3.2, 1.2) }),
  );
  flame.scale.y = 2;
  flame.position.y = 0.13;
  flame.castShadow = false;
  candle.add(flame);
  candle.position.set(-1.76, 0.8175, WALL_Z + 0.17);
  add(candle, (t) => t > 0.72);
  // jarrón con ramas secas (Leyenda)
  const vase = new THREE.Group();
  const vbody = new THREE.Mesh(
    new THREE.LatheGeometry(
      [[0, 0], [0.05, 0], [0.07, 0.08], [0.04, 0.2], [0.03, 0.26], [0.035, 0.28]].map(([x, y]) => new THREE.Vector2(x, y)),
      32,
    ),
    new THREE.MeshPhysicalMaterial({ color: '#8f9c62', roughness: 0.3, clearcoat: 0.8 }),
  );
  vase.add(vbody);
  const rand = rng(5);
  for (let i = 0; i < 6; i++) {
    const h = 0.35 + rand() * 0.25;
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.004, h, 6), mat('#6b5236', 0.9));
    st.position.set((rand() - 0.5) * 0.03, 0.26 + h / 2, (rand() - 0.5) * 0.03);
    st.rotation.set((rand() - 0.5) * 0.5, 0, (rand() - 0.5) * 0.6);
    vase.add(st);
  }
  vase.position.set(-2.67, 0.8175, WALL_Z + 0.17);
  add(vase, (t) => t > 0.92);

  function update(t, dt = 0.05) {
    for (const it of items) {
      const want = it.show(t) ? 1 : 0;
      it.s += (want - it.s) * Math.min(1, dt * 4);
      if (Math.abs(want - it.s) < 0.01) it.s = want;
      it.obj.visible = it.s > 0.01;
      it.obj.scale.setScalar(Math.max(0.001, it.s));
    }
  }
  update(0, 100);
  return { group, update };
}
