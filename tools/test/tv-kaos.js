// Tester at spillet tåler virkeligheten: 24 spillere, mistet nett på mobil og TV, den som styrer forsvinner, TV-en lastes på nytt, og en som ikke får plass
const {chromium}=require('playwright');const D=process.cwd()+'/',DB='http://localhost:9000';(async()=>{const b=await chromium.launch();const err=[];
const side=async(w,h,mob,u)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob,serviceWorkers:'block'});c.setDefaultTimeout(15000);const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));await p.goto('http://localhost:8123/live/'+u);return p};
const krev=(x,t)=>{console.log(x?'ok':'IKKE',t);if(!x)throw Error(t)};
const tv=await side(1920,1080,false,'tv.html');await tv.waitForSelector('.kode');const kode=await tv.locator('.kode').innerText();const M=[];
for(const n of['Sjefen','Per','Kari']){const p=await side(412,850,true,'#'+kode);await p.fill('#navn',n);await p.click('.go');await p.waitForSelector('text=Du er med');M.push(p)}
// 21 enkle mobiler rett mot databasen
const bot=await Promise.all([...Array(21)].map(async(_,i)=>{const r=await(await fetch('http://localhost:9099/identitytoolkit.googleapis.com/v1/accounts:signUp',{method:'POST',body:'{}'})).json();const w=o=>fetch(`${DB}/rooms/${kode}/p/${r.localId}.json?ns=forge&auth=${r.idToken}`,{method:'PATCH',body:JSON.stringify({t:{'.sv':'timestamp'},b:false,...o})});await w({n:'Bot '+(i+1)});return w}));
await tv.waitForFunction(()=>Object.keys(G.pl).length===24);krev(true,'24 spillere er med');
const ekstra=await side(360,640,true,'#'+kode);await ekstra.fill('#navn','For sen');await ekstra.click('.go');
const svar=async(p,v)=>{for(const d of String(v))await p.locator(`[data-n="${d}"]`).tap();await p.locator('[data-n=ok]').tap()},k=()=>tv.evaluate(()=>qk()),bots=async()=>{const q=await k();await Promise.all(bot.map((w,i)=>w({a:{k:q,v:i*4}})))};
await M[0].click('text=Start spillet');await M[2].waitForSelector('.keys');
// Kari mister nettet, svarer likevel, og får nettet tilbake
await M[2].context().setOffline(true);await svar(M[2],33);await bots();await svar(M[0],10);await svar(M[1],20);await M[2].waitForTimeout(6800);
krev(await tv.evaluate(()=>G.ph)==='ask','venter på den som mangler');krev(await M[2].locator('#nett').isVisible(),'mobilen sier at nettet er borte');
await M[2].context().setOffline(false);await tv.waitForFunction(()=>G.ph==='reveal');krev(await tv.evaluate(()=>Object.values(G.pl).find(p=>p.n==='Kari').v)===33,'svaret kom fram da nettet var tilbake');
await tv.waitForTimeout(2300);await tv.screenshot({path:D+'kaos-24.png'});
await ekstra.waitForSelector('text=Spillet er fullt');krev(true,'nummer 25 får beskjed');
// TV-en mister nettet mens tiden går ut
await M[0].click('text=Neste spørsmål');await M[1].waitForSelector('.keys');await tv.context().setOffline(true);await tv.waitForTimeout(300);await tv.evaluate(()=>{dl=N.tid()-3000});await bots();for(const p of M)await svar(p,50);await tv.waitForTimeout(1500);
krev(await tv.evaluate(()=>G.ph)==='ask','TV-en venter mens nettet er borte');await tv.context().setOffline(false);await tv.waitForFunction(()=>G.ph==='reveal',null,{timeout:12000});
krev(await tv.evaluate(()=>Object.values(G.pl).every(p=>p.v!=null)),'alle svarene telte');
// den som styrer, forsvinner, og noen andre overtar. Så kommer sjefen tilbake
await M[0].context().setOffline(true);await tv.evaluate(()=>{P[G.master].t-=61000});await M[1].waitForSelector('text=Neste spørsmål');krev(true,'neste mobil overtok');
await M[1].click('text=Neste spørsmål');await M[2].waitForSelector('.keys');await M[0].context().setOffline(false);await M[0].waitForSelector('.keys');await M[0].reload();await M[0].waitForSelector('.keys');await M[0].waitForFunction(()=>sjef(),null,{timeout:14000});krev(true,'sjefen fikk styringen tilbake');
// TV-en lastes på nytt mens svaret vises
await bots();for(const p of M)await svar(p,7);await tv.waitForFunction(()=>G.ph==='reveal');const f=await tv.evaluate(()=>JSON.stringify(tavle().map(p=>[p.n,p.tot])));await tv.reload();await tv.waitForSelector('.fas');krev(await tv.evaluate(()=>JSON.stringify(tavle().map(p=>[p.n,p.tot])))===f,'poengene overlevde omlasting av TV-en');
// TV-en slås av: mobilen sier fra
await tv.close();await M[0].click('text=Neste spørsmål');await M[0].waitForSelector('text=TV-en svarer ikke',{timeout:9000});krev(true,'mobilen sier fra når TV-en er borte');
console.log('feil',[...new Set(err)]);if(err.length)throw Error('feil på siden');await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,500));process.exit(1)})
