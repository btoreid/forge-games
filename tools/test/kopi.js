// Tester sikkerhetskopien: kode fra én telefon hentes inn på en annen, også når den nye har en runde i gang, og ødelagt kode avvises
const {chromium}=require('playwright');const D=process.cwd()+'/',U=process.env.URL||'http://localhost:8123/';(async()=>{const b=await chromium.launch();const err=[];const krev=(t,v)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
const ny=async()=>{const c=await b.newContext({viewport:{width:360,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block',permissions:['clipboard-read','clipboard-write'],acceptDownloads:true});c.setDefaultTimeout(9000);const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));await p.goto(U);await p.waitForSelector('#omBtn');return p};
const a=await ny(),c=await ny();
await a.evaluate(()=>{localStorage['forgeblast.best']='4321';localStorage['forgegames.favs']='["water"]';localStorage['forge.live.navn']='Kari'});const brett=await a.evaluate(()=>localStorage['forgeduko.v1']);
await a.click('#omBtn');await a.waitForTimeout(350);await a.screenshot({path:D+'kopi.png'});krev('kortet får plass i bredden',await a.evaluate(()=>{const k=document.querySelector('.om');return k.scrollWidth<=k.clientWidth}));
await a.click('#omKode');await a.waitForFunction(()=>/kopiert/.test(omSvar.textContent));const kode=await a.evaluate(()=>navigator.clipboard.readText());console.log('    tegn:',kode.length);
await c.click('#omBtn');await c.fill('#omInn',kode.slice(0,-40));await c.waitForFunction(()=>/ikke hel/.test(omSvar.textContent));krev('halv kode kan ikke hentes',await c.locator('#omHent').isDisabled());
const ond=await c.evaluate(async()=>{const s=JSON.stringify({t:1,d:{'forge100.v1':'"<img src=x onerror=alert(1)>"'}});const u=new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());return'FORGE1.'+btoa(String.fromCharCode(...u))});
await c.fill('#omInn',ond);await c.waitForTimeout(300);krev('kode med html avvises',await c.locator('#omHent').isDisabled());
await c.setInputFiles('#omVelg',{name:'k.txt',mimeType:'text/plain',buffer:Buffer.from(kode+'\n')});await c.waitForFunction(()=>/Kopi fra/.test(omSvar.textContent));await c.screenshot({path:D+'kopi-inn.png'});
await Promise.all([c.waitForNavigation(),c.click('#omHent')]);await c.waitForFunction(()=>/hentet inn/.test(omSvar.textContent));
const s=await c.evaluate(()=>({...localStorage}));krev('brett, rekord og favoritt er med',JSON.stringify(JSON.parse(s['forgeduko.v1']).reg)===JSON.stringify(JSON.parse(brett).reg)&&s['forgeblast.best']==='4321'&&await c.locator('.favs [data-go=water]').count()===1);krev('navn og rom fra TV-spillene er ikke med',!s['forge.live.navn']);
await c.keyboard.press('Escape');krev('Escape lukker',await c.locator('#omSetOv').isHidden());
if(err.length)throw Error(err);await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,500));process.exit(1)})
