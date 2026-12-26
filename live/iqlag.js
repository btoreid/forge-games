/* ForgeIQ: lager og tegner oppgavene. Brukes av iqtest-tv.html og iqtest.html, og av tools/test/iq-oppgaver.js. Krever iqbank.js.
   En oppgave: { d: del, l: nivå 1–3, inn: 'valg' | 'rute' | 'tast', q: spørsmålet, valg: [4 svar], vf: svarene er figurer (JSON), r: riktig svar, e: forklaring, fig: figuren på TV-en, les: ms før svarene åpner }.
   skjul = figuren skal huskes og blir borte når svarene åpner, q0 = teksten så lenge. rute: r er en maske med 16 ruter. tast: r er sifrene som et tall med 1 foran.
   Et svar sendes som a.v, et tall fra 0 til 100 (databasereglene): pakk og pakkUt. */
'use strict';
const IQ = (() => {
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), en = l => l[rnd(0, l.length - 1)], bland = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = rnd(0, i);[l[i], l[j]] = [l[j], l[i]] } return l };
  const J = JSON.stringify, lik = (a, b) => J(a) === J(b), T3 = [0, 1, 2];
  const DELER = { monster: 'Mønster', rekker: 'Rekker', rom: 'Former i rommet', husk: 'Hukommelse', logikk: 'Logikk', lure: 'Lurespørsmål' };
  const OM = { monster: 'Finn ut hva som mangler.', rekker: 'Finn regelen, og hva som kommer nå.', rom: 'Vri og brett i hodet.', husk: 'Følg godt med på TV-en. Det blir borte.', logikk: 'Les oppgaven, og tenk deg fram.' };
  /* Et lurespørsmål skal ikke røpes på forhånd: fram til svaret vises, heter det Logikk, og det ligger blandet med logikkoppgavene */
  const vist = d => d === 'lure' ? 'logikk' : d;
  const valg = (o, a, w) => { const v = bland([a, ...w]); return { inn: 'valg', ...o, valg: v, r: v.indexOf(a) } };
  const figvalg = (o, a, w) => ({ ...valg(o, J(a), w.map(x => J(x))), vf: true });
  /* Tre gale tall ved siden av det riktige, som havner like ofte på hver plass når de sorteres. ekte = gale svar det er lett å komme til, og de går foran */
  const naboer = (a, ekte, min, maks = 1e9) => {
    const steg = Math.max(1, Math.round(Math.abs(a) * .06)), ok = x => x !== a && x >= min && x <= maks && Number.isInteger(x), E = [...new Set(ekte)].filter(ok);
    const liste = r => { const l = bland(E.filter(x => (x - a) * r > 0)); for (let k = 1; k < 9; k++) { const x = a + r * k * steg; if (ok(x) && !l.includes(x)) l.push(x) } return l }, U = liste(-1), O = liste(1), K = [0, 1, 2, 3].filter(k => k <= U.length && 3 - k <= O.length), k = en(K);
    return [...U.slice(0, k), ...O.slice(0, 3 - k)];
  };
  const tallvalg = (o, a, ekte = [], min = a > 0 ? 0 : -1e9) => { const v = [a, ...naboer(a, ekte, min)].sort((x, y) => x - y); return { inn: 'valg', ...o, valg: v.map(x => String(x).replace('-', '−')), r: v.indexOf(a) } };

  /* ---- Mønster: 3 × 3 ruter der den siste mangler ---- */
  const NAVN = { f: ['Formen', 'formene'], c: ['Fargen', 'fargene'], s: ['Størrelsen', 'størrelsene'], n: ['Antallet', 'antallene'], o: ['Fyllet', 'typene fyll'] };
  const FORMER = ['sirkel', 'trekant', 'kvadrat', 'stjerne', 'rute', 'sekskant', 'kryss'];
  function rutenett(regler) { // regler: { attributt: [slag, verdier] }
    return Array.from({ length: 9 }, (_, i) => { const y = i / 3 | 0, x = i % 3; return Object.fromEntries(Object.entries(regler).map(([a, [s, v]]) => [a, v[s === 'rad' ? y : s === 'kol' ? x : s === 'ned' ? (x + y) % 3 : (x - y + 3) % 3]])) });
  }
  const verdier = a => a === 'f' ? bland(FORMER).slice(0, 3) : a === 'n' ? en([[1, 2, 3], [3, 2, 1]]) : a === 's' ? en([[0, 1, 2], [2, 1, 0]]) : bland(T3);
  const regeltekst = R => { const l = Object.entries(R).map(([a, [s]]) => s === 'rad' ? `${NAVN[a][0]} er lik bortover i hver rad` : s === 'kol' ? `${NAVN[a][0]} er lik nedover i hver kolonne` : `Hver rad og kolonne har alle tre ${NAVN[a][1]}`); return l.join('. ') + '.' };
  function formmonster(l) {
    let R; if (l === 1) { const [a, b] = bland(['f', 'c', 's', 'n', 'o']), ok = !(a + b).match(/sn|ns/); if (!ok) return formmonster(l); R = { [a]: ['rad', verdier(a)], [b]: ['kol', verdier(b)] } }
    else if (l === 2) { const b = en(['c', 's', 'n', 'o']); R = { f: [en(['ned', 'opp']), verdier('f')], [b]: [en(['rad', 'kol']), verdier(b)] } }
    else { const s = bland(['ned', 'opp']), b = en(['n', 'o', 's']); R = { f: [s[0], verdier('f')], c: [s[1], verdier('c')], [b]: [en(['rad', 'kol']), verdier(b)] } }
    const fast = { f: en(FORMER), c: rnd(0, 2) }, C = rutenett(R).map(c => ({ ...fast, ...c })), a = C[8], K = Object.keys(R);
    const alle = K.reduce((L, k) => L.flatMap(c => R[k][1].map(v => ({ ...c, [k]: v }))), [a]).filter(c => !lik(c, a)), avst = c => K.filter(k => c[k] !== a[k]).length;
    const W = []; for (const k of bland(K)) { const n = bland(alle.filter(c => avst(c) === 1 && c[k] !== a[k]))[0]; if (n && W.length < 3) W.push(n) } for (const c of bland(alle).sort((x, y) => avst(x) - avst(y))) if (W.length < 3 && !W.some(w => lik(w, c))) W.push(c);
    return figvalg({ q: 'Hvilken rute mangler?', e: regeltekst(R), fig: { k: 'nett', c: C.slice(0, 8) }, les: 2500 }, a, W);
  }
  function pilmonster(l) {
    const st = en(l > 2 ? [3, -3, 1, -1] : [1, -1, 2, -2]), b = bland([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 3), c = bland(T3), farge = l > 2 ? 'ned' : 'rad', C = Array.from({ length: 9 }, (_, i) => { const y = i / 3 | 0, x = i % 3; return { f: 'pil', c: c[farge === 'rad' ? y : (x + y) % 3], r: (b[y] + st * x + 16) % 8 } }), a = C[8];
    const W = bland([1, 2, 3, 4, 5, 6, 7]).slice(0, 2).map(d => ({ ...a, r: (a.r + d) % 8 })); W.push({ ...a, c: (a.c + 1) % 3, r: l > 2 ? (a.r + 4) % 8 : a.r });
    return figvalg({ q: 'Hvilken rute mangler?', e: `Pila dreier ${Math.abs(st) * 45} grader ${st > 0 ? 'med' : 'mot'} klokka for hvert steg bortover. ${farge === 'rad' ? 'Fargen er lik bortover i hver rad.' : 'Hver rad og kolonne har alle tre fargene.'}`, fig: { k: 'nett', c: C.slice(0, 8) }, les: 2500 }, a, W);
  }
  function strekmonster(l) { // rute 1 og 2 i raden gir rute 3
    const xor = l > 2, C = []; for (let y = 0; y < 3; y++) for (; ;) { const S = bland([0, 1, 2, 3, 4, 5, 6, 7]), felles = xor ? S.slice(0, rnd(1, 2)) : [], a = [...felles, ...S.slice(2, 2 + rnd(1, 2))], b = [...felles, ...S.slice(4, 4 + rnd(1, 2))], c = [...a, ...b].filter(x => !(a.includes(x) && b.includes(x))); const u = [a, b, c].map(v => ({ x: v.sort() })); if (!C.some(k => u.some(z => lik(k, z)))) { C.push(...u); break } }
    const a = C[8], W = []; if (xor) W.push({ x: [...new Set([...C[6].x, ...C[7].x])].sort() }); while (W.length < 3) { const i = rnd(0, 7), n = { x: a.x.includes(i) ? a.x.filter(z => z !== i) : [...a.x, i].sort() }; if (n.x.length && !lik(n, a) && !W.some(w => lik(w, n))) W.push(n) }
    return figvalg({ q: 'Hvilken rute mangler?', e: xor ? 'Legg de to første rutene i raden oppå hverandre. Streker som er i begge, blir borte.' : 'Legg de to første rutene i raden oppå hverandre, så får du den tredje.', fig: { k: 'nett', c: C.slice(0, 8) }, les: 3000 }, a, W);
  }

  /* ---- Rekker ---- */
  const rekke = (t, a, e, w) => tallvalg({ q: 'Hvilket tall kommer nå?', e, fig: { k: 'rekke', t }, les: 1800 }, a, w);
  const fra = (a, n, f) => { const l = [a]; while (l.length < n) l.push(f(l[l.length - 1], l.length, l)); return l };
  const TALL = {
    1: [() => { const d = rnd(3, 9), ned = Math.random() < .4, l = fra(ned ? rnd(50, 80) : rnd(2, 15), 6, x => x + (ned ? -d : d)); return rekke(l.slice(0, 5), l[5], `${ned ? 'Trekk fra' : 'Legg til'} ${d} hver gang.`, [l[5] + 1, l[5] - 1, l[5] + (ned ? -d : d)]) },
      () => { const l = fra(rnd(2, 6), 6, x => x * 2); return rekke(l.slice(0, 5), l[5], 'Gang med 2 hver gang.', [l[4] + l[3], l[5] - 2, l[5] + l[0] * 4]) },
      () => { const s = rnd(1, 9), l = fra(s, 6, (x, i) => x + i); return rekke(l.slice(0, 5), l[5], 'Legg til 1, så 2, så 3, så 4, og nå 5.', [l[4] + 4, l[4] + 6, l[5] + 3]) }],
    2: [() => { const s = rnd(1, 9), k = rnd(2, 3), l = fra(s, 6, (x, i) => x + i * k); return rekke(l.slice(0, 5), l[5], `Det du legger til, øker med ${k} hver gang: ${[1, 2, 3, 4, 5].map(i => i * k).join(', ')}.`, [l[4] + 4 * k, l[5] + k, l[5] - 1]) },
      () => { const a = rnd(5, 12), b = rnd(2, 4), l = fra(rnd(3, 12), 7, (x, i) => i % 2 ? x + a : x - b); return rekke(l.slice(0, 6), l[6], `Legg til ${a}, og trekk så fra ${b}.`, [l[5] + a, l[6] + 1, l[6] - 2]) },
      () => { const s = rnd(2, 5), l = Array.from({ length: 6 }, (_, i) => (i + s) ** 2); return rekke(l.slice(0, 5), l[5], `Hvert tall ganget med seg selv: ${s} · ${s}, ${s + 1} · ${s + 1} og så videre til ${s + 5} · ${s + 5}.`, [l[5] - 2, l[4] + l[4] - l[3], l[5] + 3]) },
      () => { const l = fra(rnd(1, 5), 6, x => 2 * x + 1); return rekke(l.slice(0, 5), l[5], 'Gang med 2 og legg til 1.', [l[4] * 2, l[5] + 2, l[5] - 3]) },
      () => { const d = en([2, 3]), l = fra(d ** 5 * rnd(1, 2), 6, x => x / d); return rekke(l.slice(0, 5), l[5], `Del på ${d} hver gang.`, [l[5] + 1, l[5] + 2, 0]) }],
    3: [() => { const l = fra(rnd(1, 4), 7, (x, i, L) => i === 1 ? L[0] + rnd(1, 4) : x + L[i - 2]); return rekke(l.slice(0, 6), l[6], 'Hvert tall er summen av de to foran.', [l[5] * 2 - l[4], l[6] + 1, l[6] - 2]) },
      () => { const a = rnd(2, 5), b = rnd(3, 7), x = rnd(1, 9), y = rnd(30, 50), l = Array.from({ length: 7 }, (_, i) => i % 2 ? y - (i >> 1) * b : x + (i >> 1) * a); return rekke(l.slice(0, 6), l[6], `To rekker om hverandre. Annethvert tall øker med ${a}, og de andre synker med ${b}.`, [l[5] - b, l[6] + 1, l[6] - 2]) },
      () => { const l = fra(rnd(2, 4), 6, x => 3 * x - 2); return rekke(l.slice(0, 5), l[5], 'Gang med 3 og trekk fra 2.', [l[4] * 3, l[5] + 4, l[5] - 6]) },
      () => { const l = fra(rnd(1, 6), 6, (x, i) => x + 2 ** (i - 1) * 3); return rekke(l.slice(0, 5), l[5], 'Det du legger til, dobles hver gang: 3, 6, 12, 24 og 48.', [l[4] + 24, l[4] + 36, l[5] + 3]) },
      () => { const l = fra(rnd(2, 4), 7, (x, i) => i % 2 ? x * 2 : x + 3); return rekke(l.slice(0, 6), l[6], 'Gang med 2, og legg så til 3.', [l[5] * 2, l[6] + 1, l[6] + 3]) }],
  };
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ';
  function bokstaver(l) {
    let p, e; if (l < 3) { const d = l === 1 ? 2 : en([3, 4, -2, -3]), s = d > 0 ? rnd(0, 28 - 5 * d) : rnd(-5 * d, 28); p = Array.from({ length: 6 }, (_, i) => s + i * d); e = `Hopp ${Math.abs(d)} bokstaver ${d > 0 ? 'fram' : 'bakover'} i alfabetet hver gang.` }
    else if (Math.random() < .5) { const s = rnd(0, 6); p = fra(s, 6, (x, i) => x + i); e = 'Hoppet blir én bokstav lengre for hver gang: 1, 2, 3, 4 og 5.' }
    else { const a = rnd(0, 5), b = rnd(18, 24); p = Array.from({ length: 7 }, (_, i) => i % 2 ? b - (i >> 1) : a + (i >> 1) * 2); e = 'To rekker om hverandre. Annenhver bokstav hopper to fram, og de andre går én bakover.' }
    const a = p[p.length - 1], w = naboer(a, [], 0, 28), v = [a, ...w].sort((x, y) => x - y);
    return { inn: 'valg', q: 'Hvilken bokstav kommer nå?', e, fig: { k: 'rekke', t: p.slice(0, -1).map(i => ABC[i]) }, les: 1800, valg: v.map(i => ABC[i]), r: v.indexOf(a) };
  }

  /* ---- Former i rommet ---- */
  const norm = c => { const mx = Math.min(...c.map(p => p[0])), my = Math.min(...c.map(p => p[1])); return c.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]) }, snu = c => norm(c.map(([x, y]) => [-y, x])), speil = c => norm(c.map(([x, y]) => [-x, y]));
  const dreininger = c => { const u = [norm(c)]; for (let i = 0; i < 3; i++) u.push(snu(u[i])); return u }, samme = (a, b) => dreininger(a).some(d => lik(d, norm(b)));
  const brikke = n => { for (; ;) { let c = [[0, 0]]; while (c.length < n) { const [x, y] = en(c), [dx, dy] = en([[1, 0], [-1, 0], [0, 1], [0, -1]]), p = [x + dx, y + dy]; if (!c.some(q => lik(q, p))) c.push(p) } c = norm(c); const w = Math.max(...c.map(p => p[0])), h = Math.max(...c.map(p => p[1])); if (w < 4 && h < 4 && w && h && !samme(c, speil(c)) && new Set(dreininger(c).map(d => J(d))).size === 4) return c } };
  function drei(l) {
    const n = l === 1 ? 5 : l === 2 ? 5 : 6, a = brikke(n), W = [], ny = c => !samme(c, a) && !W.some(w => samme(c, w)); if (l > 1) W.push(speil(a));
    for (let f = 0; W.length < 3 && f < 2000; f++) { let b; if (l === 1) b = brikke(n); else { const base = en([a, W[0]]), i = rnd(0, n - 1), r = base.filter((_, k) => k !== i), [x, y] = en(r), [dx, dy] = en([[1, 0], [-1, 0], [0, 1], [0, -1]]), p = [x + dx, y + dy]; if (r.some(q => lik(q, p))) continue; b = norm([...r, p]); if (!hel(b) || b.some(p => p[0] > 3 || p[1] > 3)) continue } if (ny(b)) W.push(b) }
    const g = bland([1, 2, 3, en([1, 2, 3])]), v = l > 2 ? en([0, 45]) : 0, lag = (c, i) => ({ k: 'brikke', c: dreininger(c)[g[i]].flat(), ...(v ? { v } : {}) });
    return figvalg({ q: 'Hvilken brikke er den samme, bare dreid?', e: l > 1 ? 'De andre er speilvendt eller har en kloss på feil plass.' : 'Drei den i hodet, så passer alle klossene.', fig: { k: 'brikke', c: a.flat(), stor: 1 }, les: 2500 }, lag(a, 0), W.map((w, i) => lag(w, i + 1)));
  }
  const hel = c => { const s = [c[0]], r = c.slice(1); for (let i = 0; i < s.length; i++) for (let k = r.length - 1; k >= 0; k--) if (Math.abs(r[k][0] - s[i][0]) + Math.abs(r[k][1] - s[i][1]) === 1) s.push(...r.splice(k, 1)); return !r.length };
  function klosser(l) {
    const n = l === 1 ? 2 : 3, m = l === 3 ? 4 : 3, h = Array.from({ length: n }, () => Array(3).fill(0)); // aldri høyere foran enn bak, så toppen av hver stabel synes
    let sum; do { for (let y = 0; y < n; y++) for (let x = 0; x < 3; x++) h[y][x] = rnd(0, Math.min(y ? h[y - 1][x] : m, x ? h[y][x - 1] : m)); sum = h.flat().reduce((a, b) => a + b, 0) } while (h[0][0] < 2 || sum < [0, 6, 10, 15][l] || sum > [0, 9, 15, 24][l]);
    let synlig = 0; h.forEach((r, y) => r.forEach((z, x) => { for (let k = 0; k < z; k++) if (k === z - 1 || (h[y + 1]?.[x] || 0) <= k || (h[y][x + 1] || 0) <= k) synlig++ }));
    return tallvalg({ q: 'Hvor mange klosser er det i stabelen?', e: `Regn med dem som er gjemt bak: ${h.flat().filter(x => x).join(' + ')} = ${sum}.`, fig: { k: 'klosser', h: h.map(r => r.join('')).join('-') }, les: 2500 }, sum, [synlig, sum + 1, sum - 1, sum + 2], 1);
  }
  function brett(l) { // arket er 6 × 6. Høyre halvdel brettes over venstre, og på nivå 3 brettes nedre halvdel opp også
    const to = l === 3, hull = [], ant = l === 1 ? 1 : 2; while (hull.length < ant) { const p = [rnd(0, 2), rnd(0, to ? 2 : 5)]; if (!hull.some(q => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) < 2)) hull.push(p) }
    const ut = H => { let u = H.flatMap(([x, y]) => [[x, y], [5 - x, y]]); if (to) u = u.flatMap(([x, y]) => [[x, y], [x, 5 - y]]); return u }, kode = u => [...new Set(u.map(([x, y]) => y * 6 + x))].sort((a, b) => a - b), a = kode(ut(hull)), W = [], legg = u => { const k = kode(u); if (W.length < 3 && !lik(k, a) && !W.some(w => lik(w, k))) W.push(k) };
    legg(to ? hull.flatMap(([x, y]) => [[x, y], [x + 3, y], [x, y + 3], [x + 3, y + 3]]) : hull.flatMap(([x, y]) => [[x, y], [x + 3, y]]));
    if (to) legg(hull.flatMap(([x, y]) => [[x, y], [5 - x, y]])); else legg(hull.flatMap(([x, y]) => [[x, y], [x, 5 - y]]));
    while (W.length < 3) { const i = rnd(0, ant - 1); legg(ut(hull.map((p, k) => k === i ? [rnd(0, 2), rnd(0, to ? 2 : 5)] : p))) }
    return figvalg({ q: `Arket brettes${to ? ' to ganger' : ''}, og så lages det ${ant === 1 ? 'et hull' : 'hull'}. Hvordan ser det ut når det er brettet ut?`, e: to ? 'Hvert hull går gjennom fire lag, og speiles over begge brettene.' : 'Hvert hull går gjennom to lag, og speiles over bretten.', fig: { k: 'brett', h: hull.map(([x, y]) => y * 6 + x), to: to ? 1 : 0 }, les: 4500 }, { k: 'ark', h: a }, W.map(h => ({ k: 'ark', h })));
  }

  /* ---- Hukommelse ---- */
  function lys(l) { const n = [0, 4, 6, 7][l], i = bland([...Array(16).keys()]).slice(0, n), m = i.reduce((a, b) => a | 1 << b, 0); return { inn: 'rute', n, q0: 'Husk hvilke plater som gløder.', q: `Trykk på de ${n} platene som glødet.`, r: m, e: '', fig: { k: 'lys', m }, skjul: true, les: [0, 5000, 6000, 6000][l] } }
  const TALLTID = 1400; // ett tall om gangen: vises i 1,15 sekund, og så et kort opphold
  function siffer(l) {
    const n = [0, 4, 6, 6][l], s = []; while (s.length < n) { const d = rnd(1, 9); if (d !== s[s.length - 1]) s.push(d) } const bak = l === 3, svar = bak ? [...s].reverse() : s;
    return { inn: 'tast', n, ...(bak ? { bak: 1 } : {}), q0: bak ? 'Husk tallene. Du skal skrive dem baklengs.' : 'Husk tallene.', q: bak ? 'Skriv tallene baklengs.' : 'Skriv tallene i samme rekkefølge.', r: +('1' + svar.join('')), e: bak ? `Tallene var ${s.join(' ')}. Baklengs blir det ${svar.join(' ')}.` : '', fig: { k: 'siffer', s }, skjul: true, les: 700 + n * TALLTID };
  }
  const TING = ['hund', 'katt', 'hest', 'fisk', 'ku', 'frosk', 'eple', 'banan', 'brød', 'bil', 'buss', 'båt', 'fly', 'sykkel', 'hammer', 'saks', 'nøkkel', 'paraply', 'ball', 'gitar', 'hus', 'telt', 'hatt', 'sokk'];
  function ting(l) {
    const L = bland(TING.filter(t => typeof JBILDER === 'undefined' || JBILDER.some(b => b[0] === t))), n = [0, 6, 8, 10][l], paa = L.slice(0, n), av = L.slice(n), ikke = Math.random() < .5, st = t => t[0].toUpperCase() + t.slice(1), a = ikke ? av[0] : paa[0], w = ikke ? paa.slice(0, 3) : av.slice(0, 3);
    return valg({ q0: 'Husk tingene på brettet.', q: ikke ? 'Hvilken av disse lå IKKE på brettet?' : 'Hvilken av disse lå på brettet?', e: '', fig: { k: 'ting', t: bland(paa) }, skjul: true, les: [0, 7000, 8500, 10000][l] }, st(a), w.map(st));
  }

  /* ---- Logikk og lurespørsmål som lages underveis ---- */
  const FOLK = ['Ada', 'Bo', 'Cleo', 'Dina', 'Eskil', 'Frida', 'Gard', 'Hedda', 'Iver', 'Jens'], SAK = [['har flere hammere enn', 'har færre hammere enn', 'hammere'], ['har flere spiker enn', 'har færre spiker enn', 'spiker'], ['har smidd flere sverd enn', 'har smidd færre sverd enn', 'sverd']];
  function rekkefolge(l, navn = []) { // spillernes egne navn brukes først
    const n = l + 2, F = [...bland(navn), ...bland(FOLK.filter(f => !navn.some(x => x.toLowerCase() === f.toLowerCase())))].slice(0, n), O = bland(F), [mer, mindre, t] = en(SAK), par = bland(O.slice(1).map((x, i) => [O[i], x])).map(([a, b]) => l > 1 && Math.random() < .5 ? `${b} ${mindre} ${a}.` : `${a} ${mer} ${b}.`);
    const har = mer.startsWith('har smidd') ? 'har smidd' : 'har', v = l === 1 ? en([[0, 'flest'], [2, 'færrest']]) : l === 2 ? en([[0, 'flest'], [3, 'færrest'], [1, 'nest flest']]) : en([[1, 'nest flest'], [3, 'nest færrest'], [2, 'midt på treet']]);
    const a = O[v[0]], w = l === 1 ? [...O.filter(x => x !== a), 'Det går ikke an å vite'] : bland(O.filter(x => x !== a)).slice(0, 3);
    return valg({ q: par.join(' ') + ' ' + (v[1] === 'midt på treet' ? `Hvem havner i midten når dere teller ${t}?`.replace('dere', 'vi') : `Hvem ${har} ${v[1]} ${t}?`), e: `Fra flest til færrest: ${O.join(', ')}.` }, a, w);
  }
  const FARGE = { GUL: '#FFC83D', BLÅ: '#4DA3FF', RØD: '#FF5B4D', HVIT: '#FFFFFF' }, FN = Object.keys(FARGE), stf = f => f[0] + f.slice(1).toLowerCase();
  function farger(l) {
    if (l === 1) { const [t, f] = bland(FN); return { ...valg({ q: 'Hvilken farge har bokstavene?', e: `Det står ${t.toLowerCase()}, men bokstavene er ${{ GUL: 'gule', BLÅ: 'blå', RØD: 'røde', HVIT: 'hvite' }[f]}.`, fig: { k: 'ord', t: [[t, f]] }, skjul: true, q0: 'Se på fargen og ordet.', les: 3000 }, stf(f), FN.filter(x => x !== f).map(stf)) } }
    const n = l === 2 ? 8 : 12, a = rnd(l, l + 2), W = bland([...Array(n).keys()].map(i => { const t = en(FN); return [t, i < a ? t : en(FN.filter(x => x !== t))] }));
    return tallvalg({ q: 'Hvor mange av ordene har den fargen de selv sier?', e: `Det var ${a}. De andre ordene har feil farge.`, fig: { k: 'ord', t: W }, les: 2500 }, a, [a + 1, a - 1, a + 2], 0);
  }
  const SETN = ['Smeden hamrer på det glødende jernet hele den lange dagen.', 'En gammel smed fant en rusten nøkkel under ambolten.', 'Ilden i essa slukner aldri så lenge belgen går.', 'Under regnet sto en gjeng elger og spiste nederst i engen.', 'Bestemor sendte sju svarte sokker til snekkeren i svingen.', 'Tre trette troll trillet tønner tvers over tunet.', 'Når nattetoget kommer, venter ni menn på den andre siden.', 'Kaptein Kråke kastet kikkerten over kanten av båten.'];
  function tell(l) {
    const s = en(SETN), T = [...s.toUpperCase()], k = [...'EANRST'].filter(b => { const n = T.filter(x => x === b).length; return l === 2 ? n > 2 && n < 7 : n > 5 }), b = k.length ? en(k) : 'E', a = T.filter(x => x === b).length;
    return tallvalg({ q: `Hvor mange ganger står bokstaven ${b} i setningen?`, e: `Bokstaven ${b} står der ${a} ganger.`, fig: { k: 'setning', t: s, b }, les: 1500 }, a, [a + 1, a - 1, a - 2], 0);
  }

  /* Oppgavetypene i hver del: [navn, funksjon]. «bank» henter en oppgave fra iqbank.js */
  const TYPER = { monster: { formmonster, pilmonster, strekmonster }, rekker: { tall: l => en(TALL[l])(), bokstaver }, rom: { drei, klosser, brett }, husk: { lys, siffer, ting }, logikk: { bank: 0, rekkefolge }, lure: { bank: 0, bank2: 0, farger, tell } };
  const FRA = { pilmonster: 2, strekmonster: 2, tell: 2 }; // laveste nivå for typen
  /* Lager én oppgave. brukt = typene som er brukt i denne delen, hent(liste) velger fra banken */
  function lag(d, l, { brukt = [], hent = en, navn = [], har = [] } = {}) {
    const T = Object.keys(TYPER[d]).filter(t => (FRA[t] || 1) <= l), n = t => brukt.filter(x => x === t).length, f = Math.min(...T.map(n)), t = en(T.filter(x => n(x) === f)); let o;
    if (t.startsWith('bank')) { const L = IQBANK.filter(b => b.d === d && !har.includes(b.q)), b = hent(L.filter(x => x.l === l).length ? L.filter(x => x.l === l) : L.length ? L : IQBANK.filter(x => x.d === d)); o = { ...valg({ q: b.q, e: b.e }, b.r, b.w), id: b.q } }
    else o = TYPER[d][t](l, navn);
    return { ...o, d, l, ty: t, les: o.les || Math.min(6500, 1500 + o.q.length * 42) };
  }
  /* Nivåene i en del, lettest først */
  const NIV = { easy: [1, 1, 2, 2], mix: [1, 2, 3, 2], hard: [2, 3, 3, 3] };
  /* En hel test: n oppgaver fordelt på delene som er på. har = oppgaver som er med fra før */
  function trekk(n, lvl, av = [], x = {}, har = []) {
    const D = har.length ? [...new Set([...har.map(q => q.d), ...bland(Object.keys(DELER))])].filter(d => !av.includes(d)) : bland(Object.keys(DELER)).filter(d => !av.includes(d)), ut = [...har]; if (!D.length) return ut;
    const naa = har[har.length - 1]?.d, ant = Object.fromEntries(D.map((d, i) => [d, Math.floor(n / D.length) + (i < n % D.length ? 1 : 0)])), R = naa && D.includes(naa) ? [naa, ...D.filter(d => d !== naa)] : D;
    for (const d of [...R, ...R]) while (ut.length < n && (ut.filter(q => q.d === d).length < ant[d])) { const m = ut.filter(q => q.d === d); ut.push(lag(d, NIV[lvl][m.length % 4], { ...x, brukt: m.map(q => q.ty), har: ut.map(q => q.id) })) }
    for (let i = 0; ut.length < n; i++) ut.push(lag(D[i % D.length], NIV[lvl][1], { ...x, har: ut.map(q => q.id) }));
    const ny = ut.slice(har.length), L = ny.filter(q => vist(q.d) === 'logikk'), i = vist(naa) === 'logikk' ? 0 : ny.findIndex(q => vist(q.d) === 'logikk'), R2 = ny.filter(q => vist(q.d) !== 'logikk');
    return L.length ? [...har, ...R2.slice(0, i), ...bland(L), ...R2.slice(i)] : ut;
  }

  /* ---- Svar ---- */
  const FAKTOR = { valg: 1, rute: 1e3, tast: 1e6 }, pakk = (inn, v) => v / FAKTOR[inn], pakkUt = (q, a) => { if (typeof a !== 'number' || !(a >= 0)) return null; const v = Math.round(a * FAKTOR[q.inn]); return q.inn === 'valg' ? v < 4 && v === a ? v : null : q.inn === 'rute' ? v < 65536 && bits(v) <= q.n ? v : null : /^1[1-9]*$/.test(v) && String(v).length <= q.n + 1 ? v : null };
  const bits = m => { let n = 0; for (; m; m &= m - 1) n++; return n };
  /* Hvor mye av svaret som er riktig, 0 til 1. Hukommelsesoppgavene gir delvis uttelling */
  const rett = (q, v) => v == null ? 0 : q.inn === 'valg' ? +(v === q.r) : q.inn === 'rute' ? bits(v & q.r) / q.n : sifre(q, v).filter(x => x[1]).length / q.n;
  /* Tallene som ble skrevet, hvert med om det står riktig på sin plass */
  const sifre = (q, v) => [...String(v).slice(1)].map((t, i) => [t, t === String(q.r)[i + 1]]);
  const SETT = ok => `<svg class="mk ${ok ? 'ja' : 'nei'}" viewBox="0 0 24 24" role="img" aria-label="${ok ? 'Riktig' : 'Feil'}"><path d="${ok ? 'M4 13l5 5L20 6' : 'M6 6l12 12M18 6L6 18'}"/></svg>`;
  /* Et svar med farge: grønt og hake for det som er rett, rødt og kryss, og strek under tallet, for det som er feil */
  const farget = (q, v) => q.inn === 'tast' ? sifre(q, v).map(([t, ok]) => `<i class="${ok ? 'ja' : 'nei'}">${t}</i>`).join('') + SETT(rett(q, v) === 1) : q.inn === 'rute' ? (n => (n ? `<i class="ja">${n}</i>${SETT(true)}` : '') + (n < q.n ? `<i class="nei hel">${q.n - n}</i>${SETT(false)}` : ''))(bits(v & q.r)) : SETT(v === q.r);
  const tekst = (q, v) => v == null ? 'Ikke noe svar' : q.inn === 'rute' ? `${bits(v & q.r)} av ${q.n}` : q.inn === 'tast' ? String(v).slice(1).split('').join(' ') || '–' : BOKST[v];
  const BOKST = ['A', 'B', 'C', 'D'];

  /* ---- Tegningene. Alle er SVG, og fargeovergangene ligger i <defs> som legges inn én gang ---- */
  const FF = ['iqg', 'iqh', 'iqb'], F0 = ['#8a4b00', '#59616a', '#0c3c78'];
  const G = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${G('iqg', '#FFD86B', '#F08A00')}${G('iqh', '#FFFFFF', '#AEB8C2')}${G('iqb', '#8FD0FF', '#1F7AE0')}${G('iqp', '#43484e', '#25282c')}${G('iqk', '#5a6068', '#17191b')}${G('iqv', '#ffe9a8', '#ff8a1f')}<radialGradient id="iqglo"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".55" stop-color="#FFB52E"/><stop offset="1" stop-color="#E65F00"/></radialGradient></defs></svg>`;
  if (typeof document !== 'undefined') document.body ? document.body.insertAdjacentHTML('beforeend', DEFS) : addEventListener('DOMContentLoaded', () => document.body.insertAdjacentHTML('beforeend', DEFS));
  const plate = (s = 100) => `<rect x="1.500" y="1.500" width="${s - 3}" height="${s - 3}" rx="${s * .1}" fill="url(#iqp)" stroke="url(#iqk)" stroke-width="2.500"/><path d="M${s * .12} 4.500H${s * .88}" stroke="#ffffff30" stroke-width="1.500" stroke-linecap="round"/>`;
  const ps = (n, R, r, a0 = -90) => 'M' + Array.from({ length: r ? n * 2 : n }, (_, i) => { const a = (a0 + i * 360 / (r ? n * 2 : n)) * Math.PI / 180, q = r && i % 2 ? r : R; return `${(q * Math.cos(a)).toFixed(2)} ${(q * Math.sin(a)).toFixed(2)}` }).join('L') + 'z';
  const FORM = { sirkel: 'M-30 0a30 30 0 1 0 60 0a30 30 0 1 0-60 0z', trekant: 'M0-31L33 27H-33z', kvadrat: 'M-27-27H27V27H-27z', stjerne: ps(5, 35, 14.5), rute: 'M0-35L27 0 0 35-27 0z', sekskant: ps(6, 32, 0, 0), kryss: 'M-11-31H11V-11H31V11H11V31H-11V11H-31V-11H-11z', pil: 'M0-36L27-4H11V34H-11V-4H-27z' };
  const form = (c, sk = 1) => { const d = FORM[c.f], g = `url(#${FF[c.c]})`, b = `stroke-linejoin="round"`; return `<g transform="scale(${sk})">${c.o === 1 ? `<path d="${d}" fill="none" stroke="#0008" stroke-width="9" ${b} transform="translate(1.500 3)"/><path d="${d}" fill="none" stroke="${g}" stroke-width="7" ${b}/>` : `<path d="${d}" fill="#0007" transform="translate(2 4)"/><path d="${d}" fill="${c.o === 2 ? '#17191b' : g}" stroke="${c.o === 2 ? g : F0[c.c]}" stroke-width="${c.o === 2 ? 6 : 1.6}" ${b}/>${c.o === 2 ? `<path d="${d}" fill="${g}" transform="scale(.48)"/>` : ''}`}</g>` };
  const PLASS = { 1: [[0, 0]], 2: [[-21, 0], [21, 0]], 3: [[0, -20], [-21, 18], [21, 18]] };
  const STREK = ['M20 20H80', 'M80 20V80', 'M20 80H80', 'M20 20V80', 'M20 80L80 20', 'M20 20L80 80', 'M50 20V80', 'M20 50H80'];
  const celle = c => plate() + (c.x ? c.x.map(i => `<path d="${STREK[i]}" stroke="#0007" stroke-width="8" stroke-linecap="round" transform="translate(1 3)"/>`).join('') + c.x.map(i => `<path d="${STREK[i]}" stroke="#F9A800" stroke-width="6.500" stroke-linecap="round"/>`).join('')
    : PLASS[c.n || 1].map(([x, y]) => `<g transform="translate(${50 + x} ${50 + y}) rotate(${(c.r || 0) * 45})">${form(c, (c.n || 1) > 1 ? .56 : c.s === 0 ? .5 : c.s === 1 ? .78 : c.s === 2 ? 1.1 : 1)}</g>`).join(''));
  const sv = (w, h, x, navn, kl = '') => `<svg class="iqf ${kl}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${navn}">${x}</svg>`;
  const tkst = (x, y, s, t, f = '#F5F5F2') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Outfit,system-ui,sans-serif" font-weight="900" font-size="${s}" fill="${f}">${t}</text>`;
  function brikketegn(f, s) { // like store klosser i alle svarene, sentrert på plata
    const c = []; for (let i = 0; i < f.c.length; i += 2) c.push([f.c[i], f.c[i + 1]]); const w = Math.max(...c.map(p => p[0])) + 1, h = Math.max(...c.map(p => p[1])) + 1, k = s * (f.v ? .175 : .2);
    return `<g transform="translate(${s / 2} ${s / 2}) rotate(${+f.v || 0}) translate(${-w * k / 2} ${-h * k / 2})">${c.map(([x, y]) => `<rect x="${x * k + 1}" y="${y * k + 2.500}" width="${k}" height="${k}" fill="#0007"/>`).join('')}${c.map(([x, y]) => `<g transform="translate(${x * k} ${y * k})"><rect width="${k}" height="${k}" fill="url(#iqg)" stroke="#6b3a00" stroke-width="1.200"/><path d="M2 ${k - 2}V2H${k - 2}" fill="none" stroke="#fff8" stroke-width="1.400"/></g>`).join('')}</g>`;
  }
  function klosstegn(f) {
    const H = f.h.split('-').map(r => [...r].map(Number)), W = 26, n = H.length, ut = [], y0 = Math.max(...H.flat()) * W + 6, w = (n + 3) * W * .87, x0 = n * W * .87;
    const p = (x, y, z) => `${(x0 + (x - y) * W * .87).toFixed(1)} ${(y0 + (x + y) * W / 2 - z * W).toFixed(1)}`, side = (a, c) => `<path d="M${a.join('L')}z" fill="${c}" stroke="#3d2200" stroke-width="1.300" stroke-linejoin="round"/>`;
    ut.push(side([p(-.25, -.25, 0), p(3.25, -.25, 0), p(3.25, n + .25, 0), p(-.25, n + .25, 0)], '#26292d'));
    for (let y = 0; y < n; y++) for (let x = 0; x < 3; x++) for (let z = 0; z < H[y][x]; z++) ut.push(side([p(x, y, z + 1), p(x + 1, y, z + 1), p(x + 1, y + 1, z + 1), p(x, y + 1, z + 1)], 'url(#iqv)') + side([p(x, y + 1, z + 1), p(x + 1, y + 1, z + 1), p(x + 1, y + 1, z), p(x, y + 1, z)], '#D98200') + side([p(x + 1, y, z + 1), p(x + 1, y + 1, z + 1), p(x + 1, y + 1, z), p(x + 1, y, z)], '#8F5200'));
    return sv(Math.ceil(w) + 16, Math.ceil(y0 + (n + 3) * W / 2) + 10, `<g transform="translate(8 0)">${ut.join('')}</g>`, 'En stabel med klosser');
  }
  const hullet = (i, k) => `<circle cx="${(i % 6 + .5) * k}" cy="${((i / 6 | 0) + .5) * k}" r="${k * .3}" fill="#111" stroke="#7d868f" stroke-width="1"/>`;
  const papir = (w, h) => `<rect x="2" y="3" width="${w}" height="${h}" rx="2" fill="#0007"/><rect width="${w}" height="${h}" rx="2" fill="url(#iqh)" stroke="#7d868f"/>`;
  function bretttegn(f) {
    const S = 96, pil = '<path d="M0 0" />', D = 'fill="none" stroke="#59616a" stroke-width="1.500" stroke-dasharray="5 4"', P = [], bue = (a, b) => `<path d="${a}" fill="none" stroke="#C2410C" stroke-width="4" stroke-linecap="round"/><path d="${b}" fill="#C2410C"/>`;
    P.push(papir(S, S) + `<path d="M48 0V96" ${D}/>` + bue('M76 58C70 34 46 30 30 42', 'M20 51L26 34 38 47z')); const skygge = `<rect x=".5" y=".5" width="${S - 1}" height="${S - 1}" rx="2" ${D}/>`;
    if (f.to) P.push(skygge + papir(48, S) + `<path d="M0 48H48" ${D}/>` + bue('M30 80C44 70 42 44 30 34', 'M20 26L37 24 31 41z'));
    P.push(skygge + papir(48, f.to ? 48 : S) + f.h.map(i => hullet(i, 16)).join(''));
    return sv(P.length * 134 - 30, 104, P.map((x, i) => `<g transform="translate(${i * 134 + 3} 3)">${x}${i ? `<path d="M-27 48h14m-6-6l6 6-6 6" fill="none" stroke="#A3A39C" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : ''}</g>`).join(''), 'Et ark som brettes og får hull');
  }
  /* fas = masken som er riktig: da får rutene som ble valgt, grønn hake eller rødt kryss */
  const lysrute = (m, r, fas) => sv(412, 412, Array.from({ length: 16 }, (_, i) => `<g transform="translate(${(i % 4) * 104} ${(i >> 2) * 104})">${plate()}${m >> i & 1 ? `<rect x="6" y="6" width="88" height="88" rx="9" fill="url(#iqglo)"/>${fas == null ? '' : fas >> i & 1 ? '<rect x="6" y="6" width="88" height="88" rx="9" fill="#1F9D57"/><path d="M28 52l16 16 30-34" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>' : '<rect x="6" y="6" width="88" height="88" rx="9" fill="#C93A2C"/><path d="M32 32l36 36M68 32L32 68" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/>'}` : ''}</g>`).join(''), r ? 'Rutene som glødet' : 'Ruter som gløder');
  function tegn(f) {
    if (typeof f === 'string') f = JSON.parse(f);
    if (!f.k) return sv(100, 100, celle(f), 'En rute');
    if (f.k === 'nett') return sv(324, 324, Array.from({ length: 9 }, (_, i) => `<g transform="translate(${i % 3 * 112} ${(i / 3 | 0) * 112})">${i < 8 ? celle(f.c[i]) : f.svar ? `${celle(f.svar)}<rect x="2" y="2" width="96" height="96" rx="10" fill="none" stroke="#F9A800" stroke-width="5"/>` : '<rect x="3" y="3" width="94" height="94" rx="10" fill="#151515" stroke="#F9A800" stroke-width="3" stroke-dasharray="9 7"/>' + tkst(50, 71, 60, '?', '#F9A800')}</g>`).join(''), 'Ni ruter der den siste mangler', 'hoy');
    if (f.k === 'rekke') { const T = [...f.t, '?'], w = T.some(t => String(t).length > 3) ? 124 : 100; return sv(T.length * (w + 10) - 10, 100, T.map((t, i) => { const s = i === f.t.length, x = String(t).replace('-', '−'), v = s && f.svar ? f.svar : x; return `<g transform="translate(${i * (w + 10)} 0)">${s ? `<rect x="2" y="3" width="${w - 4}" height="94" rx="10" fill="#151515" stroke="#F9A800" stroke-width="3"${f.svar ? '' : ' stroke-dasharray="9 7"'}/>` : `<rect x="1.500" y="1.500" width="${w - 3}" height="97" rx="10" fill="url(#iqp)" stroke="url(#iqk)" stroke-width="2.500"/>`}${tkst(w / 2, String(v).length > 3 ? 63 : 67, String(v).length > 3 ? 38 : String(v).length > 2 ? 44 : 50, v, s ? '#F9A800' : '#F5F5F2')}</g>` }).join(''), 'Rekke: ' + f.t.join(', '), 'bred') }
    if (f.k === 'brikke') return f.stor ? sv(140, 140, plate(140) + brikketegn(f, 140), 'En brikke', 'hoy') : sv(100, 100, plate() + brikketegn(f, 100), 'En brikke');
    if (f.k === 'klosser') return klosstegn(f); if (f.k === 'brett') return bretttegn(f);
    if (f.k === 'ark') return sv(100, 100, `<g transform="translate(2 1)">${papir(96, 96)}${f.h.map(i => hullet(i, 16)).join('')}</g>`, 'Et ark med hull');
    if (f.k === 'lys') return lysrute(f.m); if (f.k === 'siffer') return `<div class="iqs">${f.s.map(x => `<b>${x}</b>`).join('')}</div>`;
    if (f.k === 'ting') return `<div class="iqt" style="--n:${Math.ceil(f.t.length / 2)}">${f.t.map(t => `<i>${JUNIOR.bilde(t)}</i>`).join('')}</div>`;
    if (f.k === 'ord') return `<div class="iqo${f.t.length > 1 ? ' fl' : ''}">${f.t.map(([t, c]) => `<b style="color:${FARGE[c]}">${t}</b>`).join('')}</div>`;
    if (f.k === 'setning') return `<div class="iqx">${f.vis ? [...f.t].map(c => c.toUpperCase() === f.b ? `<b>${c}</b>` : c).join('') : f.t}</div>`;
    return '';
  }
  /* Et svar som er en figur. Mobilen får den fra rommet, så bare figurene som kan være svar, tegnes */
  const svarfigur = t => { try { const f = JSON.parse(t); return !f.k || f.k === 'brikke' || f.k === 'ark' ? tegn(f) : '' } catch (e) { return '' } };
  /* Tegnet for hver del, laget av de samme figurene som oppgavene */
  /* Merket til hver del. Skal ikke ligne en oppgave: da begynner folk å løse den før skjermen skifter */
  const MERKE = {
    monster: [0, 1, 2, 3].map(i => `<rect x="${48 + i % 2 * 54}" y="${48 + (i >> 1) * 54}" width="48" height="48" rx="9" fill="${i % 3 ? '#8b949d' : 'url(#iqg)'}"/>`).join(''),
    rekker: '<g fill="url(#iqg)"><rect x="42" y="112" width="26" height="42" rx="6"/><rect x="78" y="86" width="26" height="68" rx="6"/><rect x="114" y="60" width="26" height="94" rx="6"/></g><path d="M48 92l50-46M74 44h26v26" fill="none" stroke="#F5F5F2" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>',
    rom: '<path d="M100 40l54 30-54 30-54-30z" fill="#ffc35a"/><path d="M46 74l51 29v58l-51-29z" fill="#F9A800"/><path d="M154 74l-51 29v58l51-29z" fill="#a86a00"/>',
    husk: '<path d="M30 100c18-34 42-50 70-50s52 16 70 50c-18 34-42 50-70 50s-52-16-70-50z" fill="#F5F5F2"/><circle cx="100" cy="100" r="33" fill="url(#iqg)"/><circle cx="100" cy="100" r="15" fill="#111"/><circle cx="111" cy="89" r="6" fill="#fff"/>',
    logikk: '<path d="M100 34a48 48 0 0 0-27 88c6 4 8 9 8 15h38c0-6 2-11 8-15a48 48 0 0 0-27-88z" fill="url(#iqg)"/><g fill="#8b949d"><rect x="80" y="143" width="40" height="9" rx="4.500"/><rect x="85" y="157" width="30" height="9" rx="4.500"/></g><path d="M78 78a24 24 0 0 1 20-20" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".75"/>' };
  const ikon = d => sv(200, 200, plate(200) + MERKE[d], '');
  /* Tallene kommer ett og ett. ms = tid siden figuren kom */
  const sifferNaa = (f, ms) => { const i = Math.floor((ms - 300) / TALLTID); return ms > 300 && i < f.s.length && (ms - 300) % TALLTID < 1150 ? f.s[i] : '' };
  /* Figuren slik den vises sammen med fasiten */
  const fasit = q => !q.fig ? null : q.fig.k === 'nett' ? { ...q.fig, svar: JSON.parse(q.valg[q.r]) } : q.fig.k === 'rekke' ? { ...q.fig, svar: q.valg[q.r] } : q.fig.k === 'setning' ? { ...q.fig, vis: 1 } : q.fig;

  /* ---- IQ-en ---- */
  /* 100 er et vanlig resultat. KLARER = så mange det er regnet med at klarer en oppgave på hvert nivå. Rett svar gir verdien ganger dem som bommer, og feil svar trekker verdien ganger dem som klarer den.
     Den som treffer akkurat som ventet, blir stående på 100: en lett oppgave gir lite og koster mye, en vanskelig gir mest. Verdien settes så spredningen blir omtrent 15 IQ-poeng, som på en ekte IQ-skala.
     For «Lettere» er det regnet med yngre spillere. Raske rette svar gir opptil en femdel ekstra. Test: iq-poeng */
  const VEKT = [0, 1, 1.5, 2], KLARER = { easy: [0, .8, .65, .5], mix: [0, .85, .75, .6], hard: [0, .85, .75, .6] };
  const steg = (qs, lvl = 'mix') => { const K = KLARER[lvl] || KLARER.mix, k = Math.min(9, 15 / Math.sqrt(qs.reduce((a, q) => a + VEKT[q.l] ** 2 * K[q.l] * (1 - K[q.l]), 0) || 1)); qs.forEach(q => { q.st = k * VEKT[q.l]; q.kl = K[q.l] }) };
  /* Hva rett svar gir og feil svar trekker, i hele IQ-poeng og uten farten. Rett svar gir alltid minst 1, og trekket følger av det, så snittet blir liggende */
  const verdi = q => { const opp = Math.max(1, Math.round(q.st * (1 - q.kl))); return [opp, Math.round(opp * q.kl / (1 - q.kl))] };
  const endring = (q, v, ms, fart) => { const r = rett(q, v), [opp, ned] = verdi(q); return r === 1 ? opp + (fart && ms != null ? Math.round(.2 * q.st * (1 - q.kl) * (1 - Math.min(1, ms / q.t / 1000))) : 0) : Math.round(r * opp - (1 - r) * ned) || 0 };
  const TITTEL = [[130, 'Mestersmed'], [118, 'Skarp som en nyslipt kniv'], [106, 'Godt smidd'], [95, 'Helt vanlig stål'], [82, 'Trenger litt sliping'], [0, 'Sløv, men sterk']], tittel = iq => TITTEL.find(x => iq >= x[0])[1];
  /* Andelen av folk som ligger under, på en normalfordeling med 100 i midten og 15 i spredning */
  const bedreEnn = iq => { const z = (iq - 100) / 15, t = 1 / (1 + .2316419 * Math.abs(z)), p = .3989423 * Math.exp(-z * z / 2) * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return Math.round(100 * (z > 0 ? 1 - p : p)) };
  return { DELER, OM, TYPER, FRA, lag, trekk, vist, tegn, svarfigur, fasit, sifferNaa, pakk, pakkUt, rett, bits, tekst, farget, steg, endring, verdi, tittel, bedreEnn, lysrute, ikon, TING, SETN, samme };
})();
if (typeof module !== 'undefined') module.exports = IQ;
