# Recorta silencios de una voz y la acelera.  python3 voz.py entrada.mp3 salida.wav VELOCIDAD "a-b,c-d"
# Los cortes van en segundos de la voz original. En el HTML se usa la misma función map() para sincronizar.
import subprocess, sys
src, out, S, cuts = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4] if len(sys.argv) > 4 else ''
cuts = [tuple(map(float, c.split('-'))) for c in cuts.split(',') if c]
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]))
keep, t = [], 0.0
for a, b in sorted(cuts):
    keep.append((t, a)); t = b
keep.append((t, dur))
parts = ''.join(f'[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS[p{i}];' for i, (a, b) in enumerate(keep))
f = parts + ''.join(f'[p{i}]' for i in range(len(keep))) + f'concat=n={len(keep)}:v=0:a=1,atempo={S},acompressor=threshold=-20dB:ratio=3:attack=5:release=80,volume=2[o]'
subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-filter_complex', f, '-map', '[o]', '-ar', '44100', out])
print('ok', out)
