// Tester «bare for inviterte»: ny konto og ny TV må godkjennes av eieren, den som har lagret før kommer inn av seg selv, og reglene stopper resten
const {chromium}=require('playwright');const D=process.cwd()+'/',U=process.env.URL||'http://localhost:8123/',DB='http://localhost:9000/';(async()=>{const b=await chromium.launch(),err=[];const krev=(t,v)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),N=Date.now().toString(36);
const rot=(m,p,v)=>fetch(DB+p+'.json?ns=tilgang',{method:m,headers:{authorization:'Bearer owner'},body:v===undefined?undefined:JSON.stringify(v)}).then(r=>r.json());
// eget navnerom, så de andre testene ikke merker at det er stengt
const regler=await(await fetch(DB+'.settings/rules.json?ns=forge',{headers:{authorization:'Bearer owner'}})).text();await fetch(DB+'.settings/rules.json?ns=tilgang',{method:'PUT',headers:{authorization:'Bearer owner'},body:regler});
const ny=async(hvem,mobil=true)=>{const c=await b.newContext({viewport:mobil?{width:360,height:640}:{width:1280,height:720},serviceWorkers:'block'});c.setDefaultTimeout(12000);
await c.route(/localhost:9000/,r=>r.continue({url:r.request().url().replace('ns=forge','ns=tilgang')}));
await c.route('https://accounts.google.com/**',r=>{const q=new URL(r.request().url()).searchParams;r.fulfill({status:302,headers:{location:q.get('redirect_uri')+'#'+new URLSearchParams({state:q.get('state'),id_token:b64({alg:'none'})+'.'+b64({email:hvem+N+'@test.no',nonce:q.get('nonce'),aud:q.get('client_id')})+'.x'})}})});
await c.addInitScript(()=>{localStorage['forge.test.laast']='1'});const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));return p};
const hub=async hvem=>{const p=await ny(hvem);await p.goto(U);await p.waitForSelector('#port',{state:'visible'});return p};
const inn=async(p,re)=>{await p.click('#kontoInn');await p.waitForFunction(r=>new RegExp(r).test(document.getElementById('kontoSvar')?.textContent),re)};
const sjekk=async(p,re)=>{await p.click('#portIgjen');await p.waitForFunction(r=>new RegExp(r).test(document.getElementById('kontoSvar')?.textContent),re)};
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
const nye=await hub('ny');await nye.evaluate(()=>localStorage['forgeslide.best']='5');await nye.waitForSelector('#portNy',{state:'visible'});await nye.screenshot({path:D+'tilgang-for.png'});await inn(nye,'Forespørselen om tilgang er sendt');await nye.screenshot({path:D+'tilgang-venter.png'});
const Y=await uid(nye);krev('ingenting er lagret',await rot('GET','lagring/'+Y)===null);krev('siden sier fra, og spillene er låst',/Venter på godkjenning/.test(await nye.textContent('#portT'))&&await nye.locator('#hub').isHidden());await nye.goto(U+'live/junior.html');await nye.waitForSelector('#portSlett',{state:'visible'});krev('også spillene på egne sider',nye.url()==U);
const L={r:'x',f:'',z:'x',t:{'.sv':'timestamp'}};
krev('reglene stopper lagring',await kode(nye,'PUT','lagring/$',L)==401);krev('og rom',await kode(nye,'PUT','rooms/BBBB',{host:Y,t:{'.sv':'timestamp'}})==401);
krev('og å godkjenne seg selv',await kode(nye,'PUT','medlem/$',{h:'google',e:'ny'+N+'@test.no',t:{'.sv':'timestamp'}})==401);
for(const[m,s,v]of[['GET','soknad'],['GET','medlem'],['GET','medlem/'+E],['GET','eier'],['PUT','eier',Y],['DELETE','stengt'],['PUT','soknad/annen',{h:'tv',n:'x',k:'AAAA',t:1}],['DELETE','soknad/'+E+'x']])krev(m+' '+s+' er stengt for andre',await kode(nye,m,s,v)==401);
// TV
const tv=await ny('tv',false);await tv.goto(U+'live/tv.html');await tv.waitForSelector('#tiln');await tv.screenshot({path:D+'tilgang-tv.png'});await tv.fill('#tiln','Ola');await tv.keyboard.press('Enter');await tv.waitForSelector('text=Forespørselen er sendt');await tv.screenshot({path:D+'tilgang-tv-sendt.png'});
await eier.reload();await eier.click('#brukerBtn');await eier.waitForSelector('#kontoTil:has-text("2 venter")');await eier.click('#kontoTil');await eier.waitForSelector('.tilr .pri');await eier.waitForTimeout(400);await eier.screenshot({path:D+'tilgang-eier.png'});krev('kortet får plass',await eier.evaluate(()=>{const k=document.querySelector('#tilgangSetOv .card');return k.scrollWidth<=k.clientWidth}));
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
await eier.locator('.tilr',{hasText:'ny'+N}).locator('text=Godkjenn').click();await eier.waitForSelector('text=Ingen har spurt.');await nye.waitForSelector('#hub',{state:'visible'});krev('siden åpner seg av seg selv',true);await lagre(nye,'Alt er lagret');krev('godkjent konto lagrer',!!await rot('GET','lagring/'+Y));krev('søknaden er borte',await rot('GET','soknad')===null);
// fjernet
await rot('PUT','forhand/ny'+N+'@test,no',{t:1});await eier.locator('.tilr',{hasText:'ny'+N}).locator('text=Fjern').click();await eier.waitForSelector('h3:text("Fjernet")');krev('«Fjern» tar også bort en forhåndsgodkjenning',await rot('GET','forhand')===null);await nye.reload();await nye.evaluate(()=>localStorage['forgeslide.best']='9');await nye.waitForSelector('#portT:text("Ikke lenger tilgang")');krev('fjernet konto er låst ute',await nye.locator('#hub').isHidden());krev('fjernet konto kan ikke skrive',await kode(nye,'PUT','lagring/$',L)==401);
// spill i gang overlever at TV-en mister tilgangen
await eier.locator('.tilr',{hasText:'Ola'}).locator('text=Fjern').click();await eier.waitForTimeout(500);await tv.reload();await tv.waitForSelector('.kode');krev('rommet som er i gang, virker videre',(await tv.textContent('.kode')).trim()==rom);
// avslag
const nei=await hub('nei');await inn(nei,'sendt');await eier.reload();await eier.goto(U+'#tilgang');await eier.locator('.tilr',{hasText:'nei'+N}).locator('text=Avslå').click();await eier.waitForSelector('text=Ingen har spurt.');await sjekk(nei,'ble ikke godkjent');krev('siden sier ikke godkjent',/Ikke godkjent/.test(await nei.textContent('#portT')));krev('avslag sender ikke ny forespørsel',await rot('GET','soknad')===null);
// invitasjon med QR-kode og lenke: inn uten å spørre, og trukket tilbake eller utløpt gjelder den ikke
await eier.click('#tilLukk');await eier.click('#brukerBtn');await eier.click('#kontoInvit');await eier.waitForSelector('#invitQr svg');await eier.waitForTimeout(300);await eier.screenshot({path:D+'tilgang-invit.png'});
const K=Object.keys(await rot('GET','invitasjon'));krev('én invitasjon, gjelder i et døgn',K.length==1&&Math.abs((await rot('GET','invitasjon/'+K[0])).t-Date.now()-864e5)<6e4);
const les1=await eier.evaluate(async()=>{const s=document.querySelector('#invitQr svg');const q=qrcode(0,'M');q.addData(location.origin+'/#inviter='+'x');return!!s&&typeof q.make=='function'});krev('QR-koden er tegnet',les1);
await eier.click('#invitLukk');await eier.click('#brukerBtn');await eier.click('#kontoInvit');await eier.waitForSelector('#invitQr svg');krev('samme kode neste gang',Object.keys(await rot('GET','invitasjon')).join()==K[0]);
const venn=await ny('venn');await venn.goto(U+'#inviter='+K[0]);await venn.waitForSelector('#portT:text("Du er invitert")');krev('koden er ute av adressen',!new URL(venn.url()).hash);await venn.screenshot({path:D+'tilgang-invitert.png'});await venn.click('#kontoInn');await venn.waitForSelector('#hub',{state:'visible'});const V=await uid(venn);krev('invitert kommer rett inn',!!(await rot('GET','medlem/'+V))?.t&&await rot('GET','soknad')===null);await lagre(venn,'Alt er lagret');
krev('andre kan ikke lese eller lage invitasjoner',await kode(venn,'GET','invitasjon')==401&&await kode(venn,'GET','invitasjon/'+K[0])==401&&await kode(venn,'PUT','invitasjon/'+'a'.repeat(20),{t:Date.now()+1e6})==401);
// den som alt venter, slipper også inn med lenken
const vent=await ny('vent');await vent.goto(U);await vent.click('#kontoInn');await vent.waitForSelector('#portT:text("Venter")');const W=await uid(vent);krev('gjettet kode virker ikke',await kode(vent,'PUT','medlem/$',{h:'google',e:'vent'+N+'@test.no',i:'b'.repeat(20),t:{'.sv':'timestamp'}})==401);
await vent.goto(U+'#inviter='+K[0]);await vent.waitForSelector('#hub',{state:'visible'});krev('søkeren slipper inn med lenken, og søknaden er borte',await rot('GET','soknad/'+W)===null);
// forhåndsgodkjent på forgeas.no: rett inn ved første innlogging, også for den som alt venter
const forh=h=>'forhand/'+h+N+'@test,no';await rot('PUT',forh('forhand'),{t:1});const fh=await ny('forhand');await fh.goto(U);await fh.click('#kontoInn');await fh.waitForSelector('#hub',{state:'visible'});krev('forhåndsgodkjent kommer rett inn, og er ute av lista',!!(await rot('GET','medlem/'+await uid(fh))).t&&await rot('GET','forhand')===null&&await rot('GET','soknad')===null);
const fv=await ny('fvent');await fv.goto(U);await fv.click('#kontoInn');await fv.waitForSelector('#portT:text("Venter")');await rot('PUT',forh('fvent'),{t:1});await fv.waitForSelector('#hub',{state:'visible'});krev('den som venter, kommer inn av seg selv',await rot('GET','soknad')===null&&await rot('GET','forhand')===null);
// godkjent én gang til mens de er inne: oppføringen ryddes
await rot('PUT',forh('forhand'),{t:1});await fh.reload();await fh.waitForSelector('#hub',{state:'visible'});for(let i=0;i<40&&await rot('GET','forhand');i++)await fh.waitForTimeout(250);krev('dobbel godkjenning ryddes',await rot('GET','forhand')===null);
// koder fra forgeas.no: QR-kortet lar dem være, og de slipper inn så mange som det er plass til
const KF='f'.repeat(20);await rot('PUT','invitasjon/'+KF,{t:Date.now()+6e8,f:true,n:1});const felles=await ny('felles');await felles.goto(U+'#inviter='+KF);await felles.click('#kontoInn');await felles.waitForSelector('#hub',{state:'visible'});krev('kode fra forgeas.no slipper inn og telles',(await rot('GET','invitasjon/'+KF)).n===0&&(await rot('GET','medlem/'+await uid(felles))).i==KF);
const full=await ny('full');await full.goto(U+'#inviter='+KF);await full.click('#kontoInn');await full.waitForSelector('#portT:text("Venter")');krev('brukt opp: får vite det, og må spørre',/^Invitasjonen gjelder ikke lenger/.test(await full.textContent('#portP'))&&!!await rot('GET','soknad/'+await uid(full)));await rot('DELETE','soknad/'+await uid(full));
await eier.click('#invitBort');await eier.waitForFunction(()=>/trukket tilbake/.test(invitSvar.textContent));krev('trukket tilbake, men ikke den fra forgeas.no',Object.keys(await rot('GET','invitasjon')).join()==KF);
await eier.click('#invitBort');await eier.waitForSelector('#invitQr svg');krev('ny kode er en egen',Object.values(await rot('GET','invitasjon')).filter(x=>!x.f).length==1);await eier.click('#invitBort');await eier.waitForFunction(()=>/trukket tilbake/.test(invitSvar.textContent));await rot('DELETE','invitasjon/'+KF);krev('og den kan trekkes tilbake',await rot('GET','invitasjon')===null);
const sen=await ny('sen');await sen.goto(U+'#inviter='+K[0]);await sen.click('#kontoInn');await sen.waitForSelector('#portT:text("Venter")');krev('etterpå må man spørre',!!await rot('GET','soknad/'+await uid(sen)));
await rot('PUT','invitasjon/'+'c'.repeat(20),{t:Date.now()-1e3});krev('utløpt virker ikke',await kode(sen,'PUT','medlem/$',{h:'google',e:'sen'+N+'@test.no',i:'c'.repeat(20),t:{'.sv':'timestamp'}})==401);
await sen.click('#portSlett');await sen.waitForFunction(()=>/er slettet/.test(window.portSvar?.textContent));krev('forespørselen kan slettes',await rot('GET','soknad')===null);
// sletting tar med godkjenningen
await gammel.reload();await gammel.click('#brukerBtn');await gammel.click('#kontoSlett');await gammel.click('#kontoSlett');await gammel.waitForFunction(()=>/er slettet/.test(document.getElementById('kontoSvar')?.textContent));krev('sletting fjerner kopi og godkjenning',await rot('GET','lagring/'+G)===null&&await rot('GET','medlem/'+G)===null);
if(err.length)throw Error(err);await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,700));process.exit(1)})
