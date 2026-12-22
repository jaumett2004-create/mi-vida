import math,random
random.seed(4)
def orb(x,y,r,face='n'):
    e=f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#o)"/><ellipse cx="{x-r*.35}" cy="{y-r*.5}" rx="{r*.3}" ry="{r*.16}" fill="#fff" opacity=".55" transform="rotate(-28 {x-r*.35} {y-r*.5})"/>'
    s=f'stroke="#fff" stroke-width="{r*.13}" stroke-linecap="round" fill="none"'
    a,b=x-r*.3,x+r*.3
    if face=='z':e+=f'<path d="M{a-r*.13} {y}h{r*.26}M{b-r*.13} {y}h{r*.26}" {s}/>'
    elif face=='h':e+=f'<path d="M{a-r*.14} {y+r*.05}q{r*.14} {-r*.24} {r*.28} 0M{b-r*.14} {y+r*.05}q{r*.14} {-r*.24} {r*.28} 0" {s}/>'
    else:e+=f'<path d="M{a} {y-r*.12}v{r*.2}M{b} {y-r*.12}v{r*.2}" {s}/>'
    return e+f'<path d="M{x-r*.16} {y+r*.36}q{r*.16} {r*.14} {r*.32} 0" {s}/>'
C=['#ff7a4d','#ffd24d','#5fd6ff','#ff6fb0','#8f7bff','#5fe0a0']
P=lambda d,f,x='':f'<path d="{d}" fill="{f}" {x}/>'
R=lambda x,y,w,h,f,r=4,x2='':f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" {x2}/>'
Tx=lambda x,y,t,s=20,f='#fff',x2='':f'<text x="{x}" y="{y}" font-size="{s}" fill="{f}" text-anchor="middle" font-weight="700" {x2}>{t}</text>'
A={}
# cubo isométrico
def face(o,u,v,cs):
    s=''
    for i in range(3):
        for j in range(3):
            p=lambda a,b:(o[0]+u[0]*a+v[0]*b,o[1]+u[1]*a+v[1]*b);g=.06
            q=[p(i+g,j+g),p(i+1-g,j+g),p(i+1-g,j+1-g),p(i+g,j+1-g)]
            s+=f'<polygon points="{" ".join(f"{x:.1f},{y:.1f}" for x,y in q)}" fill="{cs[(i*3+j)%len(cs)]}"/>'
    return s
A['cubo']=P('M100 32 160 66 160 134 100 168 40 134 40 66Z','#120828')+face((100,32),(20,11.3),(-20,11.3),['#ffd24d','#ffd24d','#ff7a4d','#ffd24d'])+face((40,66),(20,11.3),(0,22.7),['#5fd6ff','#5fd6ff','#8f7bff','#5fd6ff','#ff6fb0'])+face((100,100),(20,-11.3),(0,22.7),['#ff6fb0','#ff7a4d','#ff6fb0','#ff6fb0'])
A['papel']='<circle cx="146" cy="46" r="30" fill="#ffe9b8"/><circle cx="136" cy="40" r="6" fill="#efcf8d"/><circle cx="154" cy="56" r="8" fill="#efcf8d"/>'+''.join(P(f'M{60+i*4} {164-i*13}l44-10 34 8-44 11z',['#fff','#d9ccff'][i%2]) for i in range(8))+orb(46,150,22)
A['marte']='<circle cx="40" cy="160" r="58" fill="#e2563b"/><circle cx="28" cy="140" r="10" fill="#c23f2a"/><circle cx="62" cy="162" r="7" fill="#c23f2a"/>'+P('M66 58h30a13 13 0 1 1 26 0h8v52H66z','#5fd6ff','transform="rotate(-10 90 80)"')+P('M122 104h12a13 13 0 0 1 26 0h20v46h-58z','#ffd24d','transform="rotate(12 150 125)"')
b='';
for y in range(5):
    for x in range(6-y%2):
        b+=f'<circle cx="{65+x*14+(y%2)*7}" cy="{160-y*13}" r="6.6" fill="{random.choice(C)}"/>'
A['tarro']=R(62,40,76,14,'#ffb27a',5)+P('M58 60h84q10 8 10 22v72q0 18-18 18H66q-18 0-18-18V82q0-14 10-22z','#ffffff','opacity=".16"')+b+'<circle cx="100" cy="76" r="9" fill="#fff" opacity=".85"/><path d="M60 78v60" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>'
A['calendario']=R(44,46,96,112,'#cdbfff',8)+R(50,40,96,112,'#fff',8)+R(50,40,96,28,'#ff6f4d',8)+Tx(98,128,'15',58,'#2a1457')+P('M138 22l40 12-10 44-40-12z','#ffe9b8','transform="rotate(12 158 50)"')+Tx(155,60,'4',28,'#2a1457','transform="rotate(26 155 56)"')+P('M20 116l28 6-6 30-28-6z','#ffe9b8')
A['bol']=P('M32 84h136q-4 62-46 74v10H78v-10Q36 146 32 84z','#5a49d6')+'<ellipse cx="100" cy="84" rx="68" ry="16" fill="#3a2aa0"/><path d="M66 98l14 20-10 18 18 24M80 118l34 8 12-28M114 126l8 26M126 98l22 14" stroke="#ffd24d" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M44 104q4 20 14 32" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".35"/>'
sq=lambda x,y,c:R(x,y,21,21,c,5)
A['sueno']=''.join(sq(28+i*24,150,C[(i*2)%6]) for i in range(6) if i!=3)+sq(76,30,C[3])+sq(100,30,C[3])+sq(100,54,C[3])+sq(100,78,C[3])+orb(46,96,24,'z')+Tx(76,84,'z',20)
A['pasos']=R(18,62,164,70,'#fff',14)+''.join(R(26+i*30.4,70,27,54,'#2a1457',6)+Tx(39.5+i*30.4,108,c,32,'#ffd24d') for i,c in enumerate('10000'))+P('M58 170q10-18 26-8l24 10q10 4 2 10H64q-10 0-6-12z',C[3])+P('M118 162q10-18 26-8l24 10q10 4 2 10h-46q-10 0-6-12z',C[2])
A['domino']=''.join(f'<g transform="rotate({14 if i<4 else 5} {x} 170)">{R(x,170-h,w,h,c,min(6,w/4))}{"".join(f"<circle cx={chr(34)}{x+w/2}{chr(34)} cy={chr(34)}{170-h*k}{chr(34)} r={chr(34)}{w*.13}{chr(34)} fill={chr(34)}#2a1457{chr(34)}/>" for k in(.25,.72))}</g>' for i,(x,h,w,c) in enumerate([(16,12,4,C[1]),(27,20,6,C[1]),(41,32,9,C[0]),(59,52,14,C[0]),(84,88,22,C[3]),(126,142,36,C[4])]))
A['palabra']=''.join(R(12+i*36,76,32,42,[C[0],C[1],C[0],C[2]][i] if i<4 else '#fff',7)+Tx(28+i*36,106,c,24,'#2a1457') for i,c in enumerate('SUEÑ?'))+P('M100 62q-34-6-26-24 12-14 26 16 14-30 26-16 8 18-26 24z',C[3])+orb(100,152,22,'h')
k='';
for i in range(17):
    a=i*2.4;r=9+i*2.6;k+=f'<ellipse cx="{100+math.cos(a)*r*1.05:.0f}" cy="{84+math.sin(a)*r*.42:.0f}" rx="11" ry="8.5" fill="{C[i%6]}"/>'
A['caramelos']='<ellipse cx="100" cy="88" rx="76" ry="28" fill="#fff" opacity=".3"/>'+k+'<ellipse cx="100" cy="84" rx="14" ry="11" fill="#7a3f22"/><ellipse cx="96" cy="80" rx="4" ry="2.5" fill="#fff" opacity=".6"/>'+P('M24 90q4 62 50 74h52q46-12 50-74-30 28-76 28T24 90z','#fff','opacity=".55"')
A['taxi']='<g stroke="#5fd6ff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"><path d="M10 40l60 14 40-30 78 22M70 54l-8 60 60 14 58-20M62 114l-44 30M122 128l-8 58M110 24l12 104M14 90l48 24M150 38l-14 86"/></g><path d="M18 144l44-30 60 14-12-104" stroke="#ffd24d" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>'+P('M92 168v-16q0-6 8-8l10-20q3-6 10-6h30q8 0 12 6l10 20q10 2 10 8v16z','#ffd24d')+P('M112 142l7-16h13v16zM138 126h12l9 16h-21z','#2a1457')+'<circle cx="112" cy="168" r="10" fill="#120828"/><circle cx="162" cy="168" r="10" fill="#120828"/>'+R(124,110,24,9,'#fff',3)
A['tomate']='<ellipse cx="100" cy="112" rx="64" ry="54" fill="#f04a35"/><path d="M38 118h124" stroke="#b52a1d" stroke-width="4"/>'+''.join(f'<path d="M{100+x} 120v{9 if x%24 else 15}" stroke="#fff" stroke-width="3"/>' for x in range(-48,49,12))+Tx(100,156,'25',22)+P('M100 64l-10-20h14l2 16 26-10-14 18 24 10-30 0-12 14-12-14-30 0 24-12-14-16z','#3fae62')+'<ellipse cx="66" cy="90" rx="12" ry="7" fill="#fff" opacity=".5" transform="rotate(-30 66 90)"/>'
A['cabeza']='<circle cx="100" cy="84" r="62" fill="#fff" opacity=".18"/><circle cx="100" cy="84" r="62" fill="none" stroke="#fff" stroke-width="4" opacity=".7"/>'+''.join(f'<path d="M{x-dx*2} {y-dy*2}L{x} {y}" stroke="{c}" stroke-width="7" opacity=".35" stroke-linecap="round"/><circle cx="{x}" cy="{y}" r="9" fill="{c}"/>' for x,y,dx,dy,c in[(74,60,9,-6,C[0]),(120,52,-8,8,C[1]),(134,92,-10,-4,C[2]),(92,98,6,9,C[3]),(66,104,8,-9,C[5]),(108,126,-9,-6,C[4])])+''.join(R(24+i*31,160,27,22,'#fff',6,'opacity=".9"') for i in range(5))+f'<circle cx="37.500" cy="171" r="7" fill="{C[0]}"/><circle cx="99.500" cy="171" r="7" fill="{C[2]}"/>'
