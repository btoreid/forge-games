// Tester ForgeFloor: styring med finger, støping, alle gulvene, sluttkort, pause og forsiden
const {chromium}=require('playwright');const D=process.cwd()+'/';(async()=>{const b=await chromium.launch();const err=[];const krev=(t,v)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
const c=await b.newContext({viewport:{width:360,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});c.setDefaultTimeout(7000);const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));
await p.goto((process.env.URL||'http://localhost:8123/')+'#forge-floor');await p.waitForFunction(()=>window.forgeFloor?._s());await p.click('#hjelpOk');await p.waitForTimeout(400);
const s=f=>p.evaluate(f),r=await p.locator('#ffStage').boundingBox(),X=r.x+170,Y=r.y+300;
krev('venter på første drag',await s(()=>forgeFloor._s().t)==75);krev('første runde viser en løkke å følge',await s(()=>!!forgeFloor._s().guide));krev('ingen sideveis rulling',await s(()=>document.documentElement.scrollWidth<=innerWidth));
const n0=await s(()=>{const S=forgeFloor._s();S.ps.slice(1).forEach(q=>q.dead=99);const q=S.ps[0];q.x=q.y=28;return q.n});
// en firkant ut og hjem igjen: flytt smeden til midten av sitt eget først
await s(()=>{const S=forgeFloor._s(),q=S.ps[0],h=FLC.home(S,q);q.x=h[0];q.y=h[1];q.tr=[]});
const mot=await s(()=>{const q=forgeFloor._s().ps[0];return Math.atan2(28-q.y,28-q.x)});
// styrer etter hvor smeden er, ikke etter klokka, så testen tåler en treg maskin
const spor=()=>s(()=>forgeFloor._s().ps[0].tr.length),til=async f=>{for(let i=0;i<160&&!await f();i++)await p.waitForTimeout(50)};
await p.mouse.move(X,Y);await p.mouse.down();await p.mouse.move(X+Math.cos(mot)*30,Y+Math.sin(mot)*30,{steps:3});await til(async()=>await spor()>=6);
await p.mouse.move(X+Math.cos(mot+1.57)*30,Y+Math.sin(mot+1.57)*30,{steps:3});await til(async()=>await spor()>=13);
await til(()=>s(()=>{const S=forgeFloor._s(),q=S.ps[0];if(!q.tr.length)return true;const h=FLC.home(S,q);q.ta=Math.atan2(h[1]-q.y,h[0]-q.x);return false}));await til(()=>s(()=>forgeFloor._s().t<73));
krev('klokka går',await s(()=>forgeFloor._s().t)<73);krev('støpte noe',await s(()=>forgeFloor._s().ps[0].n)>n0+20);await p.mouse.up();
await p.click('#ffSetBtn');const t1=await s(()=>forgeFloor._s().t);await p.waitForTimeout(400);krev('pause i innstillingene',await s(()=>forgeFloor._s().t)==t1);
await p.click('#ffSetDone');await p.screenshot({path:D+'floor-1.png'});
await s(()=>{forgeFloor._s().ps[0].kos=4;forgeFloor._s().t=.3});await p.mouse.move(X,Y);await p.mouse.down();await p.mouse.move(X+30,Y);await p.mouse.up();await p.waitForSelector('#ffEndOv:not([hidden])');await p.waitForTimeout(350);await p.screenshot({path:D+'floor-2.png'});
krev('sluttkortet får plass',await s(()=>{const k=document.querySelector('#ffEndOv .card').getBoundingClientRect();return k.top>=0&&k.bottom<=innerHeight}));
krev('rekord lagret',await s(()=>JSON.parse(localStorage['forgefloor.best'])[0].n)==1);krev('målet er nådd og lagret',await s(()=>JSON.parse(localStorage['forgefloor.goals'])[0]&4)&&await p.locator('#ffGoals .new').count()>0);
await p.click('#ffNext');krev('ny runde',await s(()=>forgeFloor._s().t)==90);
krev('runden har sin egen bestilling: '+await p.innerText('#ffOrder'),/Bestilling/.test(await p.innerText('#ffOrder'))&&await s(()=>forgeFloor._s().tw)>=0);
krev('ring inn en støpeform, så er tingen støpt og metallet flyter utover',await s(()=>{const S=FLC.make(0,0,7,false,2),q=S.ps[0];S.ps.slice(1).forEach(o=>o.dead=99);while(!S.items.some(i=>i.k=='form')){q.dead=1;FLC.step(S,.05)}const it=S.items.find(i=>i.k=='form');q.dead=0;q.tr=[];for(let k=0;k<=30;k++){const a=k/30*6.283;q.tr.push(it.x+Math.cos(a)*2,it.y+Math.sin(a)*2)}const h=FLC.home(S,q);q.x=h[0];q.y=h[1];const n=q.n;S.ev=[];FLC.step(S,.001);return q.forms===1&&q.n>n+100&&S.ev.some(e=>e.it=='form')}));
await p.click('#ffWallBtn');krev('Smia di: ti gulv, noen låst',await p.locator('#ffFloors button').count()===10&&await p.locator('#ffFloors button:disabled').count()>3);await p.click('#ffFloors [data-f="1"]');krev('valgte Hallen',await s(()=>forgeFloor._s().fl)===1);
await p.click('#ff [data-home]');await p.waitForSelector('#hub',{state:'visible'});
krev('alle gulv og nivåer kan lages og spilles',await s(()=>{for(let f=0;f<FLC.FLOORS.length;f++)for(let l=0;l<4;l++){const S=FLC.make(l,f,f*9+l,false,(f+l)%4);for(let k=0;k<900;k++){FLC.step(S,.05);S.ev=[]}if(S.ps.some(q=>FLC.at(S,q.x,q.y)==FLC.WALL))return false}return true}));
if(err.length)throw Error(err);await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,500));process.exit(1)})
