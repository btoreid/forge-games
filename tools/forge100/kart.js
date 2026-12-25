// Bygger tools/forge100/kart.json: grenser forenklet til 0,1 grad (Natural Earth via world-atlas, fritt materiale). Kjøres med: node kart.js kart.json (npm: world-atlas topojson-client world-countries)
const T=require('topojson-client'),W=require('world-countries'),A=require('world-atlas/countries-110m.json'),B=require('world-atlas/countries-50m.json');
const nb=new Intl.DisplayNames('nb',{type:'region'}),out={land:{},nabo:{},navn:{}},fin=new Set(['578','752','208','246','233','528','056','442','352','276','250','756','826','372']);
// 'fine' land får 0,01 grad, resten 0,1. Omriss som krysser datolinja, rulles ut så de henger sammen
const enc=(c,fi)=>{const d=fi?10:1,R=v=>Math.round(v*10*d);let s='',px,py,l0,sh=0;for(const [x,y] of c){if(l0!=null){if(x-l0>180)sh-=360;if(x-l0<-180)sh+=360}l0=x;const a=R(x+sh),b=R(-y);if(s&&a===px&&b===py)continue;const n=v=>String(v/d).replace(/^(-?)0\./,'$1.'),e=s?[+(a-px),+(b-py)]:[a,b];s+=(s?(s.includes('l')?'':'l'):'M')+(s.includes('l')&&e[0]>=0?' ':'')+n(e[0])+(e[1]<0?'':' ')+n(e[1]);px=a;py=b}return s+'z'};
const by=Object.fromEntries(W.map(w=>[w.ccn3,w])),c3=Object.fromEntries(W.map(w=>[w.cca3,w]));
const add=(t,f)=>{for(const g of T.feature(t,t.objects.countries).features){if(!f(g.id)||g.id==='010')continue;const P=g.geometry.type==='Polygon'?[g.geometry.coordinates]:g.geometry.coordinates;
  let ps=P.map(p=>p[0]).sort((a,b)=>b.length-a.length).map(c=>enc(c,fin.has(g.id))).filter(s=>s.length>(fin.has(g.id)?60:22));const id=by[g.id]?.cca2||('x'+(g.id||g.properties.name));out.land[id]=ps.join('')}};
add(A,i=>!fin.has(i));add(B,i=>fin.has(i));
for(const w of W){out.navn[w.cca2]=nb.of(w.cca2);out.nabo[w.cca2]=w.borders.map(b=>c3[b].cca2)}
require('fs').writeFileSync(process.argv[2],JSON.stringify(out));console.log(JSON.stringify(out.land).length,Object.keys(out.land).length,out.land.LU)
