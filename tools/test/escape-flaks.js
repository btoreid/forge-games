// Prøver alle gåtene i ForgeEscape med roboter som trykker på måfå. Seks (og to) roboter gjør hver sitt trykk hvert 1,5 sekund i fem minutter.
// Høyst én av tjue ganger skal det gå. En gåte som kan løses med flaks, hører ikke hjemme i spillet
const E=require('../../live/escape.js'),GANG=+process.env.GANG||100;let feil=0;
const V={vekt:()=>E.tal(0,1),hjul:s=>E.tal(-1,s.ak.length-1),trykk:()=>E.tal(0,4),kabler:s=>E.tal(-1,s.k.length-1),masker:(s,i)=>E.tal(0,(s.V[i]||[1]).length-1),morse:()=>E.tal(0,11),bokkode:()=>E.tal(0,11),mosaikk:s=>E.tal(-1,s.f.length-1),reaktor:()=>E.tal(0,3),vitner:()=>E.tal(0,1),safe:()=>[1,-1,5,-5][E.tal(0,3)]};
for(const[t,G]of Object.entries(E.GATER)){if(process.env.T&&process.env.T!==t)continue;const ut=[];for(const niva of[0,1,2])for(const n of[2,6]){let ok=0;for(let k=0;k<GANG;k++){const s=G.lag({n,niva,plater:[3,4,5],rom:'smia'}),F=Array.from({length:n},(_,i)=>'u'+i),hd=E.fordel(G.hender(s),null,F),sd=E.fordel(G.spor(s),null,F,1),P=F.map(u=>({u,x:.5,y:.5}));let tid=300,neste=0;
 for(let naa=0;tid>0&&!s.ferdig;naa+=.05,tid-=.05){const h=[];if(naa>=neste){neste+=1.5/n;const p=P[E.tal(0,n-1)],K=hd.flatMap((e,i)=>e.includes(p.u)?[i]:[]);p.x=Math.random();p.y=Math.random();if(G.pekt)G.pekt(s,p.u,p,G.delt(s)?hd:sd,h);else if(K.length){const i=K[E.tal(0,K.length-1)];G.gjor(s,i,V[t]?V[t](s,i):Math.random()<.5?1:-1,h,p.u,naa*1000)}}
  G.tikk(s,{dt:.05,lys:P,hold:F,n,asp:1.78,hd},h);for(const x of h)if(x.e==='straff')tid-=x.s}if(s.ferdig)ok++}ut.push(Math.round(ok/GANG*100));if(ok/GANG>.05)feil++}
 console.log(ut.every(x=>x<=5)?'ja ':'NEI',t.padEnd(9),'løst på måfå i prosent (lett 2/6, middels 2/6, vanskelig 2/6 spillere):',ut.join(' '))}
if(feil){console.log('STOPP',feil);process.exit(1)}
