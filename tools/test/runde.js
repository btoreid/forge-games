// Tester hele runder i begge svarmåter, uten nett, og alle spillene åpner
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const U='http://localhost:8123/';
const mk=async(w,h,o={})=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,...o});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log('CON',m.text()));return p};
await Promise.all([
(async()=>{for(const [mode,W,H] of [['each',412,860],['end',360,640]]){const p=await mk(W,H);await p.goto(U+'#kat-alle');await p.locator('[data-go=hundre]').scrollIntoViewIfNeeded();await p.waitForTimeout(400);await p.screenshot({path:process.cwd()+`/${mode}0.png`});await p.tap('[data-go=hundre] h2');await p.waitForTimeout(700);
const t=s=>p.tap('#nh '+s),w=()=>p.waitForTimeout(500);
for(const n of['Anna','Per','Kari','Ola']){await p.fill('#nhName',n);await t('#nhAdd button')}
await t('[data-a="n:5"]');await t(`[data-a="mode:${mode}"]`);await p.screenshot({path:process.cwd()+`/${mode}1.png`});await w();await t('.go');await w();
let exp=[0,0,0,0];const G=[20,100,7,0],rev=async()=>{const y=(await p.textContent("#nh .q-text")).includes("siste sifrene");let a=+await p.textContent('#nh .big');if(y)a%=100;G.forEach((g,i)=>{const e=Math.abs(g-a);exp[i]+=y?Math.min(e,100-e):e})};
for(let i=0;i<5;i++){for(const s of['20','100','7'])for(const c of s)await t(`[data-k="${c}"]`);if(!i)await p.screenshot({path:process.cwd()+`/${mode}2.png`});await t('.nx');if(!i)console.log(mode,'dempet',await p.locator('#nh .go.wait').count(),'avslørt',await p.locator('#nhNeedle').count());await t('[data-k="0"]');if(!i)console.log(mode,'klar',await p.locator('#nh .go.wait').count()===0);await w();await t('.go');await w();
if(mode==='each'){await rev();if(!i){await p.waitForTimeout(900);await p.screenshot({path:process.cwd()+'/each3.png'})}await t('.go');await w()}}
if(mode==='end')for(let i=0;i<5;i++){await rev();await t('.go');await w()}
console.log(mode,exp.join(),(await p.locator('#nh .rank').allInnerTexts()).join(';').replace(/\n/g,' '),'sw',await p.evaluate(()=>document.documentElement.scrollWidth));await p.screenshot({path:process.cwd()+`/${mode}4.png`});
await p.tap('#nh h1');await p.waitForTimeout(700);console.log('tilbake',await p.evaluate(()=>document.body.dataset.view))}})(),
(async()=>{const p=await mk(412,860);await p.goto(U);const v=await p.locator('.tile[data-go]:not([data-live^=live])').evaluateAll(x=>x.map(t=>t.dataset.go));for(const g of v){await p.evaluate(g=>document.querySelector(`[data-go=${g}]`).click(),g);await p.waitForTimeout(600);const s=await p.evaluate(()=>document.body.dataset.view);if(s!==g)console.log('FEIL visning',g,s);await p.evaluate(()=>history.back());await p.waitForTimeout(500)}console.log('alle spill åpner',v.length)})(),
(async()=>{const p=await mk(412,860);await p.goto(U);await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForTimeout(1500);await p.context().setOffline(true);await p.goto(U+'#forge-100');await p.reload();await p.waitForTimeout(500);console.log('offline',await p.evaluate(()=>document.body.dataset.view+' '+document.querySelectorAll('#nh .go').length))})()
]);await b.close()})().catch(e=>{console.log(e.message);process.exit(1)})
