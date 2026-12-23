// El orbe de Hoy: una bola de cristal con energía dentro, la misma de los vídeos, dibujada en
// directo con WebGL (sin librerías). Si el aparato no puede, se queda el orbe de CSS (.hx-orb).
//  · colores y fuerza → la nota del día     · luces que giran → tus hábitos hechos
//  · sigue al dedo                          · al subir la nota, suelta una onda
import { RM } from '../motion.js';

/** Los tres colores del orbe según la nota del día. */
export const orbTone = (n) => (n >= 80 ? ['#7b6bff', '#ff8a3d', '#5fe1ff'] : n >= 60 ? ['#5aa8ff', '#ff5fd0', '#ffd23a'] : ['#4a3fd6', '#ff6b3d', '#ff5fd0']);

const REACH = 1.42; // el lienzo es 1,42 veces el orbe: ahí caben el resplandor y las luces
const MAX = 12;

const VS = 'attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}';
const FS = `precision highp float;
uniform float w,t,e,born,wave,paper;uniform vec2 tilt;uniform vec3 a,b,c;uniform vec4 sp[${MAX}];uniform vec3 sc[${MAX}];
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.58+ns(p*2.03+3.1)*.28+ns(p*4.1+7.)*.14;}
vec4 silk(vec3 p,float T){
 for(int i=0;i<4;i++){float n=float(i);p+=.62*sin(p.yzx*(1.25+n*.38)+vec3(T,T*.83+1.7,T*.71+3.9)+n*1.9);}
 float g=.5+.5*sin(p.x*2.1+p.y*1.3);
 return vec4(.5+.5*sin(p.x*1.1+p.z*.9),.5+.5*sin(p.y*1.2-p.x*.7+2.),g,1.-abs(2.*fract(p.z*.42+p.y*.21)-1.));
}
void main(){
 vec2 u=(gl_FragCoord.xy/w*2.-1.)*${REACH};
 float R=max(.001,born*(.985+.012*sin(t*1.1))),l=length(u),d=l/R,px=${REACH}*2./w/R;
 vec3 col=vec3(0.);float al=0.;
 float ring=wave<1.?exp(-pow((l-wave*1.5)*8.,2.))*(1.-wave)*(1.-wave):0.;
 // resplandor: redondo, con llamas suaves, y se apaga antes del borde del lienzo
 if(d>1.-px*2.){
  vec3 dir=vec3(u/max(l,.001),0.);
  float fl=fb(dir*1.7+vec3(0.,0.,t*.22-d*1.4));
  float fall=pow(clamp((${REACH}-.02-l)/(${REACH}-.02-R),0.,1.),2.4);
  float g=fall*(.5+.4*e)*(.55+.9*fl);
  col=mix(b,mix(c,a,.35),smoothstep(.2,.8,ns(dir*.9+vec3(t*.13))));
  al=clamp(g*mix(1.,.8,paper)+ring*.8*smoothstep(${REACH}-.02,1.2,l),0.,1.);
  col=mix(col,vec3(1.),clamp(ring*.5,0.,.6)*(1.-paper));
 }
 // la bola
 if(d<1.){
  float z=sqrt(1.-d*d);vec3 N=vec3(u/R,z),v=vec3(0.,0.,1.);
  float ya=t*.16+tilt.x*.9,pi=tilt.y*.9,cy=cos(ya),sy=sin(ya),cp=cos(pi),s2=sin(pi);
  vec3 O=N;O.yz=mat2(cp,-s2,s2,cp)*O.yz;O.xz=mat2(cy,-sy,sy,cy)*O.xz;
  // seda de luz: dos capas de tela que se pliegan, una cerca y otra al fondo, vistas a través del cristal
  float T=t*(.32+.4*e);
  vec4 f1=silk(O*1.25-v*.3,T),f2=silk(O.zxy*.9+v*.6+4.,T*.8+9.);
  vec3 hue1=mix(mix(a,b,smoothstep(.25,.75,f1.x)),c,smoothstep(.55,.95,f1.y));
  vec3 hue2=mix(mix(b,a,smoothstep(.3,.8,f2.x)),c,smoothstep(.6,1.,f2.y));
  vec3 k=a*.10+hue2*hue2*(.18+.62*f2.z);
  k+=hue1*(.10+1.15*f1.z*f1.z);
  k+=mix(hue1,vec3(1.),.62)*pow(f1.w,5.)*(.5+.75*e); // hilos de luz en los pliegues
  k*=.42+.82*pow(z,.6);
  k*=.88+.34*e;
  float mid=smoothstep(.72,.2,length(u*vec2(.85,1.3))); // detrás de la nota, nunca demasiado claro
  k*=1.-.3*mid;k*=mix(1.,min(1.,.36/max(dot(k,vec3(.3,.59,.11)),.01)),mid);
  // cristal: brillo que sigue al dedo, luz que rebota abajo y borde
  vec3 L=normalize(vec3(-.52+tilt.x*.8,.62-tilt.y*.8,.72));
  float s=max(dot(reflect(-L,N),v),0.);
  k+=vec3(1.,.97,.94)*(pow(s,70.)*.95+pow(s,9.)*.24*(1.-.7*mid));
  float f=1.-z;
  k+=mix(c,b,.5+.5*N.x)*pow(max(dot(N,-L),0.),2.)*pow(f,.8)*1.1;
  k+=mix(mix(a,c,.5+.5*N.y),vec3(1.),.4)*pow(f,3.2)*.95;
  k+=ring*(c*.6+.4)*1.2;
  float lum=max(k.r,max(k.g,k.b));k*=1./max(1.,.55+.45*lum);k=min(k,1.); // no quema los colores
  float m=smoothstep(1.,1.-px*1.6,d);
  col=mix(col*al,k,m);al=mix(al,1.,m);col/=max(al,.001);
 }
 // una luz por cada hábito hecho; pasan por delante y por detrás
 vec3 pm=col*al;
 for(int i=0;i<${MAX};i++){
  if(sp[i].w<=0.)continue;
  float hid=sp[i].z<0.?smoothstep(1.-px*2.,1.,d):1.;
  float q=length(u-sp[i].xy),r=.040*(1.+.35*sp[i].z)*sp[i].w;
  float co=smoothstep(r,r*.55,q)*hid,ha=exp(-q*q/(r*r*7.))*.75*hid*sp[i].w;
  pm=mix(pm,sc[i],ha*mix(.8,.6,paper));al=mix(al,1.,ha*mix(.55,.6,paper));
  pm=mix(pm,mix(sc[i],vec3(1.),.8),co);al=max(al,co);
 }
 pm+=(h(vec3(gl_FragCoord.xy,3.))-.5)/160.*al; // grano mínimo: sin escalones de color
 gl_FragColor=vec4(clamp(pm,0.,al),al);
}`;

const rgb = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16) / 255);
const lerp = (x, y, k) => x + (y - x) * k;

/** Pone el orbe vivo en `btn`. Devuelve { set({ score, colors, sparks }) }; sin WebGL no hace nada. */
export function mountOrb(btn) {
  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  let gl = null;
  let U = null;
  const start = () => {
    gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
    if (!gl) return false;
    const sh = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return false;
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(p, 'q');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    U = Object.fromEntries(['w', 't', 'e', 'born', 'wave', 'paper', 'tilt', 'a', 'b', 'c', 'sp', 'sc'].map((n) => [n, gl.getUniformLocation(p, n)]));
    return true;
  };
  try {
    if (!start()) return { set() {}, pulse() {} };
  } catch {
    return { set() {}, pulse() {} };
  }
  btn.prepend(cv);
  btn.classList.add('gl');

  let goal = null; // lo que pide la pantalla
  const cur = { e: 0, c: null, tx: 0, ty: 0 }; // lo que se ve (se acerca poco a poco)
  const lights = Array.from({ length: MAX }, () => ({ s: 0, c: [1, 1, 1] }));
  let tx = 0;
  let ty = 0;
  let born = RM ? 1 : 0;
  let wave = 1;
  let time = 20 + Math.random() * 60;
  let last = 0;
  let raf = 0;
  let seen = true;
  let q = 1.6; // nitidez: baja sola si el aparato va justo
  let slow = 0;
  let twin = null; // otro lienzo donde se repite el orbe (la hoja de la nota)
  const spB = new Float32Array(MAX * 4);
  const scB = new Float32Array(MAX * 3);

  function draw(dt) {
    const size = Math.round(btn.clientWidth * REACH * Math.min(devicePixelRatio || 1, q));
    if (!size) return;
    if (cv.width !== size) cv.width = cv.height = size;
    gl.viewport(0, 0, size, size);
    const k = RM ? 1 : 1 - Math.exp(-dt * 3.2);
    cur.e = lerp(cur.e, goal.e, k);
    cur.c = cur.c ? cur.c.map((v, i) => v.map((n, j) => lerp(n, goal.c[i][j], k))) : goal.c;
    const kt = RM ? 1 : 1 - Math.exp(-dt * 7);
    cur.tx = lerp(cur.tx, tx, kt);
    cur.ty = lerp(cur.ty, ty, kt);
    if (born < 1) born = Math.min(1, born + dt / 1.1);
    if (wave < 1) wave = Math.min(1, wave + dt / 1.15);
    time += dt;
    // cada luz tiene su órbita inclinada
    lights.forEach((l, i) => {
      l.s = lerp(l.s, i < goal.s.length ? 1 : 0, k);
      if (goal.s[i]) l.c = goal.s[i];
      const an = time * (0.34 + (i % 4) * 0.05) * (i % 2 ? -1 : 1) + i * 2.4;
      const inc = 0.35 + (i % 5) * 0.16;
      const turn = i * 1.13 + cur.tx * 0.5;
      const rad = (1.16 + (i % 3) * 0.045) * (0.6 + 0.4 * l.s);
      const x = Math.cos(an) * rad;
      const y = Math.sin(an) * rad * Math.sin(inc);
      spB.set([x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn), Math.sin(an) * Math.cos(inc), l.s < 0.02 ? 0 : l.s * Math.min(1, born * born)], i * 4);
      scB.set(l.c, i * 3);
    });
    const o = 1 - Math.pow(1 - born, 3); // nace creciendo y se pasa un pelín
    gl.uniform1f(U.w, size);
    gl.uniform1f(U.t, time);
    gl.uniform1f(U.e, cur.e);
    gl.uniform1f(U.born, o * (1 + 0.09 * Math.sin(o * Math.PI)));
    gl.uniform1f(U.wave, wave);
    gl.uniform1f(U.paper, document.documentElement.dataset.m === 'papel' ? 1 : 0);
    gl.uniform2f(U.tilt, cur.tx, cur.ty);
    ['a', 'b', 'c'].forEach((n, i) => gl.uniform3fv(U[n], cur.c[i]));
    gl.uniform4fv(U.sp, spB);
    gl.uniform3fv(U.sc, scB);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (twin && !twin.isConnected) twin = null;
    if (twin) {
      if (twin.width !== size) twin.width = twin.height = size;
      const x = twin.getContext('2d');
      x.clearRect(0, 0, size, size);
      x.drawImage(cv, 0, 0);
    }
  }
  const busy = () => born < 1 || wave < 1 || Math.abs(cur.tx - tx) + Math.abs(cur.ty - ty) > 0.02;
  const live = () => goal && seen && !document.hidden && gl && !gl.isContextLost();
  function loop(now) {
    raf = 0;
    if (!live()) return void (last = 0);
    const gap = now - last;
    // en reposo, 30 imágenes por segundo (gasta menos batería); al tocarlo, todas
    if (last && gap < 30 && !busy()) return void (raf = requestAnimationFrame(loop));
    if (last && gap > 60 && gap < 500) {
      if (++slow > 12 && q > 0.8) {
        q = Math.max(0.8, q - 0.4);
        slow = 0;
      }
    } else slow = Math.max(0, slow - 1);
    draw(last ? Math.min(gap / 1000, 0.1) : 0.016);
    last = now;
    raf = requestAnimationFrame(loop);
  }
  const wake = () => {
    if (!live()) return;
    if (RM) draw(0);
    else if (!raf) raf = requestAnimationFrame(loop);
  };

  if (window.IntersectionObserver)
    new IntersectionObserver((en) => {
      seen = en.at(-1).isIntersecting;
      wake();
    }).observe(btn);
  document.addEventListener('visibilitychange', wake);
  addEventListener('resize', wake);
  new MutationObserver(wake).observe(document.documentElement, { attributes: true, attributeFilter: ['data-m'] });
  if (!RM) {
    const aim = (ev) => {
      const r = btn.getBoundingClientRect();
      const lim = (n) => Math.max(-1, Math.min(1, n));
      tx = lim((ev.clientX - r.left - r.width / 2) / (r.width / 2));
      ty = lim((ev.clientY - r.top - r.height / 2) / (r.height / 2));
      wake();
    };
    const rest = () => void (tx = ty = 0);
    btn.addEventListener('pointerdown', aim);
    btn.addEventListener('pointermove', aim);
    for (const n of ['pointerleave', 'pointercancel']) btn.addEventListener(n, rest);
    btn.addEventListener('pointerup', (ev) => ev.pointerType !== 'mouse' && rest());
  }
  // si el móvil le quita la tarjeta gráfica (pasa al cambiar de app), vuelve el de CSS hasta recuperarla
  cv.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
    btn.classList.remove('gl');
  });
  cv.addEventListener('webglcontextrestored', () => {
    if (start()) {
      btn.classList.add('gl');
      last = 0;
      wake();
    }
  });

  return {
    /** Repite el orbe, en directo, en otro lienzo. Devuelve false si ahora mismo no se puede. */
    mirror(canvas) {
      if (!goal || !gl || gl.isContextLost()) return false;
      twin = canvas;
      draw(0);
      wake();
      return true;
    },
    pulse() {
      if (RM) return;
      wave = 0;
      wake();
    },
    set({ score, colors, sparks }) {
      const up = goal && score > goal.n;
      goal = { n: score, e: score / 100, c: colors.map(rgb), s: sparks.slice(0, MAX).map(rgb) };
      if (up) this.pulse();
      wake();
    },
  };
}
