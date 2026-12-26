// Tester ForgeHammer: slag med hint, slag med finger, herding, sluttkort, samlingen og at runden overlever omlasting
const {chromium}=require('playwright');const D=process.cwd()+'/';(async()=>{const b=await chromium.launch();const err=[];const krev=(t,v)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
const c=await b.newContext({viewport:{width:360,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});c.setDefaultTimeout(7000);const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));
await p.addInitScript(()=>{localStorage['forgehammer.taught']??='1';localStorage['forgehammer.lvl']??='1'});
await p.goto((process.env.URL||'http://localhost:8123/')+'#forge-hammer');await p.waitForSelector('#hmMsg:not(.off)');await p.waitForTimeout(400);
const navn=()=>p.innerText('#hmName'),form=async()=>{await p.waitForTimeout(500);return+await p.innerText('#hmQ')},r=await p.locator('#hmStage').boundingBox();
const hold=async(x,ms)=>{await p.mouse.move(x,r.y+r.height*.8);await p.mouse.down();await p.waitForTimeout(110+ms);await p.mouse.up();await p.waitForTimeout(260)};
await p.screenshot({path:D+'hammer-1.png'});krev('ingen sideveis rulling',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await p.click('#hmDone');krev('Herd uten slag avslutter ikke',await p.locator('#hmEndOv').isHidden());
await hold(r.x+80,500);const f0=await form();await hold(r.x+80,500);
krev('angre: 2 igjen på Middels',await p.innerText('#hmUndoN')==='2');await p.click('#hmUndo');krev('angre gir forrige form',await form()===f0&&await p.innerText('#hmUndoN')==='1');
await hold(r.x+80,500);const f1=await form(),n1=await navn();
await p.click('#hmSetBtn');krev('én lydbryter',await p.locator('#hmSetOv [data-lyd]').count()===1);krev('innstillingene får plass',await p.evaluate(()=>{const k=document.querySelector('#hmSetOv .card').getBoundingClientRect();return k.top>=0&&k.bottom<=innerHeight}));
await p.click('#hmSetOv .hjknapp');await p.waitForSelector('#hjelpSetOv:not([hidden])');await p.waitForTimeout(400).then(()=>p.screenshot({path:D+'hammer-hjelp.png'}));
const varme=()=>p.evaluate(()=>+document.querySelector('#hmHeat').style.transform.slice(7,-1)),v0=await varme();await p.waitForTimeout(900);krev('stålet kjølner ikke bak hjelpen',await varme()===v0);
await p.click('#hjelpOk');await p.waitForTimeout(900);krev('stålet kjølner igjen etterpå',await varme()<v0);
await p.reload();await p.waitForSelector('#hmName span');krev('runden er der etter omlasting',await navn()===n1&&await form()===f1);
await p.click('#hmHint');krev('hint viser stiplet linje',/stiplede/.test(await p.innerText('#hmMsg')));
// et nesten ferdig sverd: gå om forsiden, legg inn runden, og herd
await p.click('#hm [data-home]');await p.waitForSelector('#hub',{state:'visible'});
await c.addInitScript(()=>{if(!sessionStorage.klar)return;localStorage['forgehammer.v1']??=sessionStorage.klar});
await p.evaluate(()=>{const T=HMC.shape('sverd');sessionStorage.klar=JSON.stringify({id:'sverd',lv:2,T:[...T],cut:T.cut,h:T.map(v=>v+.4),r:0,heat:.8,fires:2,on:true,n:9,clean:5,row:0,done:false});localStorage.removeItem('forgehammer.v1')});
await p.evaluate(()=>{const s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k!='forgehammer.v1')s.call(this,k,v)}});
await p.goto((process.env.URL||'http://localhost:8123/')+'?2#forge-hammer');await p.waitForSelector('#hmName span');krev('sverdet er nesten ferdig: '+await form(),await form()>85);
await p.screenshot({path:D+'hammer-2.png'});await p.click('#hmDone');await p.waitForSelector('#hmEndOv:not([hidden])');await p.waitForTimeout(350);await p.screenshot({path:D+'hammer-3.png'});
krev('ingen læresetning på nesten perfekt',!/Mest å hente|Den ble/.test(await p.innerText('#hmEndText')));krev('sluttkortet får plass',await p.evaluate(()=>{const k=document.querySelector('#hmEndOv .card').getBoundingClientRect();return k.top>=0&&k.bottom<=innerHeight}));
await p.click('#hmWallBtn2');krev('samlingen ligger over sluttkortet',await p.evaluate(()=>!!document.elementFromPoint(innerWidth/2,innerHeight/2).closest('#hmWallSetOv')));await p.click('#hmWallDone');
await p.click('#hmNext');krev('ny ting',!/Sverd/.test(await navn()));await p.click('#hmWallBtn');krev('1 av 33 i samlingen',/1 av 33/.test(await p.innerText('#hmCount')));await p.click('#hmGrid [data-i=nagle]');krev('trykk i samlingen starter tingen',/^Nagle/.test(await navn()));
await p.click('#hm [data-home]');await p.waitForSelector('#hub',{state:'visible'});krev('forsiden viser antallet',/1 av 33/.test(await p.innerText('#stHammer')));if(err.length)throw Error(err);await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,500));process.exit(1)})
