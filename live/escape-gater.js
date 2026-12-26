/* ForgeEscape: gåtene som kan stå i hvilket som helst rom. Samme form som i escape.js, og lastes før den.
   Regelen for alle: ingen skal kunne løses med flaks. Enten må svaret sendes inn med en spak, og et galt svar låser gåten en stund, eller så er det altfor mange stillinger til å treffe på måfå.
   tools/test/escape-flaks.js lar en robot prøve seg på alle gåtene. */
'use strict';
const ESCMER = (G, { mel, tal, en, stokk, prov, HOLD, TEGN, KRY, rnd }) => {
  const SPERR = 6, sperret = (s, dt) => s.sperr > 0 && (s.sperr = Math.max(0, s.sperr - dt)) > 0, laas = s => s.sperr > 0 ? Math.ceil(s.sperr) : 0;
  const bom = (s, hen, sek = 10) => { s.sperr = SPERR; hen.push({ e: 'feil' }, { e: 'straff', s: sek }) }, vunnet = (s, hen) => { s.ferdig = 1; hen.push({ e: 'ferdig' }) };
  const smaa = id => TEGN[id][0].toLowerCase(), perm = l => l.length < 2 ? [l] : l.flatMap((x, i) => perm([...l.slice(0, i), ...l.slice(i + 1)]).map(p => [x, ...p]));
  /* Velger spor { f: om et svar passer, t: teksten } til bare ett svar er igjen, og tar bort dem som er til overs */
  const finn = (alle, kand, forst = []) => {
    let L = [...forst], igjen = alle.filter(a => L.every(r => r.f(a))); for (const r of stokk(kand)) { if (igjen.length === 1) break; const e = igjen.filter(r.f); if (e.length < igjen.length * .85) { L.push(r); igjen = e } }
    if (igjen.length !== 1) return null; for (const r of [...L]) { const u = L.filter(x => x !== r); if (alle.filter(a => u.every(q => q.f(a))).length === 1) L = u } return L;
  };

  /* Kablene: hver kabel skal i sin kontakt, og sporene sier hvordan de henger sammen */
  G.kabler = {
    navn: 'Sikringsskapet', oppdrag: () => 'Sett hver kabel i riktig kontakt, og slå på bryteren når dere er enige.', kort: s => `${s.a.filter(a => a >= 0).length} av ${s.k.length} kabler er koblet`,
    lag({ n, niva }) {
      const k = mel(5, 6, n + 1 + (niva > 1 ? 1 : 0)), K = stokk(Object.keys(KRY)).slice(0, k), S = stokk(Object.keys(TEGN)).slice(0, k), P = perm(K.map((_, i) => i)), F = i => KRY[K[i]][0];
      return prov(300, () => {
        const f = en(P), kand = [], er = a => ({ f: p => p[a] === f[a], t: `Den ${KRY[K[a]][1]} kabelen skal i kontakten med ${smaa(S[f[a]])}.` });
        for (let a = 0; a < k; a++) { for (let b = 0; b < k; b++) if (b !== f[a]) kand.push({ f: p => p[a] !== b, t: `Den ${KRY[K[a]][1]} kabelen skal ikke i kontakten med ${smaa(S[b])}.` }); if (f[a] === 0 || f[a] === k - 1) kand.push({ f: p => p[a] === 0 || p[a] === k - 1, t: `Den ${KRY[K[a]][1]} kabelen skal ytterst på en av sidene.` }); for (let b = 0; b < k; b++) if (a !== b) { if (f[a] < f[b]) kand.push({ f: p => p[a] < p[b], t: `Den ${KRY[K[a]][1]} kabelen skal lenger til venstre enn den ${KRY[K[b]][1]}.` }); if (a < b && Math.abs(f[a] - f[b]) === 1) kand.push({ f: p => Math.abs(p[a] - p[b]) === 1, t: `Den ${KRY[K[a]][1]} og den ${KRY[K[b]][1]} kabelen skal i to kontakter ved siden av hverandre.` }) } }
        const L = finn(P, kand, niva < 2 ? [er(tal(0, k - 1))] : []); if (!L || L.length < 3 || L.length > mel(6, 8, n + 2)) return null; return { niva, k: K, sy: S, f, a: f.map(() => -1), led: stokk(L).map(r => r.t) };
      });
    },
    hender: s => s.k.length + 1, spor: s => s.led.length, tlf: s => ({ l: laas(s), r: s.r, sy: s.sy, tatt: s.sy.map((_, j) => s.a.indexOf(j)), hd: [...s.k.map((f, i) => ({ f, a: s.a[i] })), { spak: 1, klar: s.a.every(a => a >= 0) ? 1 : 0 }], sp: s.led.map(t => ({ t })) }),
    gjor(s, i, v, hen) {
      if (s.ferdig || s.sperr > 0) return false; if (i < s.k.length) { if (v >= 0 && (!s.sy[v] || s.a.includes(v))) { hen.push({ e: 'opptatt' }); return false } s.a[i] = v < 0 ? -1 : v; hen.push({ e: v < 0 ? 'av' : 'paa', i }); return true }
      if (s.a.some(a => a < 0)) { hen.push({ e: 'opptatt' }); return false } const r = s.a.filter((a, j) => a === s.f[j]).length; if (r === s.k.length) vunnet(s, hen); else { s.r = s.niva < 2 ? r : null; bom(s, hen) } return true;
    },
    tikk: (s, c) => { sperret(s, c.dt) },
    tips: () => 'Les alle sporene høyt. Sett først den kabelen dere er sikre på, og bruk så «ved siden av» og «til venstre for». Slå på når alt passer.',
    hint(s) { const i = s.a.findIndex((a, i) => a !== s.f[i]); return i < 0 ? 'Alle kablene sitter riktig. Slå på bryteren.' : `Den ${KRY[s.k[i]][1]} kabelen skal i kontakten med ${smaa(s.sy[s.f[i]])}.` },
  };

  /* Eliksiren: oppskriften er delt på mobilene som regnestykker */
  const ING = { rod: 'drageblod', bla: 'månevann', gronn: 'froskeslim', gul: 'honning', lilla: 'lavendel' }, storB = t => t[0].toUpperCase() + t.slice(1), SK = n => `${n} ${n === 1 ? 'skje' : 'skjeer'}`;
  G.eliksir = {
    navn: 'Eliksiren', oppdrag: () => 'Finn ut hvor mange skjeer det skal være av hver ting, og rør om.', kort: s => `${SK(s.v.reduce((a, b) => a + b, 0))} til sammen`, MAKS: 7,
    lag({ n, niva }) {
      const k = mel(3, 5, n + (niva ? 1 : 0)), I = stokk(Object.keys(ING)).slice(0, k), N = i => ING[I[i]]; let alle = [[]]; for (let i = 0; i < k; i++) alle = alle.flatMap(a => Array.from({ length: this.MAKS + 1 }, (_, x) => [...a, x]));
      return prov(400, () => {
        const f = I.map(() => tal(1, this.MAKS)), kand = [], sum = f.reduce((a, b) => a + b, 0); if (new Set(f).size < 3) return null; kand.push({ f: a => a.reduce((x, y) => x + y, 0) === sum, t: `Det skal være ${SK(sum)} til sammen.` });
        for (let a = 0; a < k; a++) { kand.push({ f: x => x[a] % 2 === f[a] % 2, t: `Det skal være et ${f[a] % 2 ? 'oddetall' : 'partall'} av skjeer med ${N(a)}.` }); if (f.every((q, j) => j === a || q < f[a])) kand.push({ f: x => x.every((q, j) => j === a || q < x[a]), t: `Det skal være mest ${N(a)}.` }); if (f.every((q, j) => j === a || q > f[a])) kand.push({ f: x => x.every((q, j) => j === a || q > x[a]), t: `Det skal være minst ${N(a)}.` });
          for (let b = 0; b < k; b++) if (a !== b) { if (f[a] === 2 * f[b]) kand.push({ f: x => x[a] === 2 * x[b], t: `Det skal være dobbelt så mye ${N(a)} som ${N(b)}.` }); if (f[a] === 3 * f[b]) kand.push({ f: x => x[a] === 3 * x[b], t: `Det skal være tre ganger så mye ${N(a)} som ${N(b)}.` }); if (a < b && f[a] === f[b]) kand.push({ f: x => x[a] === x[b], t: `Det skal være like mye ${N(a)} som ${N(b)}.` }); if (f[a] > f[b]) kand.push({ f: x => x[a] - x[b] === f[a] - f[b], t: `Det skal være ${SK(f[a] - f[b])} mer ${N(a)} enn ${N(b)}.` }); if (a < b) kand.push({ f: x => x[a] + x[b] === f[a] + f[b], t: `${storB(N(a))} og ${N(b)} skal være ${SK(f[a] + f[b])} til sammen.` }) } }
        const a = tal(0, k - 1), L = finn(alle, kand, niva ? [] : [{ f: x => x[a] === f[a], t: `Det skal være ${SK(f[a])} med ${N(a)}.` }]); if (!L || L.length < Math.min(3, k) || L.length > k + 1) return null; return { niva, k: I, f, v: f.map(() => 0), led: stokk(L).map(r => r.t) };
      });
    },
    hender: s => s.k.length + 1, spor: s => s.led.length, tlf: s => ({ l: laas(s), r: s.r, hd: [...s.k.map((f, i) => ({ f, n: storB(ING[f]), v: s.v[i] })), { spak: 1, klar: s.v.some(v => v) ? 1 : 0 }], sp: s.led.map(t => ({ t })) }), ING,
    gjor(s, i, v, hen) {
      if (s.ferdig || s.sperr > 0) return false; if (i < s.k.length) { const x = mel(0, this.MAKS, s.v[i] + (v > 0 ? 1 : -1)); if (x === s.v[i]) return false; s.v[i] = x; hen.push({ e: 'skru', i }); return true }
      const r = s.v.filter((x, j) => x === s.f[j]).length; if (r === s.k.length) vunnet(s, hen); else { s.r = s.niva ? null : r; bom(s, hen) } return true;
    },
    tikk: (s, c) => { sperret(s, c.dt) },
    tips: () => 'Hvert spor er et lite regnestykke. Begynn med det som har et tall i seg, prøv et tall i de andre, og sjekk at alle sporene stemmer.',
    hint(s) { const i = s.v.findIndex((v, i) => v !== s.f[i]); return i < 0 ? 'Alt er riktig målt opp. Rør om.' : `Det skal være ${SK(s.f[i])} med ${ING[s.k[i]]}.` },
  };

  /* Rørene: 1 = opp, 2 = høyre, 4 = ned, 8 = venstre */
  const FORM = [5, 3, 7], vri = (m, r) => { for (let i = 0; i < r; i++) m = m << 1 & 15 | m >> 3; return m };
  G.ror = {
    navn: 'Rørene', oppdrag: () => 'Vri rørene så vannet renner ut av riktig kran. Mobilene sier hvilke kraner det ikke er.', kort: s => `${this_vaat(s)} rør har vann`,
    lag({ n, niva }) {
      const w = n < 3 ? 5 : 6, h = n < 3 ? 3 : 4;
      return prov(4000, () => {
        const y0 = tal(0, h - 1), vei = [y0 * w], sett = new Set(vei); for (;;) { const c = vei[vei.length - 1], x = c % w, y = c / w | 0; if (x === w - 1 && (rnd() < .6 || vei.length > w + 4)) break; const l = [[1, 0], [0, 1], [0, -1], [-1, 0]].filter(([a, b]) => x + a >= 0 && x + a < w && y + b >= 0 && y + b < h && !sett.has(c + a + b * w)); if (!l.length) return null; const [a, b] = en(l); vei.push(c + a + b * w); sett.add(c + a + b * w) } if (vei.length < w + 2 || vei.length > w + 7) return null;
        const mal = vei[vei.length - 1] / w | 0, D = d => ({ [-w]: 1, 1: 2, [w]: 4, [-1]: 8 })[d], r = Array.from({ length: w * h }, () => rnd() < .3 ? null : { s: en([0, 1, 1, 2]), r: tal(0, 3) }); let boyd = 0;
        vei.forEach((c, i) => { const m = (i ? D(vei[i - 1] - c) : 8) | (i + 1 < vei.length ? D(vei[i + 1] - c) : 2), s = m === 5 || m === 10 ? 0 : 1; boyd += s; const f = [0, 1, 2, 3].find(q => vri(FORM[s], q) === m); r[c] = { s, f, r: tal(0, 3) } }); if (boyd < 4) return null;
        const s = { w, h, y0, mal, r, kr: stokk(Object.keys(TEGN)).slice(0, h), niva }; for (const c of stokk(vei).slice(0, niva ? niva + 2 : 0)) r[c].sk = 1; if (this.renner(s).ut.length) return null; const fas = { ...s, r: r.map(q => q && q.f !== undefined ? { ...q, r: q.f } : null) }; if (String(this.renner(fas).ut) !== String(mal)) return null;
        s.led = stokk(s.kr.map((id, i) => i === mal ? '' : `Vannet skal ikke ut av kranen med ${smaa(id)}.`).filter(Boolean)); s.kort = r.map((q, i) => q ? i : -1).filter(i => i >= 0); return s;
      });
    },
    apen: (s, c) => s.r[c] ? vri(FORM[s.r[c].s], s.r[c].r) : 0,
    renner(s) { const { w, h } = s, v = new Set(), ut = [], ko = []; if (this.apen(s, s.y0 * w) & 8) { ko.push(s.y0 * w); v.add(s.y0 * w) } while (ko.length) { const c = ko.pop(), m = this.apen(s, c), x = c % w, y = c / w | 0; for (const [b, a, z, mot] of [[1, 0, -1, 4], [2, 1, 0, 8], [4, 0, 1, 1], [8, -1, 0, 2]]) { if (!(m & b)) continue; const p = x + a, q = y + z; if (p === w) { ut.push(y); continue } if (p < 0 || q < 0 || q >= h) continue; const d = p + q * w; if (!v.has(d) && this.apen(s, d) & mot) { v.add(d); ko.push(d) } } } return { v, ut } },
    navnet: (s, c) => 'ABCDEF'[c % s.w] + ((c / s.w | 0) + 1), hender: s => s.kort.length, spor: s => s.led.length, tlf: s => ({ hd: s.kort.map(c => ({ n: G.ror.navnet(s, c), s: s.r[c].s, r: s.r[c].r, ...(s.r[c].sk ? { sk: 1 } : {}) })), sp: s.led.map(t => ({ t })) }),
    gjor(s, i, v, hen) { const r = s.r[s.kort[i]]; if (!r || s.ferdig) return false; r.r = (r.r + 1) % 4; hen.push({ e: 'vri', i }); return true },
    tikk(s, c, hen) { const { ut } = this.renner(s), n = String(ut); if (n !== s.n) { s.n = n; s.gal = 0; s.ro = 0 } if (ut.some(u => u !== s.mal)) { const f = s.gal; s.gal += c.dt; if (f < 1.6 && s.gal >= 1.6) hen.push({ e: 'feil' }, { e: 'straff', s: 10 }) } HOLD(s, ut.length === 1 && ut[0] === s.mal, c.dt, 1.5, hen) },
    tips: s => s.niva ? 'Finn først riktig kran, og bygg veien fra pumpa rute for rute. Rør bak plater ser bare den som styrer dem, så spør hvilken form de har.' : 'Finn først riktig kran, og bli enige om en vei dit. Bygg den fra pumpa, ett rør om gangen, og si ruta høyt: B2.',
    hint(s) { const i = s.r.findIndex(r => r && r.f !== undefined && (r.s === 0 ? r.f % 2 !== r.r % 2 : r.f !== r.r)); if (i < 0) return 'Rørene står riktig. Vent til vannet er framme.'; const r = s.r[i], n = r.s === 0 ? 1 : (r.f - r.r + 4) % 4; return `Røret i ${this.navnet(s, i)} skal vris ${n} ${n === 1 ? 'gang' : 'ganger'}.` },
  };
  const this_vaat = s => G.ror.renner(s).v.size;

  /* Maskene: den ene ser den riktige masken, den andre har seks å velge mellom. Delene tegnes likt på mobilen og på TV-en, i 100 x 120 */
  const MDEL = {
    form: ['M50 4C82 4 94 26 92 56 90 90 70 116 50 116S10 90 8 56C6 26 18 4 50 4z', 'M12 10h76l6 44-20 48-24 14-24-14L6 54z', 'M50 6c30 0 46 14 44 40-1 16-8 20-10 34-3 22-16 36-34 36S19 102 16 80C14 66 7 62 6 46 4 20 20 6 50 6z'],
    oye: ['M20 48a11 8 0 1 0 22 0 11 8 0 1 0-22 0zM58 48a11 8 0 1 0 22 0 11 8 0 1 0-22 0z', 'M18 40l26 12-4 6-20-4zM82 40L56 52l4 6 20-4z', 'M20 38h20v18H20zM60 38h20v18H60z', 'M31 34l11 14-11 14-11-14zM69 34l11 14-11 14-11-14z'],
    munn: ['M28 80q22 22 44 0-22 8-44 0z', 'M28 94q22-22 44 0-22-8-44 0z', 'M38 86a12 10 0 1 0 24 0 12 10 0 1 0-24 0z', 'M26 78h48v14l-8-7-8 7-8-7-8 7-8-7-8 7z'],
    pynt: ['M50 12l7 10-7 10-7-10z', 'M36 14h6v18h-6zM47 12h6v22h-6zM58 14h6v18h-6z', 'M50 12a10 10 0 1 0 .01 0z', 'M28 24q22-20 44 0l-4 6q-18-14-36 0z'],
    kinn: ['', 'M14 64l16 6-16 6zM86 64l-16 6 16 6z', 'M22 70a6 6 0 1 0 .01 0zM78 70a6 6 0 1 0 .01 0z'],
  }, MF = ['#d9a441', '#3f9d8f', '#c4553d'], MANT = [3, 4, 4, 4, 3, 3], maske = m => { const [f, o, mu, p, k, c] = String(m).split('').map(Number), m2 = '#1a120c', a = MF[(c + 1) % 3]; return [[MDEL.form[f], MF[c]], [MDEL.kinn[k], a], [MDEL.pynt[p], a], ['M46 54h8l4 18H42z', '#0003'], [MDEL.oye[o], m2], [MDEL.munn[mu], m2]].filter(x => x[0]) };
  G.masker = {
    navn: 'Maskene', oppdrag: () => 'Finn riktig maske til hver nisje. En ser den, og en annen har den.', kort: s => `${s.v.filter(v => v >= 0).length} av ${s.m.length} nisjer er valgt`, maske,
    lag({ n, niva }) {
      const k = mel(4, 6, n), ant = niva ? 6 : 5, m = Array.from({ length: k }, () => MANT.map(a => tal(0, a - 1)).join('')); if (new Set(m).size < k) return this.lag({ n, niva });
      const V = m.map(x => { const L = new Set([x]); while (L.size < ant) { const y = [...x]; for (const i of stokk([0, 1, 2, 3, 4, 5]).slice(0, niva > 1 ? 1 : tal(1, 2))) y[i] = String((+y[i] + tal(1, MANT[i] - 1)) % MANT[i]); L.add(y.join('')) } return stokk([...L]) }); return { niva, m, V, v: m.map(() => -1) };
    },
    hender: s => s.m.length + 1, spor: s => s.m.length, tlf: s => ({ l: laas(s), r: s.r, hd: [...s.V.map((V, i) => ({ V, v: s.v[i] })), { spak: 1, klar: s.v.every(v => v >= 0) ? 1 : 0 }], sp: s.m.map((m, i) => ({ m, nr: i + 1 })) }),
    gjor(s, i, v, hen) { if (s.ferdig || s.sperr > 0) return false; if (i < s.m.length) { if (!s.V[i][v]) return false; s.v[i] = v; hen.push({ e: 'rune', i }); return true } if (s.v.some(v => v < 0)) { hen.push({ e: 'opptatt' }); return false } const r = s.v.filter((v, j) => s.V[j][v] === s.m[j]).length; if (r === s.m.length) vunnet(s, hen); else { s.r = s.niva > 1 ? null : r; bom(s, hen) } return true },
    tikk: (s, c) => { sperret(s, c.dt) },
    tips: () => 'Den som ser masken til en nisje, forklarer den nøye: form, øyne, munn, pynt og farge. Flere av maskene ligner, så spør til dere er sikre.',
    hint(s) { const i = s.v.findIndex((v, i) => v < 0 || s.V[i][v] !== s.m[i]); return i < 0 ? 'Alle maskene er riktige. Åpne nisjene.' : `I nisje ${i + 1} passer maske nummer ${s.V[i].indexOf(s.m[i]) + 1}, talt fra øverst til venstre.` },
  };

  /* Skattekartet: hver har ett steg av veien, og noen kan bare gå én vei */
  const STEDER = { palme: 'palmelunden', hytte: 'hytta', skalle: 'hodeskallen', bronn: 'brønnen', vrak: 'vraket', vulkan: 'vulkanen', fyr: 'fyrtårnet' }, KOMP = ['nord', 'øst', 'sør', 'vest'];
  function skattrunde(s) {
    const st = s.st, ledd = mel(2, 5, s.n - 1);
    prov(800, () => {
      const a = en(st.filter(q => STEDER[q.id])), L = []; let { x, y } = a, forr = -1; for (let i = 0; i < ledd; i++) { const d = en([0, 1, 2, 3].filter(d => d !== forr && d !== (forr + 2) % 4)), rom = [y, s.w - 1 - x, s.h - 1 - y, x][d]; if (rom < 1) return false; const n = tal(1, Math.min(5, rom)); L.push([d, n]); x += [0, n, 0, -n][d]; y += [-n, 0, n, 0][d]; forr = d }
      if (st.some(q => q.x === x && q.y === y) || s.tr.some(q => q.x === x && q.y === y) || Math.abs(x - s.x) + Math.abs(y - s.y) < 2) return false; s.mal = { x, y }; s.fra = a.id; s.L = L; return true;
    });
    const brukt = s.L.map(([d, n]) => `${SKRITT(n)} mot ${KOMP[d]}`), P = s.st.filter(q => q.id === 'krabbe').length; if (s.niva) { const i = s.L.findIndex(l => l[1] === P); if (i >= 0) brukt[i] = `like mange ruter mot ${KOMP[s.L[i][0]]} som det er røde krabber på kartet` } if (s.niva > 1 && s.L.length > 2) { const [d, n] = s.L[s.L.length - 1], j = s.L.findIndex((l, i) => i < s.L.length - 1 && Math.abs(l[1] - n) === 1); if (j >= 0) brukt[s.L.length - 1] = `én rute ${n > s.L[j][1] ? 'mer' : 'mindre'} enn i steg ${j + 2}, denne gangen mot ${KOMP[d]}` }
    s.led = [`Steg 1: Start ved ${STEDER[s.fra]}.`, ...brukt.map((t, i) => `Steg ${i + 2}: Gå ${t}.`)];
  }
  const SKRITT = n => `${n} ${n === 1 ? 'rute' : 'ruter'}`;
  G.skatt = {
    navn: 'Skattekartet', oppdrag: s => `Følg veien steg for steg, og grav der den slutter. ${s.R} skatter ligger gjemt.`, kort: s => `${s.tr.length} av ${s.R} skatter funnet`, STEDER,
    lag({ n, niva }) {
      const w = 11, h = 6, opptatt = new Set(), st = []; for (const id of [...Object.keys(STEDER), 'krabbe', 'krabbe', ...(rnd() < .6 ? ['krabbe'] : []), ...(rnd() < .4 ? ['krabbe'] : [])]) { let c; do c = [tal(0, w - 1), tal(0, h - 1)]; while (opptatt.has(String(c)) || st.some(q => Math.abs(q.x - c[0]) + Math.abs(q.y - c[1]) < 2)); opptatt.add(String(c)); st.push({ id, x: c[0], y: c[1] }) }
      const s = { niva, n, w, h, st, x: 5, y: 3, tr: [], hull: [], R: niva > 1 ? 4 : 3 }; skattrunde(s); return s;
    },
    hender: () => 5, spor: s => s.led.length, tlf: s => ({ l: laas(s), hd: [0, 1, 2, 3].map(d => ({ d })).concat({ spak: 1, klar: 1 }), sp: s.led.map(t => ({ t })) }),
    gjor(s, i, v, hen) {
      if (s.ferdig || s.sperr > 0 || s.vent) return false; if (i < 4) { const x = mel(0, s.w - 1, s.x + [0, 1, 0, -1][i]), y = mel(0, s.h - 1, s.y + [-1, 0, 1, 0][i]); if (x === s.x && y === s.y) return false; s.x = x; s.y = y; hen.push({ e: 'kjor' }); return true }
      if (s.x === s.mal.x && s.y === s.mal.y) { s.tr.push({ x: s.x, y: s.y }); hen.push({ e: 'nokkel' }); if (s.tr.length >= s.R) vunnet(s, hen); else s.vent = 1.6 } else { if (!s.hull.some(q => q.x === s.x && q.y === s.y)) s.hull.push({ x: s.x, y: s.y }); bom(s, hen) } return true;
    },
    tikk(s, c, hen) { sperret(s, c.dt); if (s.vent) { s.vent -= c.dt; if (s.vent <= 0) { s.vent = 0; skattrunde(s); hen.push({ e: 'delvis' }, { e: 'nytt' }) } } },
    tips: () => 'Les stegene i rekkefølge, og flytt spaden etter hvert. Nord er opp på kartet. Grav først når dere har gått alle stegene.',
    hint(s) { return `Skatten ligger i rute ${'ABCDEFGHIJK'[s.mal.x]}${s.mal.y + 1}.` },
  };

  /* Taufloken: følg tauet med øynene fra tingen og opp til tallet */
  G.tau = {
    navn: 'Taufloken', oppdrag: s => `Slipp ned ${s.F.length} av tingene i riktig rekkefølge. Følg tauet opp til tallet.`, kort: s => `${s.pos} av ${s.F.length} er nede`,
    lag({ n, niva }) {
      const k = mel(7, 8, n + 3 + (niva > 1 ? 1 : 0)), sy = stokk(Object.keys(TEGN)).slice(0, k), m = niva > 1 ? 5 : 4, T = i => TEGN[sy[i]][0], t = i => T(i).toLowerCase(); let alle = [[]]; for (let i = 0; i < m; i++) alle = alle.flatMap(a => sy.map((_, j) => j).filter(j => !a.includes(j)).map(j => [...a, j]));
      return prov(200, () => {
        const F = stokk(sy.map((_, i) => i)).slice(0, m), kand = []; for (let a = 0; a < k; a++) { const p = F.indexOf(a); if (p < 0) kand.push({ f: q => !q.includes(a), t: `${T(a)} skal bli hengende.` }); else { if (p) kand.push({ f: q => q[p] === a, t: `${T(a)} skal ned som nummer ${p + 1}.` }); if (p + 1 < m) kand.push({ f: q => q.indexOf(F[p + 1]) === q.indexOf(a) + 1 && q.includes(a), t: `Rett etter ${t(a)} skal ${t(F[p + 1])} ned.` }); if (p + 2 < m) kand.push({ f: q => q.indexOf(F[p + 2]) === q.indexOf(a) + 2 && q.includes(a), t: `Mellom ${t(a)} og ${t(F[p + 2])} skal det én annen ting ned.` }) } }
        const L = finn(alle, kand, [{ f: q => q[0] === F[0], t: `${T(F[0])} skal ned først.` }]); if (!L || L.length < 3 || L.length > mel(6, 8, n + 2)) return null;
        const videre = q => { const nokler = q.map(x => x + rnd() * 4.2), rek = nokler.map((_, i) => i).sort((a, b) => nokler[a] - nokler[b]), ut = []; rek.forEach((i, j) => ut[i] = j); return ut }, niv = [videre(sy.map((_, i) => i))]; niv.push(videre(niv[0])); niv.push(videre(niv[1])); const p = videre(niv[2]); if (p.filter((x, i) => Math.abs(x - i) < 2).length > 3) return null; // hvert tau flytter seg noen plasser om gangen, så øyet kan følge det
        return { niva, sy, F, p, m: sy.map((_, i) => niv.map(q => q[i])), ned: [], pos: 0, led: stokk(L).map(r => r.t) }; // p[i] = plassen tauet fra tall i ender på
      });
    },
    hender: s => s.sy.length, spor: s => s.led.length, tlf: s => ({ l: laas(s), hd: s.sy.map((_, i) => ({ ned: s.ned.includes(i) ? 1 : 0 })), sp: s.led.map(t => ({ t })) }),
    gjor(s, i, v, hen) { if (s.ferdig || s.sperr > 0 || !(i in s.p) || s.ned.includes(i)) return false; if (s.p[i] !== s.F[s.pos]) { s.ned = []; s.pos = 0; bom(s, hen); return true } s.ned.push(i); s.pos++; hen.push({ e: 'slipp', i }); if (s.pos === s.F.length) vunnet(s, hen); return true },
    tikk: (s, c) => { sperret(s, c.dt) },
    tips: () => 'Finn rekkefølgen ut fra sporene først. Så følger dere tauet fra tingen og opp til tallet, helst to som er enige, før noen trekker.',
    hint(s) { const j = s.F[s.pos]; return `Neste er ${smaa(s.sy[j])}. Den henger i tau nummer ${s.p.indexOf(j) + 1}.` },
  };

  /* Kulebrettet: alle vipper samtidig, og hullene ses bare på mobilene. Brettet er 10 x 5 ruter */
  G.kule = {
    navn: 'Kulebrettet', oppdrag: s => `Vipp brettet sammen, og trill kula til lyktene i rekkefølge. Hullene ser dere bare på mobilene.`, kort: s => `${s.tatt} av ${s.maal.length} lykter`, pek: 'styr', B: 10, H: 5, R: .34, HULL: .3,
    lag({ n, niva }) {
      const { B, H } = this; return prov(3000, () => {
        const sti = [tal(0, H - 1) * B + tal(0, 1)], sett = new Set(sti), len = 19 + niva * 2; while (sti.length < len) { const c = sti[sti.length - 1], x = c % B, y = c / B | 0, l = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => x + a >= 0 && x + a < B && y + b >= 0 && y + b < H && !sett.has(c + a + b * B)); if (!l.length) return null; const [a, b] = en(l), d = c + a + b * B; sti.push(d); sett.add(d) }
        const hull = stokk(Array.from({ length: B * H }, (_, i) => i).filter(i => !sett.has(i))).slice(0, 20 + niva * 3), q = c => [c % B + .5, (c / B | 0) + .5], m = mel(2, 4, n), s = { niva, hull, sett: niva ? [] : hull.filter((_, i) => i % 3 === 0), maal: [sti[6], sti[12 + niva], sti[len - 1]], start: sti[0], tatt: 0, vx: 0, vy: 0, tx: 0, ty: 0, del: Array.from({ length: m }, (_, i) => [Math.round(B * i / m), Math.round(B * (i + 1) / m)]) }; [s.x, s.y] = q(sti[0]); return s;
      });
    },
    hender: () => 0, spor: s => s.del.length, tlf: s => ({ maal: s.maal.slice(s.tatt), kx: Math.round(s.x * 5) / 5, ky: Math.round(s.y * 5) / 5, sp: s.del.map(([a, b]) => ({ a, b, h: s.hull.filter(c => c % 10 >= a && c % 10 < b) })) }),
    tikk(s, c, hen) {
      if (s.ferdig) return; if (sperret(s, c.dt)) { s.tx = s.ty = 0; return } const n = Math.max(1, c.lys.length); let tx = 0, ty = 0; for (const l of c.lys) { tx += (l.x - .5) * 2 / n; ty += (l.y - .5) * 2 / n } s.tx += (tx - s.tx) * Math.min(1, c.dt * 8); s.ty += (ty - s.ty) * Math.min(1, c.dt * 8);
      const N = Math.ceil(c.dt / .02), d = c.dt / N; for (let i = 0; i < N; i++) {
        s.vx += (s.tx * 5.2 - s.vx * 1.9) * d; s.vy += (s.ty * 5.2 - s.vy * 1.9) * d; s.x += s.vx * d; s.y += s.vy * d; const r = .2; if (s.x < r || s.x > this.B - r) { s.x = mel(r, this.B - r, s.x); s.vx *= -.3 } if (s.y < r || s.y > this.H - r) { s.y = mel(r, this.H - r, s.y); s.vy *= -.3 }
        const h = s.hull.find(h => Math.hypot(h % this.B + .5 - s.x, (h / this.B | 0) + .5 - s.y) < this.HULL); if (h !== undefined) { if (!s.sett.includes(h)) s.sett.push(h); s.tatt = Math.max(0, s.tatt - 1); const t = s.tatt ? s.maal[s.tatt - 1] : s.start; s.fall = h; s.x = t % this.B + .5; s.y = (t / this.B | 0) + .5; s.vx = s.vy = s.tx = s.ty = 0; s.sperr = 1.6; hen.push({ e: 'krasj', h }, { e: 'straff', s: 10 }); return }
        const m = s.maal[s.tatt]; if (Math.hypot(m % this.B + .5 - s.x, (m / this.B | 0) + .5 - s.y) < this.R) { s.tatt++; hen.push({ e: 'nokkel', m }); if (s.tatt === s.maal.length) return vunnet(s, hen) }
      }
    },
    vei(s) { const { B, H } = this, fra = (s.x | 0) + (s.y | 0) * B, til = s.maal[s.tatt], F = { [fra]: -1 }, ko = [fra]; for (const c of ko) { if (c === til) break; const x = c % B, y = c / B | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const d = c + a + b * B; if (x + a < 0 || x + a >= B || y + b < 0 || y + b >= H || d in F || s.hull.includes(d)) continue; F[d] = c; ko.push(d) } } const v = []; for (let c = til; c !== -1 && c !== undefined; c = F[c]) v.unshift(c); return v },
    tips: () => 'Alle styrer samme brett, så avtal retning. Den som ser hull på mobilen, sier fra i god tid. Vipp litt, og slipp for å bremse. Et fall slukker den siste lykta.',
    hint(s) { const v = this.vei(s), L = []; for (let i = 1; i < v.length; i++) { const d = v[i] - v[i - 1], t = d === 1 ? 'høyre' : d === -1 ? 'venstre' : d > 0 ? 'ned' : 'opp'; if (L.length && L[L.length - 1][0] === t) L[L.length - 1][1]++; else L.push([t, 1]) } return `Herfra: ${L.slice(0, 4).map(([t, n]) => `${n} ${t}`).join(', ')}. Tallene er ruter.` },
  };

  /* Vitnene: seksten i galleriet, og hvert vitne husker én ting om tyven */
  const HAR = [['svart', '#2b2320'], ['rødt', '#b5502a'], ['lyst', '#e2c069'], ['grått', '#a9aab0']], JAK = [['rød', '#c0392b'], ['blå', '#2f6fb8'], ['grønn', '#3b8a4d'], ['gul', '#e0a81e']], HATT = ['ingenting på hodet', 'flosshatt', 'lue', 'krone'], HUD = ['#f1c9a5', '#d9a073', '#a8714a', '#7a4a2e'];
  const person = p => { const [h, ha, b, s, j, m, hu] = String(p).split('').map(Number), H = HAR[h][1], k = HUD[hu]; return [['M8 120q2-34 30-38h24q28 4 30 38z', JAK[j][1]], ['M40 74h20v14q-10 10-20 0z', k], ['M22 44q-2-32 28-32t28 32v18q2 8-6 10H28q-8-2-6-10z', H], ['M28 48q0-28 22-28t22 28q0 30-22 32-22-2-22-32z', k], ['M27 46q2-24 23-26 21 2 23 26-10-14-23-14T27 46z', H], ['M38 48a3.500 4 0 1 0 7 0 3.500 4 0 1 0-7 0zM55 48a3.500 4 0 1 0 7 0 3.500 4 0 1 0-7 0z', '#17120e'], ...(s ? [['M30 56q4 28 20 28t20-28q-6 8-12 6-8-3-16 0-6 2-12-6z', H]] : []), [m ? 'M40 72q10-8 20 0l-1 3q-9-6-18 0z' : 'M40 67q10 11 20 0-10 4-20 0z', '#5b1f1a'], ...(b ? [['M32 41h16v14H32zM35 44v8h10v-8zM52 41h16v14H52zM55 44v8h10v-8zM47 45h6v3h-6z', '#111']] : []), ...(ha === 1 ? [['M20 25h60v7H20zM30-2h40v28H30z', '#15151a'], ['M30 18h40v6H30z', '#a02c2c']] : ha === 2 ? [['M25 34q0-30 25-32 25 2 25 32z', '#2f8a86'], ['M23 28h54v9H23zM45-4h10v9H45z', '#f0eee6']] : ha === 3 ? [['M27 30L23 4l14 11L50 0l13 15L77 4l-4 26z', '#f0b429']] : [])] };
  function vitnerunde(s) {
    const N = s.N, W = s.W, K = [
      ...HAR.map(([t], v) => [q => q[0] === v, `Tyven hadde ${t} hår.`, `Tyven hadde ikke ${t} hår.`]), ...JAK.map(([t], v) => [q => q[4] === v, `Tyven hadde ${t} jakke.`, `Tyven hadde ikke ${t} jakke.`]), [q => q[2] === 1, 'Tyven hadde briller.', 'Tyven hadde ikke briller.'], [q => q[3] === 1, 'Tyven hadde skjegg.', 'Tyven hadde ikke skjegg.'], [q => q[5] === 1, 'Tyven var sur.', 'Tyven smilte.'], [q => q[1] === 0, 'Tyven var barhodet.', 'Tyven hadde noe på hodet.'], ...[1, 2, 3].map(v => [q => q[1] === v, `Tyven hadde ${HATT[v]}.`, `Tyven hadde ikke ${HATT[v]}.`]),
    ];
    prov(3000, () => {
      const sett = new Set(); while (sett.size < N) sett.add([tal(0, 3), en([0, 0, 1, 2, 3]), tal(0, 1), tal(0, 1), tal(0, 3), tal(0, 1), tal(0, 3)].join('')); s.p = [...sett]; const D = s.p.map(p => p.split('').map(Number)), t = tal(0, N - 1), nab = i => [i % W ? i - 1 : -1, i % W < W - 1 ? i + 1 : -1].filter(x => x >= 0), alle = D.map((_, i) => i);
      const kand = K.map(([f, ja, nei]) => { const er = f(D[t]); return { f: i => f(D[i]) === er, t: er ? ja : nei, d: er && /hår|jakke/.test(ja) } }).filter(k => !(k.d && s.niva)); if (s.niva) { for (const v of [1, 2, 3]) if (nab(t).some(i => D[i][1] === v)) kand.push({ f: i => nab(i).some(x => D[x][1] === v), t: `Bildet av tyven henger rett ved siden av en med ${HATT[v]}.` }); kand.push({ f: i => (i < W) === (t < W), t: `Bildet av tyven henger i den ${t < W ? 'øverste' : 'nederste'} raden.` }) }
      const L = finn(alle, kand); if (!L || L.length < Math.min(4, s.n + 2) || L.length > mel(4, 6, s.n + 1)) return false; s.t = t; s.led = stokk(L).map(r => r.t); s.ned = alle.map(() => 0); return true;
    });
  }
  G.vitner = {
    navn: 'Vitnene', oppdrag: () => 'Snu bildene av dem som er uskyldige. Når bare tyven er igjen, kan dere anklage.', kort: s => `Tyv ${s.r + 1} av ${s.R}, ${s.ned.filter(x => !x).length} mistenkte igjen`, person,
    lag({ n, niva }) { const s = { niva, n, N: n < 3 ? 12 : 16, W: n < 3 ? 6 : 8, r: 0, R: niva > 1 ? 3 : 2 }; vitnerunde(s); return s },
    hender: s => s.N + 1, spor: s => s.led.length, tlf: s => ({ l: laas(s), hd: [...s.p.map((p, i) => ({ p, ned: s.ned[i] })), { spak: 1, klar: s.ned.filter(x => !x).length === 1 ? 1 : 0 }], sp: s.led.map(t => ({ t })) }),
    gjor(s, i, v, hen) { if (s.ferdig || s.sperr > 0 || s.vent) return false; if (i < s.N) { s.ned[i] = v ? 1 : 0; hen.push({ e: 'snu', i }); return true } const L = s.ned.map((x, j) => x ? -1 : j).filter(j => j >= 0); if (L.length !== 1) { hen.push({ e: 'opptatt' }); return false } if (L[0] !== s.t) { bom(s, hen, 15); s.ned = s.ned.map(() => 0) } else if (s.r + 1 >= s.R) vunnet(s, hen); else { s.vent = 1.8; hen.push({ e: 'nokkel', i: s.t }) } return true },
    tikk(s, c, hen) { sperret(s, c.dt); if (s.vent) { s.vent -= c.dt; if (s.vent <= 0) { s.vent = 0; s.r++; vitnerunde(s); hen.push({ e: 'delvis' }, { e: 'nytt' }) } } },
    tips: () => 'Ta ett vitne om gangen. Les det høyt, og så snur alle de av sine bilder som ikke passer. Til slutt er det bare tyven igjen.',
    hint(s) { const i = s.ned.findIndex((x, i) => i === s.t ? x : !x); if (i < 0) return 'Bare tyven er igjen. Nå kan dere anklage.'; if (i === s.t) return `Dere har snudd tyven. Snu nummer ${i + 1} tilbake.`; const L = s.ned.map((x, j) => !x && j !== s.t ? j + 1 : 0).filter(Boolean).slice(0, 3); return `Uskyldig: nummer ${L.join(', ').replace(/, (\d+)$/, ' og $1')}.` },
  };

  /* Safen: en dreier, en annen hører klikket */
  function saferunde(s) { do { s.m = s.v.map(() => tal(0, 39)) } while (s.m.some((m, i) => G.safe.avstand(m, s.v[i]) < 6)); s.vidde = s.r ? [12, 9, 7][s.niva] : [20, 16, 12][s.niva]; s.dra = s.r && s.niva ? 1 : 0; s.ro = 0 }
  G.safe = {
    navn: 'Safen', oppdrag: s => s.dra ? 'Finn tallene igjen. Nå henger hjulene sammen: et hjul drar med seg det neste.' : 'Finn tallet på hvert hjul. En dreier, og en annen hører når det klikker.', kort: s => `Lås ${s.r + 1} av ${s.R}`,
    avstand: (a, b) => { const d = Math.abs(a - b) % 40; return Math.min(d, 40 - d) },
    lag({ n, niva }) { const s = { niva, r: 0, R: niva > 1 ? 3 : 2, v: Array.from({ length: mel(3, 5, n) }, () => tal(0, 39)) }; saferunde(s); return s },
    hender: s => s.v.length, spor: s => s.v.length, tlf: s => ({ dra: s.dra, hd: s.v.map(v => ({ v })), sp: s.v.map((v, i) => { const d = G.safe.avstand(v, s.m[i]); return { nr: i + 1, h: Math.round(mel(0, 1, 1 - d / s.vidde) * 20), k: d ? 0 : 1 } }) }),
    gjor(s, i, v, hen) { if (s.ferdig || s.vent || !(i in s.v) || ![1, -1, 5, -5].includes(v)) return false; s.v[i] = (s.v[i] + v + 40) % 40; if (s.dra && i + 1 < s.v.length) s.v[i + 1] = (s.v[i + 1] + v + 40) % 40; hen.push({ e: 'tall', i }); return true },
    tikk(s, c, hen) { if (s.vent) { s.vent -= c.dt; if (s.vent <= 0) { s.vent = 0; s.r++; saferunde(s); hen.push({ e: 'nytt' }) } return } if (s.ferdig) return; s.ro = s.v.every((v, i) => v === s.m[i]) ? s.ro + c.dt : 0; if (s.ro < 1.6) return; if (s.r + 1 < s.R) { s.vent = 1.8; hen.push({ e: 'delvis' }) } else vunnet(s, hen) },
    tips: s => s.dra ? 'Et hjul drar med seg det neste. Begynn derfor med hjul 1, og gå videre først når det klikker og står stille.' : 'Den som lytter, sier varmere eller kaldere mens den andre dreier. Klikker det, slipper dere hjulet og finner det neste.',
    hint(s) { const i = s.v.findIndex((v, i) => v !== s.m[i]); return i < 0 ? 'Alle hjulene står riktig. Slipp dem.' : `Hjul ${i + 1} skal stå på ${s.m[i]}.` },
  };

  /* Bølgene: hver har sin bryter, og kurven skal ligge oppå den andre */
  const BRY = ['Høyde', 'Bredde', 'Forskyvning', 'Krusning', 'Tetthet'];
  const kurve = (v, x) => (.22 + v[0] * .075) * Math.sin(x * (3 + v[1] * .9) + v[2] * Math.PI / 4) + v[3] * .045 * Math.sin(x * (18 + (v[4] ?? 3) * 3.2)), ulik = (a, b) => { let m = 0; for (let i = 0; i <= 40; i++) m = Math.max(m, Math.abs(kurve(a, i / 6.4) - kurve(b, i / 6.4))); return m };
  function bolgerunde(s) { do { s.m = s.v.map((_, i) => i === 3 ? tal(2, 7) : tal(0, 7)) } while (s.v.filter((v, i) => v !== s.m[i]).length < s.v.length - 1 || ulik(s.v, s.m) < .3); s.ro = 0 }
  G.bolger = {
    navn: 'Signalet', oppdrag: () => 'Still inn bryterne til den gule kurven ligger oppå den hvite.', kort: s => `Signal ${s.r + 1} av ${s.R}`, kurve, lik: s => ulik(s.v, s.m) < .02,
    lag({ n, niva }) { const k = n > 4 || niva > 1 ? 5 : 4, s = { niva, r: 0, R: niva > 1 ? 3 : 2, v: Array.from({ length: k }, (_, i) => i === 3 ? 0 : 3), b: niva ? stokk(Array.from({ length: k }, (_, i) => i)) : Array.from({ length: k }, (_, i) => i) }; bolgerunde(s); return s },
    hender: s => s.v.length, spor: () => 0, tlf: s => ({ hd: s.b.map((j, i) => ({ v: s.v[j], n: s.niva ? 'Bryter ' + 'ABCDE'[i] : BRY[j] })) }),
    gjor(s, i, v, hen) { const j = s.b[i]; if (j === undefined || s.ferdig || s.vent) return false; const x = mel(0, 7, s.v[j] + (v > 0 ? 1 : -1)); if (x === s.v[j]) return false; s.v[j] = x; hen.push({ e: 'skru', i }); return true },
    tikk(s, c, hen) { if (s.vent) { s.vent -= c.dt; if (s.vent <= 0) { s.vent = 0; s.r++; bolgerunde(s); hen.push({ e: 'nytt' }) } return } if (s.ferdig) return; s.ro = this.lik(s) ? s.ro + c.dt : 0; if (s.ro < 1.5) return; if (s.r + 1 < s.R) { s.vent = 1.6; hen.push({ e: 'delvis' }) } else vunnet(s, hen) },
    tips: () => 'Skru på én bryter om gangen, og se hva den gjør med den gule kurven. Få høyden og bredden riktig først, så de små krusningene.',
    hint(s) { const j = [0, 1, 2, 3, 4].find(j => j < s.v.length && s.v[j] !== s.m[j]); return j === undefined || this.lik(s) ? 'Kurvene ligger likt. Slipp bryterne.' : `${s.niva ? 'Bryter ' + 'ABCDE'[s.b.indexOf(j)] : BRY[j]} skal stå på ${s.m[j]}.` },
  };
};
if (typeof module === 'object') module.exports = ESCMER;
