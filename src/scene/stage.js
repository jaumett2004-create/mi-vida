// El "escenario": renderizador, cámara, luces y bucle de dibujo.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildHallway } from './hallway.js';
import { Mannequin } from './mannequin.js';
import { kelvinToColor } from './textures.js';

const TARGET = new THREE.Vector3(0, 0.9, 0); // centro del cuerpo
const FOV = 34;

export class Stage {
  constructor(container) {
    this.container = container;

    // --- Renderizador ---
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); // máximo 2
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.shadowMap.enabled = true;
    // PCF (Percentage-Closer Filtering) con radio = sombras de borde suave.
    // En three.js r187 el antiguo PCFSoftShadowMap se fusionó con PCFShadowMap.
    renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(renderer.domElement);
    this.renderer = renderer;

    // --- Escena y reflejos del entorno ---
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0c0907');
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.16; // es de noche: reflejos tenues
    pmrem.dispose();
    this.scene = scene;

    // --- Pasillo y maniquí ---
    this.hallway = buildHallway(scene);
    this.mannequin = new Mannequin({ wood: 'haya' });
    scene.add(this.mannequin.root);

    // --- Luces (solo una proyecta sombras) ---
    const warm = kelvinToColor(2700);
    // Foco de techo delante del maniquí: es la luz principal y la que da sombra
    const key = new THREE.SpotLight(warm, 15, 0, 0.6, 1, 2);
    key.position.set(0.9, 2.62, 1.6);
    key.target.position.set(0, 0.8, -0.3);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 6;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.02;
    key.shadow.radius = 6;
    scene.add(key, key.target);
    this.keyLight = key;

    // Luz de relleno muy suave (la que llega "rebotada" de otras habitaciones)
    const fill = new THREE.HemisphereLight(kelvinToColor(3200), new THREE.Color('#1e150e'), 0.22);
    scene.add(fill);

    // --- Cámara ---
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 30);
    this.camera.position.set(0.35, 1.05, 4);

    // --- Control con el dedo (girar alrededor, con límites) ---
    const controls = new OrbitControls(this.camera, renderer.domElement);
    controls.target.copy(TARGET);
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.7;
    controls.minPolarAngle = THREE.MathUtils.degToRad(68);
    controls.maxPolarAngle = THREE.MathUtils.degToRad(95);
    controls.minAzimuthAngle = THREE.MathUtils.degToRad(-55);
    controls.maxAzimuthAngle = THREE.MathUtils.degToRad(55);
    this.controls = controls;

    // --- Tamaño y pausa ---
    this.timer = new THREE.Timer();
    this._visible = true;
    this._running = false;
    this._resize = this._resize.bind(this);
    this._tick = this._tick.bind(this);
    new ResizeObserver(this._resize).observe(container);
    this._resize();

    // Pausa cuando la pestaña del navegador está oculta
    document.addEventListener('visibilitychange', () => this._updateRunning());
    // Pausa cuando el lienzo 3D no se ve en pantalla (p. ej. otra pestaña de la app)
    new IntersectionObserver((entries) => {
      this._visible = entries[0].isIntersecting;
      this._updateRunning();
    }).observe(container);
    this._updateRunning();
  }

  /** Permite a la app pausar la escena a mano (al cambiar de pestaña interna). */
  setActive(active) {
    this._forcedOff = !active;
    this._updateRunning();
  }

  _updateRunning() {
    const run = this._visible && !this._forcedOff && document.visibilityState === 'visible';
    if (run === this._running) return;
    this._running = run;
    if (run) this.timer.reset?.(); // evita un salto de tiempo al volver
    this.renderer.setAnimationLoop(run ? this._tick : null);
  }

  _resize() {
    const w = this.container.clientWidth || 1;
    const h = this.container.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // Distancia para que quepa el cuerpo entero (≈ 2 m de alto y 1,1 m de ancho)
    const vHalf = THREE.MathUtils.degToRad(FOV / 2);
    const hHalf = Math.atan(Math.tan(vHalf) * this.camera.aspect);
    const dist = Math.max(1.02 / Math.tan(vHalf), 0.6 / Math.tan(hHalf)) + 0.15;
    this.controls.minDistance = dist * 0.7;
    this.controls.maxDistance = Math.min(dist * 1.25, 6.5);
    const dir = this.camera.position.clone().sub(TARGET).normalize();
    this.camera.position.copy(TARGET).addScaledVector(dir, dist);
    this.camera.updateProjectionMatrix();
    if (!this._running) this.renderer.render(this.scene, this.camera);
  }

  _tick() {
    this.timer.update();
    const dt = Math.min(this.timer.getDelta(), 0.1);
    this.mannequin.update(dt);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}
