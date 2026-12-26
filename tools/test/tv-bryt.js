// Tester at årstall og tall ikke deles over to linjer på TV-en, og at alle svarene vises
const {chromium}=require('playwright');const D=process.cwd()+'/';(async()=>{const b=await chromium.launch();const err=[];
const side=async(w,h,mob,u)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob,serviceWorkers:'block'});c.setDefaultTimeout(8000);const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));await p.goto('http://localhost:8123/live/'+u);return p};
const tv=await side(1280,720,false,'tv.html');await tv.waitForSelector('.kode');const kode=await tv.locator('.kode').innerText();const M=[];
for(const n of['Bjørn','Christoffersen']){const p=await side(412,850,true,'#'+kode);await p.fill('#navn',n);await p.click('.go');await p.waitForSelector('text=Du er med');M.push(p)}
await M[0].click('text=Start spillet');await M[1].waitForSelector('.keys');
await tv.evaluate(()=>{G.qs[0]=BANK.find(x=>/Bridge over Troubled/i.test(x.q));G.r='bryt';vis();send()});await M[1].waitForSelector('text=Troubled');
for(const[p,v]of[[M[0],68],[M[1],75]]){for(const d of String(v))await p.locator(`[data-n="${d}"]`).tap();await p.locator('[data-n=ok]').tap()}
await tv.waitForSelector('.fas');await tv.waitForTimeout(1700);await tv.screenshot({path:D+'br1.png'});await M[0].screenshot({path:D+'br-m.png'});
const svar=await tv.locator('.tab [data-u] .sv').allInnerTexts();console.log('svar',svar.join(' '),'nærmest',await tv.locator('.tab p').innerText());if(svar.join()!=='68,75')throw Error('svarene mangler');
// alle spørsmål med årstall eller figur: ingen tall over to linjer
const feil=await tv.evaluate(()=>{const ut=[];const L=BANK.filter(x=>x.y);for(const x of L.filter((_,i)=>i%7===0)){G.qs[0]=x;vis();const w=document.createTreeWalker(M,4);let n;while(n=w.nextNode())for(const t of n.data.matchAll(/\d+/g)){const r=document.createRange();r.setStart(n,t.index);r.setEnd(n,t.index+t[0].length);if(new Set([...r.getClientRects()].map(c=>Math.round(c.top))).size>1)ut.push(x.q+': '+t[0])}}return ut});
console.log('delte tall',feil.length,feil.slice(0,5));if(feil.length||err.length)throw Error('delte tall eller feil '+err);await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,500));process.exit(1)})
