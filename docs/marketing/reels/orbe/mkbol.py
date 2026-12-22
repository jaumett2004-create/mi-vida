s=open('dedo.js').read().replace('amp2.json','amp4.json').replace('hoy2.png','agenda.png')
top=s[:s.index('const Pr=orb(')]
pan=s[s.index('// panel de puntos'):s.index('// teclas')].replace("F5={","F5={S:'4649494931',M:'7F020C027F',1:'00427F4000',3:'2141454B31',5:'2745454539',")
gl=[l for l in s.split('\n') if l.startswith('const gl=')][0]
coins=s[s.index('// monedas'):s.index('function rain')]
phone=s[s.index('// móvil'):s.index('const comp=')]
comp=[l for l in s.split('\n') if l.startswith('const comp=')][0]
open('boleto.js','w').write('\n'.join([top,open('bol_a.js').read(),pan,gl,"await Promise.all(['700','500'].map(w=>document.fonts.load(w+' 40px U')));",coins,open('bol_b.js').read(),phone,comp,open('bol_c.js').read()]))
open('boleto.html','w').write(open('dedo.html').read().replace('dedo.js','boleto.js'))
