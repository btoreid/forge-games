// Pila i ForgeRumble på mobilen: strekker seg lenger enn fingeren, blir stående, kan justeres, og hopper ikke når fingeren løftes
const {chromium}=require('playwright');const D=process.cwd()+'/';(async()=>{const b=await chromium.launch({args:['--disable-3d-apis']});const err=[];const krev=(t,v)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
const side=async(w,h,mob,u)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob,serviceWorkers:'block'});c.setDefaultTimeout(9000);const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));await p.goto('http://localhost:8123/live/'+u);return p};
const tv=await side(1280,720,false,'rumble-tv.html');await tv.waitForSelector('.kode');const kode=await tv.locator('.kode').innerText();const m=await side(390,780,true,'rumble.html#'+kode);await m.fill('#navn','Anna');await m.click('.go');await m.waitForSelector('text=Du er med');
await tv.waitForFunction(()=>folk().length===1);await tv.evaluate(()=>{G.opt.t=30;G.opt.vri=false;start();ropStopp()});await m.waitForSelector('#fl');
const pek=(p,x,y,dx,dy,vent=0,krok=6)=>p.mouse.move(x,y).then(()=>p.mouse.down()).then(()=>p.mouse.move(x+dx,y+dy,{steps:krok})).then(()=>p.waitForTimeout(vent)).then(()=>p.mouse.up());
const S1=()=>m.evaluate(()=>sikt&&{a:sikt.a,l:sikt.l*mu()}),r=await m.locator('#c').boundingBox(),k=await m.evaluate(()=>214/document.querySelector('#c').getBoundingClientRect().width),hx=r.x+r.width/2,hy=r.y+r.height*.86;
await pek(m,hx-20,hy,40,0,90);let s=await S1();krev(`pila strekker seg lenger enn fingeren (${s.l.toFixed(0)} mot ${(40*k).toFixed(0)})`,s.l>40*k*1.7&&s.l<40*k*2.1&&Math.abs(s.a)<.05);
await m.waitForTimeout(250);krev('pila blir stående',(await S1()).l===s.l);await m.waitForSelector('text=Dra igjen for å justere pila');
await pek(m,hx,hy,0,-20,90);let n=await S1();const vx=Math.cos(n.a)*n.l,vy=Math.sin(n.a)*n.l;krev(`justeres fra der den står (${vx.toFixed(0)}, ${vy.toFixed(0)})`,Math.abs(vx-s.l)<2&&Math.abs(vy+20*k*1.2)<2);await m.screenshot({path:D+'rp-pil.png'});
await m.mouse.click(hx,hy);krev('et trykk uten drag endrer ingenting',JSON.stringify(await S1())===JSON.stringify(n));
await m.mouse.move(hx,hy);await m.mouse.down();await m.mouse.move(hx,hy-15,{steps:4});await m.waitForTimeout(120);const foer=await S1();await m.mouse.move(hx+2,hy-13);await m.mouse.up();const etter=await S1();krev('ingen hopp når fingeren løftes',Math.abs(foer.a-etter.a)<.001&&Math.abs(foer.l-etter.l)<.01);
await pek(m,hx-90,hy,180,0,90);s=await S1();krev('aldri lengre enn lengste støt',s.l<=await m.evaluate(()=>B.MAKS*mu()+.01));
await m.click('#klar');await tv.waitForFunction(()=>G.ph!=='aim');krev('TV-en fikk den siste pila',await tv.evaluate(v=>Math.abs(A.pk.find(q=>q.id===folk()[0].u).sikt.l-v)<.5,await m.evaluate(()=>sikt?.l??0)||s.l));
// alene: samme måte å sikte på
const a=await side(390,780,true,'rumble-tv.html?alene');await a.click('[data-a=start]');await a.waitForFunction(()=>G.ph==='aim');await a.evaluate(()=>ropStopp());await a.waitForTimeout(400);const les=()=>a.evaluate(()=>B.pakkUt(P[MEG].a.v));
await pek(a,140,430,45,0,90);const a1=await les();await pek(a,140,430,0,25,90);const a2=await les();krev(`alene: strekkes og justeres (${a1.l.toFixed(0)}, ${a2.l.toFixed(0)})`,a1.l>30&&a2.a>.05&&Math.cos(a2.a)*a2.l>a1.l-2);await a.waitForSelector('text=Dra igjen for å justere pila');await a.screenshot({path:D+'rp-alene.png'});
console.log('feil',err);await b.close();process.exit(err.length?1:0)})().catch(e=>{console.log('STOPP',e.message.slice(0,500));process.exit(1)})
