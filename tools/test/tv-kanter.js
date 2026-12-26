// Tester 13 mobiler, tatt ut, tid ute, styrer borte, nettbrudd
const {chromium}=require('playwright');const D=process.cwd()+'/';(async()=>{const b=await chromium.launch();const err=[];
const side=async(w,h,mob,u)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob,serviceWorkers:'block'});c.setDefaultTimeout(7000);const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));await p.goto('http://localhost:8123/live/'+u);return p};
const tv=await side(1920,1080,false,'tv.html');await tv.waitForSelector('.kode');const kode=await tv.locator('.kode').innerText();const M=[];
const inn=async(n,h=640)=>{const p=await side(360,h,true,'#'+kode);await p.fill('#navn',n);await p.click('.go');await p.waitForSelector('text=Du er med');return p};
for(const n of['Mor','Far','<b>Ola</b>'])M.push(await inn(n));for(let i=0;i<10;i+=5)M.push(...await Promise.all([0,1,2,3,4].map(k=>inn('Spiller '+(i+k)))));
await tv.waitForFunction(()=>document.querySelectorAll('.fl span').length===13);await tv.screenshot({path:D+'k1.png'});
await M[0].click('text=Spillere og lyd');await M[0].click('[data-kast]');await M[0].click('text=Sikker?');await tv.waitForFunction(()=>document.querySelectorAll('.fl span').length===12);await tv.waitForTimeout(500);const kast=(await Promise.all(M.map(p=>p.getByText('Du er tatt ut av spillet').count()))).join('');console.log('kastet ut',kast);
await M[0].click('.nede .go');await M[0].click('text=Start spillet');await M[5].waitForSelector('.keys');
const L=await tv.evaluate(()=>{const l=BANK.filter(b=>b.q.length>150).sort((a,b)=>b.q.length-a.q.length)[0]||BANK.slice().sort((a,b)=>b.q.length-a.q.length)[0];G.qs[0]=l;vis();send();return l.q.length});await M[0].waitForTimeout(400);console.log('lengste spm',L,'mobil 640 rull',await M[0].evaluate(()=>M.scrollHeight-M.clientHeight));await M[0].screenshot({path:D+'k-m.png'});await tv.screenshot({path:D+'k2.png'});
const i=M.findIndex((p,k)=>k&&kast[k]==='0'),j=M.findIndex((p,k)=>k>i&&kast[k]==='0');
await M[i].locator('[data-n="8"]').tap();await M[j].locator('[data-n="9"]').tap();await M[j].locator('[data-n=ok]').tap(); // i taster uten å sende: skal sendes når tiden går ut
await tv.evaluate(()=>{dl=N.tid()+1500;send()});await M[i].waitForSelector('text=/^Svaret er$/',{timeout:6000});console.log('tid ute: usendt tall ble',(await M[i].locator('.kort b').first().innerText()),'| uten svar:',(await M[0].locator('.kort').allInnerTexts()).join(' / ').replace(/\n/g,' '));
await tv.waitForTimeout(1600);await tv.screenshot({path:D+'k3.png'});
// styreren forsvinner
const f=await tv.evaluate(()=>G.pl[G.master].n);await tv.evaluate(()=>{const m=G.master;window.x=setInterval(()=>{if(P[m])P[m].t=1},20)});await tv.waitForFunction(f=>G.pl[G.master].n!==f,f);const ny=await tv.evaluate(()=>G.pl[G.master].n);const n2=M[(await Promise.all(M.map(p=>p.getByText('Neste spørsmål').count()))).findIndex((c,k)=>c&&k)]||null;await M[0].waitForTimeout(500);let ns=null;for(const p of M.slice(1))if(await p.getByText('Neste spørsmål').count())ns=p;console.log('styrer',f,'->',ny,'har neste-knapp',!!ns);
await ns.click('text=Neste spørsmål');await tv.waitForSelector('.ur');await tv.evaluate(()=>clearInterval(x));
// nettbrudd på en mobil
const p=ns;await p.waitForSelector('.keys');await p.context().setOffline(true);await p.locator('[data-n="5"]').tap();await p.locator('[data-n=ok]').tap();await p.waitForTimeout(900);await p.context().setOffline(false);await tv.waitForFunction(()=>Object.values(G.pl).some(p=>p.v===5),null,{timeout:9000});console.log('svar kom fram etter nettbrudd');
await tv.keyboard.press('ArrowRight');await tv.waitForSelector('#sikker');await tv.waitForTimeout(600);await tv.click('#sikker [data-ja]');await tv.waitForSelector('.fas');for(let k=0;k<40&&!(await tv.locator('.pall').count());k++){await tv.evaluate(()=>neste());await tv.waitForTimeout(40)}await tv.waitForTimeout(1800);await tv.screenshot({path:D+'k4.png'});
console.log('b-tagg slapp inn?',await tv.locator('.tab .nm b').count(),'feil',[...new Set(err)]);await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,500));process.exit(1)})
