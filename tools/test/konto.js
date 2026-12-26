// Tester Google-kontoen: to telefoner på samme konto slår sammen framgang, ingen skriver over den andre, og kontobytte, utlogging og sletting gjør det de sier
const {chromium}=require('playwright');const D=process.cwd()+'/',U=process.env.URL||'http://localhost:8123/';(async()=>{const b=await chromium.launch();const err=[];const krev=(t,v)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),N=Date.now().toString(36),ola='ola'+N+'@test.no',kari='kari'+N+'@test.no';
const ny=async(hvem,forst)=>{const c=await b.newContext({viewport:{width:360,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});c.setDefaultTimeout(9000);const p=await c.newPage();p.hvem=hvem;p.on('pageerror',e=>err.push(e.message));
// Googles side: svarer med en gang som den brukeren testen vil være
await c.route('https://accounts.google.com/**',r=>{const q=new URL(r.request().url()).searchParams;r.fulfill({status:302,headers:{location:q.get('redirect_uri')+'#'+(p.hvem?new URLSearchParams({state:q.get('state'),id_token:b64({alg:'none'})+'.'+b64({email:p.hvem,nonce:q.get('nonce'),aud:q.get('client_id')})+'.x'}):'error=access_denied&state='+q.get('state'))}})});
await p.goto(U);await p.waitForSelector('#kontoBtn');if(forst)await p.evaluate(d=>Object.assign(localStorage,d),forst);if(forst){await p.reload();await p.waitForSelector('#kontoBtn')}return p};
const inn=async p=>{await p.click('#kontoBtn');await p.click('#kontoInn');await p.waitForFunction(()=>/lagret|hentet|annen konto|ikke logget|gikk ikke/i.test(document.getElementById('kontoSvar')?.textContent+(document.getElementById('kontoValg')?.hidden?'':'annen konto')));await p.waitForTimeout(500);await p.waitForSelector('#kontoSetOv',{state:'visible'})};
const lagre=async p=>{if(await p.locator('#kontoSetOv').isHidden())await p.click('#kontoBtn');await p.evaluate(()=>{window.gml=1;kontoSvar.textContent=''});await p.click('#kontoNaa');await p.waitForFunction(()=>/lagret|hentet|Ingen kontakt/i.test(document.getElementById('kontoSvar')?.textContent));await p.waitForTimeout(500)};
const ls=(p,k)=>p.evaluate(k=>localStorage[k],k),j=async(p,k)=>JSON.parse(await ls(p,k)||'null'),sett=(p,d)=>p.evaluate(d=>{for(const k in d)d[k]===null?localStorage.removeItem(k):localStorage[k]=d[k]},d);

const a=await ny(null,{'forgewater.solved':'{"1":10}','forgeslide.best':'500','forgeart.done':'{"0":[1]}','forgewater.v1.x':'A','forge100.log':'[]','forgeduko.vib':'0','forgehammer.xp':'100'});
await a.click('#kontoBtn');await a.waitForTimeout(350);await a.screenshot({path:D+'konto-ute.png'});krev('kortet får plass i bredden',await a.evaluate(()=>{const k=document.querySelector('#kontoSetOv .card');return k.scrollWidth<=k.clientWidth}));await a.click('#kontoLukk');
await inn(a);krev('avbrutt hos Google gir ingen innlogging',/ikke logget/.test(await a.textContent('#kontoSvar'))&&!await ls(a,'forge.konto'));await a.click('#kontoLukk');
a.hvem=ola;await inn(a);krev('forsiden viser at alt er lagret',/er lagret/.test(await a.textContent('#kontoBtn')));krev('innlogget',await a.textContent('#kontoHvem')==ola);krev('adressen er ryddet',!new URL(a.url()).hash);await a.screenshot({path:D+'konto-inne.png'});
const c=await ny(ola,{'forgewater.solved':'{"1":4,"2":3}','forgeslide.best':'900','forgeart.done':'{"0":[2],"5":[0]}','forgewater.v1.x':'C'});await inn(c);
krev('ny telefon: det beste fra begge',JSON.stringify(await j(c,'forgewater.solved'))=='{"1":10,"2":3}'&&await ls(c,'forgeslide.best')=='900'&&(await j(c,'forgeart.done'))[0].sort().join()=='1,2');
krev('ny telefon: brettet fra kontoen',await ls(c,'forgewater.v1.x')=='A');krev('vibrasjon og Forge0-100 følger ikke med',await ls(c,'forgeduko.vib')==null&&await ls(c,'forge100.log')==null);
await lagre(a);krev('første telefon får det samme',JSON.stringify(await j(a,'forgewater.solved'))=='{"1":10,"2":3}'&&await ls(a,'forgeslide.best')=='900');
// begge spiller uten å vite om hverandre
await sett(a,{'forgewater.solved':'{"1":12,"2":3}','forgehammer.xp':'130','forgewater.v1.x':'A2'});await sett(c,{'forgewater.solved':'{"1":11,"2":3}','forgehammer.xp':'150'});
await lagre(a);await lagre(c);await lagre(a);
for(const[n,p]of[['a',a],['c',c]])krev('begges spill er talt med, '+n,(await j(p,'forgewater.solved'))[1]==13&&await ls(p,'forgehammer.xp')=='180'&&await ls(p,'forgewater.v1.x')=='A2');
await lagre(c);await lagre(a);await lagre(c);krev('tallene vokser ikke av å lagre igjen',(await j(c,'forgewater.solved'))[1]==13&&(await j(a,'forgewater.solved'))[1]==13);
await sett(a,{'forgewater.v1.x':null});await lagre(a);await lagre(c);krev('ferdig brett blir borte begge steder',await ls(c,'forgewater.v1.x')==null);
// svaret på skrivingen kommer aldri fram
const mist=async r=>{if(r.request().method()=='PUT'){await r.fetch();await r.abort()}else await r.continue()};
await c.context().route('http://localhost:9000/lagring/**',mist);await sett(c,{'forgewater.solved':'{"1":15,"2":3}'});await c.evaluate(()=>{kontoSvar.textContent=''});await c.click('#kontoNaa');await c.waitForFunction(()=>/Ingen kontakt/.test(kontoSvar.textContent));krev('forsiden sier fra når det ikke er lagret',/Ikke lagret/.test(await c.textContent('#kontoBtn')));await c.context().unroute('http://localhost:9000/lagring/**',mist);
await lagre(a);await sett(a,{'forgewater.solved':'{"1":16,"2":3}'});await lagre(a);await lagre(c);krev('mistet svar telles ikke to ganger',(await j(c,'forgewater.solved'))[1]==16);
// midt i et spill lastes ikke siden på nytt, men det hentes når spilleren er tilbake
await c.click('#kontoLukk');await c.click('#hub .tile[data-go=water]');await c.click('#hjelpOk').catch(()=>{});await sett(a,{'forgeslide.best':'1500'});await lagre(a);await c.evaluate(()=>{window.her=1});await c.evaluate(()=>{const n=Date.now;Date.now=()=>n()+70000;dispatchEvent(new Event('online'))});await c.waitForTimeout(1200);krev('spillet forstyrres ikke',await c.evaluate(()=>window.her===1&&document.body.dataset.view=='water')&&await ls(c,'forgeslide.best')=='900');
const brett=await ls(c,'forgewater.v1');await c.goBack();await c.waitForFunction(()=>localStorage['forgeslide.best']=='1500');await c.waitForFunction(()=>!window.her&&document.body?.dataset.view=='hub');krev('brettet i spillet er her etterpå',!!brett&&JSON.stringify(JSON.parse(await ls(c,'forgewater.v1')).start)===JSON.stringify(JSON.parse(brett).start));
// en annen bruker logger inn på samme telefon
await c.click('#kontoBtn');await c.click('#kontoUt');await c.waitForFunction(()=>/logget ut/.test(kontoSvar.textContent));krev('utlogging beholder framgangen',(await j(c,'forgewater.solved'))[1]==16);await c.click('#kontoLukk');
c.hvem=kari;await inn(c);krev('ny konto: spør først',await c.locator('#kontoValg').isVisible());await c.screenshot({path:D+'konto-valg.png'});await c.click('#kontoBytt');await c.waitForFunction(()=>!localStorage['forgewater.solved']);await c.waitForFunction(()=>/hentet|lagret/i.test(document.getElementById('kontoSvar')?.textContent));await c.waitForTimeout(600);
krev('den andres framgang er borte herfra',!+(await ls(c,'forgeslide.best')||0));await sett(c,{'forgeslide.best':'7'});await lagre(c);await lagre(a);krev('og trygg på sin konto',await ls(a,'forgeslide.best')=='1500');
// reglene i databasen
const kode=await a.evaluate(async()=>{const A=JSON.parse(localStorage['forge.konto']),u=(x,t)=>fetch('http://localhost:9000/lagring/'+x+'.json?ns=forge&auth='+t).then(r=>r.status);const an=await(await fetch('http://localhost:9099/identitytoolkit.googleapis.com/v1/accounts:signUp',{method:'POST',body:'{}'})).json();return[await u(A.u,A.k),await u('gnoenandre',A.k),await u(A.u,an.idToken),await u(an.localId,an.idToken),await u('',A.k)]});
krev('bare eieren kommer til kopien: '+kode,kode.join()=='200,401,401,401,401');
// sletting
await a.click('#kontoSlett');krev('sletting krever to trykk',await a.locator('#kontoInne').isVisible());const uid=(await j(a,'forge.konto')).u;await a.screenshot({path:D+'konto-slett.png'});await a.click('#kontoSlett');await a.waitForFunction(()=>/er slettet/.test(document.getElementById('kontoSvar')?.textContent));
krev('kopien er borte, framgangen er her',await (await fetch(`http://localhost:9000/lagring/${uid}.json?ns=forge`,{headers:{authorization:'Bearer owner'}})).text()=='null'&&await ls(a,'forgeslide.best')=='1500'&&!await ls(a,'forge.konto'));
if(err.length)throw Error(err);await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,500));process.exit(1)})
