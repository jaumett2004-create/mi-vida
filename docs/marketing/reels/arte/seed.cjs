// genera seed.json con datos inventados
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext();const p=await c.newPage();
await p.clock.install({time:new Date('2027-01-14T18:20:00+01:00')});
await p.goto('http://localhost:5199/');
const s=await p.evaluate(async()=>{
 const st=await import('/src/state/store.js'),m=await import('/src/state/money.js'),d=await import('/src/state/dates.js'),C=await import('/src/state/courses.js');
 const now=d.today(),D=o=>d.addDays(now,o),s=st.defaultState(D(-60));
 const H=[['h1','Beber agua','mente','manana'],['h2','Leer 10 páginas','mente','noche'],['h3','Estirar','fisico','manana'],['h4','Entrenar','fisico','tarde'],['h5','Sin móvil en la cama','disciplina','noche']];
 s.challenges=H.map(h=>({id:h[0],title:h[1],stat:h[2],type:'diario',when:h[3]}));s.completions=[];let n=0;
 for(let o=-58;o<=0;o++){H.forEach((h,i)=>{const skip=o===0?i>0:(o*7+i*3)%11===0||(i===4&&o%5===0);if(!skip)s.completions.push({id:'c'+n++,challengeId:h[0],title:h[1],stat:h[2],type:'diario',date:D(o)})});
  s.log[D(o)]={sleep:[7.3,6.8,7.8,7.1,8,6.5,7.5][(o+70)%7],mood:4};s.history[D(o)]={}}
 s.log[now]={sleep:7.6,mood:4};
 const wd=3,ev=(id,o,t,ty,a,z)=>s.events.push({id,title:t,type:ty,date:D(o),start:a,end:z,allDay:false,done:false});
 for(let w=-7;w<14;w++){const o=w-wd,k=(w+7)%7;if(k<5)ev('a'+w,o,'Clase','estudio','09:00','13:00');if(k===0||k===2||k===4)ev('b'+w,o,'Gimnasio','entreno','19:30','20:30');if(k===1||k===3)ev('c'+w,o,'Repaso de Historia','estudio','17:00','18:30');if(k===3)ev('x'+w,o,'Cena con amigos','social','21:00','22:30');if(k===5)ev('d'+w,o,'Cena con amigos','social','21:00','23:00');if(k===6)ev('e'+w,o,'Comida familiar','personal','14:00','16:00')}
 const cats=['comida','super','transporte','ocio','casa'];let x=7;const r=()=>(x=(x*16807)%2147483647)/2147483647;
 for(let o=-45;o<=0;o++)if(r()<.75)m.addExpense(s,{amount:+(3+r()*24).toFixed(2),cat:cats[Math.floor(r()*5)],date:D(o)},st.uid);
 m.addIncome(s,{amount:1100,kind:'nomina',date:D(-12)},st.uid);
 try{m.addAccount(s,{name:'Banco',icon:'🏦',balance:1240},st.uid);m.addAccount(s,{name:'Efectivo',icon:'💵',balance:85},st.uid)}catch(e){}
 s.money.goals=[{id:'g1',name:'Viaje a Japón',icon:'✈️',target:1500,by:null,contributions:[{date:D(-30),amount:400},{date:D(-9),amount:380}]}];
 s.money.subs=[{id:'s1',name:'Música',icon:'🎵',amount:10.99,period:'mes',day:20},{id:'s2',name:'Gimnasio',icon:'🏋️',amount:29.9,period:'mes',day:3}];
 const cid=C.addCourse(s,st.uid,{template:'carrera',name:'2.º curso'});s.atpl.subjects=s.atpl.subjects.filter(z=>z.courseId!==cid);
 [['Historia',9],['Física',16],['Inglés',23],['Economía',30],['Biología',41]].forEach(([name,e])=>C.addSubject(s,st.uid,cid,{name,examDate:D(e)}));
 const ids=s.atpl.subjects.map(z=>z.id);for(let o=-20;o<0;o++)s.atpl.sessions.push({id:'z'+o,subjectId:ids[(o+20)%5],date:D(o),minutes:[50,75,25,100,60][(o+20)%5]});
 s.tasks=[];s.notes=[['Ideas para el viaje','Kioto en otoño. Mirar trenes.','nota'],['Libros','Uno de historia\nUno corto','lista'],['Regalo de mamá','Algo hecho a mano','idea']].map((q,i)=>({id:'n'+i,title:q[0],text:q[1],kind:q[2],pinned:i===0,created:Date.now(),updated:Date.now()-i*1e6}));
 Object.assign(s.settings,{sound:false,onboarded:true,sleepAsked:now,health:true,week1:{a:'demo',at:now},lastWeekly:now,themeV:2,accent:'fuego',whenV:1,lastBackup:now,tours:{hoy:true,habitos:true,agenda:true,tareas:true,sueno:true,entreno:true,dinero:true,notas:true,atpl:true},modules:{tareas:true,notas:true,estudios:true,entreno:true,sueno:true,dinero:true}});
 return s});
require('fs').writeFileSync('seed.json',JSON.stringify(s));console.log(Object.keys(s).length,s.money.expenses.length,s.atpl.subjects.length);await b.close()})()
