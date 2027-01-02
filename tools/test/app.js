// Telefonappen (android/): samme konto i appen og på nettet, og spill uten nett synkes når nettet er tilbake
const {chromium}=require('playwright');const U=process.env.URL||'http://localhost:8123/';(async()=>{const b=await chromium.launch(),err=[];const krev=(t,v)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),hvem='app'+Date.now().toString(36)+'@test.no';
const ny=async app=>{const c=await b.newContext({viewport:{width:360,height:740},hasTouch:true,isMobile:true,serviceWorkers:app?'allow':'block'});c.setDefaultTimeout(9000);
  await c.addInitScript(()=>{if(location.protocol=='about:')return;localStorage['forge.test.laast']='1'});
  await c.route('https://accounts.google.com/**',r=>{const q=new URL(r.request().url()).searchParams;r.fulfill({status:302,headers:{location:q.get('redirect_uri')+'#'+new URLSearchParams({state:q.get('state'),id_token:b64({alg:'none'})+'.'+b64({email:hvem,nonce:q.get('nonce'),aud:q.get('client_id')})+'.x'})}})});
  const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));return p};
const ls=(p,k)=>p.evaluate(k=>localStorage[k],k),klar=p=>p.waitForFunction(()=>window.brukerBtn&&document.body?.dataset.view&&!location.hash);
const inn=async p=>{await p.click('#kontoInn');await p.waitForFunction(()=>window.brukerBtn?.dataset.st=='ok'&&!document.documentElement.classList.contains('laast'));await p.waitForTimeout(700)};
const lagre=async p=>{await p.evaluate(()=>{window.gml=1;if(kontoSetOv.hidden)brukerBtn.click();kontoSvar.textContent=''});await p.click('#kontoNaa');await p.waitForFunction(()=>window.brukerBtn?.dataset.st=='ok'&&!localStorage['forge.konto.vent']&&(!window.gml||/lagret/i.test(kontoSvar.textContent)));await p.waitForTimeout(700)};
const start=async p=>{await p.goto('about:blank');await p.goto(U);await p.waitForTimeout(500);await klar(p)};

// nettet har framgang fra før, og appen får den ved innlogging
const w=await ny(false);await w.goto(U);await inn(w);await w.evaluate(()=>{localStorage['forgeslide.best']='900';localStorage['forgewater.solved']='{"1":10,"2":3}'});await lagre(w);
const a=await ny(true);await start(a);krev('appen åpner med innlogging',await a.locator('#port').isVisible());await inn(a);krev('framgangen fra nettet er i appen',await ls(a,'forgeslide.best')=='900'&&await ls(a,'forgewater.solved')=='{"1":10,"2":3}');
await a.evaluate(()=>{localStorage['forgeslide.best']='950'});await lagre(a);await lagre(w);krev('og omvendt',await ls(w,'forgeslide.best')=='950');

// uten nett: appen startes på nytt, pålogginga er utløpt, og det spilles
await a.evaluate(()=>navigator.serviceWorker.ready.then(()=>new Promise(f=>{const s=()=>navigator.serviceWorker.controller?f():setTimeout(s,100);s()})));await a.waitForTimeout(1500);
await a.evaluate(()=>{const k=JSON.parse(localStorage['forge.konto']);k.x=0;localStorage['forge.konto']=JSON.stringify(k)});
await a.context().setOffline(true);await start(a);krev('åpner uten nett, fortsatt innlogget',await a.locator('#hub').isVisible()&&await a.locator('#port').isHidden());
await a.click('.rute[data-k=alle]');await a.click('#hub .tile[data-go=water]');await a.waitForTimeout(800);if(process.env.BILDE)await a.screenshot({path:'app.png'});krev('et spill åpner uten nett, '+await a.evaluate(()=>document.body.dataset.view),await a.evaluate(()=>document.body.dataset.view=='water'));
await a.evaluate(()=>{localStorage['forgewater.solved']='{"1":11,"2":3}'});await a.goBack();await a.waitForTimeout(900);krev('blir innlogget når lagring feiler',!!await ls(a,'forge.konto'));
await w.evaluate(()=>{localStorage['forgewater.solved']='{"1":12,"2":3}'});await lagre(w);
await a.context().setOffline(false);await a.waitForFunction(()=>window.brukerBtn?.dataset.st=='ok'&&JSON.parse(localStorage['forgewater.solved'])[1]==13);krev('synker av seg selv når nettet er tilbake, og begges spill telles',true);
await lagre(w);krev('nettet ser spillet som ble spilt uten nett',JSON.parse(await ls(w,'forgewater.solved'))[1]==13);

if(err.length)throw Error(err.join(' | '));await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,500));process.exit(1)})
