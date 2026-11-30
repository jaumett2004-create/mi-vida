// Pasillo de casa por la noche: tarima oscura, paredes topo, rodapié blanco,
// cuadros, aplique de luz cálida (2700 K) y consola con planta.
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

const WALL_Z = -1.15; // pared del fondo
const SIDE_X = 3.6; // paredes laterales
const HEIGHT = 2.7; // altura del techo
const FRONT_Z = 7; // hasta dónde llega el suelo hacia la cámara

const shadowy = (m, cast = true, receive = true) => {
  m.castShadow = cast;
  m.receiveShadow = receive;
  return m;
};

export function buildHallway(scene) {
  const group = new THREE.Group();
  group.name = 'pasillo';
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
    roughness: 0.55,
    bumpMap: floorTex.bumpMap,
    bumpScale: 0.8,
    clearcoat: 0.55,
    clearcoatRoughness: 0.18,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(floorW, floorD), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, (WALL_Z + FRONT_Z) / 2);
  group.add(shadowy(floor, false, true));

  // ---------- Paredes y techo ----------
  const wallTex = createWallTextures();
  wallTex.bumpMap.repeat.set(4, 2);
  const wallMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#6a615a'), // topo
    roughness: 0.92,
    bumpMap: wallTex.bumpMap,
    bumpScale: 0.4,
  });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(floorW, HEIGHT), wallMat);
  back.position.set(0, HEIGHT / 2, WALL_Z);
  group.add(shadowy(back, false, true));

  for (const s of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.PlaneGeometry(floorD, HEIGHT), wallMat);
    side.rotation.y = -s * Math.PI / 2;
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

  // ---------- Rodapié blanco ----------
  const skirtMat = new THREE.MeshStandardMaterial({ color: '#ece6dc', roughness: 0.45 });
  const skirtBack = new THREE.Mesh(new THREE.BoxGeometry(floorW, 0.11, 0.016), skirtMat);
  skirtBack.position.set(0, 0.055, WALL_Z + 0.008);
  group.add(shadowy(skirtBack, false, true));
  for (const s of [-1, 1]) {
    const sk = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.11, floorD), skirtMat);
    sk.position.set(s * (SIDE_X - 0.008), 0.055, (WALL_Z + FRONT_Z) / 2);
    group.add(shadowy(sk, false, true));
  }

  // ---------- Cuadros con marco negro ----------
  const frameMat = new THREE.MeshPhysicalMaterial({ color: '#0e0c0b', roughness: 0.38, clearcoat: 0.3 });
  const matMat = new THREE.MeshStandardMaterial({ color: '#ece4d4', roughness: 0.9 });
  const addPicture = (art, w, h, x, y) => {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), frameMat);
    g.add(shadowy(frame, true, true));
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.05, h - 0.05), matMat);
    mat.position.z = 0.0155;
    g.add(shadowy(mat, false, true));
    const artMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w - 0.2, h - 0.2),
      new THREE.MeshStandardMaterial({ map: art, roughness: 0.8 }),
    );
    artMesh.position.z = 0.016;
    g.add(shadowy(artMesh, false, true));
    g.position.set(x, y, WALL_Z + 0.016);
    group.add(g);
  };
  addPicture(createArtStrokes(), 0.52, 0.72, -1.75, 1.5);
  addPicture(createArtLandscape(), 0.86, 0.6, 1.55, 1.58);

  // ---------- Aplique de pared ----------
  const brass = new THREE.MeshStandardMaterial({ color: '#c9a36a', metalness: 1, roughness: 0.28 });
  const sconce = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.015, 32), brass);
  plate.rotation.x = Math.PI / 2;
  sconce.add(plate);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 12), brass);
  arm.rotation.x = Math.PI / 2;
  arm.position.z = 0.06;
  sconce.add(arm);
  // pantalla de tela (abierta arriba y abajo)
  const shadePts = [new THREE.Vector2(0.075, -0.09), new THREE.Vector2(0.06, 0.07)];
  const shadeMat = new THREE.MeshStandardMaterial({
    color: '#efe0c4',
    emissive: warm,
    emissiveIntensity: 1.6,
    roughness: 0.9,
    side: THREE.DoubleSide,
  });
  const shade = new THREE.Mesh(new THREE.LatheGeometry(shadePts, 40), shadeMat);
  shade.position.set(0, 0, 0.13);
  sconce.add(shade);
  const sconceX = -0.85;
  const sconceY = 1.78;
  sconce.position.set(sconceX, sconceY, WALL_Z);
  group.add(sconce);

  // Luz del aplique (sin sombra: así ahorramos trabajo al iPad)
  const sconceLight = new THREE.PointLight(warm, 2.2, 0, 2);
  sconceLight.position.set(sconceX, sconceY, WALL_Z + 0.13);
  group.add(sconceLight);

  // ---------- Consola oscura con planta ----------
  const consoleTex = createWoodTextures('wengue', 256, 31);
  consoleTex.map.repeat.set(1, 0.5);
  const consoleMat = new THREE.MeshPhysicalMaterial({
    map: consoleTex.map,
    roughnessMap: consoleTex.roughnessMap,
    roughness: 0.5,
    clearcoat: 0.4,
    clearcoatRoughness: 0.25,
  });
  const consoleGroup = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.035, 0.32), consoleMat);
  top.position.y = 0.8;
  consoleGroup.add(shadowy(top));
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.97, 0.025, 0.28), consoleMat);
  shelf.position.y = 0.16;
  consoleGroup.add(shadowy(shelf));
  for (const x of [-0.5, 0.5]) {
    for (const z of [-0.13, 0.13]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.8, 0.03), consoleMat);
      leg.position.set(x, 0.4, z);
      consoleGroup.add(shadowy(leg));
    }
  }
  // libros en la balda
  const bookCols = ['#3c4a35', '#6b3e2a', '#c9b48f', '#2c2a2f'];
  let bx = -0.38;
  bookCols.forEach((c, i) => {
    const w = 0.03 + (i % 2) * 0.012;
    const h = 0.2 + ((i * 37) % 5) * 0.012;
    const b = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, 0.17),
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }),
    );
    b.position.set(bx, 0.1725 + h / 2, 0);
    bx += w + 0.004;
    consoleGroup.add(shadowy(b));
  });
  consoleGroup.add(buildPlant(-0.25, 0.8175));
  // cuenco de latón
  const bowl = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    brass,
  );
  bowl.scale.y = 0.45;
  bowl.position.set(0.27, 0.8175 + 0.036, 0.02);
  consoleGroup.add(shadowy(bowl));
  consoleGroup.position.set(1.55, 0, WALL_Z + 0.17);
  group.add(consoleGroup);

  return { group, sconceLight, shadeMat, floorMat };
}

/** Sansevieria (lengua de suegra) en una maceta de cerámica oscura. */
function buildPlant(x, y) {
  const g = new THREE.Group();
  const potPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.06, 0.0),
    new THREE.Vector2(0.075, 0.02),
    new THREE.Vector2(0.085, 0.16),
    new THREE.Vector2(0.09, 0.175),
    new THREE.Vector2(0.08, 0.175),
    new THREE.Vector2(0.075, 0.16),
  ];
  const pot = new THREE.Mesh(
    new THREE.LatheGeometry(potPts, 40),
    new THREE.MeshPhysicalMaterial({ color: '#2b2420', roughness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.4 }),
  );
  g.add(shadowy(pot));
  const soil = new THREE.Mesh(
    new THREE.CircleGeometry(0.077, 24),
    new THREE.MeshStandardMaterial({ color: '#1b130e', roughness: 1 }),
  );
  soil.rotation.x = -Math.PI / 2;
  soil.position.y = 0.155;
  g.add(soil);

  const rand = rng(8);
  const leafCols = ['#3f5a2c', '#4b6a33', '#36502a', '#56723a'];
  for (let i = 0; i < 11; i++) {
    const h = 0.32 + rand() * 0.26;
    const w = 0.028 + rand() * 0.014;
    const s = new THREE.Shape();
    s.moveTo(-w, 0);
    s.quadraticCurveTo(-w * 1.3, h * 0.55, 0, h);
    s.quadraticCurveTo(w * 1.3, h * 0.55, w, 0);
    s.lineTo(-w, 0);
    const geo = new THREE.ShapeGeometry(s, 10);
    // hoja curvada (como un canal) y algo inclinada
    const pos = geo.attributes.position;
    for (let k = 0; k < pos.count; k++) {
      const px = pos.getX(k);
      const py = pos.getY(k);
      pos.setZ(k, (px * px) * 6 + (py * py) * 0.25);
    }
    geo.computeVertexNormals();
    const leaf = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({ color: leafCols[i % leafCols.length], roughness: 0.55, side: THREE.DoubleSide }),
    );
    const ang = rand() * Math.PI * 2;
    const r = 0.015 + rand() * 0.035;
    leaf.position.set(Math.cos(ang) * r, 0.15, Math.sin(ang) * r);
    leaf.rotation.order = 'YXZ';
    leaf.rotation.y = ang + Math.PI / 2 + (rand() - 0.5) * 0.8;
    leaf.rotation.x = -(0.05 + rand() * 0.22);
    g.add(shadowy(leaf));
  }
  g.position.set(x, y, 0);
  return g;
}
