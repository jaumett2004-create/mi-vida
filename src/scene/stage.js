// El "escenario": renderizador, cámara fija, luces, efectos de imagen y bucle de dibujo.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { buildRoom } from './room.js';
import { Mannequin } from './mannequin.js';
import { Wardrobe } from './wardrobe.js';
import { kelvinToColor } from './textures.js';
import { average } from '../state/stats.js';

const TARGET = new THREE.Vector3(0.05, 0.95, 0); // centro del encuadre
const CAM_DIR = new THREE.Vector3(0.16, 0.03, 1).normalize(); // un poco desde la derecha
const FOV = 42;
const FPS = 30;
// Encuadres: 'yo' deja hueco abajo para los stats; 'aspecto' acerca la cámara
const FRAMING = {
  yo: { half: 1.35, lift: 0.075 },
  aspecto: { half: 1.06, lift: 0.0 },
}; // suficiente para una respiración suave y ahorra batería

/** Viñeta (bordes algo más oscuros) y grano de película muy sutil. */
const FinishShader = {
  uniforms: { tDiffuse: { value: null }, time: { value: 0 } },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float time;
    varying vec2 vUv;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + time) * 43758.5453); }
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      vec2 d = vUv - 0.5;
      float vig = smoothstep(0.95, 0.25, length(d * vec2(1.0, 1.15)));
      c.rgb *= mix(0.55, 1.0, vig);
      c.rgb += (hash(vUv * 1000.0) - 0.5) * 0.025;
      gl_FragColor = c;
    }`,
};

export class Stage {
  constructor(container, { quality = 'auto' } = {}) {
    this.container = container;
    this.quality = quality;

    // --- Renderizador ---
    const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    this.maxPixelRatio = Math.min(window.devicePixelRatio || 1, 2); // máximo 2
    renderer.setPixelRatio(this.maxPixelRatio);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    // PCF (Percentage-Closer Filtering) con radio = sombras de borde suave.
    // En three.js r187 el antiguo PCFSoftShadowMap se fusionó con PCFShadowMap.
    renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(renderer.domElement);
    this.renderer = renderer;

    // --- Escena: la habitación ---
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0c0907');
    this.scene = scene;
    this.room = buildRoom(scene);

    // --- Luces (solo una proyecta sombras) ---
    const warm = kelvinToColor(2700);
    // Foco de techo delante a la izquierda: luz principal y la que da sombra
    const key = new THREE.SpotLight(kelvinToColor(3100), 17, 0, 0.55, 1, 2);
    key.position.set(-1.1, 2.68, 2.1);
    key.target.position.set(0.05, 0.85, -0.2);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 0.8;
    key.shadow.camera.far = 7;
    key.shadow.bias = -0.0003;
    key.shadow.normalBias = 0.015;
    key.shadow.radius = 5;
    scene.add(key, key.target);
    this.keyLight = key;
    const fill = new THREE.HemisphereLight(kelvinToColor(3400), new THREE.Color('#1e150e'), 0.24);
    scene.add(fill);

    // --- Reflejos: "fotografiamos" la habitación una vez y la usamos como reflejo ---
    const pmrem = new THREE.PMREMGenerator(renderer);
    renderer.shadowMap.needsUpdate = true;
    scene.environment = pmrem.fromScene(scene, 0.02, 0.05, 40, {
      size: 256,
      position: new THREE.Vector3(0, 1.1, 0.6),
    }).texture;
    scene.environmentIntensity = 1.0;
    pmrem.dispose();

    // --- El maniquí (se añade después, para que no salga en su propio reflejo) ---
    this.mannequin = new Mannequin({ wood: 'haya' });
    scene.add(this.mannequin.root);
    this.wardrobe = new Wardrobe(this.mannequin);
    this.progress = { now: 0, target: 0 };

    // --- Cámara fija ---
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 40);
    this.camBase = new THREE.Vector3();
    this.framing = 'yo';

    // --- Efectos de imagen (post-procesado) ---
    const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    const composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, this.camera));
    // GTAO (Ground Truth Ambient Occlusion): sombra suave en rincones y uniones
    this.gtao = new GTAOPass(scene, this.camera, 1, 1);
    this.gtao.blendIntensity = 0.85;
    this.gtao.updateGtaoMaterial({ radius: 0.3, distanceFallOff: 1, thickness: 1, scale: 1, samples: 12 });
    this.gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 8 });
    composer.addPass(this.gtao);
    // Bloom: el halo de las luces (aplique, ventanas de la ciudad, luna)
    this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.38, 0.55, 0.86);
    composer.addPass(this.bloom);
    composer.addPass(new OutputPass()); // tone mapping ACES + color sRGB
    this.finish = new ShaderPass(FinishShader);
    composer.addPass(this.finish);
    this.composer = composer;

    // --- Tamaño, rendimiento y pausa ---
    this.timer = new THREE.Timer();
    this.elapsed = 0;
    this._acc = 0;
    this._perf = { frames: 0, time: 0, level: 0 };
    this._visible = true;
    this._running = false;
    this._resize = this._resize.bind(this);
    this._tick = this._tick.bind(this);
    new ResizeObserver(this._resize).observe(container);
    this._resize();

    document.addEventListener('visibilitychange', () => this._updateRunning());
    new IntersectionObserver((entries) => {
      this._visible = entries[0].isIntersecting;
      this._updateRunning();
    }).observe(container);
    this._updateRunning();
  }

  /**
   * Aplica los stats (0-100) al maniquí y a la habitación.
   * @param {object} values  { fisico, mente, intelecto, disciplina, social, finanzas }
   * @param {boolean} instant  sin animación (al abrir la app)
   */
  setStats(values, instant = false) {
    const media = average(values);
    this.mannequin.setStats({ ...values, media });
    this.progress.target = Math.min(1, Math.max(0, (media - 30) / 55));
    if (instant) {
      this.mannequin._snap();
      this.progress.now = this.progress.target;
      this._updateProgress(100);
    }
    if (!this._running) this._render();
  }

  celebrate(kind) {
    this.mannequin.celebrate(kind);
  }

  _updateProgress(dt) {
    const P = this.progress;
    P.now += (P.target - P.now) * (1 - Math.exp(-dt * 1.2));
    this.room.setProgress(P.now);
    // cuando vas bien, la casa está mejor iluminada
    this.keyLight.intensity = THREE.MathUtils.lerp(12, 19, P.now);
    this.room.sconceLight.intensity = THREE.MathUtils.lerp(0.8, 1.3, P.now);
  }

  setFraming(name) {
    if (this.framing === name) return;
    this.framing = name;
    this._resize();
  }

  /** Ropa, pelo y barba: { outfit, hair, beard, hairColor }. */
  setAppearance(ap) {
    this.appearance = ap;
    this.wardrobe.apply(ap);
    if (!this._running) this._render();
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
    if (run) this.timer.reset();
    this.renderer.setAnimationLoop(run ? this._tick : null);
  }

  _resize() {
    const w = this.container.clientWidth || 1;
    const h = this.container.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(this.renderer.getPixelRatio());
    this.composer.setSize(w, h);
    this.camera.aspect = w / h;
    // Distancia para que quepa el cuerpo entero (≈ 2 m de alto y 1,2 m de ancho)
    const vHalf = THREE.MathUtils.degToRad(FOV / 2);
    const hHalf = Math.atan(Math.tan(vHalf) * this.camera.aspect);
    const phone = this.container.closest('#slot-hoy') && innerWidth <= 560;
    const F = phone ? { half: 1.1, lift: 0.02 } : FRAMING[this.framing] ?? FRAMING.yo;
    const dist = Math.max(F.half / Math.tan(vHalf), 0.75 / Math.tan(hHalf)) + 0.2;
    // desplaza la imagen hacia arriba para dejar sitio a los paneles de abajo
    this.camera.setViewOffset(w, h, 0, Math.round(h * F.lift), w, h);
    this.camBase.copy(TARGET).addScaledVector(CAM_DIR, dist);
    this.camera.position.copy(this.camBase);
    this.camera.lookAt(TARGET);
    this.camera.updateProjectionMatrix();
    if (!this._running) this._render();
  }

  _render() {
    this.finish.uniforms.time.value = this.elapsed % 10;
    this.composer.render();
  }

  /** Si el dispositivo va justo, bajamos la calidad paso a paso. */
  _adapt(frameMs) {
    if (this.quality !== 'auto') return;
    const P = this._perf;
    P.frames++;
    P.time += frameMs;
    if (P.frames < 45) return;
    const avg = P.time / P.frames;
    P.frames = 0;
    P.time = 0;
    if (avg < 40 || P.level >= 3) return;
    P.level++;
    if (P.level === 1) this.gtao.enabled = false;
    else this.renderer.setPixelRatio(P.level === 2 ? Math.min(1.5, this.maxPixelRatio) : 1);
    this._resize();
  }

  _tick() {
    this.timer.update();
    const dt = Math.min(this.timer.getDelta(), 0.1);
    this._acc += dt;
    if (this._acc < 1 / FPS - 0.002) return;
    const step = this._acc;
    this._acc = 0;
    this.elapsed += step;
    const t0 = performance.now();

    this.mannequin.update(step);
    this._updateProgress(step);
    // cámara "en mano" casi imperceptible: da vida a la imagen
    const t = this.elapsed;
    this.camera.position.set(
      this.camBase.x + Math.sin(t * 0.21) * 0.012,
      this.camBase.y + Math.sin(t * 0.17 + 1) * 0.008,
      this.camBase.z,
    );
    this.camera.lookAt(TARGET);
    this._render();
    this._adapt(performance.now() - t0);
  }
}
