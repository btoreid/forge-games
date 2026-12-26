// Får alle spørsmål og fasiter plass på TV-en, med 6, 8, 12 og 24 spillere?
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const kjor=async(del,ant)=>{const p=await(await b.newContext({viewport:{width:1280,height:720},serviceWorkers:'block'})).newPage();p.on('pageerror',e=>console.log('PE',e.message));await p.goto('http://localhost:8123/live/tv.html');await p.waitForSelector('.kode');
const r=(await p.evaluate(async([del,ant])=>{await document.fonts.ready;setInterval=()=>{};utsending=async()=>{};N.tid=()=>Date.now();
const nv=['Mormor Astrid','Christopher-A','Wilhelmine W','Bjørn','Ida','Emil','Per','Åse'];for(let i=0;i<ant;i++){G.pl['u'+i]={n:nv[i%8]+(i>7?i:''),c:i,v:null,pt:[],sv:[],od:[],start:900+i,nr:i,cid:0}}
const ut={ask:[],rev:[],min:{}};const m=document.querySelector('#m');let nz=0;
const sj=()=>{const r=m.getBoundingClientRect();return [...m.querySelectorAll('.sp>*,.tab>*')].some(e=>{const c=e.getBoundingClientRect();return c.bottom>innerHeight-2||c.top<r.top-6||e.scrollWidth>e.clientWidth+2&&e.clientWidth&&!e.closest('.tab')})};
const BB=BANK.filter((_,i)=>i%4===del);for(const x of BB){G.qs=[x];G.i=0;G.h=(G.h||0)+1;G.ph='ask';Object.values(G.pl).forEach((p,i)=>p.v=i%2?5:null);dl=Date.now()+3e4;vis();if(sj()){ut.ask.push(x.q);}
Object.values(G.pl).forEach((p,i)=>{p.v=(x.a+i*3)%101;p.sv=[p.v];p.od=[0];p.pt=[i]});G.opt.bull=true;G.ph='reveal';vis();if(sj())ut.rev.push(x.q);const z=+(m.querySelector('.sp').firstElementChild.style.zoom||1);ut.min[z.toFixed(2)]=(ut.min[z.toFixed(2)]||0)+1;if(z<.75&&nz++<2)ut['z'+nz]=x.q}
ut.askn=ut.ask.length;ut.revn=ut.rev.length;ut.ask=ut.ask.slice(0,2);ut.rev=ut.rev.slice(0,2);return ut},[del,ant]));console.log(r.askn+r.revn?'ERR ':'',ant,'spillere',JSON.stringify(r))};
await Promise.all([0,1,2,3].map(d=>kjor(d,[6,8,12,24][d])));await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,600));process.exit(1)})
