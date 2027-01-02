// Tester <navn>.forgeas.no (?spill=), låsen på det nye domenet, og at framgang og innlogging følger med fra den gamle adressen
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch({args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost']}),err=[];const krev=(t,v)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
const L='http://localhost:8123',NY='https://games.forgeas.no',GML='https://forge-games-live.web.app';
const html=fs.readFileSync(__dirname+'/../../index.html','utf8'),felles=fs.readFileSync(__dirname+'/../../live/felles.js','utf8');
// de ekte adressene svares herfra, med filene fra repoet
const ny=async sky=>{const c=await b.newContext({viewport:{width:360,height:740},serviceWorkers:'block'});c.setDefaultTimeout(9000);
  await c.route(/^https:\/\/(games\.forgeas\.no|forge-games-live\.web\.app)\//,async r=>{const u=new URL(r.request().url());if(u.pathname=='/fra')return r.fulfill({contentType:'text/html',body:'<p>fra</p>'});const s=await fetch(L+u.pathname);r.fulfill({status:s.status,contentType:s.headers.get('content-type')||'text/html',body:Buffer.from(await s.arrayBuffer())})});
  await c.route(/googleapis\.com|firebasedatabase\.app/,r=>{if(!sky)return r.abort();const u=new URL(r.request().url()),m=r.request().method(),sti=u.pathname.slice(1).replace('.json',''),svar=o=>r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(o??null)});
    if(m=='OPTIONS')return r.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-methods':'*','access-control-allow-headers':'*'}});
    if(u.hostname.startsWith('securetoken'))return svar({id_token:'k',refresh_token:'r',expires_in:3600,user_id:'u1'});if(sti=='medlem/u1')return svar({t:1});if(sti=='lagring/u1'&&m=='PUT'){sky.l=JSON.parse(r.request().postData());return svar(sky.l)}
    svar(sti=='lagring/u1'?sky.l:sti=='lagring/u1/r'?sky.l?.r:null)});const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));return p};
const KONTO=JSON.stringify({u:'u1',e:'a@test.no',b:'',k:'k',r:'r',x:0,g:1});

// hvert navn åpner riktig spill, og alle spillene på forsiden har et navn
const SPILL=Function('return {'+html.match(/const ADRNAVN=\{([^}]*)\}/)[1]+'}')(),fliser=[...html.matchAll(/class="tile" data-go="(\w+)"[^>]*>/g)].map(m=>[m[1],/data-solo="([^"]+)"/.exec(m[0])?.[1]||/data-live="([^"]+)"/.exec(m[0])?.[1]||m[1]]);
krev('alle '+fliser.length+' spillene har en adresse',fliser.every(([,m])=>Object.values(SPILL).includes(m))&&Object.keys(SPILL).length==fliser.length);
{const p=await ny();for(const n of['blast','smith','codebreaker','0-100']){await p.goto(L+'/?spill='+n+'.forgeas.no');await p.waitForFunction(v=>document.body.dataset.view==v,SPILL[n]);krev(n+' åpner '+SPILL[n],!p.url().includes('spill='))}
await p.goBack();await p.waitForFunction(()=>document.body.dataset.view=='hub');krev('tilbake går til forsiden',true);
for(const n of['quiz','iq','escape']){await p.goto(L+'/?spill='+n+'.forgeas.no');await p.waitForURL('**/'+SPILL[n])}krev('spillene med egen side',true);
await p.evaluate(()=>{localStorage['forgegames.view']='hub'});for(const n of['games','constructor','']){await p.goto(L+'/?spill='+n);await p.waitForTimeout(300);krev('«'+n+'» gir forsiden',await p.evaluate(()=>document.body.dataset.view=='hub'&&!location.search))}}

// låst på det nye domenet, og spillet åpnes når siden låses opp
{const p=await ny();await p.goto(NY+'/?spill=blast.forgeas.no');krev('låst på games.forgeas.no',await p.locator('#port').isVisible()&&await p.locator('#hub').isHidden());
krev('innloggingen virker der',await p.locator('#kontoInn').isVisible());
await p.goto(NY+'/live/junior.html');await p.waitForURL(NY+'/');krev('også spillene på egne sider',true);
await p.evaluate(k=>{localStorage['forge.konto']=k},KONTO);await p.reload();await p.waitForFunction(()=>document.body.dataset.view=='blast');krev('spillet åpnes etter innlogging',true)}

// den gamle adressen sender videre av seg selv, med lenken, framgangen, innloggingen og rommet
const sett=(p,o)=>p.evaluate(o=>{for(const k in o)localStorage[k]=o[k]},o),alt=p=>p.evaluate(()=>({...localStorage}));
{const p=await ny({});await p.goto(GML+'/fra');await sett(p,{'forge.konto':KONTO,'forgeslide.best':'77','forge.live.mobil':'{"u":"m1"}','forge.quiz.rom':'"abcd"','forge.konto.inn':'x'});
await p.goto(GML+'/#forge-cargo');await p.waitForURL(NY+'/#forge-cargo');await p.waitForFunction(()=>document.body.dataset.view=='cargo');const l=await alt(p);krev('samme spill, med framgang og innlogging',l['forgeslide.best']=='77'&&JSON.parse(l['forge.konto']).u=='u1');krev('rommet er med, halv innlogging ikke',l['forge.live.mobil']&&l['forge.quiz.rom']=='"abcd"'&&!('forge.konto.inn' in l));
// en gang til: framgangen på den nye adressen står
await sett(p,{'forgeslide.best':'90','forgegames.view':'hub'});await p.goto(GML+'/');await p.waitForURL(NY+'/');await p.waitForSelector('#hub',{state:'visible'});krev('andre gang tar ikke tilbake noe',(await alt(p))['forgeslide.best']=='90')}
{const p=await ny({});await p.goto(GML+'/fra');await sett(p,{'forge.konto':KONTO,'forgeslide.best':'7'});await p.goto(GML+'/');await p.waitForURL(NY+'/');await p.waitForSelector('#hub',{state:'visible'});await p.evaluate(()=>localStorage.removeItem('forge.konto'));await p.goto(GML+'/');await p.waitForURL(NY+'/');await p.waitForSelector('#port',{state:'visible'});krev('logget ut på den nye: blir ikke logget inn igjen',!(await alt(p))['forge.konto'])}
{const p=await ny();await p.goto(GML+'/#inviter=abc123');await p.waitForURL(u=>u.href.startsWith(NY));await p.waitForSelector('#port',{state:'visible'});krev('invitasjonen følger med',/abc123/.test(JSON.stringify(await alt(p))+p.url()))}
// spilt på begge: framgangen går bare over kontoen, og hvert spill telles én gang
{const p=await ny({}),hub=()=>p.waitForSelector('#hub',{state:'visible'}),inn=async()=>{await p.goto(GML+'/');await p.waitForURL(NY+'/');await hub()},n=()=>p.evaluate(()=>+localStorage['forgeyatzy.games']);
await p.goto(GML+'/fra');await sett(p,{'forge.konto':KONTO,'forgeyatzy.games':'5','forgegames.view':'hub','forge.live.mobil':'{"u":"m1"}'});await inn();krev('først 5',await n()==5);
await p.goto(NY+'/fra');await sett(p,{'forgeyatzy.games':'8'});await p.goto(NY+'/');await hub();await p.waitForFunction(()=>JSON.parse(localStorage['forge.konto.base']||'{}').b?.['forgeyatzy.games']=='8');
await p.goto(GML+'/fra');await sett(p,{'forgeyatzy.games':'7','forge.quiz.rom':'"abcd"'});await inn();await p.waitForFunction(()=>localStorage['forgeyatzy.games']=='10');await inn();await p.waitForTimeout(1500);krev('3 her og 2 der blir 10, også andre gang',await n()==10);krev('rommet til en annen spiller blir ikke med',!(await alt(p))['forge.quiz.rom'])}
{const p=await ny();await p.goto(GML+'/live/quiz.html#abcd');await p.waitForURL(NY+'/live/quiz.html#abcd');krev('QR-koder til et rom',true);
await p.goto(GML+'/fra');await sett(p,{'forge.live.navn':'"Kari"'});await p.goto(GML+'/live/#abcd');await p.waitForURL(NY+'/live/#abcd');krev('også den korte adressen på TV-en',true);
await p.goto(GML+'/fra');await p.evaluate(()=>{location.href='/live/quiz-tv.html'});await p.waitForURL(GML+'/live/quiz-tv.html');await p.waitForTimeout(600);await p.reload();await p.waitForTimeout(600);krev('et TV-spill i gang blir stående',p.url().startsWith(GML));krev('og QR-koden der går til den nye',await p.evaluate(()=>Bytt.lenke('ABCD'))==NY+'/live/stue.html#ABCD')}
{const p=await ny({});await p.goto(GML+'/fra');await sett(p,{'forge.konto':KONTO,'forgeslide.best':'5'});await p.goto(GML+'/live/quiz.html#abcd');await p.waitForURL(NY+'/live/quiz.html#abcd');krev('med konto: lagret først, så til rommet',(await alt(p))['forgeslide.best']=='5')}
{const p=await ny();await p.goto(GML+'/fra');await sett(p,{'forge.konto':KONTO});await p.goto(GML+'/live/quiz.html#abcd');await p.waitForFunction(()=>sessionStorage['forge.bli']);await p.waitForURL(GML+'/live/quiz.html#abcd');krev('svarer ikke lagringen, blir man i rommet',true)}
{const p=await ny();await p.goto(GML+'/fra');await sett(p,{'forge.konto':KONTO});await p.context().route(NY+'/**',r=>r.abort());await p.goto(GML+'/');await p.waitForSelector('#hub',{state:'visible'});await p.waitForTimeout(500);krev('svarer ikke den nye, virker den gamle',p.url()==GML+'/'&&await p.evaluate(()=>getComputedStyle(document.body).visibility=='visible'))}

// fra den gamle adressen: framgang og innlogging er med, men aldri over noe som finnes
const pakk=d=>'#flytt='+require('zlib').gzipSync(JSON.stringify(d)).toString('base64url');
const D={'forgeslide.best':'77','forge.konto':KONTO,'forge.konto.base':'{"u":"u1"}','forge.konto.inn':'x'};
const flytt=async(p,fra)=>{await p.goto(fra+'/fra');await p.evaluate(u=>{location.href=u},NY+'/'+pakk(D));await p.waitForURL(u=>u.href.startsWith(NY)&&!u.hash.includes('flytt'));await p.waitForTimeout(700)};
const les=p=>p.evaluate(()=>({...localStorage}));
{const p=await ny();await flytt(p,GML);const l=await les(p);krev('framgang og innlogging følger med',l['forgeslide.best']=='77'&&JSON.parse(l['forge.konto']||'{}').u=='u1'&&await p.locator('#port').isHidden());krev('halv innlogging blir igjen',!('forge.konto.inn' in l))}
{const p=await ny();await p.goto(NY+'/fra');await p.evaluate(k=>{localStorage['forge.konto']=k;localStorage['forgeslide.best']='99'},KONTO.replace('u1','u2'));await flytt(p,GML);const l=await les(p);krev('ingenting skrives over',l['forgeslide.best']=='99'&&JSON.parse(l['forge.konto']).u=='u2'&&!/u1/.test(l['forge.konto.base']||''))}
{const p=await ny();await p.goto(L+'/fonts.css');await p.evaluate(u=>{setTimeout(()=>{location.href=u})},NY+'/'+pakk(D));await p.waitForURL(u=>u.href==NY+'/');await p.waitForSelector('#port',{state:'visible'});const l=await les(p);krev('andre sider kan ikke legge inn noe',!l['forge.konto']&&!l['forgeslide.best'])}
console.log(err.length?'ERR '+err.join(' | '):'ferdig');await b.close()})().catch(e=>{console.log('STOPP',e.message);process.exit(1)});
