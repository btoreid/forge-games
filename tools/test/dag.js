// Tester dagens oppgaver: samme brett for alle, egen lagring ved siden av den vanlige runden, rekke, og vei videre fra sluttkortet
const {chromium}=require('playwright');const D=process.cwd()+'/',U=process.env.URL||'http://localhost:8123/';(async()=>{const b=await chromium.launch();const err=[];const krev=(t,v)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
const NAA='2026-12-29T10:00:00';
const ny=async(init,t=NAA)=>{const c=await b.newContext({viewport:{width:360,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});c.setDefaultTimeout(9000);const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));await p.clock.install({time:new Date(t)});if(init)await p.addInitScript(init);await p.goto(U);await p.waitForSelector('#dag .dagrad button');return p};
const les=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k),kjent=()=>{localStorage['forgegames.hjelp']??='duko,place,water,hammer,pairs,chain,blast'};
const a=await ny(kjent),c=await ny(kjent);
await a.screenshot({path:D+'dag-hub.png'});krev('ForgeHammer er ikke med før læretida er over',await a.locator('#dag .dagrad button').count()===5);
const start=async(p,g)=>{await p.click(`[data-dag=${g}]`);await p.waitForSelector('#hub',{state:'hidden'});await p.clock.runFor(1500)};
const hjem=async p=>{await p.goBack();await p.waitForSelector('#hub',{state:'visible'});await p.clock.runFor(500)};
// den vanlige runden står urørt
await a.click('#hub .tile[data-go=duko]');await a.clock.runFor(1500);const f=await les(a,'forgeduko.v1');await a.locator('#board .cell').nth(5).click();await a.clock.runFor(500);await hjem(a);
const brett={};for(const[g,k,x]of[['duko','forgeduko.v1','reg'],['place','forgeplacement.v1','t'],['water','forgewater.v1','start'],['pairs','forgepairs.v1','L'],['chain','forgechain.v1','T0']]){
  await start(a,g);await start(c,g);const s=await les(a,k+'.dag'),t=await les(c,k+'.dag');krev(g+': samme brett på to telefoner',s.dag==='2026-12-29'&&JSON.stringify(s[x])===JSON.stringify(t[x])&&JSON.stringify(s.pcs)===JSON.stringify(t.pcs));krev(g+': nivået skrives ikke over',await a.evaluate(k=>localStorage[k+'.lvl']??localStorage[k.replace('.v1','.lvl')],k)!=='0'||g=='duko');brett[g]=s;await a.screenshot({path:D+`dag-${g}.png`});await hjem(a);await hjem(c)}
await a.click('#hub .tile[data-go=duko]');await a.clock.runFor(1000);const e=await les(a,'forgeduko.v1');krev('egen runde i ForgeDuko står, med krysset',JSON.stringify(e.reg)===JSON.stringify(f.reg)&&e.m[5]===1&&!e.dag);await hjem(a);
// løs dagens duko
await start(a,'duko');for(const i of brett.duko.sol){const l=a.locator('#board .cell').nth(i);if((await a.evaluate(()=>1)))await l.click();await a.clock.runFor(60);await l.click();await a.clock.runFor(500)}
await a.clock.runFor(1500);krev('sluttkortet forteller om rekka: '+await a.innerText('#endText'),/1 dag på rad/.test(await a.innerText('#endText')));krev('ingen nivåvelger på dagens',await a.locator('#dukoLvlBox').isHidden());await a.screenshot({path:D+'dag-slutt.png'});
await a.click('#endMain');await a.waitForSelector('#fp',{state:'visible'});await a.clock.runFor(1000);krev('Neste oppgave går til ForgePlacement',await a.evaluate(()=>document.body.dataset.view)==='place');await hjem(a);krev('tilbake går rett til menyen, med hake',await a.locator('#dag [data-dag=duko].ok').count()===1);
// løst igjen viser kortet; vanlig runde etterpå får nivåvelgeren tilbake
await start(a,'duko');krev('løst brett viser sluttkortet',await a.locator('#endOv').isVisible());await a.keyboard.press('Escape');await a.locator('#endOv [data-home]').click();await a.clock.runFor(500);
// rekke, siste oppgave og ny dag
const r=await ny(()=>{localStorage['forgegames.hjelp']??='duko,place,water,hammer,pairs,chain';localStorage['forgehammer.taught']='1';localStorage['forgehammer.day']='{"d":20261229,"q":91,"n":3}';localStorage['forgegames.dag']??='{"2026-12-27":{"duko":"4:00"},"2026-12-28":{"water":"30 trekk"}}'});
krev('rekke på tre med dagens smistykke',/3 dager på rad/.test(await r.innerText('#dag h3'))&&/91 %/.test(await r.innerText('[data-dag=hammer]')));
krev('teksten får plass i hver rute',await r.evaluate(()=>[...document.querySelectorAll('.dagrad button')].every(b=>b.scrollWidth<=b.clientWidth)&&document.documentElement.scrollWidth<=innerWidth));await start(r,'water');const lsn=await r.evaluate(()=>{const t=JSON.parse(localStorage['forgewater.v1.dag']);return FW_SOLVER.solve(t.t,t.cap)});
for(const[i,j]of lsn){await r.locator('.wtt').nth(i).click();await r.clock.runFor(100);await r.locator('.wtt').nth(j).click();await r.clock.runFor(1500)}
await r.clock.runFor(1000);krev('vann løst: '+await r.innerText('#wtWinText'),/3 dager på rad/.test(await r.innerText('#wtWinText')));await r.click('#wtWinOv [data-home]');await r.clock.runFor(600);await r.screenshot({path:D+'dag-hub2.png'});
await start(r,'hammer');krev('dagens smistykke starter',(await les(r,'forgehammer.v1')).day===20261229);await hjem(r);
await r.evaluate(()=>{const v=JSON.parse(localStorage['forgegames.dag']);Object.assign(v['2026-12-29'],{duko:'1:00',place:'2:00',pairs:'x',chain:'x'});localStorage['forgegames.dag']=JSON.stringify(v);forgeDag.vis()});krev('alt løst: kan dele',await r.locator('#dag .del').isVisible());
await r.clock.setSystemTime(new Date('2026-12-30T07:00:00'));await r.evaluate(()=>forgeDag.vis());krev('ny dag, nye oppgaver, rekka står',await r.locator('#dag .ok').count()===0&&/3 dager/.test(await r.innerText('#dag h3')));
await start(r,'water');krev('nytt brett',(await les(r,'forgewater.v1.dag')).dag==='2026-12-30');await hjem(r);await r.click('[data-k=barn]');krev('ikke under For barn',await r.locator('#dag').isHidden());
if(err.length)throw Error(err);await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,500));process.exit(1)})
