// Den som går ut av siden, forsvinner fra lista etter en stund, spillet venter ikke på dem, og de kommer tilbake med navn, farge og poeng. Gjelder alle TV-spillene
const {chromium}=require('playwright');const D=process.cwd()+'/';(async()=>{const b=await chromium.launch();const err=[];const krev=(t,v)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
const side=async(w,h,mob,u)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob,serviceWorkers:'block'});c.setDefaultTimeout(20000);const p=await c.newPage();p.on('pageerror',e=>err.push(u+' '+e.message));await p.goto('http://localhost:8123/live/'+u);return p};
const skjul=(p,v)=>p.evaluate(v=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>v});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>v?'hidden':'visible'});document.dispatchEvent(new Event('visibilitychange'))},v);
const prov=async(navn,t,m)=>{const rumble=navn==='rumble'||navn==='escape',tv=await side(1280,720,false,t);await tv.waitForSelector('.kode');const kode=await tv.locator('.kode').innerText(),M=[];
for(const n of['Anna','Kari','Ola']){const p=await side(400,800,true,m+'#'+kode);await p.fill('#navn',n);await p.click('.go');await p.waitForSelector('text=Du er med');M.push(p)}const[A,K,O]=M;await tv.waitForFunction(()=>Object.keys(G.pl).length===3);
if(navn==='escape')await tv.evaluate(()=>{window.tavle=folk;for(const p of Object.values(G.pl))p.tot=0});await tv.waitForFunction(()=>Vekk.fra<Infinity);await tv.evaluate(()=>{Vekk.TID=15e3;Vekk.fra=0});
const liste=()=>tv.evaluate(()=>tavle().filter(p=>!p.bot).map(p=>p.n).sort().join()),er=s=>tv.waitForFunction(s=>tavle().filter(p=>!p.bot).map(p=>p.n).sort().join()===s,s,{timeout:25000}),sjef=()=>tv.evaluate(()=>G.pl[G.master]?.n),inne=p=>p.waitForFunction(()=>S?.pl?.[me]&&medlem),spill=()=>tv.evaluate(()=>{kommando('start');});
const ingenUt=async p=>await p.locator('text=Du er tatt ut').count()===0&&await p.locator('#navn').count()===0;
// lobbyen: et raskt blikk på en annen app gjør ingenting, et lengre fravær tar dem av lista
await skjul(K,true);await tv.waitForTimeout(4000);krev(navn+': kort fravær endrer ikke lista',await liste()==='Anna,Kari,Ola');await er('Anna,Ola');await O.waitForFunction(()=>Object.values(S.pl).filter(p=>!p.bot).length===2);krev(navn+': borte fra lista, også på mobilene',true);
await skjul(K,false);await er('Anna,Kari,Ola');await inne(K);krev(navn+': tilbake i lobbyen',await ingenUt(K));
// midt i spillet, med poeng (oppgavene i ForgeIQ kan selv handle om Kari, så der leses bare lista)
await spill();await tv.waitForFunction(()=>['ask','aim','intro'].includes(G.ph));const for0=await tv.evaluate(()=>{const p=Object.values(G.pl).find(p=>p.n==='Kari');if('tot'in p)p.tot=7;else{p.v=0;avslor()}return[p.c,JSON.stringify(p.tot??p.sv.slice(0,1))]});
await skjul(K,true);await tv.waitForTimeout(500);if(!rumble)await tv.evaluate(()=>neste());await er('Anna,Ola');krev(navn+': borte fra lista midt i spillet',!(await tv.locator(navn==='iq'?'#sv':'main').innerText()).includes('Kari'));await tv.screenshot({path:D+`vekk-${navn}.png`});
if(!rumble){await tv.evaluate(()=>{if(G.ph==='ask')avslor()});krev(navn+': ubesvart teller som uten svar',await tv.evaluate(()=>Object.values(G.pl).find(p=>p.n==='Kari').sv[1]===null))}
await skjul(K,false);await er('Anna,Kari,Ola');await inne(K);const etter=await tv.evaluate(()=>{const p=Object.values(G.pl).find(p=>p.n==='Kari');return[p.c,JSON.stringify(p.tot??p.sv.slice(0,1))]});krev(navn+': tilbake med farge og poeng '+etter,etter.join()===for0.join()&&await ingenUt(K));
// «Forlat spillet» virker med en gang, og samme mobil kan bli med igjen
await O.evaluate(()=>{N.del(`rooms/${R}/p/${me}`);ut('')});await tv.waitForFunction(()=>!tavle().some(p=>p.n==='Ola'),0,{timeout:4000});await O.fill('#navn','Ola');await O.click('.go');await er('Anna,Kari,Ola');await inne(O);krev(navn+': med igjen etter å ha forlatt spillet',await tv.evaluate(()=>Object.keys(G.pl).length===3));
// den som styrer, går ut: neste overtar, og får styringen tilbake
await skjul(A,true);await er('Kari,Ola');krev(navn+': '+await sjef()+' overtar',await sjef()==='Kari');
// et nytt spill starter mens Anna er borte
await tv.evaluate(()=>{kommando('slutt');if(G.ph!=='end')kommando('lobby');kommando('start')});await tv.waitForFunction(()=>['ask','aim','intro'].includes(G.ph));krev(navn+': ikke med i neste spill',await tv.evaluate(()=>!Object.values(G.pl).some(p=>p.n==='Anna')));
await skjul(A,false);await er('Anna,Kari,Ola');await inne(A);await tv.waitForFunction(()=>G.pl[G.master].n==='Anna');krev(navn+': Anna er tilbake og styrer',await ingenUt(A)&&await tv.evaluate(()=>Object.values(G.pl).filter(p=>p.n==='Anna').length===1&&new Set(Object.values(G.pl).map(p=>p.c)).size===3));
// TV-en har sovet: ingen tas bort før mobilene har fått meldt seg
await tv.evaluate(()=>{Vekk.sist=0;for(const u in P)P[u]={...P[u],t:1};Vekk.rydd()});krev(navn+': ingen tas bort når TV-en våkner',await liste()==='Anna,Kari,Ola')};
await Promise.all((process.env.SPILL==='escape'?[['escape','escape-tv.html','escape.html']]:[['0-100','tv.html',''],['quiz','quiz-tv.html','quiz.html'],['junior','quiz-tv.html?junior','quiz.html?junior'],['iq','iqtest-tv.html','iqtest.html'],['rumble','rumble-tv.html','rumble.html']]).map(x=>prov(...x).catch(e=>{throw Error(x[0]+': '+e.message)})));
console.log('feil',err.join());if(err.length)process.exit(1);process.exit(0)})().catch(e=>{console.log('STOPP',e.message);process.exit(1)});
