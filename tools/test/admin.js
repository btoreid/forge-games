// Den som startet spillet på TV-en (samme Google-konto på mobilen), får styringen også når andre kom først, i alle TV-spillene
const{chromium}=require('playwright');const D=process.cwd()+'/',U='http://localhost:8123/live/';(async()=>{const b=await chromium.launch({args:['--disable-3d-apis']}),b3=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}); // ForgeEscape krever 3D
const err=[];const krev=(t,v)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
const side=async(u,mob,konto)=>{const c=await(u.startsWith('escape-tv')?b3:b).newContext({viewport:mob?{width:360,height:640}:{width:1280,height:720},hasTouch:mob,isMobile:mob,serviceWorkers:'block'});c.setDefaultTimeout(40000);if(konto)await c.addInitScript(k=>localStorage['forge.konto']=JSON.stringify({u:k,e:'bjorn@test.no'}),konto);const p=await c.newPage();p.on('pageerror',e=>err.push(u+' '+e.message));await p.goto(U+u);return p};
const sjef=tv=>tv.evaluate(()=>G.pl[G.master]?.n),blir=(tv,n)=>tv.waitForFunction(n=>G.pl[G.master]?.n===n,n);
const med=async(tv,m,n,konto)=>{const p=await side(m+'#'+await tv.evaluate(()=>G.code),true,konto);await p.fill('#navn',n);await p.click('#f .go');await tv.waitForFunction(n=>Object.values(G.pl).some(p=>p.n===n),n);return p};
const apne=async(t,konto)=>{const tv=await side(t,false,konto);await tv.waitForSelector('.kode');return tv};
await Promise.all([['tv.html',''],['tusen-tv.html','tusen.html'],['quiz-tv.html','quiz.html'],['quiz-tv.html?junior','quiz.html'],['iqtest-tv.html','iqtest.html'],['rumble-tv.html','rumble.html'],['escape-tv.html','escape.html']].map(async([t,m],i)=>{
  const tv=await apne(t,'gKonto');krev(t+': TV-en sier hvem som får styringen',/til bjorn er med/.test(await tv.innerText('#m')));
  const K=await med(tv,m,'Kari','gAnnen');await blir(tv,'Kari');await tv.waitForTimeout(500);krev(t+': en annen konto styrer bare fordi den kom først',await sjef(tv)==='Kari'&&/Kari styrer til bjorn er med/.test(await tv.innerText('#m')));await tv.screenshot({path:D+`admin-${i}-for.png`});
  const B=await med(tv,m,'Bjørn','gKonto');await blir(tv,'Bjørn');await B.waitForSelector('text=Bytt spill');await K.waitForFunction(()=>!sjef());await tv.waitForFunction(()=>/Bjørn styrer spillet fra mobilen/.test(document.querySelector('#m').innerText));krev(t+': den som startet, får styringen',true);await tv.screenshot({path:D+`admin-${i}.png`});
  // gir styringen videre, og da blir det slik, også etter et livstegn og når TV-siden lastes på nytt
  await tv.evaluate(()=>kommando('gi',Object.keys(G.pl).find(u=>G.pl[u].n==='Kari')));await blir(tv,'Kari');await B.evaluate(()=>slag());await tv.waitForTimeout(2300);await tv.reload();await tv.waitForFunction(()=>typeof G!=='undefined'&&G&&Object.keys(G.pl).length===2);await tv.waitForTimeout(2300);krev(t+': styringen kan gis videre',await sjef(tv)==='Kari');
  if(i)return;
  // den som startet, går ut og kommer tilbake
  await tv.evaluate(()=>kommando('gi',Object.keys(G.pl).find(u=>G.pl[u].n==='Bjørn')));await blir(tv,'Bjørn');await B.evaluate(()=>{N.del(`rooms/${R}/p/${me}`);ut('')});await blir(tv,'Kari');await B.fill('#navn','Bjørn');await B.click('#f .go');await blir(tv,'Bjørn');krev('får styringen tilbake etter å ha vært ute',true);
  const X=await med(tv,m,'Nettbrett','gKonto');await tv.waitForTimeout(800);krev('samme konto på en mobil til tar ikke styringen',await sjef(tv)==='Bjørn');await X.context().close();
  // følger med når spillet byttes
  await tv.evaluate(()=>{kommando('gi',Object.keys(G.pl).find(u=>G.pl[u].n==='Kari'));kommando('bytt','quiz')});await tv.waitForURL(/quiz-tv/);await B.waitForURL(/quiz\.html/);await tv.waitForFunction(()=>typeof G!=='undefined'&&G&&Object.values(G.pl).some(p=>p.n==='Bjørn'&&p.km));await tv.waitForTimeout(800);krev('valget står når spillet byttes',await sjef(tv)==='Kari')}));
// kommer midt i et spill, og det som sendes ut, røper ikke merket
{const tv=await apne('tv.html','gKonto'),K=await med(tv,'','Kari');await K.click('text=Start spillet');await K.waitForSelector('.keys');const B=await med(tv,'','Bjørn','gKonto');await blir(tv,'Bjørn');await B.waitForSelector('#hb:not([hidden])');krev('får styringen midt i et spill',await K.waitForSelector('#hb',{state:'hidden'}).then(()=>true));
const km=await tv.evaluate(()=>Object.values(G.pl).find(p=>p.km)?.km);krev('merket er ikke kontoen, og går ikke til mobilene',/^[0-9a-f]{32}$/.test(km)&&!(await K.evaluate(()=>JSON.stringify(S))).includes(km))}
// TV uten innlogging: som før
{const tv=await apne('tv.html');await med(tv,'','Kari');await med(tv,'','Bjørn','gKonto');await tv.waitForTimeout(800);krev('uten innlogging på TV-en styrer den første',await sjef(tv)==='Kari'&&/Kari styrer spillet fra mobilen/.test(await tv.innerText('#m')))}
if(err.length)throw Error(err);await b.close();await b3.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,600));process.exit(1)})
