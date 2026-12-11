# Cambia la voz de un vídeo de la fase 3 por una nueva toma del MISMO guion y recoloca todo en su sitio.
#   python3 rehacer_voz.py nombre viejas.json nuevas.json nueva.mp3 DURACION_VIEJA
# - viejas.json / nuevas.json: palabras con tiempos (lo que devuelve ElevenLabs: [{text,start,end}]).
# - Empareja palabra a palabra: un instante de la voz vieja pasa a la voz nueva (interpolando entre palabras).
# - Busca los silencios de la voz nueva (ffmpeg silencedetect) y los recorta (CUTS nuevos).
# - Reescribe en nombre.html: CUTS, cada m(x) y cada data-t; y en nombre.events los tiempos.
# - Deja la voz nueva en nombre_raw.mp3 y nombre_voz.wav. Imprime la duración nueva del vídeo.
import json, re, subprocess, sys, bisect, shutil

n, fo, fn, mp3, dur_old = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], float(sys.argv[5])
MIN_SIL, KEEP = 0.45, 0.3           # silencios de más de 0,45 s se dejan en 0,3 s

def words(f):
    return [w for w in json.load(open(f)) if not w['text'].startswith('[')]
norm = lambda s: re.sub(r'[^\wáéíóúñü]', '', s.lower())
wo, wn = words(fo), words(fn)
assert [norm(w['text']) for w in wo] == [norm(w['text']) for w in wn], 'el texto no coincide'

# puntos de anclaje viejo → nuevo
P = [(0.0, 0.0)]
for a, b in zip(wo, wn):
    P += [(a['start'], b['start']), (a['end'], b['end'])]
P = sorted(set(P))
xs = [p[0] for p in P]
def R(r):
    i = bisect.bisect_right(xs, r) - 1
    if i >= len(P) - 1:
        return P[-1][1] + (r - P[-1][0])
    (x0, y0), (x1, y1) = P[i], P[i + 1]
    return y0 if x1 == x0 else y0 + (y1 - y0) * (r - x0) / (x1 - x0)

html = open(n + '.html').read()
# S y CUTS viejos
mv = re.search(r'S:\s*([\d.]+),\s*CUTS:\s*(\[[^;]*?\]\s*)\}', html) or re.search(r'const S = ([\d.]+), CUTS = (\[.*?\]);', html)
S = float(mv.group(1)); CUTS_OLD = json.loads(mv.group(2))
def m(r, C):
    x = r
    for a, b in C:
        if r >= b: x -= b - a
        elif r > a: x -= r - a
    return x / S
def m_inv(v, C):            # tiempo de vídeo → tiempo de voz (el primero que da ese tiempo)
    lo, hi = 0.0, 200.0
    for _ in range(60):
        mid = (lo + hi) / 2
        if m(mid, C) < v: lo = mid
        else: hi = mid
    return hi

# silencios de la voz nueva
log = subprocess.run(['ffmpeg', '-i', mp3, '-af', f'silencedetect=noise=-38dB:d={MIN_SIL}', '-f', 'null', '-'], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
first = wn[0]['start']; last = wn[-1]['end']
CUTS = []
for a, b in zip(st, en):
    if a < first or b > last + 0.05:   # no tocar el principio ni el final
        continue
    pad = KEEP / 2
    CUTS.append([round(a + pad, 3), round(b - pad, 3)])
CUTS = [c for c in CUTS if c[1] - c[0] > 0.05]
if n == 'reto':   # el «ya llevas quince segundos» tiene que sonar en el segundo ~15,2 real
    q_old = next(w for w in wo if norm(w['text']) == 'quince')['start']
    target = m(q_old, CUTS_OLD)
    q_new = next(w for w in wn if norm(w['text']) == 'quince')['start']
    # si «quince» cae demasiado pronto, quita cortes de antes (los más pequeños primero)
    while m(q_new, CUTS) < target - 0.1 and any(c[1] < q_new for c in CUTS):
        c = min((c for c in CUTS if c[1] < q_new), key=lambda c: c[1] - c[0]); CUTS.remove(c)
    # y si cae tarde, alarga los cortes de antes de «quince» poco a poco
    for _ in range(300):
        if m(q_new, CUTS) <= target + 0.03: break
        grew = False
        for c in CUTS:
            if c[1] < q_new:
                w_after = min([w['start'] for w in wn if w['start'] >= c[1]] or [c[1]])
                if c[1] + 0.01 < w_after - 0.06:
                    c[1] = round(c[1] + 0.01, 3); grew = True
        if not grew: break
    print('quince en el vídeo:', round(m(q_new, CUTS), 2), '(antes', round(target, 2), ')')

def fmt(x): return f'{x:.2f}'.rstrip('0').rstrip('.') if x != int(x) else str(int(x))
# 1) CUTS
cuts_txt = json.dumps(CUTS).replace(' ', ' ')
html = html.replace(mv.group(2).strip(), cuts_txt, 1)
# 2) m(x) → m(R(x))
html = re.sub(r'\bm\(([\d.]+)\)', lambda g: f'm({fmt(R(float(g.group(1))))})', html)
# 3) data-t="a,b,top,fs" (tiempos de voz original)
def dt(g):
    a, b, rest = g.group(1), g.group(2), g.group(3)
    a2 = '0' if float(a) == 0 else fmt(R(float(a)))
    return f'data-t="{a2},{fmt(R(float(b)))},{rest}"'
html = re.sub(r'data-t="([\d.]+),([\d.]+),([^"]+)"', dt, html)
open(n + '.html', 'w').write(html)

# 4) eventos de sonido (en tiempo de vídeo)
vmap = lambda v: m(R(m_inv(v, CUTS_OLD)), CUTS) if v > 0 else 0.0
ev = open(n + '.events').read().strip().split(';')
out = []
for e in ev:
    p = e.split(',')
    p[1] = f'{vmap(float(p[1])):.2f}'
    out.append(','.join(p))
open(n + '.events', 'w').write(';'.join(out))

# 5) voz
shutil.copy(mp3, n + '_raw.mp3')
subprocess.check_call(['python3', 'voz.py', n + '_raw.mp3', n + '_voz.wav', str(S), ','.join(f'{a}-{b}' for a, b in CUTS)])
dur_new = vmap(dur_old)
print('CUTS', CUTS)
print('DURACION', f'{dur_new:.1f}')
