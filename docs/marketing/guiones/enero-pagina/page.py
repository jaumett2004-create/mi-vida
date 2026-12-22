from data import L;from art import A,orb
import html;e=html.escape
B={'cubo':'#4a2bb8','papel':'#1f3f9c','marte':'#3a1c78','tarro':'#8a2f86','calendario':'#c2472f','bol':'#25346f','sueno':'#1c1f63','pasos':'#1c6f86','domino':'#5a2fa0','palabra':'#9c2c63','caramelos':'#c0502a','taxi':'#152a5c','tomate':'#2f6b70','cabeza':'#6a2fb0'}
svg=lambda i,x='':f'<svg viewBox="0 0 200 200" aria-hidden="true" {x}>{A[i]}</svg>'
cal=''.join(f'<a href="#{g["id"]}" style="--b:{B[g["id"]]}">{svg(g["id"])}<b>{g["dia"]}</b><span>{e(g["tit"])}</span></a>' for g in L)
def one(g):
    n=len(g['filas'])
    rows=''.join(f'<li class="{"r" if g["id"] and i==ri(g) else ""}"><i>{s}</i><p><q>{e(a)}</q>{e(b)}</p></li>' for i,(s,a,b) in enumerate(g['filas']))
    src=' · '.join(f'<a href="{u}">{e(t)}</a>' for t,u in g['src'])
    return f'''<section id="{g['id']}" style="--b:{B[g['id']]}"><div class="pic">{svg(g['id'])}<p class="when">{g['dia']} · {g['hora']}</p></div><div class="txt"><h2>{e(g['tit'])}</h2><p>{e(g['exp'])}</p><dl><dt>Lo satisfactorio</dt><dd>{e(g['gusto'])}</dd><dt>Cómo suena</dt><dd>{e(g['suena'])}</dd><dt>Letra pequeña</dt><dd>{e(g['peq'])}</dd></dl><ol>{rows}</ol><h3>Pie de foto</h3><p class="cap">{e(g['pie'])}</p><p class="ojo"><b>Cuidado:</b> {e(g['ojo'])}{" Fuentes: "+src+"." if src else ""}</p></div></section>'''
RI={'cubo':5,'papel':6,'marte':5,'tarro':6,'calendario':5,'bol':4,'sueno':5,'pasos':5,'domino':5,'palabra':5,'caramelos':5,'taxi':5,'tomate':5,'cabeza':5}
ri=lambda g:RI[g['id']]
puente=[('jue 24 dic','El boleto de los 3 millones','Historia3-boleto.mp4','Aprobado'),('vie 25 dic','222 millones con un dedo','Historia1-222-millones.mp4','Aprobado'),('sáb 26 dic','La montaña de cristal','Historia4-montana-cristal.mp4','Falta que la veas'),('dom 27 dic','¿Te enseño mi casa?','Casa-del-orbe-v2.mp4','Aprobado')]
pu=''.join(f'<tr><td>{a}</td><td><b>{b}</b></td><td>{d}</td></tr>' for a,b,c,d in puente)
P=f'''<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>14 guiones de Moke</title>
<meta name="claude:search" content="Calendario y guiones de catorce vídeos cortos del orbe de Moke, uno al día del 28 de diciembre al 10 de enero. Cada vídeo lleva un dibujo, su explicación, el texto segundo a segundo, el pie de foto y las fuentes. Fondo violeta de noche con objetos de colores.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Urbanist:wght@500;700;800&display=swap">
<style>:root{{color-scheme:dark}}*{{box-sizing:border-box;min-width:0}}html{{scroll-behavior:smooth}}
body{{margin:0;background:#170a33;color:#fff;font:500 17px/1.5 Urbanist,system-ui,sans-serif;overflow-x:clip}}a{{color:inherit}}
header,.band{{padding:clamp(28px,5vw,60px) max(5vw,16px);max-width:1320px;margin:auto}}
h1{{font-size:clamp(34px,6vw,52px);line-height:1.05;margin:0 0 12px;font-weight:800;text-wrap:balance}}h2{{font-size:clamp(28px,4vw,40px);line-height:1.08;margin:0 0 12px;font-weight:800;text-wrap:balance}}h3{{font-size:17px;margin:24px 0 4px}}header>p{{max-width:62ch;margin:0 0 26px;font-size:18px}}
.cal{{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:10px}}.cal a{{background:var(--b);border-radius:18px;padding:12px;text-decoration:none;display:flex;flex-direction:column;line-height:1.2;font-size:14px}}.cal svg{{width:100%;margin-bottom:8px}}.cal b{{font-size:16px;color:#ffe07a}}.cal a:hover,.cal a:focus-visible{{outline:3px solid #ffe07a}}
.form{{display:grid;grid-template-columns:1fr 1.2fr 3.4fr 1.4fr;gap:6px;margin:14px 0 0}}.form div{{border-radius:12px;padding:12px;color:#170a33;line-height:1.25;font-size:15px}}.form b{{display:block;font-size:17px}}
section{{background:var(--b);padding:clamp(30px,5vw,64px) max(5vw,16px);display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(20px,4vw,60px);scroll-margin-top:0}}.pic svg{{width:100%;max-width:440px;display:block;margin:auto}}.pic{{position:sticky;top:20px;align-self:start}}.when{{text-align:center;font-size:24px;font-weight:800;color:#ffe07a;margin:4px 0}}.txt{{max-width:680px}}
dl{{display:grid;grid-template-columns:auto 1fr;gap:4px 16px;margin:18px 0}}dt{{font-weight:700}}dd{{margin:0}}
ol{{list-style:none;padding:0;margin:0;background:#170a33;border-radius:18px;overflow:hidden}}li{{display:grid;grid-template-columns:64px 1fr;gap:10px;padding:12px 16px}}li+li{{border-top:1px solid #ffffff1f}}li i{{font-style:normal;color:#cdbfff;font-variant-numeric:tabular-nums;font-size:15px;padding-top:3px}}li p{{margin:0;color:#dcd2fa;font-size:15.500px}}q{{display:block;quotes:none;color:#fff;font-size:20px;font-weight:700;line-height:1.25}}li.r{{background:#ffe07a}}li.r *{{color:#170a33}}
.cap{{margin:0}}.ojo{{font-size:15px;margin:18px 0 0}}table{{width:100%;border-collapse:collapse}}td{{padding:10px 8px 10px 0;border-top:1px solid #ffffff2e;vertical-align:top}}
.two{{display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,5vw,70px)}}.two ul{{padding-left:20px;margin:0}}.two li{{display:list-item;padding:4px 0;border:0!important}}
@media(max-width:820px){{section,.two{{grid-template-columns:minmax(0,1fr)}}.pic{{position:static}}.pic svg{{max-width:260px}}.cal{{grid-template-columns:repeat(auto-fill,minmax(104px,1fr))}}.cal span{{font-size:13px}}.form{{grid-template-columns:1fr 1fr}}}}
@media(prefers-reduced-motion:reduce){{html{{scroll-behavior:auto}}}}</style></head><body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="o" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#8fe3ff"/><stop offset=".5" stop-color="#8f6bff"/><stop offset="1" stop-color="#ff6f9c"/></radialGradient></defs></svg>
<header><h1>14 vídeos, uno cada día, del 28 de diciembre al 10 de enero</h1><p>Un solo objeto bonito por vídeo, una pregunta que pica y la respuesta casi al final. Toca un día para leer su guion. No hay nada grabado: primero me dices qué te gusta.</p><div class="cal">{cal}</div></header>
<div class="band"><h2>Todos llevan el mismo esqueleto</h2><p style="max-width:62ch;margin:0">Como un regalo: enseñas la caja, la agitas y la abres al final. Duran entre 17 y 19 segundos.</p><div class="form"><div style="background:#ff8a5c"><b>El golpe</b>Algo imposible, en 2,5 s</div><div style="background:#ff9ccb"><b>El «no te lo vas a creer»</b>El orbe, muy cerca</div><div style="background:#8fdcff"><b>El gustito</b>Cosas que encajan, caen, se llenan o se encienden, cada vez más rápido. Justo antes del final, silencio</div><div style="background:#ffe07a"><b>La respuesta</b>Y 2–3 s de Moke</div></div></div>
{''.join(map(one,L))}
<div class="band two"><div><h2>Hasta el 28 usamos lo que ya está hecho</h2><table>{pu}</table><p>Todos a las 14:00 el 24 y el 25, y a las 19:30 el 26 y el 27. De reserva: «Martes contra Miércoles» y el guion del conserje.</p></div><div><h2>Qué necesito de ti</h2><ul><li>Dime los números o días que <b>no</b> te gustan y los cambio.</li><li>Con tu «sí», los hago de tres en tres, con dos días de margen.</li><li>Cada vídeo te lo enseño antes de programarlo. Hasta entonces las fechas son un plan: no hay nada puesto en TikTok, Instagram ni YouTube.</li><li>Si dos vídeos seguidos flojean, paramos y cambiamos los que queden.</li></ul></div></div>
</body></html>'''
open('index.html','w').write(P)
m=['# 14 guiones · 28 dic 2026 – 10 ene 2027','Estado: **propuestos, a la espera del «sí» del usuario** (pidió solo guion, 22 dic). Uno al día. No grabar voz ni vídeo antes.','','Fórmula: golpe imposible (2,5 s) → «no te lo vas a creer» (orbe en primer plano) → un solo objeto satisfactorio que se acelera → silencio → respuesta pasado el 60 % → Moke 2–3 s. Prioridad: **simple pero bonito**. **►** = la respuesta.','','## Hasta el 28 (vídeos ya hechos)','| Día | Vídeo | Estado |','|---|---|---|']
m+=[f'| {a} · {"14:00" if i<2 else "19:30"} | {b} (`entregas/{c}`) | {d} |' for i,(a,b,c,d) in enumerate(puente)]
m+=['','## Calendario','| Día | Hora | Vídeo |','|---|---|---|']+[f"| {g['dia']} | {g['hora']} | {g['tit']} |" for g in L]
for i,g in enumerate(L):
    m+=['',f"## {i+1}. {g['tit']} · {g['dia']}, {g['hora']}",g['exp'],'',f"**Satisfactorio:** {g['gusto']} · **Suena:** {g['suena']} · **Letra pequeña:** {g['peq']}",'','| Seg. | El orbe dice | Se ve |','|---|---|---|']
    m+=[f"| {'► ' if j==ri(g) else ''}{s} | «{a}» | {b} |" for j,(s,a,b) in enumerate(g['filas'])]
    m+=['',f"**Pie de foto:** {g['pie']}",'',f"**Cuidado:** {g['ojo']}"]+([ '**Fuentes** (leídas en resúmenes de búsqueda): '+' · '.join(f'[{t}]({u})' for t,u in g['src'])] if g['src'] else [])
open('/home/user/mi-vida/docs/marketing/guiones/enero-14-dias.md','w').write('\n'.join(m)+'\n')
