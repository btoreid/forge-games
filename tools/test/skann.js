// Skanner QR-koden fra TV-en med et falskt kamera, i alle tre spillene, og går inn igjen i et spill som fortsatt går
const {chromium}=require('playwright');const fs=require('fs'),D=process.cwd()+'/';(async()=>{const b0=await chromium.launch();const feil=[];
const mob={viewport:{width:360,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'};
// Kamerabildet: TV-skjermen litt på skrå, laget som en Y4M-film på ett bilde
const film=async(tv,fil)=>{const png=(await tv.screenshot()).toString('base64');const y=await tv.evaluate(async u=>{const i=new Image();i.src='data:image/png;base64,'+u;await i.decode();const c=document.createElement('canvas');c.width=1280;c.height=720;const x=c.getContext('2d');x.fillStyle='#554';x.fillRect(0,0,1280,720);x.translate(640,360);x.rotate(.12);x.scale(.8,.8);x.drawImage(i,-640,-360,1280,720);const d=x.getImageData(0,0,1280,720).data;let s='';for(let k=0;k<d.length;k+=4)s+=String.fromCharCode((d[k]*.299+d[k+1]*.587+d[k+2]*.114)*.86+16|0);return btoa(s)},png);
  fs.writeFileSync(fil,Buffer.concat([Buffer.from('YUV4MPEG2 W1280 H720 F10:1 Ip A1:1 C420jpeg\nFRAME\n'),Buffer.from(y,'base64'),Buffer.alloc(640*360*2,128)]))};
await Promise.all([['tv.html',''],['quiz-tv.html','quiz.html'],['rumble-tv.html','rumble.html']].map(async([t,m])=>{const navn=m||'index';
  const tv=await b0.newPage({viewport:{width:1280,height:720}});tv.setDefaultTimeout(20000);await tv.goto('http://localhost:8123/live/'+t);await tv.waitForSelector('.kode');const kode=(await tv.locator('.kode').first().innerText()).trim();const fil=D+`sk-${navn}.y4m`;await film(tv,fil);
  const b=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-video-capture='+fil]});
  const c=await b.newContext(mob);c.setDefaultTimeout(9000);const p=await c.newPage();p.on('pageerror',e=>feil.push(navn+' '+e.message));const inne=q=>q.waitForFunction(()=>window.jeg?.()||(typeof jeg==='function'&&!!jeg()));
  await p.goto('http://localhost:8123/live/'+m);await p.screenshot({path:D+`sk-${navn}-skjema.png`});
  // avbryt og tilbakeknapp lukker kameraet, ikke siden
  await p.route('**/jsqr.js',async r=>{await new Promise(f=>setTimeout(f,900));r.continue()});await p.fill('#navn','Bjørn');await p.tap('#sk');await p.waitForSelector('text=Avbryt');await p.waitForTimeout(500);await p.screenshot({path:D+`sk-${navn}-kamera.png`});await p.tap('text=Avbryt');await p.waitForSelector('#skann',{state:'detached'});if(await p.inputValue('#navn')!=='Bjørn')feil.push(navn+' navnet ble borte');
  await p.tap('#sk');await p.waitForSelector('#skann');await p.evaluate(()=>history.back());await p.waitForSelector('#skann',{state:'detached'});
  // skann: rett inn i spillet
  await p.tap('#sk');await inne(p);const rom=await p.evaluate(()=>R);if(rom!==kode)feil.push(`${navn} rom ${rom} ikke ${kode}`);
  // lastet på nytt: rett inn igjen. Fra forsiden: skjemaet i ro, med tilbud om å fortsette
  await p.reload();await inne(p);await p.goto('about:blank');await p.goto('http://localhost:8123/live/'+m);await p.waitForSelector('#kode');await p.waitForSelector('.igjen');await p.waitForTimeout(250);await p.screenshot({path:D+`sk-${navn}-igjen.png`});await p.tap('.igjen button');await inne(p);
  // feil QR-kode, og kamera uten lov
  const q=await c.newPage();q.on('pageerror',e=>feil.push(navn+' '+e.message));await q.addInitScript(()=>{window.BarcodeDetector=class{static async getSupportedFormats(){return['qr_code']}async detect(){return[{rawValue:'https://example.com/#ABCD'}]}}});await q.goto('http://localhost:8123/live/'+m+'?x');await q.tap('#sk');await q.waitForSelector('text=ikke fra et Forge-spill');await q.tap('text=Avbryt');await q.waitForSelector('#skann',{state:'detached'});
  await q.fill('#kode','XQZW');await q.fill('#navn','Bo');await q.tap('.go');await q.waitForSelector('text=Fant ikke noe spill');if(await q.inputValue('#kode')!=='XQZW'||await q.locator('.go').first().isDisabled())feil.push(navn+' skjemaet ble tømt');
  await q.evaluate(()=>{navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('nei','NotAllowedError')}});await q.tap('#sk');await q.waitForSelector('text=Kameraet er ikke tillatt');await q.screenshot({path:D+`sk-${navn}-nei.png`});
  console.log('ferdig',navn,kode);await b.close();fs.unlinkSync(fil)}));
if(feil.length)throw Error(feil.join('; '));await b0.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,600));process.exit(1)})
