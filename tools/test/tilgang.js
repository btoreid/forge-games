// Tester «bare for inviterte»: ny konto og ny TV må godkjennes av eieren, den som har lagret før kommer inn av seg selv, og reglene stopper resten
const {chromium}=require('playwright');const D=process.cwd()+'/',U=process.env.URL||'http://localhost:8123/',DB='http://localhost:9000/';(async()=>{const b=await chromium.launch(),err=[];const krev=(t,v)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),N=Date.now().toString(36);
const rot=(m,p,v)=>fetch(DB+p+'.json?ns=tilgang',{method:m,headers:{authorization:'Bearer owner'},body:v===undefined?undefined:JSON.stringify(v)}).then(r=>r.json());
// eget navnerom, så de andre testene ikke merker at det er stengt
const regler=await(await fetch(DB+'.settings/rules.json?ns=forge',{headers:{authorization:'Bearer owner'}})).text();await fetch(DB+'.settings/rules.json?ns=tilgang',{method:'PUT',headers:{authorization:'Bearer owner'},body:regler});
const ny=async(hvem,mobil=true)=>{const c=await b.newContext({viewport:mobil?{width:360,height:640}:{width:1280,height:720},serviceWorkers:'block'});c.setDefaultTimeout(12000);
await c.route(/localhost:9000/,r=>r.continue({url:r.request().url().replace('ns=forge','ns=tilgang')}));
await c.route('https://accounts.google.com/**',r=>{const q=new URL(r.request().url()).searchParams;r.fulfill({status:302,headers:{location:q.get('redirect_uri')+'#'+new URLSearchParams({state:q.get('state'),id_token:b64({alg:'none'})+'.'+b64({email:hvem+N+'@test.no',nonce:q.get('nonce'),aud:q.get('client_id')})+'.x'})}})});
const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));return p};
const hub=async hvem=>{const p=await ny(hvem);await p.goto(U);await p.waitForSelector('#brukerBtn');return p};
const inn=async(p,re)=>{if(await p.locator('#kontoSetOv').isHidden())await p.click('#brukerBtn');await p.click('#kontoInn');await p.waitForFunction(r=>new RegExp(r).test(document.getElementById('kontoSvar')?.textContent),re)};
const lagre=async(p,re)=>{if(await p.locator('#kontoSetOv').isHidden())await p.click('#brukerBtn');await p.evaluate(()=>{kontoSvar.textContent=''});await p.click('#kontoNaa');await p.waitForFunction(r=>new RegExp(r).test(document.getElementById('kontoSvar')?.textContent),re)};
const kode=(p,m,sti,v)=>p.evaluate(async([m,sti,v])=>{const A=JSON.parse(localStorage['forge.konto']);return(await fetch('http://localhost:9000/'+sti.replace('$',A.u)+'.json?ns=forge&auth='+A.k,{method:m,body:v&&JSON.stringify(v)})).status},[m,sti,v]);

// åpent: som før. gammel lagrer én gang uten å stå på noen liste
const eier=await hub('eier'),gammel=await hub('gammel');await inn(eier,'lagret');await inn(gammel,'lagret');
const uid=p=>p.evaluate(()=>JSON.parse(localStorage['forge.konto']).u);const E=await uid(eier),G=await uid(gammel);await rot('PUT','eier',E);
krev('andre ser ikke tilgangsknappen',await gammel.locator('#kontoTil').isHidden());
await rot('DELETE','medlem');
// eieren stenger fra lenken i e-posten
await eier.goto(U+'#tilgang');await eier.waitForSelector('#tilListe button');krev('lenken åpner tilgangskortet',await eier.locator('#tilgangSetOv').isVisible());
await eier.click('text=Bare inviterte: av');await eier.waitForSelector('text=Bare inviterte: på');krev('stengt',await rot('GET','stengt')===true);
await gammel.reload();await gammel.evaluate(()=>localStorage['forgeslide.best']='77');await lagre(gammel,'Alt er lagret');krev('den som har lagret før, kommer inn av seg selv',!!(await rot('GET','medlem/'+G))?.t);
// ny konto
const nye=await hub('ny');await nye.evaluate(()=>localStorage['forgeslide.best']='5');await nye.click('#brukerBtn');await nye.waitForSelector('#kontoStengt',{state:'visible'});await nye.screenshot({path:D+'tilgang-for.png'});await inn(nye,'Forespørselen om tilgang er sendt');await nye.screenshot({path:D+'tilgang-venter.png'});
const Y=await uid(nye);krev('ingenting er lagret',await rot('GET','lagring/'+Y)===null);krev('forsiden sier fra',/Venter på tilgang/.test(await nye.textContent('#kontoTxt')));
const L={r:'x',f:'',z:'x',t:{'.sv':'timestamp'}};
krev('reglene stopper lagring',await kode(nye,'PUT','lagring/$',L)==401);krev('og rom',await kode(nye,'PUT','rooms/BBBB',{host:Y,t:{'.sv':'timestamp'}})==401);
krev('og å godkjenne seg selv',await kode(nye,'PUT','medlem/$',{h:'google',e:'ny'+N+'@test.no',t:{'.sv':'timestamp'}})==401);
for(const[m,s,v]of[['GET','soknad'],['GET','medlem'],['GET','medlem/'+E],['GET','eier'],['PUT','eier',Y],['DELETE','stengt'],['PUT','soknad/annen',{h:'tv',n:'x',k:'AAAA',t:1}],['DELETE','soknad/'+E+'x']])krev(m+' '+s+' er stengt for andre',await kode(nye,m,s,v)==401);
// TV
const tv=await ny('tv',false);await tv.goto(U+'live/tv.html');await tv.waitForSelector('#tiln');await tv.screenshot({path:D+'tilgang-tv.png'});await tv.fill('#tiln','Ola');await tv.keyboard.press('Enter');await tv.waitForSelector('text=Forespørselen er sendt');await tv.screenshot({path:D+'tilgang-tv-sendt.png'});
await eier.reload();await eier.click('#brukerBtn');await eier.waitForSelector('text=Tilgang (2 venter)');await eier.click('#kontoTil');await eier.waitForSelector('.tilr .pri');await eier.waitForTimeout(400);await eier.screenshot({path:D+'tilgang-eier.png'});krev('kortet får plass',await eier.evaluate(()=>{const k=document.querySelector('#tilgangSetOv .card');return k.scrollWidth<=k.clientWidth}));
await eier.locator('.tilr',{hasText:'Ola'}).locator('text=Godkjenn').click();await tv.waitForSelector('.kode');krev('TV-en starter av seg selv',true);
const rom=(await tv.textContent('.kode')).trim();
// skjermen kjenner igjen kontoen som er logget inn i samme nettleser
const tvHos=async(p,sti)=>{const q=await p.context().newPage();q.on('pageerror',e=>err.push(e.message));await q.goto(U+sti);return q};
for(const sti of['live/tv.html','live/quiz-tv.html','live/rumble-tv.html']){const q=await tvHos(gammel,sti);await q.waitForSelector('.kode');krev('godkjent konto starter uten å spørre: '+sti,await q.locator('#tiln').count()==0);await q.close()}
await gammel.evaluate(()=>{const A=JSON.parse(localStorage['forge.konto']);A.x=0;localStorage['forge.konto']=JSON.stringify(A);localStorage.removeItem('forge.live.tv')});{const q=await tvHos(gammel,'live/tv.html');await q.waitForSelector('.kode');krev('også når nøkkelen er gått ut',true);await q.close()}
{const q=await tvHos(nye,'live/tv.html');await q.waitForSelector('#tiln');krev('ikke godkjent konto må spørre, med navnet fylt inn',await q.inputValue('#tiln')=='Test ny'+N);await q.close()}
krev('ikke godkjent konto kan ikke gå god for en skjerm',await kode(nye,'PUT','medlem/uskjerm',{h:'tv',n:'x',k:'BBBB',t:{'.sv':'timestamp'}})==401);
// gjest uten tilgang
const gjest=await ny('gjest');await gjest.goto(U+'live/#'+rom);await gjest.fill('#navn','Gjest');await gjest.click('.go');await tv.waitForSelector('text=Gjest');krev('gjester trenger ikke tilgang',true);
await eier.locator('.tilr',{hasText:'ny'+N}).locator('text=Godkjenn').click();await eier.waitForSelector('text=Ingen har spurt.');await lagre(nye,'Alt er lagret');krev('godkjent konto lagrer',!!await rot('GET','lagring/'+Y));krev('søknaden er borte',await rot('GET','soknad')===null);
// fjernet
await eier.locator('.tilr',{hasText:'ny'+N}).locator('text=Fjern').click();await eier.waitForSelector('h3:text("Fjernet")');await nye.reload();await nye.evaluate(()=>localStorage['forgeslide.best']='9');await lagre(nye,'ikke lenger tilgang');krev('fjernet konto kan ikke skrive',await kode(nye,'PUT','lagring/$',L)==401);
// spill i gang overlever at TV-en mister tilgangen
await eier.locator('.tilr',{hasText:'Ola'}).locator('text=Fjern').click();await eier.waitForTimeout(500);await tv.reload();await tv.waitForSelector('.kode');krev('rommet som er i gang, virker videre',(await tv.textContent('.kode')).trim()==rom);
// avslag
const nei=await hub('nei');await inn(nei,'sendt');await eier.reload();await eier.goto(U+'#tilgang');await eier.locator('.tilr',{hasText:'nei'+N}).locator('text=Avslå').click();await eier.waitForSelector('text=Ingen har spurt.');await lagre(nei,'ble ikke godkjent');krev('avslag sender ikke ny forespørsel',await rot('GET','soknad')===null);
// sletting tar med godkjenningen
await gammel.reload();await gammel.click('#brukerBtn');await gammel.click('#kontoSlett');await gammel.click('#kontoSlett');await gammel.waitForFunction(()=>/er slettet/.test(document.getElementById('kontoSvar')?.textContent));krev('sletting fjerner kopi og godkjenning',await rot('GET','lagring/'+G)===null&&await rot('GET','medlem/'+G)===null);
if(err.length)throw Error(err);await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,700));process.exit(1)})
