// Den som tas ut av et TV-spill, er ute til de selv blir med på nytt. De skal ikke komme inn av seg selv, og aldri være sperret
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const err=[];const krev=(t,v)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
const side=async(w,h,mob,u)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob,serviceWorkers:'block'});c.setDefaultTimeout(15000);const p=await c.newPage();p.on('pageerror',e=>err.push(u+' '+e.message));await p.goto('http://localhost:8123/live/'+u);return p};
const antall=tv=>tv.evaluate(()=>Object.values(G.pl).map(p=>p.n).sort().join());
const prov=async(navn,t,m)=>{const tv=await side(1280,720,false,t);await tv.waitForSelector('.kode');const kode=await tv.locator('.kode').innerText(),M=[];
for(const n of['Anna','Håkon']){const p=await side(400,800,true,m+'#'+kode);await p.fill('#navn',n);await p.click('.go');await p.waitForSelector('text=Du er med');M.push(p)}const[A,H]=M;await tv.waitForFunction(()=>Object.keys(G.pl).length===2);
const ta=()=>tv.evaluate(()=>kommando('kast',Object.keys(G.pl).find(u=>G.pl[u].n==='Håkon'))),inn=async()=>{await H.waitForSelector('text=Du er tatt ut av spillet');await H.click('.go');await tv.waitForFunction(()=>Object.values(G.pl).some(p=>p.n==='Håkon'),0,{timeout:8000});await H.waitForFunction(()=>medlem)};
await ta();await H.waitForSelector('text=Du er tatt ut av spillet');await tv.waitForTimeout(5000);krev(navn+': kommer ikke inn av seg selv',await antall(tv)==='Anna');
await inn();await H.waitForSelector('text=Du er med');krev(navn+': med igjen fra samme mobil',await antall(tv)==='Anna,Håkon');
// ut og rett inn igjen, to ganger, uten å bli kastet på nytt
await ta();await inn();await ta();await inn();await tv.waitForTimeout(5500);krev(navn+': fortsatt med etterpå',await antall(tv)==='Anna,Håkon'&&await H.locator('text=Du er tatt ut').count()===0);
// midt i spillet
await A.click('[data-k=start], text=Start spillet').catch(()=>A.locator('.go').first().click());await tv.waitForFunction(()=>G.ph==='ask'||G.ph==='aim'||G.ph==='intro',0,{timeout:20000});await ta();await inn();await tv.waitForTimeout(1500);krev(navn+': med igjen midt i spillet',await antall(tv)==='Anna,Håkon'&&await H.locator('#navn').count()===0);
// et rom fra før sperren ble fjernet slipper også inn
await ta();await H.waitForSelector('text=Du er tatt ut');await tv.evaluate(()=>{G.ut={};for(const u of borte)G.ut[u]=1;gem()});await tv.waitForTimeout(4500);await tv.reload();await tv.waitForFunction(()=>{try{return Object.keys(G.pl).length===1}catch(e){}});await H.click('.go');await tv.waitForFunction(()=>Object.values(G.pl).some(p=>p.n==='Håkon'),0,{timeout:8000});krev(navn+': med igjen i et gammelt rom',true)};
await Promise.all((process.env.SPILL==='escape'?[['escape','escape-tv.html','escape.html']]:[['0-100','tv.html',''],['quiz','quiz-tv.html','quiz.html'],['junior','quiz-tv.html?junior','quiz.html?junior'],['iq','iqtest-tv.html','iqtest.html'],['rumble','rumble-tv.html','rumble.html']]).map(x=>prov(...x).catch(e=>{throw Error(x[0]+': '+e.message)})));
console.log('feil',err.join());if(err.length)process.exit(1);process.exit(0)})().catch(e=>{console.log('STOPP',e.message);process.exit(1)});
