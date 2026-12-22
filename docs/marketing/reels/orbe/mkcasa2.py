s=open('dedo.js').read().replace('amp2.json','amp7.json').replace("'hoy2.png'","'r_hoy3.png'")
b=open('cas_b.js').read()
top=s[:s.index('const Pr=orb(')]
phone=s[s.index('// móvil'):s.index('const comp=')]
comp=[l for l in s.split('\n') if l.startswith('const comp=')][0]
a="const Pr=orb(['#4a55ff','#ff8a3c','#28c4ff','#c65cff']);const vis=(o,v)=>{o.g.visible=o.rf.visible=v;if(!v)o.li.intensity=0};\nawait Promise.all(['700','500'].map(w=>document.fonts.load(w+' 40px U')));"
lib=b[b.index('const load='):b.index('const RA=')]
dm=b[b.index('// móvil que se abre'):b.index('// pesa y sudor')].replace("'hoy2.png'","'r_hoy0.png'")
open('casa2.js','w').write('\n'.join([top,a,lib,open('ca2_b.js').read(),dm,phone,comp,open('ca2_c.js').read()]))
open('casa2.html','w').write(open('dedo.html').read().replace('dedo.js','casa2.js'))
