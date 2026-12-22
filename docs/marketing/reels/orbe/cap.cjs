// capturas reales con datos inventados: node cap.cjs hoy|dinero|agenda n
const {chromium}=require('playwright');const [,,V]=process.argv;(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:3});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:5199/');
for(const n of [0,1,2,3,4,5,6].slice(0,{hoy:4,dinero:2,agenda:7}[V])){
await p.evaluate(async([V,n])=>{const I=f=>import('/src/state/'+f);const st=await I('store.js'),g=await I('game.js'),m=await I('money.js'),d=await I('dates.js');localStorage.clear();const now=d.today(),s=st.defaultState(d.addDays(now,-20));s.settings.onboarded=true;s.challenges.forEach((c,i)=>c.id='h'+i);
 const dl=s.challenges.filter(c=>c.type==='diario');for(let i=20;i>=0;i--){const day=d.addDays(now,-i);for(const c of dl)if(i>0||!['Leer','Entrenar 45 min','Hablar con un amigo o familiar','Repasar tarjetas'].includes(c.title)||(n>=1&&c.title=='Repasar tarjetas')||(n>=2&&c.title=='Entrenar 45 min')||(n>=3&&c.title.startsWith('Hablar')))try{g.toggleChallenge(s,c.id,day)}catch{}s.log[day]={sleep:7.5}}
 s.atpl.sessions.push({id:'x',date:now,minutes:100,subject:s.atpl.subjects[0]?.id||s.atpl.subjects[0]?.key});if(n>=2)s.workouts.push({id:'w',date:now,minutes:45,type:'gym',title:'Gimnasio'});
 const mo=now.slice(0,8);[['super',42.3,'03'],['super',38.1,'12'],['super',24,'19'],['comida',24,'06'],['comida',36,'14'],['ropa',35,'10'],['ocio',28,'16'],['transporte',21,'08']].forEach(([c,a,k])=>m.addExpense(s,{amount:a,cat:c,date:mo+k},st.uid));
 if(V=='dinero'&&n)s.money.budgets={super:160,comida:90,ropa:50,ocio:60,transporte:40};
 const w=d.weekStart(now),E=[['Examen de Física','estudio',2,'10:00',120],['Gym','entreno',0,'18:00',75],['Estudiar','estudio',1,'16:00',150],['Pádel','entreno',3,'19:00',90],['Cena con amigos','social',4,'20:30',120],['Cine','social',5,'18:00',150]];
 if(V=='agenda')E.slice(0,n).forEach(([t,ty,k,h,mi],i)=>s.events.push({id:'e'+i,title:t,type:ty,date:d.addDays(w,k),start:h,time:h,end:(q=>String(q/60|0).padStart(2,'0')+':'+String(q%60).padStart(2,'0'))(+h.slice(0,2)*60+ +h.slice(3)+mi),allDay:false,done:false,planned:false,taskId:null,challengeId:null,subjectId:null,big3:null}));
 localStorage.setItem('mi-vida',JSON.stringify(s))},[V,n]);
await p.reload();await p.waitForTimeout(1300);await p.evaluate(()=>document.getElementById('auth-gate')?.remove());
if(V!='hoy'){await p.evaluate(v=>{const e=[...document.querySelectorAll('nav [data-tab],[data-tab]')].filter(x=>x.dataset.tab==v&&x.offsetParent);e.at(-1)?.click()},V)}
await p.waitForTimeout(1500);if(V=='agenda'){const c=await p.$$eval('button',e=>e.filter(x=>x.offsetParent&&/^Semana$/.test(x.textContent.trim())).map(x=>{x.click();return 1}));await p.waitForTimeout(900)}
await p.evaluate(()=>[...document.querySelectorAll('button,a')].find(x=>/No enseñar más/.test(x.textContent))?.click());await p.waitForTimeout(500);await p.evaluate(()=>{document.querySelectorAll('[class*=toast],#toasts,[class*=tour],[class*=coach]').forEach(e=>e.remove())});await p.waitForTimeout(400);await p.screenshot({path:__dirname+`/r_${V}${n}.png`})}await b.close();console.log('ok',V)})()
