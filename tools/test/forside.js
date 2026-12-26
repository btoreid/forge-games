// Tester forsiden: Spill sammen øverst, favoritter og knappene for TV og én mobil
const {chromium}=require('playwright');const D=process.cwd()+'/';(async()=>{const b=await chromium.launch();const err=[];const krev=(t,v)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
const c=await b.newContext({viewport:{width:360,height:740},hasTouch:true,isMobile:true,serviceWorkers:'block'});c.setDefaultTimeout(7000);const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));
await p.addInitScript(()=>{localStorage['forgegames.order']??='["water","hundre","duko"]';localStorage['forgegames.favs']??='["hundre","water"]'});
await p.goto('http://localhost:8123/');await p.waitForSelector('.felles .tile');const hd=()=>p.locator('#hub .tilehd:visible').allInnerTexts();
krev('overskrifter '+await hd(),(await hd()).join().toLowerCase()==='spill sammen,favoritter,alle spill');krev('Forge0-100 bare øverst',await p.locator('[data-go=hundre]').count()===1&&await p.locator('.felles [data-go=hundre]').count()===1&&await p.locator('.favs .tile').count()===1);
krev('ingen sideveis rulling',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.screenshot({path:D+'forside.png'});
await p.click('text=På én mobil');await p.waitForSelector('#nhApp [data-a=start]');await p.goto('http://localhost:8123/#');await p.evaluate(()=>{localStorage.removeItem('forgegames.view')});await p.reload();
await p.click('.livevalg [data-tv]');await p.waitForSelector('#kode');krev('TV-knappen åpner bli med-siden',p.url().includes('/live/'));if(err.length)throw Error(err);await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,500));process.exit(1)})
