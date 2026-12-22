s=open('boleto.js').read().replace('amp4.json','amp6.json').replace('agenda.png','hoy2.png')
top="import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';\n"+s[:s.index('const Pr=orb(')]
pan=s[s.index('// panel de puntos'):s.index('const gl=')].replace("F5={","F5={8:'3649494936',9:'064949291E',7:'0171090503',")
phone=s[s.index('// móvil'):s.index('const comp=')]
comp=[l for l in s.split('\n') if l.startswith('const comp=')][0]
f="await Promise.all(['700','500'].map(w=>document.fonts.load(w+' 40px U')));"
open('montana.js','w').write('\n'.join([top,f,open('mon_b.js').read(),pan,phone,comp,open('mon_c.js').read()]))
open('montana.html','w').write(open('dedo.html').read().replace('dedo.js','montana.js'))
