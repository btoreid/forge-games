// Koble til TV-en én gang: samme QR-kode i alle spill, mobilen sier «Tilkoblet TV-en», og den som skanner på nytt, kommer rett inn igjen som samme spiller
const {chromium}=require('playwright');const D=process.cwd()+'/',U='http://localhost:8123/live/';(async()=>{const b=await chromium.launch();const err=[];const krev=(t,v)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
const side=async(w,h,mob,u)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob,serviceWorkers:'block'});c.setDefaultTimeout(12000);const p=await c.newPage();p.on('pageerror',e=>err.push(u+' '+e.message));await p.goto(U+u);return p};
const tv=await side(1280,720,false,'stue-tv.html');await tv.waitForSelector('.kode');const kode=await tv.locator('.kode').innerText(),qr=()=>tv.locator('.qr svg path').getAttribute('d');const qr0=await qr();
krev('ny TV ber om skanning',/Skann koden/.test(await tv.innerText('#m')));await tv.screenshot({path:D+'stue-tv-tom.png'});
const inn=async(n,w=360,h=640)=>{const p=await side(w,h,true,'stue.html#'+kode);await p.fill('#navn',n);await p.click('.go');await p.waitForSelector('#tilk:has-text("Tilkoblet TV-en")');return p};
const A=await inn('Bjørn'),B=await inn('Kari',320,568),C=await inn('Ola',412,850),alle=[A,B,C];await A.waitForSelector('text=3 er tilkoblet');await tv.waitForTimeout(300);await tv.screenshot({path:D+'stue-tv.png'});await B.screenshot({path:D+'stue-mob.png'});
await A.click('[data-til=quiz]');await A.screenshot({path:D+'stue-valg.png'});await A.click('[data-bytt]');await tv.waitForURL(/quiz-tv/);
const fulgt=async(mob,navn)=>{for(const p of alle){await p.waitForURL(u=>u.pathname.endsWith(mob));await p.waitForSelector(`#tilk.ny:has-text("Du er fortsatt tilkoblet"):has-text("${navn}")`);krev(navn+': ingen sideveis rulling',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
 await tv.waitForSelector('h2:has-text("Dere er fortsatt tilkoblet")');krev(navn+': samme QR-kode og romkode',await qr()===qr0&&await tv.locator('.kode').innerText()===kode);krev(navn+': alt på TV-en får plass',await tv.evaluate(()=>{const m=M.getBoundingClientRect();return[...M.querySelectorAll('h2,p,.kode,.fl,.rgl')].every(e=>{const r=e.getBoundingClientRect();return r.bottom<=innerHeight&&r.top>=0&&r.right<=innerWidth})}));await tv.screenshot({path:D+`stue-tv-${navn}.png`});await B.screenshot({path:D+`stue-mob-${navn}.png`})};
await fulgt('quiz.html','ForgeQuiz');
// noen skanner koden på nytt i samme nettleser: rett inn som samme spiller
await B.goto(U+'stue.html#'+kode);await B.waitForURL(/quiz\.html/);await B.waitForSelector('#tilk');await tv.waitForTimeout(500);krev('skannet på nytt: fortsatt tre spillere',await tv.evaluate(()=>Object.keys(G.pl).length)===3&&!(await B.locator('#f').count()));
for(const[id,url,mob,navn]of[['iqtest',/iqtest-tv/,'iqtest.html','ForgeIQ'],['rumble',/rumble-tv/,'rumble.html','ForgeRumble'],['escape',/escape-tv/,'escape.html','ForgeEscape'],['hundre',/\/tv\.html/,'/live/','Forge0-100']]){await A.click('[data-x=bytt]');await A.click(`[data-til=${id}]`);await A.click('[data-bytt]');await tv.waitForURL(url);await fulgt(mob,navn)}
// under spillet er stripa bare en prikk
await A.click('[data-k=start]');for(const p of alle)await p.waitForSelector('.keys');krev('stripa er borte under spillet',await B.evaluate(()=>document.querySelector('#tilk').className==='')&&await B.evaluate(()=>document.body.classList.contains('tkp')));await B.screenshot({path:D+'stue-mob-spill.png'});
// uten nett sier stripa fra
// forlat: stripa er borte, og kodesiden er tilbake
await C.evaluate(()=>{ut('')});await C.waitForSelector('#f');krev('koblet fra',await C.locator('#tilk').isHidden());
// logget inn med Google: skanningen går rett inn, uten skjema. Gjester får skjemaet, og det gjør også den som forlot spillet og laster siden på nytt
{const c=await b.newContext({viewport:{width:360,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});c.setDefaultTimeout(12000);await c.addInitScript(()=>{localStorage['forge.konto']=JSON.stringify({u:'g1',e:'per@test.no',k:'k',r:'r',x:0,g:1})});const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));
await p.goto(U+'stue.html#'+kode);await p.waitForSelector('#tilk',{state:'attached'});await p.waitForFunction(()=>medlem);krev('innlogget går rett inn med navnet fra kontoen',await p.locator('#f').count()==0&&!!await tv.waitForFunction(()=>Object.values(G.pl).some(x=>x.n=='per')));
await p.evaluate(()=>{ut('')});await p.waitForSelector('#f');await p.reload();await p.waitForSelector('#f');krev('forlatt: skjemaet igjen',await p.locator('#navn').inputValue()=='per');await c.close()}
// adressen uten kode går til den felles siden
const X=await side(360,640,true,'');await X.waitForSelector('text=Koble til TV-en');krev('én inngang',X.url().endsWith('stue.html'));
if(err.length)throw Error('sidefeil '+err);await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,700));process.exit(1)})
