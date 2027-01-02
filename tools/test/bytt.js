// Tester bytte av TV-spill i samme rom: alle mobilene følger med uten ny kode, styring, farger blir med, og gamle kommandoer kjøres ikke om igjen
const {chromium}=require('playwright');const D=process.cwd()+'/';(async()=>{const b=await chromium.launch();const err=[];const krev=(t,v)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
const side=async(w,h,mob,u)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob,serviceWorkers:'block'});c.setDefaultTimeout(12000);const p=await c.newPage();p.on('pageerror',e=>err.push(u+' '+e.message));await p.goto('http://localhost:8123/live/'+u);return p};
const tv=await side(1280,720,false,'tv.html');await tv.waitForSelector('.kode');const kode=await tv.locator('.kode').innerText();
const inn=async n=>{const p=await side(360,640,true,'#'+kode);await p.fill('#navn',n);await p.click('.go');await p.waitForSelector('text=Du er med');return p};
const A=await inn('Bjørn'),B=await inn('Kari'),C=await inn('Ola'),X=await inn('Utkast');const alle=[A,B,C];
const stand=()=>tv.evaluate(()=>({kode:G.code,ph:G.ph,sjef:G.pl[G.master]?.n,pl:Object.fromEntries(Object.values(G.pl).filter(p=>!p.bot).map(p=>[p.n,p.c]))}));
await A.click('text=Spillere og lyd');for(let i=0;i<2;i++)await A.click('[data-kast]:near(:text("Utkast"),40)').catch(()=>{});await X.waitForSelector('text=Du er tatt ut');await A.click('#hb');
const for0=await stand();krev('tre spillere',Object.keys(for0.pl).length===3&&for0.sjef==='Bjørn');
const tilSpill=async(id,sideTv,mob,h1)=>{await A.waitForSelector('text=Bytt spill');await A.locator('[data-x=bytt]').click();await A.click(`[data-til=${id}]`);await A.screenshot({path:D+`by-valg-${id}.png`});await A.click('[data-bytt]');await tv.waitForURL(sideTv);await tv.waitForFunction(()=>typeof G!=='undefined'&&G&&Object.values(G.pl).filter(p=>!p.bot).length===3);
 for(const p of alle){await p.waitForURL(u=>u.pathname.endsWith(mob)&&u.hash==='#'+kode);await p.waitForFunction(()=>typeof S!=='undefined'&&S&&S.ph==='lobby'&&!!S.pl[me]&&!pane)}
 await tv.waitForTimeout(600);const s=await stand();krev(`${id}: samme kode, spillere, farger og styring`,s.kode===kode&&s.ph==='lobby'&&s.sjef==='Bjørn'&&JSON.stringify(Object.entries(s.pl).sort())===JSON.stringify(Object.entries(for0.pl).sort()));krev(`${id}: navnet på TV-en`,(await tv.locator('header h1').textContent()).trim()===h1);await A.waitForTimeout(300);await tv.screenshot({path:D+`by-tv-${id}.png`});await A.screenshot({path:D+`by-mob-${id}.png`});krev('ingen er kastet ut',!(await B.locator('#f').count())&&!(await C.locator('#f').count()))};
await tilSpill('quiz',/quiz-tv\.html$/,'quiz.html','ForgeQuiz');
await A.click('[data-k=start]');for(const p of alle)await p.waitForFunction(()=>S.ph==='ask');
// midt i en runde, fra menyen
await A.click('#hb');await A.waitForSelector('h1:has-text("Pause")');await tilSpill('junior',/junior$/,'quiz.html','ForgeJunior');
await tilSpill('iqtest',/iqtest-tv\.html$/,'iqtest.html','ForgeIQ');
await tilSpill('rumble',/rumble-tv\.html$/,'rumble.html','ForgeRumble');
await A.click('[data-k=start]');for(const p of alle)await p.waitForFunction(()=>S.ph==='aim');
// TV-en lastes på nytt: samme spill, samme runde
await tv.reload();await tv.waitForFunction(()=>typeof G!=='undefined'&&G&&G.ph==='aim');krev('omlasting beholder spillet',(await stand()).kode===kode);
await A.waitForFunction(()=>S.ph==='aim');await A.click('#hb');await A.waitForSelector('h1:has-text("Pause")');await tilSpill('hundre',/\/tv\.html$/,'/live/','Forge0-100');
await A.click('[data-k=start]');for(const p of alle)await p.waitForSelector('.keys');krev('spillet kan startes etter fire bytter',(await stand()).ph==='ask');
// uten nett blir TV-en i spillet den har
await tv.route('**/quiz-tv.html*',r=>r.abort());krev('TV uten nett blir stående',await tv.evaluate(async()=>!(await Bytt.til('quiz'))&&!Bytt.ute&&G.ph==='ask'));await tv.unroute('**/quiz-tv.html*');
// fra PC-en med mus
await tv.evaluate(()=>kommando('slutt'));await tv.waitForFunction(()=>G.ph==='lobby'||G.ph==='end');await tv.click('#kn [data-k=spill]');await tv.waitForSelector('#bytt[open]');await tv.screenshot({path:D+'by-vindu.png'});await tv.click('#bytt [data-til=quiz]');await tv.waitForURL(/quiz-tv/);for(const p of alle)await p.waitForFunction(()=>location.pathname.endsWith('quiz.html')&&typeof S!=='undefined'&&S?.ph==='lobby'&&!!S.pl[me]);
// et annet spill åpnet fra forsiden tar over rommet
await tv.goto('http://localhost:8123/live/rumble-tv.html');for(const p of alle)await p.waitForFunction(()=>location.pathname.endsWith('rumble.html')&&typeof S!=='undefined'&&S?.ph==='lobby'&&!!S.pl[me]);krev('åpnet fra forsiden: samme rom',(await stand()).kode===kode);
// ny gjest med koden
const N2=await side(360,640,true,'#'+kode);await N2.fill('#navn','Ny');await N2.click('.go');await N2.waitForFunction(()=>location.pathname.endsWith('rumble.html')&&typeof S!=='undefined'&&!!S?.pl[me],null,{timeout:40000});const s=await stand();krev('ny spiller får egen farge',new Set(Object.values(s.pl)).size===4&&!s.pl.Utkast);
if(err.length)throw Error('sidefeil '+err);await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,700));process.exit(1)})
