// Tester <navn>.forgeas.no (?spill=), låsen på det nye domenet, og at framgang og innlogging følger med fra den gamle adressen
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch({args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost']}),err=[];const krev=(t,v)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
const L='http://localhost:8123',NY='https://games.forgeas.no',GML='https://forge-games-live.web.app';
const html=fs.readFileSync(__dirname+'/../../index.html','utf8'),felles=fs.readFileSync(__dirname+'/../../live/felles.js','utf8');
// de ekte adressene svares herfra, med filene fra repoet
const ny=async()=>{const c=await b.newContext({viewport:{width:360,height:740},serviceWorkers:'block'});c.setDefaultTimeout(9000);
  await c.route(/^https:\/\/(games\.forgeas\.no|forge-games-live\.web\.app)\//,async r=>{const u=new URL(r.request().url());if(u.pathname=='/fra')return r.fulfill({contentType:'text/html',body:'<p>fra</p>'});const s=await fetch(L+u.pathname);r.fulfill({status:s.status,contentType:s.headers.get('content-type')||'text/html',body:Buffer.from(await s.arrayBuffer())})});
  await c.route(/googleapis\.com|firebasedatabase\.app/,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));return p};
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

// knappen på den gamle adressen er av til flyttingen er klar. Her slås den på.
{const p=await ny();await p.goto(GML+'/fra');await p.evaluate(k=>{localStorage['forge.konto']=k;localStorage['forgeslide.best']='77'},KONTO);const av=/const NY_ADRESSE=false/.test(html);
await p.goto(GML+'/');await p.waitForSelector('#hub',{state:'visible'});krev('den gamle adressen virker fortsatt'+(av?', uten knapp':''),await p.locator('#nyAdrBtn').isHidden()==av);
await p.context().route(GML+'/',r=>r.fulfill({contentType:'text/html',body:html.replace('const NY_ADRESSE=false','const NY_ADRESSE=true')}));
await p.reload();await p.click('#nyAdrBtn');await p.waitForURL(NY+'/');await p.waitForSelector('#hub',{state:'visible'});const l=await p.evaluate(()=>({...localStorage}));krev('knappen flytter framgang og innlogging',l['forgeslide.best']=='77'&&JSON.parse(l['forge.konto']).u=='u1');
await p.goto(GML+'/');await p.waitForSelector('#nyAdrBtn',{state:'visible'});krev('knappen står øverst',(await p.locator('#nyAdrBtn').boundingBox()).y<160);await p.screenshot({path:'adresser.png'})}

// fra den gamle adressen: framgang og innlogging er med, men aldri over noe som finnes
const pakk=d=>'#flytt='+require('zlib').gzipSync(JSON.stringify(d)).toString('base64url');
const D={'forgeslide.best':'77','forge.konto':KONTO,'forge.konto.base':'{"u":"u1"}','forge.live.rom':'x','forge.konto.inn':'x'};
const flytt=async(p,fra)=>{await p.goto(fra+'/fra');await p.evaluate(u=>{location.href=u},NY+'/'+pakk(D));await p.waitForURL(u=>u.href.startsWith(NY)&&!u.hash.includes('flytt'));await p.waitForTimeout(700)};
const les=p=>p.evaluate(()=>({...localStorage}));
{const p=await ny();await flytt(p,GML);const l=await les(p);krev('framgang og innlogging følger med',l['forgeslide.best']=='77'&&JSON.parse(l['forge.konto']||'{}').u=='u1'&&await p.locator('#port').isHidden());krev('rom og halv innlogging blir igjen',!('forge.live.rom' in l)&&!('forge.konto.inn' in l))}
{const p=await ny();await p.goto(NY+'/fra');await p.evaluate(k=>{localStorage['forge.konto']=k;localStorage['forgeslide.best']='99'},KONTO.replace('u1','u2'));await flytt(p,GML);const l=await les(p);krev('ingenting skrives over',l['forgeslide.best']=='99'&&JSON.parse(l['forge.konto']).u=='u2'&&!/u1/.test(l['forge.konto.base']||''))}
{const p=await ny();await p.goto(L+'/fonts.css');await p.evaluate(u=>{setTimeout(()=>{location.href=u})},NY+'/'+pakk(D));await p.waitForURL(u=>u.href==NY+'/');await p.waitForSelector('#port',{state:'visible'});const l=await les(p);krev('andre sider kan ikke legge inn noe',!l['forge.konto']&&!l['forgeslide.best'])}
console.log(err.length?'ERR '+err.join(' | '):'ferdig');await b.close()})().catch(e=>{console.log('STOPP',e.message);process.exit(1)});
