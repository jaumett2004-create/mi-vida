s=open('dedo.js').read().replace('amp2.json','amp8.json');c=open('casa2.js').read()
top=s[:s.index('const Pr=orb(')];a=c[c.index('const Pr=orb('):c.index('const load=')]
phone=s[s.index('// móvil'):s.index('const comp=')];comp=[l for l in s.split('\n') if l.startswith('const comp=')][0]
open('cri.js','w').write('\n'.join([top,a,open('cri_b.js').read(),phone,comp,open('cri_c.js').read()]))
