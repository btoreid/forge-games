// Siden der man skriver TV-koden skal stå helt i ro: ingen omtegning, ingen hopp, også med et gammelt spill i minnet og når tastaturet kommer opp
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const feil=[];
for(const[side,rk]of[['','live'],['quiz.html','quiz'],['rumble.html','rumble']])for(const[w,h]of[[360,640],[412,850]])for(const gammel of[false,true]){
  const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,serviceWorkers:'block'});c.setDefaultTimeout(8000);
  await c.addInitScript(([rk,g])=>{if(g&&!sessionStorage.satt){sessionStorage.satt=1;localStorage['forge.live.navn']='"Bjørn"';localStorage[`forge.${rk}.rom`]=JSON.stringify({R:'XQZW',t:Date.now()-6e5})}
    window.LOGG=[];new PerformanceObserver(l=>{for(const e of l.getEntries())LOGG.push('hopp '+e.value.toFixed(3))}).observe({type:'layout-shift',buffered:true});
    document.addEventListener('DOMContentLoaded',()=>{const m=document.querySelector('#m');LOGG.push('viser '+m.innerText.trim().split('\n')[0]);new MutationObserver(()=>LOGG.push('tegnet '+m.innerText.trim().split('\n')[0])).observe(m,{childList:true})})},[rk,gammel]);
  const p=await c.newPage();p.on('pageerror',e=>feil.push(e.message));
  await p.route('**/fonts/**',async r=>{await new Promise(f=>setTimeout(f,150));r.continue()});
  await p.goto('http://localhost:8123/live/'+side);await p.waitForSelector('#kode');await p.waitForTimeout(1200);
  const L=await p.evaluate(()=>LOGG);const topp=()=>p.evaluate(()=>Math.round(document.querySelector('#kode').getBoundingClientRect().top));
  const y0=await topp();await p.tap('#kode');const ys=[];for(let k=1;k<=6;k++){await p.setViewportSize({width:w,height:Math.round(h-k*h*.07)});await p.waitForTimeout(50);ys.push(await topp())}await p.waitForTimeout(300);ys.push(await topp());
  await p.fill('#kode','AB');await p.waitForTimeout(200);const v=await p.inputValue('#kode');
  const bra=L.length===1&&ys.every(y=>y===y0)&&v==='AB';console.log(bra?'ok ':'FEIL',side||'index',w,gammel?'gammelt spill':'nytt',L.join(' | '),'topp',y0,[...new Set(ys)].join());if(!bra)feil.push(`${side||'index'} ${w} ${gammel}`);await c.close()}
if(feil.length)throw Error(feil.join('; '));await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,500));process.exit(1)})
