// Kontoen som startet økten på TV-en, er admin til den selv gir styringen fra seg, i alle TV-spillene
const{chromium}=require('playwright');const D=process.cwd()+'/',U='http://localhost:8123/live/';(async()=>{const b=await chromium.launch({args:['--disable-3d-apis']}),b3=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}); // ForgeEscape krever 3D
const err=[];const krev=(t,v)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
const side=async(u,mob,konto)=>{const c=await(u.startsWith('escape-tv')?b3:b).newContext({viewport:mob?{width:360,height:640}:{width:1280,height:720},hasTouch:mob,isMobile:mob,serviceWorkers:'block'});c.setDefaultTimeout(40000);if(konto)await c.addInitScript(k=>localStorage['forge.konto']=JSON.stringify({u:k,e:'bjorn@test.no'}),konto);const p=await c.newPage();p.on('pageerror',e=>err.push(u+' '+e.message));await p.goto(U+u);return p};
const sjef=tv=>tv.evaluate(()=>G.pl[G.master]?.n),blir=(tv,n)=>tv.waitForFunction(n=>G.pl[G.master]?.n===n,n);
const med=async(tv,m,n,konto)=>{const p=await side(m+'#'+await tv.evaluate(()=>G.code),true,konto);await p.fill('#navn',n);await p.click('#f .go');await tv.waitForFunction(n=>Object.values(G.pl).some(p=>p.n===n),n);return p};
const apne=async(t,konto)=>{const tv=await side(t,false,konto);await tv.waitForSelector('.kode');return tv};
await Promise.all([['tv.html',''],['tusen-tv.html','tusen.html'],['quiz-tv.html','quiz.html'],['quiz-tv.html?junior','quiz.html'],['iqtest-tv.html','iqtest.html'],['rumble-tv.html','rumble.html'],['escape-tv.html','escape.html'],['stue-tv.html','stue.html']].map(async([t,m],i)=>{
  const tv=await apne(t,'gKonto'),ren=async()=>!/Google|blir med først|herfra/.test(await tv.innerText('#m'));krev(t+': regelen står ikke som tekst',await ren());
  const K=await med(tv,m,'Kari','gAnnen');await tv.waitForTimeout(2300);krev(t+': den som kom først, styrer ikke i en økt en annen har startet',!await tv.evaluate(()=>G.master)&&await K.evaluate(()=>!sjef())&&await ren());await tv.screenshot({path:D+`admin-${i}-for.png`});
  const B=await med(tv,m,'Bjørn','gKonto');await blir(tv,'Bjørn');await B.waitForSelector(m==='stue.html'?'text=Velg spill':'text=Bytt spill');await tv.waitForFunction(()=>/Bjørn styrer|Velg spill/.test(document.querySelector('#m').innerText));krev(t+': den som startet økten, er admin',await ren());await tv.screenshot({path:D+`admin-${i}.png`});
  // mobilen til admin er stille i over ett minutt: ingen andre overtar, og den er admin igjen når den er tilbake
  await tv.evaluate(()=>{const u=G.master;P[u]={...P[u],t:N.tid()-61e3};styrer()});krev(t+': ingen overtar når mobilen til admin er borte',await sjef(tv)!=='Kari');await B.evaluate(()=>slag());await blir(tv,'Bjørn');
  // gir styringen videre, og da blir det slik, også etter et livstegn og når TV-siden lastes på nytt
  await tv.evaluate(()=>kommando('gi',Object.keys(G.pl).find(u=>G.pl[u].n==='Kari')));await blir(tv,'Kari');await B.evaluate(()=>slag());await tv.waitForTimeout(2300);await tv.reload();await tv.waitForFunction(()=>typeof G!=='undefined'&&G&&Object.keys(G.pl).length===2);await tv.waitForTimeout(2300);krev(t+': styringen kan gis videre',await sjef(tv)==='Kari');
  // den som fikk styringen, faller ut: tilbake til admin
  await tv.evaluate(()=>{const u=G.master;P[u]={...P[u],t:N.tid()-61e3};styrer()});krev(t+': går tilbake til admin',await sjef(tv)==='Bjørn');await K.evaluate(()=>slag());await blir(tv,'Kari');
  if(i)return;
  // admin går ut og kommer tilbake
  await tv.evaluate(()=>kommando('gi',Object.keys(G.pl).find(u=>G.pl[u].n==='Bjørn')));await blir(tv,'Bjørn');await B.evaluate(()=>{N.del(`rooms/${R}/p/${me}`);ut('')});await tv.waitForFunction(()=>!G.master);await B.fill('#navn','Bjørn');await B.click('#f .go');await blir(tv,'Bjørn');krev('er admin igjen etter å ha vært ute',true);
  const X=await med(tv,m,'Nettbrett','gKonto');await tv.waitForTimeout(800);krev('samme konto på en mobil til tar ikke styringen',await sjef(tv)==='Bjørn');await X.context().close();
  // følger med når spillet byttes
  await tv.evaluate(()=>{kommando('gi',Object.keys(G.pl).find(u=>G.pl[u].n==='Kari'));kommando('bytt','quiz')});await tv.waitForURL(/quiz-tv/);await B.waitForURL(/quiz\.html/);await tv.waitForFunction(()=>typeof G!=='undefined'&&G&&Object.values(G.pl).some(p=>p.n==='Bjørn'&&p.km));await tv.waitForTimeout(800);krev('valget står når spillet byttes',await sjef(tv)==='Kari')}));
// kommer midt i et spill, og det som sendes ut, røper ikke merket
{const tv=await apne('tv.html','gKonto'),K=await med(tv,'','Kari');await tv.click('text=Start spillet');await K.waitForSelector('.keys');const B=await med(tv,'','Bjørn','gKonto');await blir(tv,'Bjørn');await B.waitForSelector('#hb:not([hidden])');krev('får styringen midt i et spill',await K.waitForSelector('#hb:has-text("Forlat")').then(()=>true));
const km=await tv.evaluate(()=>Object.values(G.pl).find(p=>p.km)?.km);krev('merket er ikke kontoen, og går ikke til mobilene',/^[0-9a-f]{32}$/.test(km)&&!(await K.evaluate(()=>JSON.stringify(S))).includes(km))}
// TV uten innlogging: som før
{const tv=await apne('tv.html');await med(tv,'','Kari');await med(tv,'','Bjørn','gKonto');await tv.waitForTimeout(800);krev('uten innlogging på TV-en styrer den første',await sjef(tv)==='Kari'&&/Kari styrer spillet/.test(await tv.innerText('#m')))}
if(err.length)throw Error(err);await b.close();await b3.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,600));process.exit(1)})
