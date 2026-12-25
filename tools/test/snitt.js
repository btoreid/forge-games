// Tester Beregn gjennomsnitt
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const t=require('fs').readFileSync(__dirname+'/../../index.html','utf8').match(/const BANK=`([\s\S]*?)`/)[1].trim().split('\n').map(l=>l.split('|'));
const qs=t.filter(x=>x[4]==='kropp').slice(0,4),A=qs.map(x=>+x[2]);
const run=async mode=>{const c=await b.newContext({viewport:{width:360,height:640},hasTouch:true,isMobile:true});await c.addInitScript(s=>{localStorage['forge100.v1']??=JSON.stringify(s)},{n:5,mode,players:[{id:'a',name:'Anna'},{id:'b',name:'Per'}],qs:qs.map(x=>x[1]),used:[],phase:'ask',i:0,g:{}});
const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:8123/#forge-100');await p.waitForTimeout(500);const T=s=>p.tap('#nh '+s),W=()=>p.waitForTimeout(480);
const num=async v=>{for(const x of String(v))await T(`[data-k="${x}"]`);if(v<=10)await T('[data-k=next]')};
// Per: snitt på spm 1 (ingen egne ennå), tall på 2, snitt på 3, tall på 4
const an=[30,40,50,60],pe=['avg',20,'avg',70];
for(let i=0;i<4;i++){await num(an[i]);if(pe[i]==='avg'){if(i==2)await p.screenshot({path:`g-${mode}.png`});await T('[data-k=avg]')}else await num(pe[i]);await T('.go');await W();if(mode==='each'){if(i==0||i==2)console.log('spm',i+1,(await p.locator('#nh .gs').innerText()).replace(/\n+/g,' '),'stilling',(await p.locator('#nhBoard').innerText()).replace(/\n+/g,' '));if(i==2)await p.screenshot({path:'g-rev.png'});await T('.go');await W()}}
if(mode==='end')for(let i=0;i<4;i++){await T('.go');await W()}
const e=(v,i)=>Math.abs(v-A[i]),own=Math.round((e(20,1)+e(70,3))/2);console.log(mode,'ventet Anna',an.reduce((s,v,i)=>s+e(v,i),0),'Per',e(20,1)+e(70,3)+2*own,'fikk',(await p.locator('.rank').allInnerTexts()).join(' / ').replace(/\n+/g,' '));
await T('[data-a="edit:0"]');await W();await T('.gs button >> nth=1');await T('[data-k="del"]');await T('[data-k="4"]');await T('[data-k="5"]');console.log('rettet til',await p.locator('#nhGb').innerText())};
await Promise.all([run('each'),run('end')]);await b.close()})().catch(e=>{console.log(e.message);process.exit(1)})
