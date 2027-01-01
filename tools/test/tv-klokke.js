// Klokka på mobilen følger TV-en når klokkene er stilt feil og nettet er tregt, og ingen får sendt et halvt tall før tiden er ute
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const err=[];const krev=(t,v)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
const side=async(w,h,mob,u,skeiv,treg)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob,serviceWorkers:'block'});c.setDefaultTimeout(20000);await c.addInitScript(s=>{const n=Date.now.bind(Date);window.SKEIV=s;Date.now=()=>n()+window.SKEIV},skeiv);const p=await c.newPage();p.on('pageerror',e=>err.push(u+' '+e.message));
 let nr=0;if(treg)await p.route(/\/t\.json/,async r=>{const s=await r.fetch();if(!nr++)await new Promise(f=>setTimeout(f,6000));await r.fulfill({response:s})});await p.goto('http://localhost:8123/live/'+u);return p};
const tv=await side(1280,720,false,'tv.html',-20000,true);await tv.waitForSelector('.kode');const kode=await tv.locator('.kode').innerText();
const inn=async(n,s)=>{const p=await side(400,800,true,'#'+kode,s);await p.fill('#navn',n);await p.click('.go');await p.waitForSelector('text=Du er med');return p};
const A=await inn('Anna',30000),K=await inn('Kari',-90000);const avvik=async()=>{const t=await Promise.all([tv,A,K].map(p=>p.evaluate(()=>[N.tid(),performance.now()+performance.timeOrigin]))),x=t.map(([a,o])=>a-o);return Math.round(Math.max(...x)-Math.min(...x))};
await tv.waitForTimeout(7500);let d=await avvik();krev('like klokker med tregt svar og feil stilte klokker: '+d+' ms',d<250);
await tv.evaluate(()=>{G.opt.t=30;kommando('start')});for(const p of[A,K])await p.waitForSelector('.keys');
// klokka på PC-en stilles midt i spørsmålet
await tv.evaluate(()=>{SKEIV+=20000;return N.tid()});await tv.evaluate(()=>N.put(rot()+'/t',SV));await tv.evaluate(()=>{SKEIV-=35000;return N.tid()});d=await avvik();krev('like klokker etter at PC-en stiller klokka: '+d+' ms',d<250);
const igjen=async p=>p.evaluate(()=>typeof S==='undefined'?dl-N.tid():S.dl-N.tid());const v=await Promise.all([tv,A,K].map(igjen));krev('samme tid igjen på TV og mobil: '+v.map(Math.round),Math.max(...v)-Math.min(...v)<400&&v[0]>20000);
await A.locator('[data-n="4"]').tap();await A.waitForTimeout(700);krev('ett tall sender ikke svaret',await A.evaluate(()=>sendt===null&&!!document.querySelector('.keys')));await A.locator('[data-n="2"]').tap();krev('to tall kan skrives',await A.locator('#t').innerText()==='42');
// en mobil med helt gal klokke sender heller ikke før TV-en sier at tiden er ute
await K.evaluate(()=>{const t=N.tid;N.tid=()=>t()+60000});await K.locator('[data-n="7"]').tap();await K.waitForTimeout(900);krev('gal klokke sender ikke et halvt tall',await K.evaluate(()=>sendt===null));
// tiden går ut: tallet som står der, blir sendt, og det siste sifferet rekker fram
await tv.evaluate(()=>{dl=N.tid()+1500;send()});await tv.waitForFunction(()=>N.tid()>=dl-100);await K.locator('[data-n="3"]').tap();await tv.waitForFunction(()=>G.ph==='reveal');const sv=await tv.evaluate(()=>Object.fromEntries(Object.values(G.pl).map(p=>[p.n,p.v])));krev('svarene da tiden gikk ut '+JSON.stringify(sv),sv.Anna===42&&sv.Kari===73);
console.log('feil',err.join());if(err.length)process.exit(1);process.exit(0)})().catch(e=>{console.log('STOPP',e.message);process.exit(1)});
