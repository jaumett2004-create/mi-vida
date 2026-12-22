import re
o=open('orb.js').read();s=open('dedo.js').read().replace('amp2.json','amp5.json')
top=s[:s.index('const Pr=orb(')]
bar=o[o.index('function barbell()'):o.index('// cosas pequeñas')]
phone=s[s.index('// móvil'):s.index('const comp=')]
comp=[l for l in s.split('\n') if l.startswith('const comp=')][0]
a="const Pr=orb(['#4a55ff','#ff8a3c','#28c4ff','#c65cff']);const vis=(o,v)=>{o.g.visible=o.rf.visible=v;if(!v)o.li.intensity=0};\nawait Promise.all(['700','500'].map(w=>document.fonts.load(w+' 40px U')));"
open('casa.js','w').write('\n'.join([top,a,bar,open('cas_b.js').read(),phone,comp,open('cas_c.js').read()]))
open('casa.html','w').write(open('dedo.html').read().replace('dedo.js','casa.js'))
