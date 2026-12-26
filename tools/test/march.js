// Tester ForgeMarch: start, hint, dagens vei, styring med finger, smia, at veien overlever omlasting, sluttkort, kjøp og forsiden
const {chromium}=require('playwright');const D=process.cwd()+'/';(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const err=[];const krev=(t,v)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
const U=process.env.URL||'http://localhost:8123/',c=await b.newContext({viewport:{width:360,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});c.setDefaultTimeout(9000);const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()=='error'&&!/ERR_|404/.test(m.text()))err.push(m.text())});
const S=f=>p.evaluate(`(()=>{const D=forgeMarch._dev,S=D.S;return ${f}})()`);
await p.goto(U+'#forge-march');await p.waitForTimeout(400);krev('rett på veien uten kort først',await p.locator('#hjelpSetOv').isHidden());
krev('står stille til man drar',await S('D.state')==='klar');await p.waitForTimeout(300);await p.screenshot({path:D+'march-1.png'});
await p.mouse.move(180,500);await p.mouse.down();await p.mouse.move(260,500,{steps:4});await p.waitForTimeout(900);
krev('følget går og følger fingeren',await S('D.state==="gaar"&&S.z>1&&S.x>1'));await p.mouse.up();krev('første hint kommer',await p.waitForSelector('#mrTip.on').then(()=>true));
await p.click('#mrSetBtn');const z=await S('S.z');await p.waitForTimeout(400);krev('innstillinger stopper marsjen',await S('S.z')===z);krev('lyd og hjelp finnes i innstillingene',await p.locator('#mrSetOv [data-lyd]').count()==1);await p.click('#mrSetDone');
// fram til smia
await S('(S.n=30,S.foes=[],S.q=[],S.items=[],S.z=S.end-1,1)');await p.waitForSelector('#mrForge:not([hidden])');await p.waitForTimeout(500);await p.screenshot({path:D+'march-2.png'});
krev('tre valg i smia',await p.locator('#mrPick button').count()==3);krev('valgene får plass',await p.evaluate(()=>document.querySelector('#mrPick button:last-child').getBoundingClientRect().bottom<=innerHeight));
await p.locator('#mrPick button').first().click();krev('valget teller',await S('Object.keys(S.mods).length')===1&&await S('S.leg')===1);const n=await S('S.n');
await p.reload();await p.waitForTimeout(500);krev('veien fortsetter fra smia etter omlasting',await S('S.leg')===1&&await S('S.n')===n&&await S('D.state')==='klar');
// vinn
await p.mouse.move(180,500);await p.mouse.down();await p.mouse.move(182,500);await p.mouse.up();
await S('(S.leg=3,S.q=[],S.foes=[],S.items=[],S.ore=80,S.phase="smie",MRC.forge(S,"folk"),document.getElementById("mrForge").hidden=true,S.z=S.end-.5,1)');
await p.waitForSelector('#mrBoss:not([hidden])');await p.waitForTimeout(600);await p.screenshot({path:D+'march-3.png'});await S('(S.boss.hp=0,1)');
await p.waitForSelector('#mrEndOv:not([hidden])');await p.waitForTimeout(400);await p.screenshot({path:D+'march-4.png'});krev('varden brenner',/Varden brenner/.test(await p.innerText('#mrEndTitle')));
krev('sluttkortet får plass',await p.evaluate(()=>{const k=document.querySelector('#mrEndOv .card');return k.scrollHeight<=k.clientHeight+1}));
const m=+await p.innerText('#mrBank');await p.click('#mrUps [data-u=kraft]');krev('smikjøp trekker malm',+await p.innerText('#mrBank')<m);
await p.click('#mrGo');krev('neste vei',await S('S.road')===2);await S('(S.n=1,S.x)');
await p.mouse.move(180,500);await p.mouse.down();await p.mouse.move(182,500);await p.mouse.up();await S('(MRC.step(S,.01),S.foes.push({t:"klump",x:S.x,z:S.z+.5,hp:99,max:99,sh:0,r:1,v:1,off:0,ph:0,fl:0,arm:0}),1)');
await p.waitForSelector('#mrEndOv:not([hidden])');krev('tap gir nytt forsøk på samme vei',/Prøv igjen/.test(await p.innerText('#mrGo'))&&/Vei 2/.test(await p.innerText('#mrEndText')));
await p.evaluate(()=>{const P=forgeMarch._dev.P;P.lit=2;P.road=3});await p.click('#mrGo');await p.click('#mrDay');krev('dagens vei starter',await S('S.sd>0&&S.road===10')&&/Dagens vei/.test(await p.innerText('#mrMsg')));
await p.mouse.move(180,500);await p.mouse.down();await p.mouse.move(182,500);await p.mouse.up();await S('(S.leg=3,S.q=[],S.foes=[],S.items=[],S.phase="smie",MRC.forge(S,"folk"),S.z=S.end-.1,MRC.step(S,.05),S.boss.hp=0,1)');
await p.waitForSelector('#mrEndOv:not([hidden])');krev('rekka teller',/1 dag på rad/.test(await p.innerText('#mrEndText')));await p.click('#mrGo');krev('tilbake på egen vei',await S('!S.sd&&S.road===3'));
await p.click('#mr [data-home]');await p.waitForSelector('#hub',{state:'visible'});krev('forsiden viser vardene',/2 varder tent/.test(await p.innerText('#stMarch')));
if(err.length)throw Error(err.join('|'));// a new player: Lett, the hint never lies on the labels, the first trip always pays for one upgrade
{const ny=async f=>{const c=await b.newContext({viewport:{width:360,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});if(f)await c.addInitScript(f);const p=await c.newPage();await p.goto(U+'#forge-march');await p.waitForTimeout(400);return p};
let p=await ny();krev('ny spiller starter på Lett',await p.evaluate(()=>forgeMarch._dev.S.lvl)===0);await p.evaluate(()=>forgeMarch._dev.go());await p.waitForSelector('#mrTip.on');
let luft=99;for(let i=0;i<8;i++){luft=Math.min(luft,await p.evaluate(()=>{const t=document.getElementById('mrTip'),b=t.getBoundingClientRect().bottom;return t.classList.contains('on')?Math.min(99,...[...document.querySelectorAll('#mrTags .e')].filter(e=>+e.style.opacity>.1).map(e=>e.getBoundingClientRect().top-b)):99}));await p.waitForTimeout(120)}krev('hintet dekker ikke skiltene',luft>=0);
await p.evaluate(()=>{const S=forgeMarch._dev.S;S.foes=[];S.n=0;S.phase='tapt';S.ev.push({t:'slutt'})});await p.waitForSelector('#mrEndOv:not([hidden])');krev('første tur gir råd til én oppgradering',await p.locator('#mrUps button:not(:disabled)').count()>0);
p=await ny(()=>{const o=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return/webgl/.test(k)?null:o.call(this,k,...a)}});await p.mouse.click(180,400);krev('uten 3D står det en beskjed',await p.evaluate(()=>document.getElementById('mrMsg').classList.contains('on')))}
// the weapon road: chosen before the start, a lock opens at zero and gives the weapon, no stops at a smithy
{const c=await b.newContext({viewport:{width:360,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});c.setDefaultTimeout(9000);const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));await p.goto(U+'#forge-march');await p.waitForTimeout(400);await p.click('#mrMode [data-m=v]');
const E=f=>p.evaluate(`(()=>{const D=forgeMarch._dev,S=D.S;return ${f}})()`);krev('våpenveien velges før start',await E('S.v')===1);await p.evaluate(()=>forgeMarch._dev.go());krev('valget er borte på veien',await p.locator('#mrMode').isHidden());
await p.waitForFunction(()=>forgeMarch._dev.S.items.some(i=>i.t=='laas'&&i.h));krev('låsen viser hvor mange slag som er igjen',/\d+/.test(await p.locator('#mrTags .l em').first().innerText()));
await E('(()=>{const i=S.items.find(i=>i.t=="laas"),k=i.a.k=="vaapen"?"a":"b";S.foes=[];S.q=[];i[k].h=1;S.tx=S.x=k=="a"?-2:2})()');await p.waitForFunction(()=>forgeMarch._dev.S.w>0);krev('våpenet er låst opp',await E('S.w')===1);
await E('(S.foes=[],S.items=[],S.q=[],S.laid=[],S.z=S.end-.1,1)');await p.waitForFunction(()=>forgeMarch._dev.S.leg==1);krev('ingen stopp mellom strekningene',await E('S.phase')==='march'&&await p.locator('#mrForge').isHidden())}
// a shut lock takes those who run into it; the giant walks at the band, hits it, and a loss costs half the ore
{const c=await b.newContext({viewport:{width:360,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});c.setDefaultTimeout(20000);await c.addInitScript(()=>{localStorage['forgemarch.v1']=JSON.stringify({road:4,vroad:4,mode:'v',ore:9,up:{folk:2,kraft:2,varme:1,herd:1},lit:3,best:900})});const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));await p.goto(U+'#forge-march');await p.waitForTimeout(400);
const r=await p.evaluate(()=>{const o={},laas=x=>{const S=MRC.start(4,0,{folk:4,kraft:2,varme:0,herd:0},null,0,1);S.n=40;S.q=[];S.foes=[];const e=()=>({k:'vaapen',n:0,h:999});S.items=[{t:'laas',z:S.z+3,h:1,a:e(),b:e()}];S.items[0].a.h=S.items[0].b.h=999;S.x=S.tx=x;for(let i=0;i<90&&!S.items[0]?.got;i++){S.tx=x;MRC.step(S,1/60)}return S.n};
o.rett=laas(-2);o.midt=laas(0);
const S=MRC.start(3,0,{folk:4,kraft:2,varme:0,herd:0},null,0,0);S.leg=3;S.phase='smie';MRC.forge(S,'folk');S.q=[];S.foes=[];S.items=[];S.n=40;S.z=S.end-.1;let slag=0,z=0,steg=0;S.x=S.tx=0;for(let i=0;i<60*60&&S.phase!='tapt';i++){MRC.step(S,1/60);if(S.boss.on){if(!z)z=S.boss.z-S.z;S.boss.hp=S.boss.max}for(const e of S.ev){if(e.t=='slag')slag++;if(e.t=='steg')steg++}S.ev.length=0}o.fase=S.phase;o.slag=slag;o.steg=steg;o.fra=z;o.til=S.boss.z-S.z;return o});
krev('lukket kiste tar dem som treffer den',r.rett<30);krev('midt mellom kistene går det bra',r.midt==40);krev('kjempen går mot følget',r.steg>2&&r.til<r.fra-2);krev('kjempen slår og vinner hvis han ikke faller',r.slag>0&&r.fase=='tapt');
await p.evaluate(()=>{const D=forgeMarch._dev,S=D.S;D.go();S.ore=100;S.foes=[];S.items=[];S.n=0;S.phase='tapt';S.ev.push({t:'slutt'})});await p.waitForTimeout(700);krev('tapet vises på skjermen',+await p.evaluate(()=>getComputedStyle(document.getElementById('mrHurt')).opacity)==1);
await p.waitForSelector('#mrEndOv:not([hidden])');krev('halve malmen er tapt',/Halvparten av malmen er tapt/.test(await p.innerText('#mrEndText')))}
if(err.length)throw Error(err.join('|'));
await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,500));process.exit(1)});
