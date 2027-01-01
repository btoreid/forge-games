// 3D-spillene på TV: aldri mer enn full HD, og enklere bilde når det hakker, også når det er castingen og ikke tegningen som er treg
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const err=[],krev=(v,t)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
for(const f of['escape-tv.html','rumble-tv.html']){const c=await b.newContext({viewport:{width:3840,height:2160},serviceWorkers:'block'});const p=await c.newPage();p.on('pageerror',e=>err.push(f+' '+e.message));await p.goto('http://localhost:8123/live/'+f);await p.waitForSelector('.kode',{timeout:60000});
const st=()=>p.evaluate(()=>({g:[$('#g').width,$('#g').height],c:[C.width,C.height]}));
await p.evaluate(()=>{window.bilde=()=>{};kval=1;if(typeof trapp==='number')trapp=0;else trappe=0;storrelse();window.K=(typeof E3!=='undefined'?E3:R3);K.kostnad=()=>window.KO});const s=await st();krev(s.g[0]===1920&&s.g[1]===1080&&s.c[0]===1920,f+' tegner 4K-skjerm i full HD '+JSON.stringify(s));
const gaa=(ko,mønster,sek)=>p.evaluate(([ko,m,sek])=>{window.KO=ko;jevn(9999);for(let t=0,i=0;t<sek*1000;i++){const ms=m[i%m.length];jevn(ms);t+=ms}return kval},[ko,mønster,sek]);
krev(await gaa(40,[16.7],60)===1,'jevnt bilde røres ikke');krev(await gaa(40,[33.4],60)===1,'30 bilder i sekundet røres ikke');krev(await gaa(5,[500],60)===1,'skjult vindu røres ikke');krev(await gaa(5,[900,...Array(600).fill(16.7)],30)===1,'ett enkelt rykk røres ikke');
const k0=await p.evaluate(()=>typeof trapp==='number'?trapp:trappe);krev(k0===0,'ingen trinn brukt');
await gaa(5,[17,17,17,120],6);krev(await p.evaluate(()=>(typeof trapp==='number'?trapp:trappe)===1),'korte rykk senker ett trinn');
await gaa(5,[40],120);const k=await p.evaluate(()=>kval);krev(k>=.66&&k<.8,'treg casting stopper på to tredeler: '+k);krev(await p.evaluate(()=>!!K&&(typeof R3==='undefined'||!!R3)),'fortsatt 3D');
krev(await gaa(60,[60],6)===.5,'treg tegning går videre til halv oppløsning');const e=await st();krev(e.g[0]===960,'lerretet følger med '+e.g);await c.close()}
krev(!err.length,'ingen feil '+err.join(' / '));await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,500));process.exit(1)})
