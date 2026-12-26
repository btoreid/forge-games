// TV-en og mobilene henter ny versjon selv, bare mellom spillene, og alle er med videre
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const err=[];const krev=(t,v)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
const prov=async(navn,t,m)=>{let ute=false,versjon='',lastet={};const gammel="const VERSJON = 'gammel';";
const side=async(w,h,mob,u,id)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob,serviceWorkers:'block'});c.setDefaultTimeout(15000);const p=await c.newPage();p.on('pageerror',e=>err.push(u+' '+e.message));p.on('load',()=>lastet[id]=(lastet[id]||0)+1);
 await p.route('**/versjon.js',r=>versjon?r.fulfill({contentType:'text/javascript',body:`const VERSJON = '${versjon}';`}):ute?r.continue():r.fulfill({contentType:'text/javascript',body:gammel}));await p.goto('http://localhost:8123/live/'+u);return p};
const tv=await side(1280,720,false,t,'tv');await tv.waitForSelector('.kode');const kode=await tv.locator('.kode').innerText(),M=[];for(const n of['Anna','Kari']){const p=await side(400,800,true,m+'#'+kode,n);await p.fill('#navn',n);await p.click('.go');await p.waitForSelector('text=Du er med');M.push(p)}const[A,K]=M;await tv.waitForFunction(()=>Object.keys(G.pl).length===2);
const spiller=()=>tv.waitForFunction(()=>G&&['ask','aim','intro'].includes(G.ph)),ver=p=>p.evaluate(()=>VERSJON),folk=()=>tv.evaluate(()=>Object.values(G.pl).filter(p=>!p.bot).map(p=>p.n+p.c).sort().join());
const start=()=>A.locator(navn==='rumble'?'.nede .go':'[data-k=start]').first().click();
await start();await spiller();krev(navn+': starter uten omlasting når alt er nytt',lastet.tv===1);
// ny versjon legges ut midt i spillet: ingenting skjer
ute=true;await tv.waitForTimeout(3000);krev(navn+': rører ikke et spill som er i gang',lastet.tv===1&&lastet.Anna===1&&lastet.Kari===1);
const for0=await folk();await tv.evaluate(()=>{kommando('slutt');if(G.ph!=='lobby')kommando('lobby')});await A.waitForFunction(()=>S.ph==='lobby');
// flere versjoner mens de står i lobbyen: ingen laster på nytt før noen starter
versjon='mellom';await tv.waitForTimeout(35000);krev(navn+': i ro i lobbyen '+JSON.stringify(lastet),lastet.tv===1&&lastet.Anna===1&&lastet.Kari===1);versjon='';
// start: TV-en henter den nye, mobilene følger etter, og spillet starter selv
await start();await tv.waitForFunction(()=>typeof VERSJON!=='undefined'&&VERSJON!=='gammel');await tv.waitForSelector('text=Spillet starter straks');for(const p of M)await p.waitForFunction(()=>typeof VERSJON!=='undefined'&&VERSJON!=='gammel'&&typeof S!=='undefined'&&S?.pl[me]&&medlem);await spiller();krev(navn+': alle er med i det nye spillet '+await folk(),await folk()===for0&&await tv.evaluate(()=>G.code)===kode);
krev(navn+': Anna styrer fortsatt',await tv.evaluate(()=>G.pl[G.master].n)==='Anna');for(const p of M)await p.waitForFunction(()=>['ask','aim','intro'].includes(S.ph));await tv.waitForTimeout(2500);krev(navn+': lastet én gang hver '+JSON.stringify(lastet),lastet.tv===2&&lastet.Anna===2&&lastet.Kari===2);
// en side som ikke får den nye, laster seg ikke i ring
await tv.evaluate(()=>{kommando('slutt');if(G.ph!=='lobby')kommando('lobby')});await K.route('**/versjon.js',r=>r.request().resourceType()==='script'?r.fulfill({contentType:'text/javascript',body:gammel}):r.continue());await K.evaluate(()=>sessionStorage.removeItem('forge.live.lastet'));await K.reload();await K.waitForFunction(()=>typeof S!=='undefined'&&!!S?.pl[me]);await K.waitForTimeout(6000);krev(navn+': ingen ring '+lastet.Kari,lastet.Kari<=4&&await K.evaluate(()=>!!S?.pl[me]));
// uten nett til versjonsfila starter spillet likevel
await tv.route('**/versjon.js',r=>r.abort());await start();await spiller();krev(navn+': starter også når versjonen ikke kan hentes',true)};
await Promise.all((process.env.SPILL==='escape'?[['escape','escape-tv.html','escape.html']]:[['0-100','tv.html',''],['quiz','quiz-tv.html','quiz.html'],['junior','quiz-tv.html?junior','quiz.html?junior'],['iq','iqtest-tv.html','iqtest.html'],['rumble','rumble-tv.html','rumble.html'],['iq','iqtest-tv.html','iqtest.html']]).map(x=>prov(...x).catch(e=>{throw Error(x[0]+': '+e.message)})));
console.log('feil',err.join());if(err.length)process.exit(1);process.exit(0)})().catch(e=>{console.log('STOPP',e.message);process.exit(1)});
