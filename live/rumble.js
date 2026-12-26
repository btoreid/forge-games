/* ForgeRumble: platene, fysikken, datasmedene og tegningen. Brukes av TV (rumble-tv.html) og mobil (rumble.html).
   Plata ligger rundt (0,0) og er omtrent 100 enheter fra midten til kanten. Bare TV-en regner ut støtene. */
'use strict';
const Rumble = (() => {
const TAU = Math.PI * 2, MU = 65, MAKS = 105, KRYMP = [1, .92, .84, .76, .67, .57, .46], HR = 34, KRAFT = [28, 36, 43, 51, 58], HT = .3; // MAKS = lengste støt, HR = hvor langt hammerslaget når, KRAFT = hvor hardt på styrke 1-5, HT = når det treffer
const polar = (f, n = 96) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, r = f(a); return [r * Math.cos(a), r * Math.sin(a)] });
const naglar = (n, r, s, a0 = 0) => Array.from({ length: n }, (_, i) => ({ x: r * Math.cos(a0 + i / n * TAU), y: r * Math.sin(a0 + i / n * TAU), r: s }));
const firkant = (a, b, e = 6) => t => (Math.abs(Math.cos(t) / a) ** e + Math.abs(Math.sin(t) / b) ** e) ** (-1 / e);
const PLATER = [
  { id: 'rund', navn: 'Rundplata', om: 'Ingen hindringer. Bare dere og kanten.', ut: polar(() => 98) },
  { id: 'ring', navn: 'Ringen', om: 'Det er hull i midten også.', ut: polar(() => 99), hull: [{ x: 0, y: 0, r: 23 }] },
  { id: 'nagle', navn: 'Naglene', om: 'Naglene kaster deg tilbake.', ut: polar(firkant(94, 94)), nagle: [...naglar(4, 52, 7, TAU / 8), { x: 0, y: 0, r: 9 }] },
  { id: 'bro', navn: 'Broa', om: 'Smalt på midten.', ut: polar(a => Math.sqrt((100 * Math.cos(a)) ** 2 + (46 * Math.sin(a)) ** 2) + 3, 128), vid: 1 },
  { id: 'olje', navn: 'Oljeplata', om: 'Glatt! Alle sklir mye lenger.', ut: polar(() => 98), mu: MU * .7, olje: 1 },
  { id: 'hjul', navn: 'Tannhjulet', om: 'Tennene er trygge til de faller av.', ut: polar(a => { const t = Math.cos(a * 8); return 88 + 11 * Math.max(-1, Math.min(1, t * 3)) }, 256), hull: [{ x: 0, y: 0, r: 14 }] },
  { id: 'magnet', navn: 'Magneten', om: 'Den i midten trekker på alt som er i fart.', ut: polar(() => 98), magnet: 1, nagle: [{ x: 0, y: 0, r: 12 }] },
  { id: 'ambolt', navn: 'Ambolten', om: 'Pass deg ute på hornet.', ut: [[-99, -46], [-70, -58], [96, -58], [96, -16], [58, 2], [58, 22], [84, 38], [84, 66], [-84, 66], [-84, 38], [-58, 22], [-58, 2], [-82, -22]] },
  { id: 'virvel', navn: 'Virvelen', om: 'Alt som er i fart, blir dratt med rundt.', ut: polar(() => 98), virvel: 1 },
  { id: 'flipper', navn: 'Flipperen', om: 'Naglene langs kanten redder deg, hvis du treffer dem.', ut: polar(() => 98), nagle: naglar(8, 84, 5.5) },
  { id: 'sil', navn: 'Sila', om: 'Tre hull å falle i.', ut: polar(() => 99), hull: naglar(3, 46, 15, -TAU / 4) },
  { id: 'stjerne', navn: 'Stjerna', om: 'Spissene ryker først.', ut: polar(a => 80 + 19 * Math.cos((a + TAU / 4) * 5)) },
];
/* En vri per runde, fra runde 2. Den som ligger sist, blir kjempen, og den som leder, får dusør på hodet */
const VRIER = [
  { id: 'gull', navn: 'Gullrush', om: 'Plata er full av gull.' },
  { id: 'lyn', navn: 'Lynrunde', om: 'Bare åtte sekunder på hvert støt.' },
  { id: 'vind', navn: 'Vind', om: 'Alt som er i fart, blåser samme vei som pilene.' },
  { id: 'dusor', navn: 'Dusør', om: '+5 til den som dytter ut lederen.' },
  { id: 'kjempe', navn: 'Kjempen', om: 'Den som ligger sist, er blitt kjempestor.' },
  { id: 'storhammer', navn: 'Storhammer', om: 'Hammeren når mye lenger.', hr: 58 },
];
const vri = id => VRIER.find(v => v.id === id);
const plate = id => PLATER.find(p => p.id === id) || PLATER[0];
const iPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if (b > y !== e > y && x < (d - a) * (y - b) / (e - b) + a) c = !c } return c };
for (const p of PLATER) p.inn = Math.min(...p.ut.map(([a, b], i) => { const [d, e] = p.ut[(i + 1) % p.ut.length], q = d - a, w = e - b, t = Math.max(0, Math.min(1, -(a * q + b * w) / (q * q + w * w))); return Math.hypot(a + t * q, b + t * w) })); // innenfor denne radien er det alltid plate
/* s = hvor mye av plata som er igjen */
const paa = (p, s, x, y) => (Math.hypot(x, y) < p.inn * s || iPoly(p.ut, x / s, y / s)) && !(p.hull || []).some(h => Math.hypot(x - h.x, y - h.y) < h.r);
const krymp = i => KRYMP[Math.min(i, KRYMP.length - 1)];
const naglene = (p, s) => (p.nagle || []).map(n => ({ x: n.x * s, y: n.y * s, r: n.r }));
const grunnR = n => n <= 4 ? 9.4 : n <= 6 ? 9 : n <= 9 ? 8.2 : n <= 14 ? 7 : 5.8;
const zoom = s => Math.min(1.45, Math.max(1, 1 / (s + .1))); // bildet går nærmere når plata krymper
const storR = (n, malm) => Math.round(grunnR(n) * (1 + .07 * Math.min(6, malm)) * 100) / 100;

/* Finner n plasser med god avstand til hverandre, kanten, hull, nagler og det som alt ligger der */
function plasser(p, s, n, r, opptatt = []) {
  const ut = [], N = naglene(p, s), ok = (x, y) => { for (let a = 0; a < 8; a++) if (!paa(p, s, x + r * 1.5 * Math.cos(a * TAU / 8), y + r * 1.5 * Math.sin(a * TAU / 8))) return false; return N.every(b => Math.hypot(b.x - x, b.y - y) > b.r + r + 2) };
  for (let i = 0; i < n; i++) {
    let b = null, bd = -1;
    for (let k = 0; k < 60 || !b && k < 600; k++) { const x = (Math.random() * 2 - 1) * 98 * s, y = (Math.random() * 2 - 1) * 98 * s; if (!ok(x, y)) continue; const d = Math.min(999, ...[...ut, ...opptatt].map(q => Math.hypot(q[0] - x, q[1] - y))); if (d > bd) { bd = d; b = [x, y] } }
    if (b && (bd > r * 2.1 || !opptatt.length)) ut.push(b.map(v => Math.round(v * 10) / 10));
  }
  return ut;
}

/* Hammerens styrke følger lista: lederen har 1, den som ligger sist, har 5. sum = egen poengsum, alle = alles. Står flere likt, deler de plassen */
const styrke = (sum, alle) => alle.length < 2 ? 3 : 1 + Math.round(4 * (alle.filter(x => x > sum).length + (alle.filter(x => x === sum).length - 1) / 2) / (alle.length - 1));
const merker = n => `<span class="kr" role="img" aria-label="Styrke ${n} av 5">${[1, 2, 3, 4, 5].map(i => `<i${i <= n ? ' class="p"' : ''}></i>`).join('')}</span>`;
/* Farten hammeren gir en smed: d = avstand fra slaget, m = tyngden, n = styrken 1-5 */
const slagFart = (d, r, hr, m, n = 3) => KRAFT[n - 1] * Math.max(.35, 1 - Math.max(0, d - r) / hr) / Math.max(.8, m);
/* Hvor hver smed i ringen dyttes hvis hammeren slår i x, y: [[fra x, fra y, til x, til y], …]. Bare til å vise mens man sikter */
const slagPiler = (p, L, x, y, hr, n) => L.flatMap(q => { let dx = q.x - x, dy = q.y - y, d = Math.hypot(dx, dy); if (d > hr + q.r) return []; const v = slagFart(d, q.r, hr, (q.r / 9) ** 2, n); if (d < 1) { dx = q.x || 1; dy = q.y; d = Math.hypot(dx, dy) } const l = q.r + 11 + v * v / 2 / (p.mu || MU); dx /= d; dy /= d; return [[q.x + dx * q.r, q.y + dy * q.r, q.x + dx * l, q.y + dy * l]] });
/* Et støt. pk: [{id,x,y,r,sikt}], sikt = {m:'dytt',a,l} | {m:'fast'} | null. slag: [{id,x,y}].
   src følger dyttet: treffer A B og B dytter C ut, er det A som får æren. */
function stoet(p, s, pk, malm, slag = [], v = {}) { // v: vind = retning, hr = hvor langt hammeren når
  const K = pk.map(q => { const f = q.sikt?.m === 'fast', d = q.sikt?.m === 'dytt', v = d ? Math.sqrt(2 * MU * q.sikt.l) : 0; return { id: q.id, x: q.x, y: q.y, r: q.r, m: (q.r / 9) ** 2 * (f ? 3 : 1) * (q.barn ? 1.1 : 1), fast: f, vx: d ? v * Math.cos(q.sikt.a) : 0, vy: d ? v * Math.sin(q.sikt.a) : 0, src: q.id, ute: false } });
  const M = malm.map((m, i) => ({ x: m[0], y: m[1], i, tatt: false })), N = naglene(p, s), mu = p.mu || MU, blas = v.vind, S = { K, M, t: 0, ferdig: false, step };
  const hr = v.hr || HR; let igjen = [...slag];
  /* Hammeren treffer mens alle glir (HT sekunder ut i støtet), så det er lov å komme seg unna. Sterkest i midten, svakt ute ved ringen */
  const slaa = h => { const treff = []; for (const q of K) { if (q.ute) continue; let dx = q.x - h.x, dy = q.y - h.y, d = Math.hypot(dx, dy); if (d > hr + q.r) continue; if (d < 1) { dx = q.x || 1; dy = q.y; d = Math.hypot(dx, dy) } const v = slagFart(Math.hypot(q.x - h.x, q.y - h.y), q.r, hr, q.m, h.n); if (v > Math.hypot(q.vx, q.vy) * .5) q.src = h.id; q.vx += dx / d * v; q.vy += dy / d * v; treff.push(q.id) } return { e: 'hammer', id: h.id, x: h.x, y: h.y, treff } };
  function step(dt) {
    const E = []; S.t += dt; let fart = false; if (igjen.length && S.t >= HT) { E.push(...igjen.map(slaa)); igjen = []; fart = true }
    for (const q of K) {
      if (q.ute) continue; let v = Math.hypot(q.vx, q.vy); if (!v) continue;
      if (p.magnet) { const d = Math.hypot(q.x, q.y); if (d > 14) { const g = 34 * dt; q.vx -= q.x / d * g; q.vy -= q.y / d * g; v = Math.hypot(q.vx, q.vy) } }
      if (p.virvel) { const d = Math.hypot(q.x, q.y); if (d > 5) { const g = 42 * dt; q.vx -= q.y / d * g; q.vy += q.x / d * g; v = Math.hypot(q.vx, q.vy) } }
      if (blas != null) { q.vx += Math.cos(blas) * 26 * dt; q.vy += Math.sin(blas) * 26 * dt; v = Math.hypot(q.vx, q.vy) }
      const n = Math.max(0, v - mu * (q.fast ? 2.5 : 1) * dt); q.vx *= n / v; q.vy *= n / v; q.x += q.vx * dt; q.y += q.vy * dt; if (n) fart = true;
    }
    for (let i = 0; i < K.length; i++) { const a = K[i]; if (a.ute) continue;
      for (const b of N) { const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 1, o = a.r + b.r - d; if (o <= 0) continue; const nx = dx / d, ny = dy / d, v = a.vx * nx + a.vy * ny; a.x += nx * o; a.y += ny * o; if (v < 0) { a.vx -= 1.7 * v * nx; a.vy -= 1.7 * v * ny; if (v < -6) E.push({ e: 'smell', x: b.x + nx * b.r, y: b.y + ny * b.r, v: -v }) } }
      for (let j = i + 1; j < K.length; j++) { const b = K[j]; if (b.ute) continue; const dx = b.x - a.x, dy = b.y - a.y, R = a.r + b.r; if (Math.abs(dx) > R || Math.abs(dy) > R) continue; const d = Math.hypot(dx, dy) || .01, o = R - d; if (o <= 0) continue;
        const nx = dx / d, ny = dy / d, ma = 1 / a.m, mb = 1 / b.m, sum = ma + mb; a.x -= nx * o * ma / sum; a.y -= ny * o * ma / sum; b.x += nx * o * mb / sum; b.y += ny * o * mb / sum;
        const va = a.vx * nx + a.vy * ny, vb = b.vx * nx + b.vy * ny, rel = va - vb; if (rel <= 0) continue; const J = 1.55 * rel / sum; a.vx -= J * ma * nx; a.vy -= J * ma * ny; b.vx += J * mb * nx; b.vy += J * mb * ny; fart = true;
        if (rel > 4) { const sa = a.src, sb = b.src; if (va > -vb) b.src = sa; else a.src = sb } if (rel > 6) E.push({ e: 'smell', x: a.x + nx * a.r, y: a.y + ny * a.r, v: rel }) } }
    for (const q of K) { if (q.ute) continue; for (const m of M) if (!m.tatt && Math.hypot(m.x - q.x, m.y - q.y) < q.r + 4) { m.tatt = true; E.push({ e: 'malm', id: q.id, x: m.x, y: m.y }) } if (!paa(p, s, q.x, q.y)) { q.ute = true; q.t = S.t; E.push({ e: 'ut', id: q.id, av: q.src === q.id ? null : q.src, x: q.x, y: q.y }) } }
    S.ferdig = !fart && !igjen.length || S.t > 9; return E;
  }
  return S;
}

/* Veien et støt tar når det ikke treffer noen. Bare der den ikke er rett: nagler, virvel, magnet og vind. Ellers null, og pila er en strek */
function spor(p, sh, q, s, v = {}) {
  if (s?.m !== 'dytt' || !(p.virvel || p.magnet || v.vind != null || naglene(p, krymp(sh)).length)) return null;
  const S = stoet(p, krymp(sh), [{ id: 0, x: q.x, y: q.y, r: q.r, sikt: s }], [], [], v), k = S.K[0], L = [[q.x, q.y]]; for (let i = 1; i < 1500 && !S.ferdig && !k.ute; i++) { S.step(1 / 120); if (i % 3 === 0) L.push([k.x, k.y]) } L.push([k.x, k.y]); return L;
}
/* Hjelp til barn: et støt som ville sklidd utfor av seg selv, kortes ned til det stopper på trygg plate. Prøves i selve fysikken, så nagler, virvel og vind er med. sh = støtet i runden, v = vind og hammer */
function trygt(p, sh, q, s, v) {
  if (s?.m !== 'dytt') return s; const na = krymp(sh), ne = krymp(sh + 1);
  for (let l = s.l; l > 6; l -= 4) { const S = stoet(p, na, [{ id: 0, x: q.x, y: q.y, r: q.r || 10, barn: true, sikt: { ...s, l } }], [], [], v), k = S.K[0]; for (let i = 0; i < 1500 && !S.ferdig && !k.ute; i++) S.step(1 / 120); if (!k.ute && paa(p, ne, k.x, k.y)) return { ...s, l } }
  return { ...s, l: 6 };
}

/* Datasmed: prøver en del støt i hodet og velger det beste. skarp 0-1 */
function tenk(p, s, neste, pk, malm, meg, skarp, vr) {
  const jeg = pk.find(q => q.id === meg); if (!skarp) { const f = pk.filter(q => q !== jeg), o = f[Math.random() * f.length | 0] || { x: 0, y: 0 }, inn = Math.hypot(jeg.x, jeg.y) > 65 * s && Math.random() < .4 ? { x: 0, y: 0 } : o; return { m: 'dytt', a: Math.atan2(inn.y - jeg.y, inn.x - jeg.x) + (Math.random() - .5) * .9, l: Math.max(14, Math.min(MAKS, Math.hypot(inn.x - jeg.x, inn.y - jeg.y) * (.7 + Math.random() * .6))) } }
  let best = null, bv = -1e9; const kand = [{ m: 'fast' }], enn = skarp > .6 ? 18 : 9;
  for (let i = 0; i < enn; i++) { const o = pk[Math.random() * pk.length | 0], mal = i % 4 === 3 && malm.length ? malm[Math.random() * malm.length | 0] : o === jeg ? [0, 0] : [o.x, o.y]; const a = Math.atan2(mal[1] - jeg.y, mal[0] - jeg.x) + (Math.random() - .5) * .3; kand.push({ m: 'dytt', a, l: 20 + Math.random() * (MAKS - 20) }) }
  for (const c of kand) {
    const S = stoet(p, s, pk.map(q => ({ ...q, sikt: q === jeg ? c : null })), malm, [], vr); let v = (Math.random() - .5) * (skarp > .6 ? 2 : 6);
    while (!S.ferdig) for (const e of S.step(1 / 50)) { if (e.e === 'ut') v += e.id === meg ? -9 : e.av === meg ? 4 : 1; if (e.e === 'malm' && e.id === meg) v += 1.2 }
    const m = S.K.find(q => q.id === meg); if (!m.ute) { if (!paa(p, neste, m.x, m.y)) v -= 7; v -= Math.hypot(m.x, m.y) / 60 } for (const q of S.K) if (q.id !== meg && !q.ute && !paa(p, neste, q.x, q.y)) v += 1.3; if (c.m === 'fast') v -= .6;
    if (v > bv) { bv = v; best = c }
  }
  if (best.m === 'dytt') { best.a += (Math.random() - .5) * (1 - skarp) * .5; best.l = Math.max(8, Math.min(MAKS, best.l * (1 + (Math.random() - .5) * (1 - skarp) * .5))) }
  return best;
}
function tenkSlag(pk, meg) { const f = pk.filter(q => q.id !== meg), q = f[Math.random() * f.length | 0]; if (!q) return null; const d = Math.hypot(q.x, q.y) || 1; return { m: 'slag', x: q.x - q.x / d * (q.r + 5), y: q.y - q.y / d * (q.r + 5) } }

/* Siktet pakkes i ett tall 0-100, det databasereglene slipper gjennom fra før. klar = spilleren har trykket Klar */
const pakk = (s, klar) => { const m = s.m === 'fast' ? 1 : s.m === 'slag' ? 2 : 0, A = m === 2 ? Math.round((s.x + 100) * 5) : m ? 0 : Math.round(((s.a % TAU + TAU) % TAU) / TAU * 1023), B = m === 2 ? Math.round((s.y + 100) * 5) : m ? 0 : Math.round(s.l * 5); return ((m * 2 + (klar ? 1 : 0)) * 1048576 + Math.max(0, Math.min(1023, A)) * 1024 + Math.max(0, Math.min(1023, B))) / 6291456 * 100 };
const pakkUt = v => { const n = Math.round(v / 100 * 6291456), h = Math.floor(n / 1048576), m = h >> 1, A = Math.floor(n / 1024) % 1024, B = n % 1024; if (!(n >= 0) || m > 2) return null; return { klar: !!(h & 1), ...(m === 1 ? { m: 'fast' } : m === 2 ? { m: 'slag', x: A / 5 - 100, y: B / 5 - 100 } : { m: 'dytt', a: A / 1023 * TAU, l: Math.min(MAKS, B / 5) }) } };

/* ---- Tegning ---- */
const sti = (c, P, s = 1) => { P.forEach(([x, y], i) => i ? c.lineTo(x * s, y * s) : c.moveTo(x * s, y * s)); c.closePath() };
const hullsti = (c, p) => { for (const h of p.hull || []) { c.moveTo(h.x + h.r, h.y); c.arc(h.x, h.y, h.r, 0, TAU, true) } };
const lager = new Map();
/* Plata tegnes én gang per størrelse og gjenbrukes, så en Chromecast også klarer det. c er alt skalert til plateenheter, px = piksler per enhet */
function tegnPlate(c, p, s, neste, px) {
  const k = [p.id, s, neste, Math.round(px * 10)].join(); let b = lager.get(k);
  if (!b) {
    b = document.createElement('canvas'); b.width = b.height = Math.ceil(224 * px); const g = b.getContext('2d'); g.scale(px, px); g.translate(112, 108);
    g.save(); g.translate(0, 6); g.beginPath(); sti(g, p.ut, s); hullsti(g, p); g.fillStyle = '#17181a'; g.fill('evenodd'); g.lineWidth = 1.2; g.strokeStyle = '#ff8a1f'; g.stroke(); g.restore();
    const gr = g.createLinearGradient(-60, -100, 60, 100); if (p.olje) { gr.addColorStop(0, '#3f4a55'); gr.addColorStop(.5, '#262d36'); gr.addColorStop(1, '#39444f') } else { gr.addColorStop(0, '#5d6166'); gr.addColorStop(1, '#3c3f43') }
    g.beginPath(); sti(g, p.ut, s); hullsti(g, p); g.fillStyle = gr; g.fill('evenodd');
    if (neste && neste < s) { g.save(); g.beginPath(); sti(g, p.ut, s); hullsti(g, p); g.clip('evenodd'); g.beginPath(); g.rect(-120, -120, 240, 240); sti(g, p.ut, neste); g.clip('evenodd'); g.fillStyle = '#1b1b1b'; g.fillRect(-120, -120, 240, 240); g.fillStyle = '#c98800'; for (let i = -385; i < 240; i += 11) { g.beginPath(); g.moveTo(i, -120); g.lineTo(i + 5.5, -120); g.lineTo(i + 245.5, 120); g.lineTo(i + 240, 120); g.fill() } g.restore() }
    g.beginPath(); sti(g, p.ut, s); hullsti(g, p); g.lineWidth = 1.1; g.strokeStyle = '#a9adb2'; g.stroke();
    for (const n of naglene(p, s)) { g.beginPath(); g.arc(n.x, n.y + 1.6, n.r, 0, TAU); g.fillStyle = '#141414'; g.fill(); const q = g.createRadialGradient(n.x - n.r * .35, n.y - n.r * .4, 0, n.x, n.y, n.r); q.addColorStop(0, '#f4f4f0'); q.addColorStop(1, '#8d9196'); g.beginPath(); g.arc(n.x, n.y, n.r, 0, TAU); g.fillStyle = q; g.fill();
      if (p.magnet) { g.lineWidth = n.r * .42; g.strokeStyle = '#c62f2f'; g.beginPath(); g.arc(n.x, n.y - 1, n.r * .5, Math.PI, 0); g.stroke(); g.beginPath(); g.moveTo(n.x - n.r * .5, n.y - 1); g.lineTo(n.x - n.r * .5, n.y + n.r * .3); g.moveTo(n.x + n.r * .5, n.y - 1); g.lineTo(n.x + n.r * .5, n.y + n.r * .3); g.stroke(); g.strokeStyle = '#1a1a1a'; g.beginPath(); g.moveTo(n.x - n.r * .5, n.y + n.r * .3); g.lineTo(n.x - n.r * .5, n.y + n.r * .6); g.moveTo(n.x + n.r * .5, n.y + n.r * .3); g.lineTo(n.x + n.r * .5, n.y + n.r * .6); g.stroke() } }
    if (p.virvel) { g.lineCap = 'round'; g.lineWidth = 2.6; g.strokeStyle = '#ffffff30'; for (let i = 0; i < 3; i++) { const a = i * TAU / 3, r = 46 * s; g.beginPath(); g.arc(0, 0, r, a, a + 1.5); const e = a + 1.5, x = Math.cos(e) * r, y = Math.sin(e) * r; g.moveTo(x + Math.cos(e - 2.3) * -9, y + Math.sin(e - 2.3) * -9); g.lineTo(x, y); g.lineTo(x + Math.cos(e - .85) * 9, y + Math.sin(e - .85) * 9 - 0); g.stroke() } }
    if (lager.size > 24) lager.delete(lager.keys().next().value); lager.set(k, b);
  }
  c.drawImage(b, -112, -108, 224, 224);
}
/* En smed: rund kropp i spillerens farge med sveisebriller som ser dit den skal */
function tegnSmed(c, x, y, r, farge, o = {}) {
  c.save(); c.translate(x, y); if (o.z != null) c.scale(o.z, o.z); if (o.alfa != null) c.globalAlpha = o.alfa;
  if (o.fast) { c.beginPath(); for (let i = 0; i < 4; i++) { const a = TAU / 8 + i * TAU / 4; c.moveTo(Math.cos(a) * r * .8, Math.sin(a) * r * .8); c.lineTo(Math.cos(a) * r * 1.45, Math.sin(a) * r * 1.45) } c.lineWidth = r * .34; c.lineCap = 'round'; c.strokeStyle = '#111'; c.stroke(); c.lineWidth = r * .16; c.strokeStyle = '#d5d7da'; c.stroke() }
  c.beginPath(); c.arc(0, r * .16, r, 0, TAU); c.fillStyle = '#0009'; c.fill();
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = farge; c.fill(); c.lineWidth = r * (o.meg ? .2 : .11); c.strokeStyle = '#fff'; c.stroke();
  const a = o.ser ?? Math.PI / 2, ox = Math.cos(a) * r * .2, oy = Math.sin(a) * r * .16 - r * .08, er = r * .34;
  c.fillStyle = '#151515'; c.beginPath(); c.rect(-r * .93, oy - r * .15, r * 1.86, r * .3); c.fill();
  for (const sx of [-1, 1]) { c.beginPath(); c.arc(ox + sx * er * 1.08, oy, er, 0, TAU); c.fillStyle = '#151515'; c.fill(); c.beginPath(); c.arc(ox + sx * er * 1.08, oy, er * .72, 0, TAU); c.fillStyle = '#fff'; c.fill(); if (!o.ute) { c.beginPath(); c.arc(ox + sx * er * 1.08 + Math.cos(a) * er * .3, oy + Math.sin(a) * er * .3, er * .36, 0, TAU); c.fillStyle = '#111'; c.fill() } else { c.strokeStyle = '#111'; c.lineWidth = er * .24; const q = er * .34, cx = ox + sx * er * 1.08; c.beginPath(); c.moveTo(cx - q, oy - q); c.lineTo(cx + q, oy + q); c.moveTo(cx + q, oy - q); c.lineTo(cx - q, oy + q); c.stroke() } }
  c.restore();
}
function tegnMalm(c, x, y, z = 1) { c.save(); c.translate(x, y); c.scale(z, z); c.beginPath(); [[-4, 1], [-2.4, -3.2], [1.6, -3.8], [4.2, -.6], [2.8, 3.2], [-2, 3.6]].forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fillStyle = '#FFC02E'; c.fill(); c.lineWidth = 1; c.strokeStyle = '#111'; c.stroke(); c.beginPath(); c.moveTo(-1.8, -1.8); c.lineTo(.8, -2.3); c.strokeStyle = '#fff'; c.lineWidth = .9; c.stroke(); c.restore() }
/* Pil fra smeden til der den stopper hvis den ikke treffer noe */
function tegnPil(c, x, y, r, a, l, farge, o = {}) { // o.vei = punktene pila skal følge, ellers rett fram
  if (l < 3) return; const w = o.w || 3, V = o.vei, E = V ? V[V.length - 1] : [x + Math.cos(a) * l, y + Math.sin(a) * l]; let P = V ? V.filter(q => Math.hypot(q[0] - x, q[1] - y) >= r) : [];
  if (P.length < 2) { const e = Math.max(r + 3, V ? 0 : l); P = [[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a) * e, y + Math.sin(a) * e]] }
  const [ex, ey] = P[P.length - 1]; let f = P[0]; for (let i = P.length - 2; i >= 0; i--) if (Math.hypot(ex - P[i][0], ey - P[i][1]) > 4) { f = P[i]; break } const b = Math.atan2(ey - f[1], ex - f[0]), ux = Math.cos(b), uy = Math.sin(b), h = w * 1.9;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [st, br] of [['#111', w + 1.8], [farge, w]]) { c.strokeStyle = st; c.lineWidth = br; c.beginPath(); P.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.moveTo(ex - (ux + uy) * h, ey - (uy - ux) * h); c.lineTo(ex, ey); c.lineTo(ex - (ux - uy) * h, ey - (uy + ux) * h); c.stroke() }
  if (o.spok) { c.setLineDash([2.5, 2.5]); c.lineWidth = 1; c.strokeStyle = '#fff'; c.beginPath(); c.arc(E[0], E[1], r, 0, TAU); c.stroke() } c.restore();
}
function tegnVind(c, a, s = 1) { c.save(); c.rotate(a); c.lineCap = c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = '#8fd0ff66'; for (const [x, y] of [[-48, -26], [6, -40], [30, 6], [-24, 18], [14, 44], [-60, 46]]) { c.beginPath(); c.moveTo(x * s - 10, y * s); c.lineTo(x * s + 10, y * s); c.moveTo(x * s + 4, y * s - 6); c.lineTo(x * s + 10, y * s); c.lineTo(x * s + 4, y * s + 6); c.stroke() } c.restore() }
function tegnKrone(c, x, y, r) { c.save(); c.translate(x, y - r * 1.12); c.scale(r / 10, r / 10); c.beginPath(); [[-7, 1], [-8, -8], [-3.6, -4], [0, -10], [3.6, -4], [8, -8], [7, 1]].forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fillStyle = '#FFC02E'; c.fill(); c.lineWidth = 1.5; c.lineJoin = 'round'; c.strokeStyle = '#111'; c.stroke(); c.restore() }
function tegnHammer(c, x, y, z = 1, farge = '#F9A800', lft = 0, hr = HR) { // lft 1 = løftet, 0 = i plata
  c.save(); c.translate(x, y); c.globalAlpha = .9; c.beginPath(); c.arc(0, 0, hr, 0, TAU); c.fillStyle = farge + '22'; c.fill(); c.setLineDash([4, 3]); c.lineWidth = 1.1; c.strokeStyle = farge; c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
  c.scale(z, z); c.translate(0, -lft * 26); c.rotate(-lft * .5); c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.fillStyle = farge; c.beginPath(); c.rect(-8, -13, 16, 13); c.fill(); c.stroke(); c.fillStyle = '#6b4a2a'; c.beginPath(); c.rect(8, -9, 19, 5); c.fill(); c.stroke(); c.restore();
}
/* Å sikte med fingeren. Pila starter alltid i smeden, og fingeren kan dra hvor som helst på plata. Første drag strekker pila lenger enn fingeren går.
   Neste drag tar tak i pila der den er, med roligere bevegelse, så den kan rettes på. Starter draget på smeden selv, begynner pila på nytt.
   mu = hvor mye lenger et støt rekker på plata. glatt() gir pila som skal tegnes: den glir mykt etter fingeren */
function Trekk() {
  const FORST = 1.9, RETT = 1.2, ro = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion:reduce)').matches; let V = [0, 0], p = [0, 0], fra = p, i = false, ny = true, M = 1, H = [], W = null, sist = 0;
  const ut = () => ({ m: 'dytt', a: Math.atan2(V[1], V[0]), l: Math.max(4, Math.min(MAKS, Math.hypot(V[0], V[1]) / M)) });
  return {
    ned([x, y], q, sikt, mu = 1) { M = mu; const l = sikt?.m === 'dytt' ? sikt.l * M : 0; ny = !l || l > q.r * 2.6 && Math.hypot(x - q.x, y - q.y) < q.r * 1.3; V = ny ? [0, 0] : [Math.cos(sikt.a) * l, Math.sin(sikt.a) * l]; p = fra = [x, y]; i = false; H = [] },
    flytt([x, y], t = performance.now()) {
      if (!i && Math.hypot(x - fra[0], y - fra[1]) < (ny ? 3 : 1.5)) return null; i = true; const k = ny ? FORST : RETT; V = [V[0] + (x - p[0]) * k, V[1] + (y - p[1]) * k]; p = [x, y];
      const l = Math.hypot(V[0], V[1]), m = MAKS * M; if (l > m) V = [V[0] * m / l, V[1] * m / l]; H.push([t, V]); if (H.length > 40) H.shift(); return ut();
    },
    /* Fingeren vrir seg litt idet den løftes. Et lite hopp de siste 60 ms teller derfor ikke */
    opp(t = performance.now()) { if (!i) return null; const g = H.filter(h => t - h[0] >= 60).pop(), s = g && H.filter(h => t - h[0] < 60); if (g && s.length && Math.hypot(V[0] - g[1][0], V[1] - g[1][1]) < 6) V = g[1]; return ut() },
    glatt(sikt, t) {
      if (sikt?.m !== 'dytt') { W = null; return sikt } const X = Math.cos(sikt.a) * sikt.l, Y = Math.sin(sikt.a) * sikt.l; if (!W) { W = [0, 0]; sist = t - 16 } const k = ro() ? 1 : 1 - Math.exp(-Math.max(0, Math.min(100, t - sist)) / 45); sist = t; W = [W[0] + (X - W[0]) * k, W[1] + (Y - W[1]) * k];
      if (Math.hypot(X - W[0], Y - W[1]) < .3) { W = [X, Y]; return sikt } return { m: 'dytt', a: Math.atan2(W[1], W[0]), l: Math.hypot(W[0], W[1]), glir: true };
    }
  };
}
return { PLATER, plate, paa, krymp, KRYMP, plasser, stoet, trygt, spor, tenk, tenkSlag, pakk, pakkUt, tegnPlate, tegnSmed, tegnMalm, tegnPil, tegnHammer, tegnVind, tegnKrone, VRIER, vri, zoom, storR, grunnR, naglene, MU, MAKS, HR, HT, slagPiler, styrke, merker, Trekk, TAU };
})();
if (typeof module !== 'undefined') module.exports = Rumble;
