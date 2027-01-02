// ForgeRumble alene uten nett: flisa på forsiden, lageret i sw.js og en start uten nett
const {chromium}=require('playwright');const D=process.cwd()+'/';(async()=>{const b=await chromium.launch({args:['--disable-3d-apis']});const err=[];const krev=(t,v)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
const URL='http://localhost:8123/live/rumble-tv.html?alene';
// uten nett: forsiden legger spillet i lageret, og flisa fører rett til det
const c=await b.newContext({viewport:{width:390,height:780},hasTouch:true,isMobile:true});c.setDefaultTimeout(12000);const q=await c.newPage();q.on('pageerror',e=>err.push('nett '+e.message));await q.goto('http://localhost:8123/index.html');await q.evaluate(()=>navigator.serviceWorker.ready);await q.waitForFunction(()=>navigator.serviceWorker.controller);
await q.click('.rute[data-k=action]');await q.locator('[data-go=rumble]').waitFor();await c.setOffline(true);await q.goto(URL);await q.click('[data-a=start]');await q.waitForFunction(()=>G.ph==='aim');krev('virker uten nett',true);
console.log('feil',err);await b.close();process.exit(err.length?1:0)})().catch(e=>{console.log('STOPP',e.message.slice(0,500));process.exit(1)})
