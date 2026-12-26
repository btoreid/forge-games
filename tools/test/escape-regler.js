// Tester reglene i ForgeEscape uten nettleser: hver gåte kan løses for 1 til 10 spillere på alle nivåer, hintene leder fram, og ingen står uten noe å gjøre
const E=require('../../live/escape.js');const krev=(v,t)=>{if(!v)throw Error(t)};let ant=0;
const tikk=(G,s,sek,x={})=>{const h=[];for(let t=0;t<sek;t+=.05)G.tikk(s,{dt:.05,lys:[],hold:[],n:1,asp:1.78,sted:()=>null,...x},h);return h};
const LOS={
 lykter:(G,s)=>{const P=Object.fromEntries(s.m.map((m,i)=>[m.id,{x:.1+i*.12,y:.5}]));for(const m of s.m){if(m.to){tikk(G,s,2,{sted:i=>P[i],lys:[{u:'a',...P[m.id]}]});krev(!m.f,'en lykt er nok til en som sitter fast')}tikk(G,s,2,{sted:i=>P[i],lys:[{u:'a',...P[m.id]},{u:'b',...P[m.id]}]});krev(m.f,'ble ikke funnet')}},
 vekt:(G,s)=>{for(let r=0;r<s.R;r++){krev(s.r===r,'runde');krev(G.diff(s)!==0,'løst fra start');s.fasit.forEach(i=>G.gjor(s,i,1,[]));krev(G.diff(s)===0,'fasiten stemmer ikke');tikk(G,s,1.5);if(r+1<s.R)tikk(G,s,2.2)}},
 hjul:(G,s)=>{krev(!G.gang(s).hel,'løst fra start');for(const[i,h]of s.h.entries())krev(G.gjor(s,i,h.rett,[]),'får ikke satt på hjul');const g=G.gang(s);krev(g.hel,'kjeden går ikke');tikk(G,s,2)},
 vogn:(G,s)=>{let n=0;while(!s.ferdig&&n++<200){const t=G.hint(s);for(const d of t.slice(8,-1).split(', '))G.gjor(s,['opp','høyre','ned','venstre'].indexOf(d),1,[])}krev(!s.sett.length,'hintet kjørte i veggen');const m=s.kart;krev(m[0][0]===0&&m[m.length-1][1]===s.w&&m.every((x,i)=>!i||x[0]===m[i-1][1]),'kartet har hull')},
 trykk:(G,s)=>{krev(s.mal.every(m=>m>=1&&m<=11),'mål');s.f.forEach((v,i)=>G.gjor(s,i,v,[]));tikk(G,s,2)},
 takt:(G,s)=>{let naa=0;for(let r=0;r<s.R;r++){tikk(G,s,12);krev(s.fase==='svar','viser ikke ferdig');krev(!r||s.skjult.length,'ingen mørke slag');for(const i of [...s.sek])krev(G.gjor(s,i,1,[],'a',naa+=1000),'slag')}},
 stjerner:(G,s)=>{for(const b of s.b){const P=G.punkter(s,b);krev(P.every(p=>p[0]>.01&&p[0]<.99&&p[1]>.1&&p[1]<.95),'bildet stikker utenfor');tikk(G,s,1.4,{lys:[{u:'a',x:b.x,y:b.y}]})}},
 speil:(G,s)=>{krev(s.kr.length===4&&s.led.length>=2,'krystaller');s.sp.forEach((p,i)=>{while(p.k!==p.f)G.gjor(s,i,1,[])});tikk(G,s,1.7)},
 runer:(G,s)=>{const f=[...s.fas].reverse();f.forEach(i=>G.gjor(s,i,1,[]));tikk(G,s,1.2);krev(!s.ferdig&&s.feil!==null,'feil rekkefølge ble godtatt');s.fas.forEach(i=>G.gjor(s,i,1,[]));tikk(G,s,1.2)},
 dor:(G,s)=>{s.h.forEach((h,i)=>{krev(h.m>=0&&h.m<=9,'tall '+h.m);while(h.v!==h.m)G.gjor(s,i,1,[])});tikk(G,s,1.4);krev(s.fase==='hold','hold');tikk(G,s,4,{hold:['a'],n:2});krev(!s.ferdig,'én var nok');tikk(G,s,4,{hold:['a','b'],n:2})}};
for(const[t,G]of Object.entries(E.GATER))for(let niva=0;niva<3;niva++)for(let n=1;n<=10;n++)for(let k=0;k<12;k++){let st='';try{const o={n,niva,plater:[E.tal(0,9),E.tal(0,9),E.tal(0,9)],rom:'smia'};const s=JSON.parse(JSON.stringify(G.lag(o)));st=JSON.stringify(s);const f=Array.from({length:n},(_,i)=>'u'+i);
 const hd=E.fordel(G.hender(s),null,f),sp=E.fordel(G.spor(s),null,f,1);if(G.hender(s))krev(f.every(u=>hd.some(e=>e.includes(u)))&&hd.every(e=>e.length),'utdeling');const T=G.tlf(s);krev((T.hd||[]).length===G.hender(s)||t==='dor','hender');krev((T.sp||[]).length===G.spor(s),'spor');krev(!/undefined|NaN/.test(JSON.stringify(T)+G.oppdrag(s)+G.kort(s)),'tekst '+JSON.stringify(T));
 const h=JSON.parse(st);for(let i=0;i<3;i++){const x=G.hint(h);krev(x&&!/undefined|NaN/.test(x),'hint '+x)}LOS[t](G,s);krev(s.ferdig,'ikke ferdig');ant++}catch(e){console.log('STOPP',t,'nivå',niva,'spillere',n,e.message,st.slice(0,900));process.exit(1)}}
// Hintene alene løser gåtene som kan løses ett grep om gangen
for(let k=0;k<200;k++){const s=E.GATER.hjul.lag({n:3,niva:1});for(let i=0;i<9&&!E.GATER.hjul.gang(s).hel;i++){const m=E.GATER.hjul.hint(s).match(/med (\d+) tenner passer på aksel (\w)/);if(!m)break;const t=E.TENN.indexOf(+m[1]),a='ABCDEFG'.indexOf(m[2]);const j=s.h.findIndex(h=>h.t===t&&h.a<0);const o=s.h.find(h=>h.a===a);if(o)o.a=-1;if(j>=0)s.h[j].a=a}krev(E.GATER.hjul.gang(s).hel,'hintene i tannhjul leder ikke fram')}
// Utdeling når folk kommer og går
let e=E.fordel(5,null,['a','b','c']);const f0=JSON.stringify(e);e=E.fordel(5,e,['a','b','c']);krev(JSON.stringify(e)===f0,'stabil');e=E.fordel(5,e,['a','c']);krev(e.every(x=>x.length===1),'overtatt');e=E.fordel(5,e,['a','c','d','e','f','g','h']);krev(['a','c','d','e','f','g','h'].every(u=>e.some(x=>x.includes(u))),'alle har kort');
for(let i=0;i<500;i++){const x=Math.random(),y=Math.random(),p=E.pakkUt(E.pakk(x,y)),v=E.pakk(x,y);krev(v>=0&&v<=100&&Math.abs(p.x-x)<.002&&Math.abs(p.y-y)<.002,'pakking '+x+' '+y+' '+JSON.stringify(p))}
console.log('ja',ant,'gåter løst');
