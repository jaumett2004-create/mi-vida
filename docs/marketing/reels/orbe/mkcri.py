s=open('casa2.js').read();top=s[:s.index('const load=')];phone=s[s.index('// móvil con'):s.index('const SUB=')]
open('cri.js','w').write('\n'.join([top,open('cri.js.part').read(),phone,open('cri_c.js').read()]))
