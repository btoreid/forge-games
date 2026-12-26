/* ForgeRumble i 3D: en liten WebGL2-tegner. Alle former bygges her av bokser, dreide profiler og kuler, så det er ingen filer å laste ned.
   Rumble3D(lerret) gir null når maskinen ikke har WebGL2. Da brukes den flate tegningen i rumble.js.
   Plata er i samme mål som i rumble.js: x mot høyre, y mot deg, og høyden kommer i tillegg. */
'use strict';
const R3FORM = (() => {
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)/255);
let LO=0; // 1 while the simpler copy of each shape is built: for far away, big crowds and shadows
function Shape(){const v=[];let n=0;
  const S={v,tri(a,b,c,na,nb,nc,col,e=0,s=[0,0]){for(const[p,q]of[[a,na],[b,nb],[c,nc]])v.push(...p,...q,...col,e,...(typeof s=='function'?s(p):s))},
    flat(a,b,c,col,e,s){const u=b.map((x,i)=>x-a[i]),w=c.map((x,i)=>x-a[i]),k=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...k)||1,q=k.map(x=>x/l);S.tri(a,b,c,q,q,q,col,e,s)},
    // box with cut edges; tp = how much narrower the top is, r = [rx,ry,rz]
    box(w,h,d,x,y,z,col,o={}){col=hex(col);const b=Math.min(o.b??.18*Math.min(w,h,d),w/2,h/2,d/2),t=o.tp??1,[rx,ry,rz]=o.r||[0,0,0],W=w/2,H=h/2,D=d/2;
      const T=(p,dir)=>{let[a,B,c]=p;if(!dir){const k=1+(t-1)*(B+H)/h;a*=k;c*=k}let q=Math.cos(rx),s=Math.sin(rx);[B,c]=[B*q-c*s,B*s+c*q];q=Math.cos(ry);s=Math.sin(ry);[a,c]=[a*q+c*s,c*q-a*s];q=Math.cos(rz);s=Math.sin(rz);[a,B]=[a*q-B*s,a*s+B*q];return dir?[a,B,c]:[a+x,B+y,c+z]};
      const b0=(P,col,o)=>{for(let k=0;k<3;k++)for(const sg of[-1,1]){const m=[0,0,0];m[k]=sg;const n=T(m,1),q=[P(k,sg,0,0),P(k,sg,3,0),P(k,sg,3,3),P(k,sg,0,3)].map(v=>v[0]);if(sg<0)q.reverse();S.tri(q[0],q[1],q[2],n,n,n,col,o.e||0,o.s);S.tri(q[0],q[2],q[3],n,n,n,col,o.e||0,o.s)}};
      const G=[[-W,-W+b,W-b,W],[-H,-H+b,H-b,H],[-D,-D+b,D-b,D]],I=[W-b,H-b,D-b],cl=(v,m)=>Math.max(-m,Math.min(m,v));
      const P=(k,sg,i,j)=>{const a=[0,0,0];a[k]=sg*[W,H,D][k];a[(k+1)%3]=G[(k+1)%3][i];a[(k+2)%3]=G[(k+2)%3][j];const c=a.map((v,q)=>cl(v,I[q]));let u=a.map((v,q)=>v-c[q]);const l=Math.hypot(...u)||1;u=u.map(v=>v/l);return[T(c.map((v,q)=>v+u[q]*b)),T(u,1)]};
      if(b<.004||Math.min(w,h,d)<(LO?.3:.075)){b0(P,col,o);return S}
      for(let k=0;k<3;k++)for(const sg of[-1,1])for(let i=0;i<3;i++)for(let j=0;j<3;j++){const A=P(k,sg,i,j),B=P(k,sg,i+1,j),C=P(k,sg,i+1,j+1),E=P(k,sg,i,j+1),q=sg>0?[A,B,C,E]:[A,E,C,B];for(const[x,y,z]of[[0,1,2],[0,2,3]])S.tri(q[x][0],q[y][0],q[z][0],q[x][1],q[y][1],q[z][1],col,o.e||0,o.s)}
      return S},
    // turned shape: profile [[radius,y],...]
    turn(pr,seg,x,y,z,col,o={}){if(LO&&!o.gear){seg=Math.max(4,Math.round(seg*.55));if(pr.length>4)pr=pr.filter((_,i)=>!i||i==pr.length-1||i&1)}if(pr[0][1]>pr[pr.length-1][1])pr=[...pr].reverse();col=hex(col);const L=pr.length,nr=[];for(let i=0;i<L;i++){const a=pr[Math.max(0,i-1)],b=pr[Math.min(L-1,i+1)];const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;nr.push([dy/l,-dx/l])}
      const at=(i,j)=>{const a=j/seg*(o.sp||6.28318)+(o.a||0),k=o.gear&&j%2?o.gear:1;return[[x+Math.sin(a)*pr[i][0]*k*(o.sx||1),y+pr[i][1],z+Math.cos(a)*pr[i][0]*k*(o.sz||1)],[Math.sin(a)*nr[i][0],nr[i][1],Math.cos(a)*nr[i][0]]]};
      const rot=p=>{if(!o.r)return p;const f=(q,c)=>{let[a,b,d]=c?q.map((v,i)=>v-[x,y,z][i]):q;const[rx,,rz]=o.r;let k=Math.cos(rx),s=Math.sin(rx);[b,d]=[b*k-d*s,b*s+d*k];k=Math.cos(rz);s=Math.sin(rz);[a,b]=[a*k-b*s,a*s+b*k];return c?[a+x,b+y,d+z]:[a,b,d]};return[f(p[0],1),f(p[1])]};
      for(let i=0;i<L-1;i++)for(let j=0;j<seg;j++){const[a,na]=rot(at(i,j)),[b,nb]=rot(at(i,j+1)),[c,nc]=rot(at(i+1,j+1)),[d,nd]=rot(at(i+1,j));if(o.flat){if(pr[i][0])S.flat(a,b,c,col,o.e||0,o.s);if(pr[i+1][0])S.flat(a,c,d,col,o.e||0,o.s)}else{if(pr[i][0])S.tri(a,b,c,na,nb,nc,col,o.e||0,o.s);if(pr[i+1][0])S.tri(a,c,d,na,nc,nd,col,o.e||0,o.s)}}
      return S},
    // a lump with random facets; col may be a list
    rock(r,seed,x,y,z,cols,o={}){const R=rng(seed),t=1.618,V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(p=>{const k=r/1.9*(1+(R()-.5)*(o.j??.55));return[p[0]*k*(o.sx||1)+x,p[1]*k*(o.sy||1)+y,p[2]*k*(o.sz||1)+z]});
      const F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
      const C=(Array.isArray(cols)?cols:[cols]).map(hex);for(const f of F)S.flat(V[f[0]],V[f[1]],V[f[2]],C[Math.floor(R()*C.length)],o.e||0,o.s);return S}};
  // a soft lump: a ball cut finer d times, pushed in and out; cols are blended over it
  S.blob=(r,seed,x,y,z,cols,o={})=>{const R=rng(seed),t=1.618,l=Math.hypot(1,t);let V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(p=>p.map(v=>v/l)),F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
    for(let k=0;k<(o.d??1)-LO;k++){const M={},mid=(a,b)=>{const q=a<b?a+'_'+b:b+'_'+a;if(M[q]==null){const m=V[a].map((v,i)=>v+V[b][i]),h=Math.hypot(...m);M[q]=V.push(m.map(v=>v/h))-1}return M[q]};F=F.flatMap(([a,b,c])=>{const p=mid(a,b),q=mid(b,c),w=mid(c,a);return[[a,p,w],[p,b,q],[w,q,c],[p,q,w]]})}
    const W=[...Array(4)].map(()=>[R()*4-2,R()*4-2,R()*4-2,R()*6.3]),C=(Array.isArray(cols)?cols:[cols]).map(hex),j=o.j??.3,sc=[o.sx||1,o.sy||1,o.sz||1];
    const nz=V.map(p=>W.reduce((a,w)=>a+Math.sin(p[0]*w[0]*1.6+p[1]*w[1]*1.6+p[2]*w[2]*1.6+w[3]),0)/4);
    const Q=V.map((p,i)=>p.map((v,a)=>v*r*(1+nz[i]*j)*sc[a])),N=V.map(()=>[0,0,0]);
    for(const f of F){const[a,b,c]=f.map(i=>Q[i]),u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]),k=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];for(const i of f)for(let q=0;q<3;q++)N[i][q]+=k[q]}
    const rx=o.r?o.r[0]:0,rz=o.r?o.r[2]:0,rot=p=>{let[a,b,c]=p,k=Math.cos(rx),s=Math.sin(rx);[b,c]=[b*k-c*s,b*s+c*k];k=Math.cos(rz);s=Math.sin(rz);return[a*k-b*s,a*s+b*k,c]};
    const out=V.map((_,i)=>{const h=Math.hypot(...N[i])||1,q=rot(Q[i]),c=C[Math.floor(R()*C.length)],m=.92+.16*(nz[i]*.5+.5);return[q[0]+x,q[1]+y,q[2]+z,...rot(N[i].map(v=>v/h)),...c.map(v=>Math.min(1,v*m)),o.e||0,...(typeof o.s=='function'?o.s(q):o.s||[0,0])]});
    for(const f of F)for(const i of f)v.push(...out[i]);return S};
  // a horn or tooth that bends: from, length, thickness, bend
  S.horn=(x,y,z,len,th,rx,rz,bend,col,o={})=>{const n=LO?Math.max(1,(o.n||5)>>1):o.n||5,sg=LO?4:o.g||7,cc=hex(col),tip=o.tip?hex(o.tip):cc,ring=[];let p=[x,y,z],ax=rx,az=rz;for(let i=0;i<=n;i++){const t=i/n,R1=th*(1-t)*(1-.25*t),dir=[-Math.sin(az)*Math.cos(ax),Math.cos(az)*Math.cos(ax),Math.sin(ax)];const u=[Math.cos(az),Math.sin(az),0],w=[dir[1]*u[2]-dir[2]*u[1],dir[2]*u[0]-dir[0]*u[2],dir[0]*u[1]-dir[1]*u[0]];ring.push([...Array(sg+1)].map((_,j)=>{const a=j/sg*6.28318,m=u.map((v,q)=>v*Math.cos(a)+w[q]*Math.sin(a));return[p.map((v,q)=>v+m[q]*R1),m,cc.map((v,q)=>v+(tip[q]-v)*t)]}));p=p.map((v,q)=>v+dir[q]*len/n);ax+=(bend[0]||0)/n;az+=(bend[1]||0)/n}
    const s2=o.s||[0,0];for(let i=0;i<n;i++)for(let j=0;j<sg;j++){const a=ring[i][j],b=ring[i][j+1],c=ring[i+1][j+1],d=ring[i+1][j];for(const T of[[a,b,c],[a,c,d]]){const[q0,q1,q2]=T.map(k=>k[0]),e1=q1.map((k,i)=>k-q0[i]),e2=q2.map((k,i)=>k-q0[i]),cr=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]],up=cr[0]*T[0][1][0]+cr[1]*T[0][1][1]+cr[2]*T[0][1][2];for(const k of up<0?[T[0],T[2],T[1]]:T)v.push(...k[0],...k[1],...k[2],o.e||0,...s2)}}return S};
  // rivets on a ring facing the viewer
  S.nagler=(n,r,x,y,z,sz,col)=>{for(let i=0;i<n;i++){const a=i/n*6.283;S.blob(sz,1,x+Math.sin(a)*r,y+Math.cos(a)*r,z,col,{d:0,j:0,e:-.7})}return S};
  return S}

const M = .6, JERN = '#565d66', MORK = '#2a2e35', LYS = '#c9d1da', GULL = '#ffb91a', LAR = '#7a4727', HVIT = '#f4f1ea', BRUN = '#4a2c1a';
const T = [1, 0]; // får spillerens farge
/* En smed er én enhet bred til hver side og snur seg mot +z. s[1] = armen med hammeren */
const HUD = ['#f0b98f', '#c98a5e', '#f3c7a4', '#8a5636', '#e8a97c', '#6b4129'], SKJEGG = ['#d9702e', '#3a2418', '#e9e4da', '#1d1715', '#a8672f', '#8d8a86'];
function kropp(s, v) {
  // støtring: den som treffer de andre
  s.turn([[.8, .06], [.97, .08], [1.02, .17], [1.02, .3], [.96, .38], [.8, .4]], 28, 0, 0, 0, MORK, { e: -.35 }).turn([[1.0, .16], [1.05, .19], [1.05, .28], [1.0, .31]], 28, 0, 0, 0, '#ffffff', { s: T, e: -.3 }).turn([[.96, .375], [.9, .41], [0, .42]], 28, 0, 0, 0, JERN, { e: -M });
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + .31; s.blob(.055, 1, Math.sin(a) * .87, .42, Math.cos(a) * .87, LYS, { d: 1, j: 0, e: -.8 }) }
  // støvler og bein
  for (const d of [-1, 1]) s.box(.3, .3, .3, d * .23, .64, 0, '#3b4152', { b: .08 }).box(.34, .2, .5, d * .25, .5, .1, BRUN, { b: .09 }).box(.36, .07, .54, d * .25, .435, .1, '#1c1512', { b: .02 }).box(.35, .06, .32, d * .25, .62, .03, '#8a5a34', { b: .02 });
  // kropp, belte og forkle
  s.turn([[.4, .68], [.56, .74], [.64, .92], [.64, 1.12], [.55, 1.36], [.36, 1.5], [.2, 1.54]], 20, 0, 0, 0, '#ffffff', { s: T, sz: .9 });
  s.turn([[.5, .7], [.665, .84], [.69, 1.02], [.66, 1.2], [.575, 1.36]], 10, 0, 0, 0, LAR, { sp: 2.3, a: -1.15, sz: .92, e: -.12 });
  s.turn([[.655, .93], [.7, .95], [.7, 1.03], [.655, 1.05]], 20, 0, 0, 0, '#2b1b12', { sz: .93, e: -.2 }).box(.22, .19, .07, 0, .99, .645, GULL, { b: .03, e: -.85 }).box(.1, .08, .06, 0, .99, .675, '#2b1b12', { b: .01 });
  s.box(.26, .17, .05, .22, .81, .6, '#8f5a35', { b: .02, r: [0, .35, 0] }); for (const d of [-1, 1]) s.box(.09, .5, .05, d * .3, 1.33, .44, '#5b3521', { b: .02, r: [-.42, 0, -d * .15] }).blob(.045, 1, d * .33, 1.22, .55, GULL, { d: 1, j: 0, e: -.8 });
  s.box(.09, .3, .09, -.62, .84, .2, '#9a6536', { b: .02, r: [0, 0, .15] }).box(.2, .1, .1, -.63, .98, .2, LYS, { b: .02, e: -M }); // tang i beltet
}
function arm(s, d, hud, q) {
  s.blob(.215, 2, d * .62, 1.31, .02, '#ffffff', { d: 2, j: 0, s: [1, q] }).turn([[.15, 0], [.17, .1], [.15, .3]], 10, d * .68, 1.24, .08, hud, { r: [2.2, 0, d * .25], s: [0, q] });
  s.turn([[.13, 0], [.21, .02], [.22, .12], [.15, .2]], 10, d * .77, 1.03, .3, '#8f5a35', { r: [1.9, 0, 0], s: [0, q] }).blob(.165, 3, d * .78, 1.02, .42, '#a86a3d', { d: 2, j: .05, s: [0, q] });
}
function hode(s, v) {
  const h = HUD[v], sk = SKJEGG[v]; s.turn([[.24, 1.46], [.33, 1.5], [.33, 1.58], [.24, 1.62]], 14, 0, 0, 0, '#ffffff', { s: T });
  s.blob(.46, 5, 0, 1.9, 0, h, { d: 3, j: .02, sy: .98 }); for (const d of [-1, 1]) s.blob(.11, 1, d * .455, 1.86, -.02, h, { d: 1, j: 0, sx: .6 });
  s.blob(.125, 2, 0, 1.82, .48, [h], { d: 2, j: .05, sx: 1.1, e: -.1 });
  // sveisebriller med store øyne
  s.turn([[.462, -.06], [.482, -.05], [.482, .05], [.462, .06]], 22, 0, 2.0, 0, '#1d1a1a', { e: -.15 });
  for (const d of [-1, 1]) s.turn([[.215, 0], [.235, .04], [.225, .13], [.175, .14], [.17, .1]], 18, d * .205, 2.0, .36, GULL, { r: [1.5708, 0, 0], e: -.8 }).turn([[.18, .085], [.12, .125], [0, .14]], 16, d * .205, 2.0, .36, '#ffffff', { r: [1.5708, 0, 0], e: -.5 }).blob(.088, 1, d * .19, 1.99, .485, '#15110f', { d: 2, j: 0, sz: .45, e: -.9 }).blob(.026, 1, d * .19 + .03, 2.03, .525, '#ffffff', { d: 1, j: 0, e: .8 });
  s.box(.09, .07, .08, 0, 2.0, .45, GULL, { b: .02, e: -.8 });
  // bart og skjegg
  if (v !== 4) { for (const d of [-1, 1]) s.horn(d * .02, 1.73, .47, .34, .105, .35, -d * 1.75, [-.5, d * 1.5], sk, { n: 5, g: 8 }) }
  if (v === 0) s.blob(.4, 7, 0, 1.6, .19, sk, { d: 2, j: .12, sy: .95, sz: .72 }).blob(.24, 8, 0, 1.3, .36, sk, { d: 2, j: .15, sz: .6 });
  if (v === 1) s.blob(.38, 9, 0, 1.62, .16, sk, { d: 2, j: .1, sy: .7, sz: .8 });
  if (v === 2) for (const d of [-1, 0, 1]) s.blob(.26, 9 + d, d * .2, 1.56, .26 - Math.abs(d) * .08, sk, { d: 2, j: .1, sz: .7 }).horn(d * .16, 1.5, .33, .5, .15, .12, 3.14 - d * .1, [.2, 0], sk, { n: 5, g: 8 });
  if (v === 3) for (const d of [-1, 1]) s.blob(.2, 4, d * .33, 1.68, .12, sk, { d: 2, j: .12, sy: 1.3 });
  if (v === 4) for (const d of [-1, 1]) s.blob(.16, 4, d * .5, 1.68, -.05, sk, { d: 2, j: .1 }).blob(.13, 5, d * .56, 1.47, -.02, sk, { d: 2, j: .1 }).turn([[.07, -.04], [.1, 0], [.07, .04]], 10, d * .53, 1.58, -.03, GULL, { e: -.6 });
  if (v === 5) s.blob(.3, 9, 0, 1.55, .24, sk, { d: 2, j: .14, sy: .8, sz: .7 });
}
/* Hodeplagg: seks slag, så smedene er lette å skille også uten farge */
const HATT = [
  s => { s.turn([[.49, 2.1], [.51, 2.14], [.47, 2.3], [.3, 2.47], [.1, 2.53], [0, 2.54]], 20, 0, 0, 0, '#ffffff', { s: T }).box(.6, .06, .36, 0, 2.15, .5, '#ffffff', { s: T, b: .025, r: [.16, 0, 0] }).blob(.06, 1, 0, 2.55, 0, GULL, { d: 1, j: 0, e: -.8 }) },
  s => { s.turn([[.5, 2.08], [.53, 2.11], [.53, 2.17], [.5, 2.2], [.46, 2.34], [.28, 2.5], [0, 2.56]], 22, 0, 0, 0, '#8f99a5', { e: -M }).box(.1, .08, .98, 0, 2.5, 0, GULL, { b: .03, e: -.8 }); for (const d of [-1, 1]) s.horn(d * .44, 2.2, 0, .55, .13, 0, -d * 1.25, [.0, d * 1.5], '#f0e2c6', { n: 6, g: 9, tip: '#7a5a3a' }).turn([[.15, -.04], [.17, 0], [.15, .04]], 12, d * .48, 2.22, 0, GULL, { r: [0, 0, -d * 1.25], e: -.8 }); for (let i = 0; i < 8; i++) s.blob(.04, 1, Math.sin(i * .785) * .53, 2.14, Math.cos(i * .785) * .53, GULL, { d: 1, j: 0, e: -.8 }) },
  s => { s.turn([[.48, 2.1], [.76, 2.12], [.78, 2.16], [.5, 2.2], [.4, 2.42], [.24, 2.62], [.1, 2.86], [0, 2.95]], 20, 0, 0, 0, '#ffffff', { s: T }).turn([[.49, 2.18], [.52, 2.2], [.49, 2.28], [.46, 2.29]], 20, 0, 0, 0, '#2b1b12').box(.16, .14, .05, 0, 2.235, .51, GULL, { b: .02, e: -.8 }) },
  s => { s.turn([[.5, 2.06], [.52, 2.1], [.5, 2.2], [.38, 2.4], [.18, 2.5], [0, 2.52]], 20, 0, 0, 0, '#ffffff', { s: T }).turn([[.51, 2.05], [.55, 2.09], [.51, 2.17]], 20, 0, 0, 0, HVIT); s.blob(.15, 3, .42, 2.08, -.34, '#ffffff', { s: T, d: 2, j: .1 }).box(.13, .42, .05, .5, 1.86, -.44, '#ffffff', { s: T, b: .02, r: [.3, 0, .3] }).box(.13, .36, .05, .36, 1.86, -.48, '#ffffff', { s: T, b: .02, r: [.35, 0, -.1] }); for (let i = 0; i < 7; i++) s.blob(.05, 1, Math.sin(i * .9 + .4) * .45, 2.27, Math.cos(i * .9 + .4) * .45, HVIT, { d: 1, j: 0 }) },
  s => { s.blob(.5, 12, 0, 2.08, -.06, SKJEGG[4], { d: 3, j: .1, sy: .82 }).turn([[.505, 2.1], [.53, 2.13], [.525, 2.21], [.49, 2.24]], 20, 0, 0, 0, '#ffffff', { s: T }).box(.2, .16, .06, 0, 2.17, .52, GULL, { b: .03, e: -.8 }).blob(.24, 3, 0, 2.52, -.12, SKJEGG[4], { d: 2, j: .12 }).turn([[.16, -.04], [.19, 0], [.16, .04]], 12, 0, 2.38, -.1, '#ffffff', { s: T }) },
  s => { s.turn([[.49, 2.08], [.5, 2.12], [.47, 2.2], [.46, 2.24]], 20, 0, 0, 0, MORK, { e: -.3 }).turn([[.62, 2.13], [.64, 2.16], [.62, 2.19], [.42, 2.2], [.4, 2.62], [.42, 2.66], [.4, 2.69], [0, 2.7]], 20, 0, 0, 0, '#ffffff', { s: T }).turn([[.415, 2.24], [.43, 2.26], [.43, 2.34], [.415, 2.36]], 20, 0, 0, 0, GULL, { e: -.7 }).turn([[.12, -.03], [.15, 0], [.12, .03]], 14, .3, 2.44, .32, LYS, { r: [1.4, 0, -.7], e: -.8 }) }];
const hammer = (s, x, y, z, k, q) => { s.turn([[.05, -.5], [.055, .5]], 8, x, y, z, '#9a6536', { s: [0, q] }).turn([[.06, -.52], [.075, -.48], [.06, -.42]], 8, x, y, z, GULL, { s: [0, q], e: -.7 }).box(.24 * k, .26 * k, .62 * k, x, y + .52, z, '#9aa4b0', { s: [0, q], b: .05, e: -.75 }).box(.26 * k, .28 * k, .1 * k, x, y + .52, z + .17 * k, MORK, { s: [0, q], b: .02, e: -M }).box(.26 * k, .28 * k, .1 * k, x, y + .52, z - .17 * k, MORK, { s: [0, q], b: .02, e: -M }); return s };
const FORM = {
  ...Object.fromEntries(HUD.map((_, v) => ['smed' + v, () => { const s = Shape(); kropp(s, v); arm(s, -1, HUD[v], 0); arm(s, 1, HUD[v], 1); hode(s, v); HATT[v](s); hammer(s, .8, 1.3, .46, .9, 1); return s }])),
  /* Datasmedene er små jernovner på bein */
  bot() {
    const s = Shape(); s.turn([[.8, .06], [.97, .08], [1.02, .17], [1.02, .3], [.96, .38], [.8, .4]], 28, 0, 0, 0, '#1c1f24', { e: -.35 }).turn([[1.0, .16], [1.05, .19], [1.05, .28], [1.0, .31]], 28, 0, 0, 0, '#8b939d', { e: -.8 }).turn([[.96, .375], [.9, .41], [0, .42]], 28, 0, 0, 0, '#3a4048', { e: -M });
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + .31; s.blob(.055, 1, Math.sin(a) * .87, .42, Math.cos(a) * .87, LYS, { d: 1, j: 0, e: -.8 }) }
    for (const d of [-1, 1]) s.turn([[.11, .42], [.11, .72]], 8, d * .26, 0, 0, LYS, { e: -.8 }).box(.34, .16, .5, d * .27, .48, .08, '#2a2e35', { b: .05, e: -.4 });
    s.turn([[.36, .66], [.6, .72], [.7, .9], [.7, 1.24], [.58, 1.44], [.3, 1.52]], 20, 0, 0, 0, '#4b525c', { e: -M }); for (const y of [.86, 1.3]) { s.turn([[.69, y - .05], [.73, y], [.69, y + .05]], 20, 0, 0, 0, '#868f9a', { e: -.8 }); for (let i = 0; i < 12; i++) s.blob(.04, 1, Math.sin(i * .5236 + .26) * .73, y, Math.cos(i * .5236 + .26) * .73, LYS, { d: 0, j: 0, e: -.8 }) }
    s.turn([[.33, 0], [.35, .06], [.28, .1], [.26, .05]], 18, 0, 1.08, .64, '#868f9a', { r: [1.5708, 0, 0], e: -.8 }).turn([[.28, .03], [0, .05]], 16, 0, 1.08, .64, '#ff8a1f', { r: [1.5708, 0, 0], e: 1.25 }); for (let i = -1; i <= 1; i++) s.box(.045, .5, .05, i * .13, 1.08, .73, '#23272d', { b: .01, e: -.5 });
    for (const d of [-1, 1]) s.blob(.2, 1, d * .74, 1.3, 0, '#868f9a', { d: 2, j: 0, e: -.8, s: [0, d > 0 ? 1 : 0] }).turn([[.09, 0], [.09, .34]], 8, d * .8, 1.28, .04, '#5a626c', { r: [2.2, 0, d * .15], e: -M, s: [0, d > 0 ? 1 : 0] }).blob(.16, 2, d * .84, 1.04, .36, '#33383f', { d: 1, j: 0, e: -.5, s: [0, d > 0 ? 1 : 0] });
    s.turn([[.2, 1.5], [.22, 1.6]], 12, 0, 0, 0, LYS, { e: -.8 }).turn([[.36, 1.58], [.45, 1.64], [.47, 1.9], [.44, 2.16], [.3, 2.3], [0, 2.36]], 20, 0, 0, 0, '#5f6771', { e: -M }).turn([[.46, 2.1], [.5, 2.13], [.46, 2.17]], 20, 0, 0, 0, '#a5aeb8', { e: -.8 });
    s.box(.66, .26, .12, 0, 1.95, .41, '#14161a', { b: .06, e: -.4 }); for (const d of [-1, 1]) s.blob(.105, 1, d * .17, 1.95, .465, '#ffb03a', { d: 2, j: 0, sz: .5, e: 1.35 }).turn([[.09, -.05], [.13, 0], [.09, .06], [0, .08]], 10, d * .48, 1.92, 0, '#a5aeb8', { r: [0, 0, -d * 1.57], e: -.8 });
    for (let i = -2; i <= 2; i++) s.box(.05, .11, .05, i * .1, 1.71, .43, '#14161a', { b: .01 });
    s.turn([[.1, 2.24], [.1, 2.6], [.16, 2.63], [.17, 2.73], [.12, 2.75], [.1, 2.7], [0, 2.68]], 12, .16, 0, -.14, '#3a4048', { e: -M }); return hammer(s, .86, 1.32, .4, .8, 1) },
  krone() { const s = Shape(); s.turn([[.4, 0], [.44, .03], [.44, .16], [.4, .2]], 24, 0, 0, 0, GULL, { e: -.95 }); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, x = Math.sin(a), z = Math.cos(a); s.horn(x * .41, .14, z * .41, .4, .15, z * .25, -x * .25, [0, 0], GULL, { n: 1, g: 4, e: -.95 }).blob(.075, 1, x * .5, .55, z * .5, '#fff1c0', { d: 1, j: 0, e: .35 }).blob(.06, 1, x * .45, .1, z * .45, i & 1 ? '#e23d4c' : '#38b6ff', { d: 1, j: 0, e: .35 }) } return s },
  malm() { return Shape().rock(.62, 5, 0, .5, 0, ['#ffc02e', '#ffd766', '#f0a010'], { e: -.95, j: .5 }).rock(.34, 9, .5, .3, .2, ['#ffc02e', '#ffe08a'], { e: -.95 }).rock(.3, 13, -.45, .26, .28, ['#ffb01e', '#ffd766'], { e: -.95 }) },
  nagle() { const s = Shape(); s.turn([[1.18, 0], [1.2, .1], [1.05, .18]], 24, 0, 0, 0, MORK, { e: -.4 }).turn([[.98, .1], [1, .3], [.98, 1.05], [1.04, 1.12], [1.02, 1.4], [.8, 1.72], [.45, 1.9], [0, 1.96]], 24, 0, 0, 0, '#69737e', { e: -.8 }).turn([[1.0, .5], [1.05, .53], [1.05, .82], [1.0, .85]], 24, 0, 0, 0, GULL, { e: -.6 }); for (let i = 0; i < 6; i++) s.blob(.1, 1, Math.sin(i * 1.047) * 1.1, .15, Math.cos(i * 1.047) * 1.1, LYS, { d: 1, j: 0, e: -.8 }); return s },
  magnet() { const s = Shape(), n = 14; s.turn([[1.18, 0], [1.2, .12], [1, .2], [0, .22]], 24, 0, 0, 0, MORK, { e: -.4 }); for (let i = 0; i <= n; i++) { const a = i / n * 3.1416; s.box(.52, .34, .46, Math.cos(a) * .68, 1.35 + Math.sin(a) * .68, 0, '#d92f2f', { b: .06, r: [0, 0, a], e: -.45 }) } for (const d of [-1, 1]) s.box(.52, .7, .46, d * .68, 1.02, 0, '#d92f2f', { b: .06, e: -.45 }).box(.55, .5, .49, d * .68, .46, 0, '#e6ebf0', { b: .06, e: -.9 }); return s },
  hammer() { const s = Shape(); s.box(30, 22, 22, 0, 11, 0, '#ffffff', { s: T, b: 3.4, e: -.45 }).box(5, 24, 24, -9.5, 11, 0, '#c9d1da', { b: 1.2, e: -.85 }).box(5, 24, 24, 9.5, 11, 0, '#c9d1da', { b: 1.2, e: -.85 }).box(26, 2.4, 18, 0, .6, 0, '#e6ebf0', { b: .8, e: -.9 }).turn([[2.6, 0], [2.4, 46], [3.3, 48], [3.1, 53], [0, 54]], 12, 0, 12, 0, '#9a6536', { r: [-1.25, 0, 0] }).turn([[4, 0], [4.4, 3], [4, 6]], 14, 0, 14.6, -8, GULL, { r: [-1.25, 0, 0], e: -.8 }); for (const d of [-1, 1]) for (const y of [5, 17]) s.blob(1.3, 1, d * 9.5, y, 12, GULL, { d: 1, j: 0, e: -.8 }); return s },
  ...Object.fromEntries([[26, '1'], [17, '2'], [10, '3']].map(([h, n]) => ['sokkel' + h, () => { const s = Shape(), G2 = { 26: '#f0a010', 17: '#98a2ad', 10: '#d98a4e' }[h]; s.box(40, h, 34, 0, h / 2 - .2, 0, '#4a515b', { b: 2, e: -.5 }).box(42, 3.4, 36, 0, h - 1.7, 0, G2, { b: 1.2, e: -.85 }).box(42, 3, 36, 0, 1.5, 0, '#2a2e35', { b: 1, e: -.5 }); for (const d of [-1, 1]) for (const y of [5, h - 6]) if (y > 4) s.blob(1.1, 1, d * 17, y, 17, LYS, { d: 1, j: 0, e: -.8 }); return s }])),
  /* Smia rundt: søyler, kjeder, esser og digler */
  soyle() { const s = Shape(); s.rock(26, 3, 0, -24, 0, ['#3a2b26', '#2c211e', '#4a3730'], { sy: .9 }).box(22, 12, 22, 0, -4, 0, '#3f444c', { b: 3, e: -.3 }).box(15, 120, 15, 0, 55, 0, '#33373e', { b: 2.4, e: -.3 }); for (const y of [12, 48, 84]) { s.box(18, 6, 18, 0, y, 0, '#59616b', { b: 1.6, e: -M }); for (const d of [-1, 1]) s.blob(1.3, 1, d * 5, y, 9, LYS, { d: 1, j: 0, e: -.8 }) } s.box(4, 3, 12, 0, 34, 12, JERN, { b: 1, e: -M }).turn([[3, 0], [6, 5], [7, 6], [6.6, 7], [0, 6]], 12, 0, 32, 20, MORK, { e: -.4 }).blob(5, 4, 0, 39, 20, ['#ff8a1f', '#ffc04a'], { d: 1, j: .4, e: 1.4 }); return s },
  esse() { const s = Shape(); s.rock(42, 7, 0, -34, 0, ['#3a2b26', '#2c211e', '#4a3730'], { sy: .8 }).box(56, 34, 34, 0, 8, 0, '#4a3f3b', { b: 4 }); for (let y = 0; y < 3; y++) for (let i = 0; i < 4; i++) s.box(12.6, 9.4, 3, -20 + i * 13.4 + (y & 1 ? 2 : -2), -3 + y * 10.6, 17, ['#6d4a3c', '#5c4036', '#7a5242'][(i + y) % 3], { b: 1.4 }); s.turn([[13, 0], [15, 2], [15, 5], [11, 6]], 18, 0, 8, 18, JERN, { r: [1.5708, 0, 0], e: -M }).turn([[12, 1], [0, 3]], 16, 0, 8, 18, '#ff9a2e', { r: [1.5708, 0, 0], e: 1.5 }).turn([[24, 0], [20, 10], [9, 26], [8, 80]], 4, 0, 25, 0, '#3c4149', { a: .785, e: -.3, sz: .7 }).box(34, 5, 26, 0, 27, 0, '#59616b', { b: 1.5, e: -M }); return s },
  ambolt() { const s = Shape(); s.rock(28, 11, 0, -22, 0, ['#3a2b26', '#2c211e', '#4a3730'], { sy: .8 }).turn([[12, 0], [13, 14], [11, 15], [0, 15]], 14, 0, -4, 0, '#6b4528').box(18, 5, 13, 0, 14, 0, '#4a515b', { b: 1.5, e: -M }).box(11, 8, 9, 0, 19, 0, '#4a515b', { b: 1.5, e: -M }).box(30, 9, 13, -2, 27, 0, '#626b77', { b: 1.5, e: -.8 }).turn([[6, 0], [5, 6], [0, 17]], 12, 12, 27.5, 0, '#626b77', { r: [0, 0, -1.5708], e: -.8 }).box(20, 2.5, 5, -4, 32.5, 0, '#ff7a1f', { b: .8, e: 1.3 }); return s },
  digel() { const s = Shape(); s.turn([[10, 0], [15, 3], [18, 14], [18, 24], [20, 26], [18, 28], [15.5, 26]], 20, 0, 0, 0, '#474d56', { e: -.5 }).turn([[16, 25], [0, 25.4]], 18, 0, 0, 0, '#ffa63a', { e: 1.5 }); for (const y of [8, 20]) s.turn([[y > 9 ? 18 : 16.4, y - 1], [y > 9 ? 19.4 : 18, y], [y > 9 ? 18 : 16.8, y + 1]], 20, 0, 0, 0, '#7b8591', { e: -.8 }); for (const d of [-1, 1]) for (let i = 0; i < 9; i++) s.turn([[1.5, -3], [2, 0], [1.5, 3]], 6, d * 19, 28 + i * 9, 0, '#6a727d', { e: -M, a: i }).box(i & 1 ? 1.2 : 4.6, 8, i & 1 ? 4.6 : 1.2, d * 19, 32 + i * 9, 0, '#6a727d', { b: .4, e: -M }); return s },
};
/* Alt over støtringen gjøres større, så figurene synes godt fra sofaen */
const stor = (f, k = 1.42) => () => { const s = f(), v = s.v; for (let i = 0; i < v.length; i += 12) if (v[i + 1] > .425 && Math.hypot(v[i], v[i + 2]) < 3) { v[i] *= 1 + (k - 1) * Math.min(1, (v[i + 1] - .425) * 3); v[i + 2] *= 1 + (k - 1) * Math.min(1, (v[i + 1] - .425) * 3); v[i + 1] = .42 + (v[i + 1] - .42) * k } return s };
for (const k in FORM) if (/^smed|^bot/.test(k)) FORM[k] = stor(FORM[k]);
return { FORM, Shape, rng, hex, lett: v => { LO = v } };
})();
function Rumble3D(cv) {
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const B = Rumble, F = R3FORM, SOL = [-.42, .82, .42].map((v, i, a) => v / Math.hypot(...a)), DYP = 46, TYK = 15, e0 = 50 * Math.PI / 180, AVST = 460;
  let W = 0, H = 0, niva = 2, tapt = false; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); tapt = true });
  /* ---- Lys og flater ---- */
  const LYS = `precision highp float;precision highp sampler2DShadow;
uniform vec3 uEye;uniform sampler2DShadow uSk;uniform mat4 uSM;uniform float uT,uSkOn;uniform vec4 uLys[4];
const vec3 SOL=vec3(${SOL.map(v => v.toFixed(4))});
float sk(vec3 p){if(uSkOn<.5)return 1.;vec3 c=(uSM*vec4(p,1.)).xyz*.5+.5;if(c.x<.01||c.x>.99||c.y<.01||c.y>.99)return 1.;c.z-=.0022;float e=.0009,s=0.;s+=texture(uSk,c+vec3(-e,-e*.4,0.));s+=texture(uSk,c+vec3(e*.4,-e,0.));s+=texture(uSk,c+vec3(e,e*.4,0.));s+=texture(uSk,c+vec3(-e*.4,e,0.));return s*.25;}
// det metallet speiler: glødende smelte under, mørkt tak med to lysrekker over
vec3 rom(vec3 r){vec3 c=mix(vec3(.95,.3,.06)*1.1,vec3(.10,.09,.10),smoothstep(-.5,.12,r.y));float s=smoothstep(.55,.72,r.y);c+=vec3(1.5,1.35,1.1)*s*(smoothstep(.16,.05,abs(r.x*.9+.42))+.8*smoothstep(.12,.03,abs(r.x*.9-.35)));return c+vec3(.22,.25,.32)*max(0.,r.y);}
vec3 belys(vec3 c,vec3 p,vec3 n,float em,float k){
  vec3 v=normalize(uEye-p);float nl=dot(n,SOL),s=nl>0.?sk(p+n*.6):0.,ut=smoothstep(35.,115.,length(p.xz)+max(0.,-p.y)*2.);
  vec3 l=mix(vec3(1.,.33,.08)*(.35+1.1*ut),vec3(.40,.43,.52),.5+.5*n.y)*mix(.75,1.,smoothstep(0.,10.,p.y+ut*10.))+vec3(2.45,2.15,1.75)*max(0.,nl)*s;
  for(int i=0;i<4;i++){vec3 d=uLys[i].xyz-p;float a=uLys[i].w/(1.+dot(d,d)*.004);l+=vec3(1.,.55,.2)*a*max(0.,dot(n,normalize(d)));}
  vec3 o=c*l;
  if(k>0.){float f=.35+.65*pow(1.-max(0.,dot(n,v)),4.);o=mix(o,o*.55,k)+rom(reflect(-v,n))*mix(vec3(.5),c*1.6,.8)*k*f*1.5;o+=vec3(1.9,1.7,1.4)*s*pow(max(0.,dot(n,normalize(v+SOL))),mix(18.,90.,k))*k;}
  float r=1.-max(0.,dot(n,v));o+=mix(vec3(.9,.36,.1),vec3(.5,.56,.7),smoothstep(-.3,.6,n.y))*r*r*r*.42*(1.-min(1.,em));
  return mix(o,c*1.25,min(em,1.))*(1.+1.6*max(0.,em-1.));}
vec3 ferdig(vec3 c,vec3 p){float d=length(p.xz-vec2(0.,40.));c=mix(c,vec3(.045,.018,.012),smoothstep(210.,470.,d)*.93);c*=.56;c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);c=pow(c,vec3(.4545));float g=dot(c,vec3(.3,.59,.11));return clamp(mix(vec3(g),c,1.12),0.,1.);}`;
  const VS = `#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;layout(location=3)in vec2 aS;
layout(location=4)in vec4 iA;layout(location=5)in vec4 iB;layout(location=6)in vec4 iC;layout(location=7)in vec4 iD;
uniform mat4 uM;out vec3 vP,vN;out vec4 vC;out float vH;
void main(){vec3 p=aP,n=aN;
 if(aS.y>0.){float a=iD.x*aS.y,k=cos(a),q=sin(a);vec3 o=vec3(0.,1.68,0.);p-=o;p=vec3(p.x,p.y*k-p.z*q,p.y*q+p.z*k)+o;n=vec3(n.x,n.y*k-n.z*q,n.y*q+n.z*k);}
 float b=iB.w;p.y*=b;p.xz*=1.+(1.-b)*.45;
 if(iD.y!=0.){float k=cos(iD.y),q=sin(iD.y);vec3 o=vec3(0.,1.1,0.);p-=o;p=vec3(p.x,p.y*k-p.z*q,p.y*q+p.z*k)+o;n=vec3(n.x,n.y*k-n.z*q,n.y*q+n.z*k);}
 float c=cos(iB.x),t=sin(iB.x);p=vec3(p.x*c+p.z*t,p.y,p.z*c-p.x*t);n=vec3(n.x*c+n.z*t,n.y,n.z*c-n.x*t);
 if(iD.w!=0.){float k=cos(iD.w),q=sin(iD.w);p=vec3(p.x*k-p.y*q,p.x*q+p.y*k,p.z);n=vec3(n.x*k-n.y*q,n.x*q+n.y*k,n.z);}
 p.xz+=iB.yz*max(0.,p.y-.3);p=p*iA.w+iA.xyz;vP=p;vN=n;vC=vec4(mix(aC.rgb,aC.rgb*iC.rgb,aS.x),aC.a);vH=iC.a;gl_Position=uM*vec4(p,1.);}`;
  const FS = `#version 300 es
${LYS}
in vec3 vP,vN;in vec4 vC;in float vH;out vec4 o;
void main(){vec3 n=normalize(vN),c=vC.rgb*vC.rgb;float e=max(0.,vC.a);if(vH>0.){float h=clamp(vH,0.,1.);c=mix(c,vec3(1.,.28,.03),h*.85);e=max(e,h*1.15);}
 vec3 l=belys(c,vP,n,e,max(0.,-vC.a)*(1.-min(1.,vH)));l=mix(l,vec3(1.6,1.4,1.),clamp(-vH,0.,1.));o=vec4(ferdig(l,vP),1.);}`;
  const DV = VS.replace('gl_Position=uM*vec4(p,1.);', 'gl_Position=uM*vec4(p,1.);'), DF = `#version 300 es
precision mediump float;void main(){}`;
  /* ---- Plata: aK = (hva, andel av veien ut til kanten, vinkel) ---- */
  const PV = `#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aK;
uniform mat4 uM;uniform vec4 uFl[12];out vec3 vP,vN,vK;out vec2 vQ;out float vV;
void main(){vec3 p=aP;vQ=p.xz;vV=0.;vec4 f=uFl[int(mod(aK.z,12.))];if(aK.y>1.5||f.w==0.){}else{p.y-=f.x;p.xz+=f.yz;p.y+=dot(aP.xz-f.yz*0.,normalize(aP.xz+.001))*0.;vV=f.x;p.y-=f.x*.012*(length(aP.xz)-60.);}vP=p;vN=aN;vK=aK;gl_Position=uM*vec4(p,1.);}`;
  const PF = `#version 300 es
${LYS}
in vec3 vP,vN,vK;in vec2 vQ;in float vV;out vec4 o;uniform sampler2D uN;uniform vec4 uHull[4];uniform vec4 uTyp;uniform float uRing,uVarm;
// uTyp: x olje, y virvel, z magnet, w platas størrelse. uRing: den stripete kanten
float riffel(vec2 p){vec2 q=p*.115;vec2 i=floor(q),f=fract(q)-.5;float a=mod(i.x+i.y,2.);f=a>.5?f:f.yx;float d=length(f*vec2(1.,3.4));return smoothstep(.44,.3,d);}
float spor(vec2 p){float r=length(p),a=atan(p.y,p.x);float s=smoothstep(.55,.0,abs(r-31.*uTyp.w));s=max(s,smoothstep(.55,.0,abs(r-68.*uTyp.w)));float k=(fract(a/6.28318*8.)-.5)*6.28318/8.*r;if(r>31.*uTyp.w&&r<68.*uTyp.w)s=max(s,smoothstep(.55,.0,abs(k)));return s;}
float hoyde(vec2 p){float b=riffel(p)*(1.-uRing)*(1.-.75*uTyp.x);return b*.42-spor(p)*(1.-uRing)*1.1+texture(uN,p*.021).r*.25;}
void main(){vec2 q=vQ;vec3 n=normalize(vN),c;float k=.5,em=0.;
 if(vK.x<.5){for(int i=0;i<4;i++)if(uHull[i].z>0.&&length(q-uHull[i].xy)<uHull[i].z)discard;
  vec4 t=texture(uN,q*.013),t2=texture(uN,q*.051+.3);float h=hoyde(q),e=.35;vec2 g=vec2(hoyde(q+vec2(e,0.))-h,hoyde(q+vec2(0.,e))-h)/e;n=normalize(n+vec3(-g.x,0.,-g.y)*1.35);
  c=mix(vec3(.105,.115,.13),vec3(.20,.215,.235),t.r*.75+t2.a*.3);c=mix(c,vec3(.17,.105,.065),smoothstep(.56,.8,t.a)*.55);c*=.72+.55*riffel(q)*(1.-uRing)*(1.-uTyp.x)+.28;c*=1.-.6*spor(q)*(1.-uRing);k=.42+.3*t2.r;
  float r=smoothstep(.62,.7,t2.b);c=mix(c,vec3(.42,.45,.48),r*.35);                                                        // riper
  if(uTyp.x>.5){float v=smoothstep(.36,.6,texture(uN,q*.006+.13).r+.12);c=mix(c,vec3(.018,.02,.026)+.06*(.5+.5*cos(6.28*(texture(uN,q*.009).r*2.6+vec3(0.,.33,.67))))*v,v);k=mix(k,1.,v);n=normalize(mix(n,vec3(0.,1.,0.),v*.9));}
  if(uTyp.y>.5){float R=length(q),a=atan(q.y,q.x);float b=fract(a/6.28318*3.-uT*.09-R*.006);float w=smoothstep(0.,.05,b)*smoothstep(.42,.3,b)*smoothstep(16.,26.,R)*smoothstep(82.*uTyp.w,62.*uTyp.w,R);em=w*.75;c=mix(c,vec3(.16,.62,.95),w*.8);}
  if(uTyp.z>.5){float R=length(q),b=fract(R/19.+uT*.35);float w=smoothstep(.0,.12,b)*smoothstep(.3,.12,b)*smoothstep(80.*uTyp.w,30.,R);em=w*.6;c=mix(c,vec3(.95,.12,.10),w*.6);}
  if(uRing>.5){float s=smoothstep(.46,.54,abs(fract((q.x+q.y)*.052)-.5)*2.);vec3 gul=vec3(.93,.46,.012),sv=vec3(.022,.022,.025);float sl=smoothstep(.5,.72,t.r+t2.b*.25);c=mix(mix(gul,sv,s),c*1.1,sl*.55);k=.3;em=max(0.,uVarm)*(1.-s)*.5;}
  for(int i=0;i<4;i++)if(uHull[i].z>0.){float d=length(q-uHull[i].xy)-uHull[i].z;c=mix(c,vec3(.55,.17,.03),smoothstep(9.,0.,d)*.6);}
 }else if(vK.x<1.5){vec4 t=texture(uN,vec2(vK.z*.4+q.x*.02+q.y*.02,vP.y*.03));c=mix(vec3(.16,.17,.19),vec3(.34,.36,.39),t.r);k=.75;if(uRing>.5)c=mix(c,vec3(.8,.42,.02),.35);}   // skråkant og hullkant
 else{vec4 t=texture(uN,vec2(q.x*.02+q.y*.013,vP.y*.022));float y=-(vP.y+vV);c=mix(vec3(.075,.078,.088),vec3(.17,.17,.18),t.r);c*=.7+.6*step(4.6,y)*step(y,9.2);k=.35;float g=smoothstep(4.,${(TYK + 1).toFixed(1)},y);c=mix(c,vec3(.75,.16,.02),g*.55);em=g*.5;}
 if(vV>0.){float h=smoothstep(0.,42.,vV);c=mix(c,vec3(1.,.3,.04),h*.8);em=max(em,h);}
 o=vec4(ferdig(belys(c,vP,n,em,k),vP),1.);}`;
  /* ---- Smelta: skorpe som driver, med glødende sprekker ---- */
  const LV = `#version 300 es
precision highp float;layout(location=0)in vec2 aP;uniform mat4 uM;out vec3 vP;void main(){vP=vec3(aP.x*900.,-${DYP}.,aP.y*820.-420.);gl_Position=uM*vec4(vP,1.);}`;
  const LF = `#version 300 es
${LYS}
in vec3 vP;out vec4 o;uniform sampler2D uN;uniform vec4 uPl[6];
void main(){vec2 p=vP.xz*.0052;vec2 w=vec2(texture(uN,p*.7+uT*.004).r,texture(uN,p*.7+.5-uT*.003).r)-.5;vec4 a=texture(uN,p+w*.12+vec2(uT*.0025,0.)),b=texture(uN,p*2.3+w*.1-vec2(0.,uT*.004));
 float sp=min(a.g,b.g*2.4+.09),n=a.r*.6+b.r*.4;float puls=.5+.5*sin(uT*.7+n*9.);float g=smoothstep(.105+.05*puls,.0,sp-.03*n)*(.45+.55*smoothstep(.35,.62,texture(uN,p*.4+vec2(uT*.002,.3)).r));float flyt=smoothstep(.6,.76,texture(uN,mat2(.8,.6,-.6,.8)*p*.36+vec2(.2,uT*.003)).r*.62+texture(uN,mat2(.6,-.8,.8,.6)*p*.79+vec2(uT*.002,.4)).r*.38+w.x*.35);g=max(g,flyt*(.5+.3*b.r));
 float pl=0.;for(int i=0;i<6;i++){float d=length(vP.xz-uPl[i].xy);pl+=uPl[i].w*exp(-pow((d-uPl[i].z)/5.,2.));}g=clamp(g+pl,0.,1.6);
 vec3 c=mix(vec3(.028,.015,.012)*(1.+2.2*n),vec3(.55,.05,.005),smoothstep(.0,.35,g));c=mix(c,vec3(1.5,.30,.02),smoothstep(.25,.7,g));c=mix(c,vec3(2.6,1.1,.18),smoothstep(.72,1.25,g));c+=vec3(.16,.028,.003)*(1.-smoothstep(0.,.4,sp));
 o=vec4(ferdig(c,vP),1.);}`;
  /* ---- Gnister, glød, røyk og ringer ---- */
  const GV = `#version 300 es
precision highp float;layout(location=0)in vec2 aP;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;layout(location=3)in vec4 iC;uniform mat4 uM;uniform vec3 uR,uU;out vec2 vQ;out vec4 vC;flat out vec2 vT;
void main(){vQ=aP;vC=iC;vT=iB.xy;vec3 p;if(iB.x>1.5)p=iA.xyz+vec3(aP.x*iA.w,0.,aP.y*iA.w);else{float c=cos(iB.z),s=sin(iB.z);vec2 q=vec2(aP.x*iB.w,aP.y);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c)*iA.w;p=iA.xyz+uR*q.x+uU*q.y;}gl_Position=uM*vec4(p,1.);if(iB.x>1.5)gl_Position.z-=.0005*gl_Position.w;}`;
  const GF = `#version 300 es
precision highp float;in vec2 vQ;in vec4 vC;flat in vec2 vT;out vec4 o;uniform float uT;
void main(){float r=length(vQ),a;if(vT.x<.5){a=max(0.,1.-r);a*=a;}else if(vT.x<1.5){a=max(0.,1.-r);a=a*(.6+.4*sin(vQ.x*5.+vT.y*9.)*sin(vQ.y*4.-uT));}
 else if(vT.x<2.5){a=smoothstep(1.,.93,r)*smoothstep(.84,.9,r)+.13*step(r,.9);}
 else if(vT.x<3.5){float k=atan(vQ.y,vQ.x)/6.28318*12.+uT*.25;a=smoothstep(1.,.92,r)*smoothstep(.72,.8,r)*smoothstep(.62,.55,abs(fract(k)*2.-1.));}
 else if(vT.x<4.5){float k=atan(vQ.y,vQ.x)/6.28318*22.+uT*.3;a=smoothstep(1.,.985,r)*smoothstep(.93,.95,r)*step(.3,fract(k))+.12*step(r,.95)+.10*smoothstep(.5,.95,r);}
 else{a=max(0.,1.-r);a=min(1.,a*1.7);a*=a;}
 a*=vC.a;if(vT.x>4.5)o=vec4(0.,0.,0.,a);else o=vec4(vC.rgb*a,vT.x>1.5?a*.6:0.);if(a<.004)discard;}`;
  const BV = `#version 300 es
layout(location=0)in vec2 aP;out vec2 vQ;void main(){vQ=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}`;
  const BL = `#version 300 es
precision mediump float;in vec2 vQ;out vec4 o;uniform sampler2D uA;uniform vec2 uD;uniform float uF;
void main(){vec3 c=vec3(0.);if(uF>.5){for(int i=0;i<4;i++){vec2 e=vec2(i&1,i>>1)*2.-1.;vec3 t=texture(uA,vQ+uD*e).rgb;c+=t*smoothstep(.62,.98,max(t.r,t.g))*vec3(1.,.82,.6);}c*=.25;}else{float w[5]=float[](.227,.194,.121,.054,.016);c=texture(uA,vQ).rgb*w[0];for(int i=1;i<5;i++)c+=(texture(uA,vQ+uD*float(i)*1.4).rgb+texture(uA,vQ-uD*float(i)*1.4).rgb)*w[i];}o=vec4(c,1.);}`;
  const SL = `#version 300 es
precision mediump float;in vec2 vQ;out vec4 o;uniform sampler2D uA,uB;uniform float uG,uMork;
void main(){vec3 c=texture(uA,vQ).rgb+texture(uB,vQ).rgb*uG;vec2 q=vQ-.5;c*=1.-.55*smoothstep(.35,.85,length(q*vec2(1.,.9)));o=vec4(c*uMork,1.);}`;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error('3D: ' + gl.getShaderInfoLog(o)) } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error('3D: ' + gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i), k = a.name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, a.name) } return { p, u } };
  let Q; try { Q = { m: prog(VS, FS), d: prog(DV, DF), p: prog(PV, PF), pd: prog(PV, DF), l: prog(LV, LF), g: prog(GV, GF), b: prog(BV, BL), s: prog(BV, SL) } } catch (e) { console.warn(e.message); return null }
  /* Støyflis 256 × 256 som går opp i seg selv: r skyer, g avstand til nærmeste sprekk, b riper, a fin støy */
  const stoy = gl.createTexture(); { const n = 256, D = new Uint8Array(n * n * 4), R = F.rng(7), rut = k => { const g = Float32Array.from({ length: k * k }, R); return (x, y) => { const X = x / n * k, Y = y / n * k, i = X | 0, j = Y | 0, f = X - i, h = Y - j, u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h), q = (a, b) => g[(b % k) * k + a % k]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v } }, O = [4, 8, 16, 32].map(rut), P = [6, 13, 27, 64].map(rut), k = 7, V = Array.from({ length: k * k }, () => [R(), R()]), rip = new Float32Array(n * n);
    for (let i = 0; i < 90; i++) { let x = R() * n, y = R() * n; const a = R() * 6.28, l = 20 + R() * 70, v = .4 + R() * .6; for (let t = 0; t < l; t++) { x += Math.cos(a); y += Math.sin(a); rip[((y | 0) & 255) * n + ((x | 0) & 255)] = v } }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x / n * k, Y = y / n * k, i = X | 0, j = Y | 0; let a = 9, b = 9; for (let q = -1; q < 2; q++) for (let w = -1; w < 2; w++) { const c = V[((j + q + k) % k) * k + (i + w + k) % k], d = Math.hypot(i + w + c[0] - X, j + q + c[1] - Y); if (d < a) { b = a; a = d } else if (d < b) b = d } const o = (y * n + x) * 4; D[o] = 255 * (O[0](x, y) * .5 + O[1](x, y) * .27 + O[2](x, y) * .15 + O[3](x, y) * .08); D[o + 1] = Math.min(255, 255 * (b - a) * 1.1); D[o + 2] = 255 * rip[y * n + x]; D[o + 3] = 255 * (P[0](x, y) * .4 + P[1](x, y) * .3 + P[2](x, y) * .2 + P[3](x, y) * .1) }
    gl.bindTexture(gl.TEXTURE_2D, stoy); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, D); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR) }
  const attr = (i, n, st, off, d) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, st, off); gl.vertexAttribDivisor(i, d || 0) };
  const INST = 16, former = {}; function form(k, lett) {
    const id = k + (lett ? '-' : ''); if (former[id]) return former[id]; F.lett(lett ? 1 : 0); const v = new Float32Array(F.FORM[k]().v); F.lett(0);
    const f = former[id] = { n: v.length / 12, a: gl.createVertexArray(), i: gl.createBuffer(), L: [] }; gl.bindVertexArray(f.a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); attr(0, 3, 48, 0); attr(1, 3, 48, 12); attr(2, 4, 48, 24); attr(3, 2, 48, 40); gl.bindBuffer(gl.ARRAY_BUFFER, f.i); for (let i = 0; i < 4; i++) attr(4 + i, 4, 64, i * 16, 1); return f;
  }
  /* Pilene er støpt i tykkelse og bygges på nytt når de endrer seg */
  const pil = { a: gl.createVertexArray(), b: gl.createBuffer(), i: gl.createBuffer(), n: 0 }; gl.bindVertexArray(pil.a); gl.bindBuffer(gl.ARRAY_BUFFER, pil.b); attr(0, 3, 48, 0); attr(1, 3, 48, 12); attr(2, 4, 48, 24); attr(3, 2, 48, 40); gl.bindBuffer(gl.ARRAY_BUFFER, pil.i); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0]), gl.STATIC_DRAW); for (let i = 0; i < 4; i++) attr(4 + i, 4, 64, i * 16, 1);
  const kvad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, kvad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const flate = gl.createVertexArray(); gl.bindVertexArray(flate); gl.bindBuffer(gl.ARRAY_BUFFER, kvad); attr(0, 2, 8, 0);
  const glo = { a: gl.createVertexArray(), i: gl.createBuffer(), L: [] }; gl.bindVertexArray(glo.a); gl.bindBuffer(gl.ARRAY_BUFFER, kvad); attr(0, 2, 8, 0); gl.bindBuffer(gl.ARRAY_BUFFER, glo.i); for (let i = 0; i < 3; i++) attr(1 + i, 4, 48, i * 16, 1); gl.bindVertexArray(null);

  /* ---- Plata bygges av kanten i rumble.js. Alle platene kan nås rett fra midten, så en vifte dekker dem ---- */
  const plater = new Map(); function platemodell(p, s, neste) {
    const k = [p.id, s, neste].join(); let m = plater.get(k); if (m) return m; const v = [], U = []; // kanten i tette nok punkter
    p.ut.forEach((a, i) => { const b = p.ut[(i + 1) % p.ut.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 7)); for (let j = 0; j < n; j++) U.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]) });
    const n = U.length, NN = U.map((_, i) => { const a = U[(i + n - 1) % n], b = U[(i + 1) % n], x = b[1] - a[1], y = a[0] - b[0], l = Math.hypot(x, y) || 1, q = x * U[i][0] + y * U[i][1] < 0 ? -1 : 1; return [x / l * q, y / l * q] });
    const t = (P, N, K, sek) => { for (const i of [0, 1, 2]) v.push(...P[i], ...N[i], K, 0, sek) }, fir = (a, b, c, d, na, nb, K, sek) => { t([a, b, c], [na, nb, nb], K, sek); t([a, c, d], [na, nb, na], K, sek) };
    const BR = 1.5; function del(fra, til, indre) { for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = U[i], b = U[j], na = NN[i], nb = NN[j], an = Math.atan2((a[1] + b[1]) / 2, (a[0] + b[0]) / 2) / B.TAU + .5, sek = Math.min(11, Math.floor(an * 12)), op = [0, 1, 0], pk = (q, h, x, y = 0, N = 0) => [q[0] * h - (N ? N[0] * x : 0), y, q[1] * h - (N ? N[1] * x : 0)];
        const st = fra ? 2 : 7, i0 = [pk(a, til, BR, 0, na), pk(b, til, BR, 0, nb)]; for (let g = 0; g < st; g++) { const f0 = fra + (til - fra) * g / st, f1 = fra + (til - fra) * (g + 1) / st, x0 = g ? 0 : fra ? 0 : 0, A = pk(a, f0), C = pk(b, f0), D = g === st - 1 ? i0[0] : pk(a, f1), E = g === st - 1 ? i0[1] : pk(b, f1); if (f0 > 0) fir(A, C, E, D, op, op, 0, sek); else t([A, E, D], [op, op, op], 0, sek) }
        const o0 = pk(a, til, 0, -BR), o1 = pk(b, til, 0, -BR), S2 = .7071, ka = [na[0] * S2, S2, na[1] * S2], kb = [nb[0] * S2, S2, nb[1] * S2]; fir(i0[0], i0[1], o1, o0, ka, kb, 1, sek);
        const L = [[-BR, 0], [-4.6, 0], [-4.7, .9], [-9.2, .9], [-9.3, 0], [-TYK, -1.2]]; for (let q = 0; q < L.length - 1; q++) { const [y0, x0] = L[q], [y1, x1] = L[q + 1]; if (y0 - y1 < .2) { const w = x1 > x0 ? 1 : -1; fir(pk(a, til, -x0, y0, na), pk(b, til, -x0, y0, nb), pk(b, til, -x1, y1, nb), pk(a, til, -x1, y1, na), [0, w, 0], [0, w, 0], 1, sek) } else fir(pk(a, til, -x0, y0, na), pk(b, til, -x0, y0, nb), pk(b, til, -x1, y1, nb), pk(a, til, -x1, y1, na), [na[0], 0, na[1]], [nb[0], 0, nb[1]], 2, sek) } } }
    const delt = neste && neste < s; del(0, delt ? neste : s); for (const h of p.hull || []) for (let i = 0; i < 40; i++) { // kanten rundt hullene, der det fortsatt er plate
      const a = i / 40 * B.TAU, b = (i + 1) / 40 * B.TAU, c = [Math.cos(a), Math.sin(a)], d = [Math.cos(b), Math.sin(b)], mm = (a + b) / 2, x = h.x + Math.cos(mm) * (h.r + 2), y = h.y + Math.sin(mm) * (h.r + 2), g = delt ? neste : s; if (Math.hypot(x, y) > 30 && !innenfor(p, x / g, y / g)) continue;
      const R = [[h.r + 2.4, 0], [h.r + 1.6, 1.3], [h.r + .2, 1.5], [h.r - .5, .4], [h.r - .5, -TYK]]; for (let q = 0; q < 4; q++) { const [r0, y0] = R[q], [r1, y1] = R[q + 1], dr = r1 - r0, dy = y1 - y0, l = Math.hypot(dr, dy), N = z => [z[0] * dy / l * (q < 3 ? 1 : 1), -dr / l, z[1] * dy / l]; fir([h.x + c[0] * r0, y0, h.y + c[1] * r0], [h.x + d[0] * r0, y0, h.y + d[1] * r0], [h.x + d[0] * r1, y1, h.y + d[1] * r1], [h.x + c[0] * r1, y1, h.y + c[1] * r1], N(c), N(d), q < 3 ? 1 : 2, 0) } }
    const n0 = v.length / 9; if (delt) del(neste, s); m = { n0, n: v.length / 9, a: gl.createVertexArray(), b: gl.createBuffer() }; gl.bindVertexArray(m.a); gl.bindBuffer(gl.ARRAY_BUFFER, m.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); attr(0, 3, 36, 0); attr(1, 3, 36, 12); attr(2, 3, 36, 24); gl.bindVertexArray(null);
    if (plater.size > 8) { const [a, o] = plater.entries().next().value; gl.deleteBuffer(o.b); gl.deleteVertexArray(o.a); plater.delete(a) } plater.set(k, m); return m;
  }
  const innenfor = (p, x, y) => { let c = false; const P = p.ut; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if (b > y !== e > y && x < (d - a) * (y - b) / (e - b) + a) c = !c } return c };

  /* ---- Kamera ---- */
  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s } return o };
  let VM, eye = [0, 0, 0], ce, se, foc, kx, ky; const hoyre = [1, 0, 0]; let opp = [0, 1, 0];
  /* cx, cy = der midten av plata skal være på lerretet, px = piksler per enhet midt på plata */
  function kamera(cx, cy, px, helning = e0, rist = 0) {
    ce = Math.cos(helning); se = Math.sin(helning); eye = [0, AVST * se, AVST * ce]; opp = [0, ce, -se]; foc = px * AVST; kx = cx + rist * Math.sin(rist * 97) * px; ky = cy + rist * Math.cos(rist * 131) * px;
    const V = new Float32Array([1, 0, 0, 0, 0, ce, se, 0, 0, -se, ce, 0, 0, 0, -AVST, 1]), a = 40, b = 1100, P = new Float32Array(16); P[0] = 2 * foc / W; P[5] = 2 * foc / H; P[8] = -(2 * kx / W - 1); P[9] = -(1 - 2 * ky / H); P[10] = -(b + a) / (b - a); P[11] = -1; P[14] = -2 * a * b / (b - a); VM = mul(P, V);
  }
  const pek = (x, z, y = 0) => { const Y = y * ce - z * se, Z = y * se + z * ce - AVST, k = foc / -Z; return [kx + x * k, ky - Y * k, k] };
  const treff = (sx, sy) => { const x = (sx - kx) / foc, y = -(sy - ky) / foc, d = [x, y * ce - se, -y * se - ce], t = -eye[1] / d[1]; return [d[0] * t, eye[2] + d[2] * t] };
  const SM = (() => { const [x, y, z] = SOL, l = Math.hypot(x, z), r = [z / l, 0, -x / l], u = [y * r[2] - z * r[1], z * r[0] - x * r[2], x * r[1] - y * r[0]], S = 132, D = 200; return new Float32Array([r[0] / S, u[0] / S, -x / D, 0, r[1] / S, u[1] / S, -y / D, 0, r[2] / S, u[2] / S, -z / D, 0, 0, 0, 0, 1]) })();
  /* ---- Lerretene ---- */
  let ms, tek, skT, skF; const lag = {}; const skyggekart = () => { const n = niva > 1 ? 1536 : 1024; skT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, skT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, n, n, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, a, b); skF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, skF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, skT, 0); gl.drawBuffers([gl.NONE]); skF.n = n };
  const teks = (w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h } };
  function storrelse(w, h) { w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); if (w === W && h === H && lag.a) return; W = cv.width = w; H = cv.height = h; for (const k in lag) { gl.deleteTexture(lag[k].t); gl.deleteFramebuffer(lag[k].f) } if (ms) { gl.deleteRenderbuffer(ms.c); gl.deleteRenderbuffer(ms.d); gl.deleteFramebuffer(ms.f) }
    const n = niva > 1 ? Math.min(4, gl.getParameter(gl.MAX_SAMPLES)) : niva ? Math.min(2, gl.getParameter(gl.MAX_SAMPLES)) : 0; ms = { c: gl.createRenderbuffer(), d: gl.createRenderbuffer(), f: gl.createFramebuffer() }; gl.bindRenderbuffer(gl.RENDERBUFFER, ms.c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, w, h); gl.bindRenderbuffer(gl.RENDERBUFFER, ms.d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, ms.f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, ms.c); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, ms.d);
    lag.a = teks(w, h); lag.b = teks(Math.ceil(w / 4), Math.ceil(h / 4)); lag.c = teks(Math.ceil(w / 4), Math.ceil(h / 4)) }
  /* ---- Ett bilde ---- */
  const farger = new Map(), rgb = c => { let v = farger.get(c); if (!v) farger.set(c, v = F.hex(c)); return v };
  const satt = (k, x, y, z, st, o = {}, lett) => { const c = o.f ? rgb(o.f) : [1, 1, 1]; form(k, lett).L.push(x, y, z, st, o.snu || 0, o.lx || 0, o.lz || 0, o.kl || 1, c[0], c[1], c[2], o.varm || 0, o.arm || 0, o.rull || 0, 0, o.velt || 0) };
  const lys = (x, y, z, r, c, a, type = 0, fro = 0, vri = 0, str = 1) => { const f = rgb(c); glo.L.push(x, y, z, r, type, fro, vri, str, f[0], f[1], f[2], a) };
  const KULISSE = [['soyle', -196, -40, 1, .2], ['soyle', 196, -40, 1, -.2], ['esse', -112, -196, 1, .25], ['esse', 112, -196, 1, -.25], ['ambolt', -170, 78, .95, .7], ['ambolt', 172, 84, .95, 2.6], ['soyle', -250, -170, 1.2, 0], ['soyle', 250, -170, 1.2, 0], ['digel', 0, -210, 1.25, 0]];
  /* D: plate, s, neste, fall (0-1 når kanten ryker), smeder, malm, hamre, piler, ringer, gnister, sprut, vind, t (sekunder), mork */
  function tegn(D) {
    if (tapt || gl.isContextLost() || !W) return false; const t = D.t, p = D.plate, m = platemodell(p, D.s, D.neste), mange = D.smeder.length > 9;
    for (const k in former) former[k].L.length = 0; glo.L.length = 0;
    for (const [k, x, z, s, a] of KULISSE) if (k !== 'digel') satt(k, x, -DYP + 8, z, s, { snu: a }); satt('digel', 0, 26 + Math.sin(t * .6) * 1.5, -205, 1.25, { velt: Math.sin(t * .5) * .05 });
    for (const [i, x] of [[0, -196], [1, 196]]) { const f = 1 + .12 * Math.sin(t * 9 + i * 3) + .08 * Math.sin(t * 23); lys(x, 4, -19, 26 * f, '#ff9a3a', .5); lys(x, 8, -17, 9 * f, '#ffd98a', .8) }
    for (let i = 0; i < (niva ? 46 : 20); i++) { const f = i * 7.31, l = 5 + i % 5, u = (t / l + i * .137) % 1, r = 105 + (i * 53 % 120), a = i * 2.4; lys(Math.cos(a) * r + Math.sin(t * .8 + f) * 9, -DYP + u * 130, Math.sin(a) * r * .8 - 20 + Math.cos(t * .6 + f) * 6, .9 + i % 3 * .4, i & 1 ? '#ffb04a' : '#ff7a1f', Math.sin(u * Math.PI) * .95) }
    const nag = B.naglene(p, D.s); for (const n of nag) satt(p.magnet ? 'magnet' : 'nagle', n.x, 0, n.y, n.r * (p.magnet ? .95 : .86), p.magnet ? { snu: Math.sin(t * .5) * .3 } : { varm: 0 }); for (const h of D.nagleglo || []) lys(h[0], 8, h[1], 16, '#ffe0a0', h[2]);
    D.malm.forEach((q, i) => { const y = 2.2 + Math.sin(t * 2.2 + i) * .8; satt('malm', q[0], y - 1, q[1], 6, { snu: t * .9 + i * 1.7 }); lys(q[0], .4, q[1], 6.5, '#ffb030', .3, 0); glo.L.push(q[0], .25, q[1], 5, 5, 0, 0, 1, 0, 0, 0, .5) });
    for (const q of D.smeder) { const r = q.r, bot = q.bot, k = bot ? 'bot' : 'smed' + q.v; const y = q.h || 0; if (q.pall) satt('sokkel' + q.pall, q.x, 0, q.y, 1); satt(k, q.x, y, q.y, r, { snu: Math.PI / 2 - q.ser, lx: q.lx, lz: q.lz, kl: q.kl || 1 + Math.sin(t * 2.4 + q.x) * .012, f: q.f, varm: q.varm, arm: q.arm, rull: q.rull }, mange);
      if (q.krone) { satt('krone', q.x + (q.lx || 0) * r * 3.6, y + r * (3.75 + .06 * Math.sin(t * 3)), q.y + (q.lz || 0) * r * 3.3, r * 1.15, { snu: t * .8 }); lys(q.x, y + r * 4.1, q.y, r * 1.8, '#ffc23a', .16) }
      if (y > -4 && !q.rull) glo.L.push(q.x, (q.pall || 0) + .2, q.y, r * 1.5, 5, 0, 0, 1, 0, 0, 0, .55); if (q.meg) lys(q.x, .7, q.y, r * 1.75, '#ffb91a', .95, 3); if (q.fast) { lys(q.x, .7, q.y, r * 1.6, '#dfe6ee', .8, 2); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .785; satt('nagle', q.x + Math.cos(a) * r * 1.35, 0, q.y + Math.sin(a) * r * 1.35, r * .2) } }
      if (bot && y > -4) lys(q.x + Math.cos(q.ser) * r * .8, y + r * 1.1, q.y + Math.sin(q.ser) * r * .8, r * .9, '#ff8a1f', .32 + .06 * Math.sin(t * 8 + q.x)) }
    for (const h of D.hamre) { satt('hammer', h.x, h.y, h.z, 1.25 * (h.k || 1), { f: h.f, snu: -.35, velt: h.velt }); lys(h.x, .8, h.z, h.r, h.f, .85, 4); glo.L.push(h.x, .4, h.z, 24 * (h.k || 1), 5, 0, 0, 1, 0, 0, 0, .75 * Math.max(0, 1 - h.y / 70)) }
    for (const g of D.gnister) { const u = g.u; for (let i = 0; i < g.n; i++) { const a = i * 2.399 + g.fro, v = g.v * (.45 + (i * 37 % 100) / 100), y = 6 + v * u * (.5 + i % 4 * .22) - 95 * u * u, x = g.x + Math.cos(a) * v * u, z = g.z + Math.sin(a) * v * u; if (y < 0) continue; const sx = Math.cos(a) * v, sy = (v * (.5 + i % 4 * .22) - 190 * u) * ce + -Math.sin(a) * v * se * -1; lys(x, y, z, 2.6 * (1 - u * .6), i % 3 ? '#ffc04a' : '#fff0c0', 1 - u * u, 0, 0, Math.atan2(sy, sx), 2.6) } if (u < .5) lys(g.x, 7, g.z, 15 * (1 + u), '#ffd98a', (1 - u * 2) * .9) }
    const PL = new Float32Array(24); D.sprut.slice(-6).forEach((g, i) => { PL.set([g.x, g.z, 6 + g.u * 60, Math.max(0, 1 - g.u) * 1.2], i * 4) }); for (const g of D.sprut) { const u = g.u; if (u >= 1) continue; for (let i = 0; i < 26; i++) { const a = i * 2.399, v = 14 + (i * 31 % 34), y = -DYP + (55 + i * 17 % 60) * u * 1.5 - 130 * u * u; if (y < -DYP) continue; lys(g.x + Math.cos(a) * v * u, y, g.z + Math.sin(a) * v * u, 3.4 * (1 - u * .5), i % 3 ? '#ff8a1f' : '#ffd070', 1 - u) } lys(g.x, -DYP + 10, g.z, 40 * (.4 + u), '#ff7a1f', (1 - u) * .9); for (let i = 0; i < 4; i++) lys(g.x + i * 7 - 10, -DYP + 14 + u * 60 + i * 6, g.z - i * 3, 14 + u * 16, '#6a4a3a', (1 - u) * .35 * Math.min(1, u * 5), 1, i, u) }
    for (const g of D.ringer) lys(g.x, .9, g.z, g.r, g.f || '#ffe2a0', g.a, g.type || 2);
    if (D.vind != null) for (let i = 0; i < 26; i++) { const u = (t * .55 + i * .173) % 1, b = (i * 61 % 200) - 100, l = -130 + u * 260, c = Math.cos(D.vind), s = Math.sin(D.vind), x = c * l - s * b, z = s * l + c * b, a = pek(x, z, 10), q = pek(x + c * 8, z + s * 8, 10); lys(x, 9 + i % 4 * 5, z, 2, '#bfe6ff', Math.sin(u * Math.PI) * .75, 0, 0, Math.atan2(-(q[1] - a[1]), q[0] - a[0]), 9) }
    pil.n = bygg(D.piler);
    // skyggene først
    const obj = (P, skygge) => { gl.useProgram(P.p); for (const k in former) { const f = former[k]; if (!f.L.length || skygge && /soyle|esse|ambolt|digel/.test(k)) continue; f.ant = f.L.length / INST; gl.bindVertexArray(f.a); if (skygge || !D.skygge) { gl.bindBuffer(gl.ARRAY_BUFFER, f.i); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(f.L), gl.DYNAMIC_DRAW) } gl.drawArraysInstanced(gl.TRIANGLES, 0, f.n, f.ant) } if (pil.n) { gl.bindVertexArray(pil.a); gl.drawArraysInstanced(gl.TRIANGLES, 0, pil.n, 1) } };
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); if (niva && !skT) skyggekart(); if (niva) { gl.bindFramebuffer(gl.FRAMEBUFFER, skF); gl.viewport(0, 0, skF.n, skF.n); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); gl.useProgram(Q.d.p); gl.uniformMatrix4fv(Q.d.u.uM, false, SM); obj(Q.d, true); gl.disable(gl.POLYGON_OFFSET_FILL) }
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms.f); gl.viewport(0, 0, W, H); gl.clearColor(.05, .025, .02, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, stoy); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, skT || null);
    const LL = new Float32Array(16); const kilder = [[-196, 16, -10, 2.2], [196, 16, -10, 2.2], ...D.gnister.filter(g => g.u < .5).slice(-2).map(g => [g.x, 14, g.z, 2.6 * (1 - g.u * 2)])]; kilder.slice(0, 4).forEach((l, i) => LL.set(l, i * 4));
    const felles = P => { gl.useProgram(P.p); const u = P.u; gl.uniformMatrix4fv(u.uM, false, VM); if (u.uEye) gl.uniform3fv(u.uEye, eye); if (u.uSM) gl.uniformMatrix4fv(u.uSM, false, SM); if (u.uSk) gl.uniform1i(u.uSk, 0); if (u.uN) gl.uniform1i(u.uN, 1); if (u.uT) gl.uniform1f(u.uT, t % 600); if (u.uSkOn) gl.uniform1f(u.uSkOn, niva ? 1 : 0); if (u.uLys) gl.uniform4fv(u.uLys, LL) };
    felles(Q.p); const HU = new Float32Array(16); (p.hull || []).forEach((h, i) => HU.set([h.x, h.y, h.r, 0], i * 4)); gl.uniform4fv(Q.p.u.uHull, HU); gl.uniform4f(Q.p.u.uTyp, p.olje ? 1 : 0, p.virvel ? 1 : 0, p.magnet ? 1 : 0, D.fall ? D.neste : D.neste && D.neste < D.s ? D.neste : D.s); const FL = new Float32Array(48); gl.uniform4fv(Q.p.u.uFl, FL); gl.uniform1f(Q.p.u.uRing, 0); gl.uniform1f(Q.p.u.uVarm, 0); gl.bindVertexArray(m.a); gl.drawArrays(gl.TRIANGLES, 0, m.n0);
    if (m.n > m.n0 && !(D.fall >= 1)) { if (D.fall) for (let i = 0; i < 12; i++) { const u = Math.max(0, Math.min(1, (D.fall - (i * 5 % 12) / 12 * .35) / .65)), a = (i + .5) / 12 * B.TAU - Math.PI; FL.set([u * u * (DYP + 22), Math.cos(a) * u * 14, Math.sin(a) * u * 14, 1], i * 4) } gl.uniform4fv(Q.p.u.uFl, FL); gl.uniform1f(Q.p.u.uRing, 1); gl.uniform1f(Q.p.u.uVarm, D.varsel || 0); gl.drawArrays(gl.TRIANGLES, m.n0, m.n - m.n0) }
    felles(Q.m); D.skygge = niva > 0; obj(Q.m, false); felles(Q.l); gl.uniform4fv(Q.l.u.uPl, PL); gl.bindVertexArray(flate); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (glo.L.length) { felles(Q.g); gl.uniform3fv(Q.g.u.uR, hoyre); gl.uniform3fv(Q.g.u.uU, opp); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.bindVertexArray(glo.a); gl.bindBuffer(gl.ARRAY_BUFFER, glo.i); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(glo.L), gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, glo.L.length / 12); gl.depthMask(true); gl.disable(gl.BLEND) }
    gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, lag.a.f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]); gl.bindVertexArray(flate); gl.activeTexture(gl.TEXTURE0);
    if (niva) { gl.useProgram(Q.b.p); gl.uniform1i(Q.b.u.uA, 0); for (const [fra, til, dx, dy, f] of [[lag.a, lag.b, 1 / W, 1 / H, 1], [lag.b, lag.c, 1 / lag.b.w, 0, 0], [lag.c, lag.b, 0, 1 / lag.b.h, 0]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, til.f); gl.viewport(0, 0, til.w, til.h); gl.bindTexture(gl.TEXTURE_2D, fra.t); gl.uniform2f(Q.b.u.uD, dx, dy); gl.uniform1f(Q.b.u.uF, f); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) } }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(Q.s.p); gl.uniform1i(Q.s.u.uA, 0); gl.uniform1i(Q.s.u.uB, 2); gl.uniform1f(Q.s.u.uG, niva ? .34 : 0); gl.uniform1f(Q.s.u.uMork, D.mork ?? 1); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, lag.b.t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, lag.a.t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindVertexArray(null); return true;
  }
  /* Pil: bånd med skråkant og spiss. P = punktene, b = halv bredde */
  function bygg(L) {
    const v = []; for (const { P, f, b = 2.2, y = 2.4 } of L) { if (P.length < 2) continue; const c = rgb(f).map(x => Math.min(1, x * 1.08 + .04)), e = .5, sp = b * 3.4; const len = P.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - P[i][0], q[1] - P[i][1]), 0), kutt = Math.max(0, len - sp); let R = [P[0]], g = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (g + d >= kutt) { const u = d ? (kutt - g) / d : 0; R.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u]); break } g += d; if (d > .05) R.push(P[i]) }
      const E = P[P.length - 1], A = R[R.length - 1], N = R.map((q, i) => { const a = R[Math.max(0, i - 1)], d = i === R.length - 1 ? E : R[i + 1], x = d[0] - a[0], z = d[1] - a[1], l = Math.hypot(x, z) || 1; return [-z / l, x / l] });
      const t = (a, d, g, n) => { for (const q of [a, d, g]) v.push(...q, ...n, ...c, e, 0, 0) }, fl = (a, d, g, n) => { const x = d.map((q, i) => q - a[i]), w = g.map((q, i) => q - a[i]), k = [x[1] * w[2] - x[2] * w[1], x[2] * w[0] - x[0] * w[2], x[0] * w[1] - x[1] * w[0]], l = Math.hypot(...k) || 1; const m = k.map(q => q / l * (k[1] < 0 && !n ? -1 : 1)); t(a, d, g, m) }, fire = (a, d, g, h) => { fl(a, d, g); fl(a, g, h) };
      const kant = (q, n, w, h) => [q[0] + n[0] * w, h, q[1] + n[1] * w]; for (let i = 0; i < R.length - 1; i++) { const a = R[i], d = R[i + 1], n = N[i], m = N[i + 1]; fire(kant(a, n, b * .55, y), kant(d, m, b * .55, y), kant(d, m, -b * .55, y), kant(a, n, -b * .55, y)); for (const s of [-1, 1]) fire(kant(a, n, s * b * .55, y), kant(d, m, s * b * .55, y), kant(d, m, s * b, .4), kant(a, n, s * b, .4)) }
      const n = N[N.length - 1], w = b * 2.5, sp2 = [E[0], y * .75, E[1]], mt = [A[0], y + 1.1, A[1]]; for (const s of [-1, 1]) { const k = kant(A, n, s * w, .5); fl(mt, k, sp2); fl(mt, k, kant(A, n, 0, .5)) } }
    if (v.length) { gl.bindBuffer(gl.ARRAY_BUFFER, pil.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.DYNAMIC_DRAW) } return v.length / 12;
  }
  /* Tida ett bilde tar på denne maskinen, i ms. readPixels venter til skjermkortet er ferdig. Skiller en treg maskin fra en nettleser som bare slipper til sjelden (skjult vindu, strømsparing) */
  const vent = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  const kostnad = f => { vent(); const t = performance.now(); f(); vent(); return performance.now() - t };
  return { tegn, kamera, pek, treff, kostnad, storrelse, get niva() { return niva }, sett(n) { if (n === niva) return; niva = n; W = 0; if (skT) { gl.deleteTexture(skT); gl.deleteFramebuffer(skF); skT = null } }, get tapt() { return tapt }, gl, varm(l) { for (const k of l) form(k) } };
}
/* Filmen: gjør støtet fra rumble.js om til figurer som lener seg, slår, tumler utfor og plasker i smelta. Husker hver smed fra bilde til bilde.
   b: { p, s, neste, L, malm, a, naa, info, cx, cy, px, piler, vind, rolig }. info(id) = { r, f, v, bot, krone, meg } */
function RumbleFilm(R3) {
  const B = Rumble, H = new Map(), FX = { fall: [], sprut: [], ring: [], sett: new WeakSet() }, FALLTID = 560; let sist = 0, slagT = -1e9, stoetT = -1e9, stoetV = 0;
  const naer = (a, b, k) => { let d = (b - a) % B.TAU; if (d > Math.PI) d -= B.TAU; if (d < -Math.PI) d += B.TAU; return a + d * k };
  function nullstill() { H.clear(); FX.fall.length = FX.sprut.length = FX.ring.length = 0; slagT = stoetT = -1e9 }
  function bilde(b) {
    const { p, s, neste, L, malm, a, naa, info } = b, dt = Math.min(.1, Math.max(0, (naa - sist) / 1000)); sist = naa; const bryt = a?.fase === 3 ? Math.min(1, (naa - a.t2) / 700) : 0, sm = [], hamre = [], ringer = [], gnister = [];
    for (const f of a?.fall || []) if (!FX.sett.has(f)) { FX.sett.add(f); const i = info(f.id), h = H.get(f.id), l = Math.hypot(f.x, f.y) || 1, v = h ? Math.hypot(h.vx, h.vy) : 0, q = Math.min(1, 26 / (v || 1)); FX.fall.push({ ...f, i, dx: v > 8 ? h.vx * Math.max(q, .45) : f.x / l * 22, dy: v > 8 ? h.vy * Math.max(q, .45) : f.y / l * 22, ser: h?.ser ?? Math.PI / 2, ref: f }) }
    for (const g of a?.gnist || []) if (!FX.sett.has(g)) { FX.sett.add(g); if (g.v > 34) { stoetT = naa; stoetV = Math.min(1, g.v / 130) } for (const q of L) { const i = info(q.id); if (Math.hypot(q.x - g.x, q.y - g.y) < i.r * 1.6) { const h = H.get(q.id); if (h) h.slag = naa } } }
    for (const q of L) {
      const i = info(q.id); let h = H.get(q.id); if (!h) H.set(q.id, h = { ser: i.ser ?? Math.PI / 2, lx: 0, lz: 0, vx: 0, vy: 0, slag: -1e9, arm: 0 }); const v = Math.hypot(q.vx || 0, q.vy || 0), sikter = q.sikt?.m === 'dytt' && !(a?.fase > 0); h.vx = q.vx || 0; h.vy = q.vy || 0;
      const vil = v > 3 ? Math.atan2(q.vy, q.vx) : sikter ? q.sikt.a : a?.fase > 0 ? h.ser : i.ser ?? Math.PI / 2; h.ser = naer(h.ser, vil, 1 - Math.exp(-dt * 11)); const k = 1 - Math.exp(-dt * 12), lad = sikter && a ? Math.min(1, (naa - a.t0) / 800) : 0;
      const tx = v > 3 ? q.vx * .0034 : sikter ? -Math.cos(q.sikt.a) * .17 * lad : 0, tz = v > 3 ? q.vy * .0034 : sikter ? -Math.sin(q.sikt.a) * .17 * lad : 0; h.lx += (Math.max(-.4, Math.min(.4, tx)) - h.lx) * k; h.lz += (Math.max(-.4, Math.min(.4, tz)) - h.lz) * k; h.arm += ((v > 25 ? -1.9 : lad ? -2.5 * lad : i.glad ? -2.6 + Math.sin(naa / 130) * .5 : 0) - h.arm) * k;
      const u = (naa - h.slag) / 200, hopp = i.glad ? Math.abs(Math.sin(naa / 260 + q.x)) * i.r * .55 : 0; sm.push({ ...i, x: q.x, y: q.y, h: (i.h || 0) + hopp, ser: h.ser, lx: h.lx, lz: h.lz, arm: h.arm, kl: u < 1 ? 1 - .17 * Math.sin(u * Math.PI) : q.sikt?.m === 'fast' || q.fast ? .92 : 0, fast: q.sikt?.m === 'fast' && !!(b.visFast || a && a.fase < 2) });
    }
    FX.fall = FX.fall.filter(f => { const u = (naa - f.t) / FALLTID; if (u >= 1) { FX.sprut.push({ x: f.x + f.dx * .56, z: f.y + f.dy * .56, t: naa }); return false } const w = u * FALLTID / 1000; sm.push({ ...f.i, x: f.x + f.dx * w, y: f.y + f.dy * w, h: 9 * u - 71 * u * u, ser: Math.atan2(f.dy, f.dx), lx: 0, lz: 0, arm: -2.4, rull: u * 4.2, varm: Math.max(0, u - .55) * 2.1, krone: false, kl: 1 }); return true });
    FX.sprut = FX.sprut.filter(g => naa - g.t < 900); const t = a ? naa - a.t0 : 0;
    /* Hammeren henger over plata til støtet går, faller mens smedene glir, og treffer HT sekunder ut i støtet */
    for (const h of a?.slag || []) { const u = a.S ? Math.min(1, a.S.t / B.HT) ** 2 : 0; if (u >= 1) h.land ??= naa; const etter = naa - (h.land ?? naa), opp = Math.max(0, etter - 300) / 250; if (opp > 1) continue; const i = info(h.id); hamre.push({ x: h.x, z: h.y, y: (1 - u) * 62 + opp * opp * 90 + (u ? 0 : Math.sin(t / 160) * 1.5), velt: -(1 - u) * .75 - opp * .4, r: info.hr || B.HR, k: (info.hr ? 1.1 : .75) * (.7 + .1 * (h.n || 3)), f: i.f }); if (u >= 1 && !FX.sett.has(h)) { FX.sett.add(h); for (const q of L) { const s = H.get(q.id); if (s && Math.hypot(q.x - h.x, q.y - h.y) <= (info.hr || B.HR) + info(q.id).r) s.slag = naa } slagT = naa; FX.ring.push({ x: h.x, z: h.y, t: naa, R: info.hr || B.HR }); gnister.push({ x: h.x, z: h.y, u: 0, v: 90, n: 30, fro: h.x }) } }
    for (const h of b.hammer ? [b.hammer] : []) /* Liten mens man sikter, så smedene og pilene synes */ hamre.push({ x: h.x, z: h.y, y: 16 + Math.sin(naa / 420) * 2, velt: -.45, r: h.r, k: h.r > B.HR ? .7 : .5, f: h.f });
    FX.ring = FX.ring.filter(g => { const u = (naa - g.t) / 500; if (u >= 1) return false; for (const f of [1, .7]) ringer.push({ x: g.x, z: g.z, r: g.R * f * (.2 + .9 * Math.sqrt(u)), a: 1 - u * u }); gnister.push({ x: g.x, z: g.z, u, v: 85, n: 24, fro: g.x }); return true });
    for (const g of a?.gnist || []) { const u = (naa - g.t) / 300; if (u < 1) gnister.push({ x: g.x, z: g.y, u, v: 25 + g.v * .5, n: Math.min(18, 5 + g.v / 8 | 0), fro: g.x }) } for (const g of b.spok || []) ringer.push({ ...g, type: 3 });
    const r1 = Math.max(0, 1 - (naa - slagT) / 220), r2 = Math.max(0, 1 - (naa - stoetT) / 160) * stoetV; R3.kamera(b.cx, b.cy, b.px, b.helning, b.rolig ? 0 : Math.min(1.3, r1 * 1.2 + r2 * .7));
    return R3.tegn({ plate: p, s, neste, fall: bryt, varsel: a?.fase === 2 ? Math.min(1, (naa - a.t2) / 300) : 0, smeder: sm, malm, hamre, piler: b.piler || [], ringer, gnister, sprut: FX.sprut.map(g => ({ x: g.x, z: g.z, u: (naa - g.t) / 900 })), vind: b.vind, t: naa / 1000, mork: b.mork });
  }
  return { bilde, nullstill, FX, vei: (q, r, P) => { const o = P.filter(k => Math.hypot(k[0] - q.x, k[1] - q.y) >= r * 1.05); return o.length > 1 ? o : [] } };
}
if (typeof module !== 'undefined') module.exports = { R3FORM };
