# Sonido original para el reel (sin música con derechos): golpes, pops, tictac de tragaperras, caída y bucle.
import numpy as np, wave, sys
SR = 44100; DUR = float(sys.argv[1]); OUT = sys.argv[2]; EV = sys.argv[3]
L = np.zeros(int(SR * DUR) + SR)
rng = np.random.default_rng(7)
def add(t, x, g=1.0):
    i = int(t * SR); L[i:i + len(x)] += g * x[: len(L) - i]
def env(n, a=0.002, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)
def sine(f0, f1, dur, d=0.15, a=0.002):
    n = int(dur * SR); f = np.linspace(f0, f1, n); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env(n, a, d)
def noise(dur, d=0.1, hp=0):
    n = int(dur * SR); x = rng.standard_normal(n)
    if hp: x = np.diff(np.concatenate([[0], x]))  # agudos
    return x * env(n, 0.001, d)
def mix(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[: len(x)] += x
    return o
def kick(): return sine(150, 45, 0.35, 0.12) * 1.2
def boom(): return mix(sine(90, 30, 1.2, 0.45) * 1.3, noise(0.4, 0.08) * 0.25)
def tick(): return noise(0.02, 0.004, hp=1) * 0.35
def pop(p=1.0): return sine(900 * p, 300 * p, 0.12, 0.05) * 0.6
def ding(p=1.0): return mix(sine(1320 * p, 1320 * p, 0.6, 0.18), 0.5 * sine(1980 * p, 1980 * p, 0.5, 0.12)) * 0.22
def whoosh(dur=0.35):
    n = int(dur * SR); x = rng.standard_normal(n); t = np.linspace(0, 1, n)
    k = np.sin(np.pi * t) ** 2; y = np.convolve(x, np.ones(12) / 12, 'same')
    return y * k * 0.5
def drop():  # caída tipo «cinta que se para»
    return sine(420, 50, 0.55, 0.4, 0.005) * 0.7
def glitch():
    out = np.zeros(int(0.5 * SR))
    for i in range(8):
        s = int(rng.uniform(0, 0.45) * SR); n = int(rng.uniform(0.01, 0.04) * SR)
        out[s:s + n] += np.sign(rng.standard_normal(n)) * 0.25
    return out
def shatter(): return mix(noise(0.6, 0.18, hp=1) * 0.6, sine(2400, 900, 0.3, 0.1) * 0.15)
def swell():
    n = int(0.6 * SR); t = np.linspace(0, 1, n)
    return (np.sin(2 * np.pi * 523 * np.arange(n) / SR) + 0.6 * np.sin(2 * np.pi * 784 * np.arange(n) / SR)) * t ** 2 * 0.15
for line in EV.split(';'):
    if not line.strip(): continue
    name, t, *a = line.split(','); t = float(t); p = float(a[0]) if a else 1.0
    add(t, {'kick': lambda: kick(), 'boom': boom, 'tick': tick, 'pop': lambda: pop(p), 'ding': lambda: ding(p), 'whoosh': lambda: whoosh(p if a else 0.35),
            'drop': drop, 'glitch': glitch, 'shatter': shatter, 'swell': swell}[name]())
x = L[: int(SR * DUR)]
# cola del final suave para que el bucle no dé un salto
fade = int(0.05 * SR); x[-fade:] *= np.linspace(1, 0, fade)
x = np.tanh(1.3 * x) / np.tanh(1.3) * 0.85
pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
st = np.stack([pcm, pcm], 1)
with wave.open(OUT, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
print('ok', OUT)
