s=open('dedo.js').read();c=open('casa2.js').read()
top=s[:s.index('const Pr=orb(')];a=c[c.index('const Pr=orb('):c.index('const load=')]
phone=s[s.index('// móvil'):s.index('const comp=')];comp=[l for l in s.split('\n') if l.startswith('const comp=')][0]
mugc=[l for l in s.split('\n') if l.startswith('const mug=')][0]
coi=s[s.index('// monedas'):s.index('// doses')]
import sys
for n in sys.argv[1:] or('cubo','conserje','nave','tomate','abmovil','abcabeza','abracha','abalarma','abtareas','abexamen','abenero'):
  try:e=open(f'v_{n}.js').read()
  except FileNotFoundError:continue
  open(n+'.js','w').write('\n'.join([top.replace('amp2.json',f'amp_{n}.json'),a,mugc,phone,comp,open('util.js').read(),*([] if n=='cubo' else [coi,open('props.js').read()]+([open('ab.js').read(),open('ab2.js').read()] if n[:2]=='ab' else [])),e,'window.ready=1;']))
  open(n+'.html','w').write(open('cri.html').read().replace('src=cri.js',f'src={n}.js'))

# panel: no se usa en cubo
