/* ForgeEscape: rommene, gåtene og reglene. Ren regning uten skjerm, så alt kan prøves i node (tools/test/escape-regler.js).
   Hver gåte har en tilstand som er ren JSON, og TV-en eier den. Tre ting går igjen:
   hender = det spillerne kan gjøre noe med (ventiler, tannhjul, retninger), spor = det bare én av dem får lese, og TV-en = det alle ser.
   Håndtak og spor til samme ting deles ut til hver sin spiller, så ingen kan løse en gåte alene når de er flere.
   En ny gåte er en post i GATER: navn, oppdrag, lag, hender, spor, tlf, gjor, tikk, tips (det første hintet: hvordan dere skal tenke) og hint (de neste: ett svar om gangen). Et nytt rom er en post i ROM og et sett i escape3d.js. */
'use strict';
const ESC = (() => {
  const mel = (a, b, x) => Math.max(a, Math.min(b, x)), TAU = Math.PI * 2;
  let R = Math.random; const tal = (a, b) => a + Math.floor(R() * (b - a + 1)), en = l => l[Math.floor(R() * l.length)];
  const stokk = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [l[i], l[j]] = [l[j], l[i]] } return l };
  /* Flere sanne spor enn gåten strengt tatt trenger, så hver mobil får sitt eget når dere er mange. Spor: { t: teksten } */
  const fyll = (L, kand, n) => { const ut = [...L], sett = new Set(L.map(r => r.t)); for (const r of stokk(kand)) { if (ut.length >= n) break; if (!sett.has(r.t)) { sett.add(r.t); ut.push(r) } } return ut };
  const prov = (n, f) => { for (let i = 0; i < n; i++) { const x = f(); if (x) return x } throw Error('fant ingen gåte') };

  /* ---- Tegnene, 64 x 64. Samme tegning på mobilen og i 3D ---- */
  const TEGN = {
    sol: ['Sola', 'M32 18a14 14 0 1 0 .01 0zM29 2h6v11h-6zM29 51h6v11h-6zM2 29h11v6H2zM51 29h11v6H51zM8.700 13l4.200-4.200 7.800 7.800-4.200 4.200zM43.300 47.600l4.200-4.200 7.800 7.800-4.200 4.200zM51.100 8.800l4.200 4.200-7.800 7.800-4.200-4.200zM16.500 43.400l4.200 4.200-7.800 7.800-4.200-4.200z'],
    mane: ['Månen', 'M41 4a29 29 0 1 0 19 39A24 24 0 0 1 41 4z'],
    stjerne: ['Stjerna', 'M32 3l8.500 19.500 21.500 2-16 14.500 4.800 21L32 49 13.200 60 18 39 2 24.500l21.500-2z'],
    hammer: ['Hammeren', 'M8 8h36l12 10v6H44v-2H36v38h-9V22H8z'],
    nokkel: ['Nøkkelen', 'M18 6a14 14 0 1 0 8.500 25l19 19-5 5 5 5 5-5 4 4 5-5L30 24.500A14 14 0 0 0 18 6zm0 8a6 6 0 1 1-.01 0z'],
    ild: ['Ilden', 'M35 3c3 11 17 18 17 36 0 13-9 22-20 22S12 52 12 40c0-9 5-14 9-21 1 5 2 8 5 10 5-8 9-15 9-26z'],
    krone: ['Krona', 'M4 16l14 13L32 8l14 21 14-13-6 32H10zM10 52h44v6H10z'],
    fjell: ['Fjellet', 'M2 56L24 14l10 18 7-10 21 34zM24 14z'],
    drape: ['Dråpen', 'M32 3c10 15 19 25 19 37a19 19 0 0 1-38 0C13 28 22 18 32 3z'],
  };
  const LODD = { jern: ['jern', '#7d858e'], kobber: ['kobber', '#c8743c'], messing: ['messing', '#d9a62e'] };
  const KRY = { rod: ['rød', 'røde', '#ff4d4d'], bla: ['blå', 'blå', '#4aa3ff'], gronn: ['grønn', 'grønne', '#3ddc84'], gul: ['gul', 'gule', '#ffc93c'], lilla: ['lilla', 'lilla', '#b57bff'], hvit: ['hvit', 'hvite', '#f2f6ff'] };
  /* Stjernebildene: punkter i en rute fra -1 til 1, og strekene mellom dem */
  const BILDER = {
    Hammeren: [[[-.9, -.7], [.3, -.8], [.9, -.4], [0, -.6], [0, .1], [0, .9]], [[0, 3], [3, 1], [1, 2], [3, 4], [4, 5]]],
    Båten: [[[-.9, .3], [-.5, .8], [.5, .8], [.9, .3], [0, .3], [0, -.9], [.6, -.1]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [4, 5], [5, 6], [6, 4]]],
    Fisken: [[[-.9, 0], [-.2, -.5], [.5, 0], [-.2, .5], [.95, -.45], [.95, .45]], [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [4, 5], [5, 2]]],
    Krona: [[[-.9, .6], [-.8, -.5], [-.35, .05], [0, -.8], [.35, .05], [.8, -.5], [.9, .6]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0]]],
    Pila: [[[-.9, .7], [-.2, .15], [.8, -.7], [.1, -.75], [.85, .05]], [[0, 1], [1, 2], [2, 3], [2, 4]]],
    Huset: [[[-.7, .8], [-.7, -.1], [0, -.85], [.7, -.1], [.7, .8]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [1, 3]]],
    Slangen: [[[-.95, .3], [-.6, -.35], [-.15, .25], [.3, -.35], [.65, .2], [.95, -.4]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]]],
    Øsa: [[[-.95, -.5], [-.5, -.35], [-.1, -.15], [.2, .5], [.85, .45], [.8, -.2]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 2]]],
    Dragen: [[[0, -.9], [.55, -.2], [0, .35], [-.55, -.2], [.1, .7], [-.15, .95]], [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [4, 5]]],
    Timeglasset: [[[-.6, -.85], [.6, -.85], [0, 0], [-.6, .85], [.6, .85]], [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 2]]],
  };

  /* ---- Utdeling. eier[i] = hvem som har kort i. Kort som blir uten eier, går til den som har færrest, og ingen skal stå uten så lenge det finnes kort ---- */
  function fordel(ant, gammel, folk, skift = 0, enkel = false) { // enkel: hvert kort har én eier, også når det betyr at noen står uten
    const E = Array.from({ length: ant }, (_, i) => (gammel?.[i] || []).filter(u => folk.includes(u))); if (!folk.length || !ant) return E;
    const har = u => E.filter(e => e.includes(u)).length, rek = folk.map((_, i) => folk[(i + skift) % folk.length]);
    E.forEach((e, i) => { if (e.length) return; const m = Math.min(...rek.map(har)); e.push(rek.find(u => har(u) === m)) });
    if (!enkel) for (const u of rek) if (!har(u)) {
      const rik = rek.map(v => [v, har(v)]).sort((a, b) => b[1] - a[1])[0], k = rik[1] > 1 ? E.findIndex(e => e.length === 1 && e[0] === rik[0]) : -1;
      if (k >= 0) E[k] = [u]; else { const m = Math.min(...E.map(e => e.length)), l = E.map((e, i) => i).filter(i => E[i].length === m); E[l[rek.indexOf(u) % l.length]].push(u) }
    }
    return E;
  }

  /* Hvem som har hva mens gåten pågår. eier[i] = de kortet tilhører, og det endrer seg ikke så lenge de er med i spillet. Den som legger bort mobilen, eier kortet sitt fortsatt:
     en annen låner det så lenge, og gir det fra seg når eieren er tilbake. alle = alle i spillet, her = de som er til stede. Gir { eier, naa, laan }, der laan[i] er 1 for det som er lånt */
  function hold(ant, gammel, alle, her, skift = 0, enkel = false) {
    const F = her.length ? her : alle; if (!gammel?.eier || gammel.eier.length !== ant) { const eier = fordel(ant, gammel?.eier, F, skift, enkel); return { eier, naa: eier.map(e => [...e]), laan: eier.map(() => 0) } }
    const eier = gammel.eier.map(e => e.filter(u => alle.includes(u))), minst = (l, L) => { const n = u => L.filter(e => e.includes(u)).length; return l.reduce((a, u) => n(u) < n(a) ? u : a, l[0]) };
    if (F.length) eier.forEach(e => { if (!e.length) e.push(minst(F, eier)) }); if (!enkel && ant) for (const u of F) if (!eier.some(e => e.includes(u))) eier.reduce((a, e) => e.length < a.length ? e : a).push(u); // en som kommer sent, deler med en annen
    const naa = eier.map(e => e.filter(u => F.includes(u))), laan = naa.map(e => e.length ? 0 : 1); naa.forEach((e, i) => { if (!laan[i] || !F.length) return; const f = gammel.laan?.[i] && gammel.naa[i].find(u => F.includes(u)); e.push(f || minst(F, naa)) }); return { eier, naa, laan };
  }

  /* Ingen skal ha samme spor som en annen så lenge det går. Er det færre spor enn spillere, men nok når håndtakene regnes med, får hvert spor én leser, og de som deler håndtak, får spor først. h = utdelingen av håndtakene */
  function sporhold(G, s, gammel, h, alle, her, skift) {
    const ns = G.spor(s), nh = G.hender(s), F = her.length ? her : alle, enkel = ns < F.length && ns + nh >= F.length && nh > 0; if (!enkel) return hold(ns, gammel, alle, her, skift);
    const deler = u => h?.eier.some(e => e.includes(u) && e.length > 1) ? 0 : 1; return hold(ns, gammel, alle, [...her].sort((a, b) => deler(a) - deler(b)), 0, true);
  }

  /* ---- Gåtene. c = { dt, lys: [{ u, x, y }], sted: id => { x, y }, hold: [u], n } i tikk. hen er en liste med hendelser til TV-en ---- */
  const G = {};
  const HOLD = (s, ok, dt, tid, hen) => { s.ro = ok ? (s.ro || 0) + dt : 0; if (s.ro >= tid && !s.ferdig) { s.ferdig = 1; hen.push({ e: 'ferdig' }) } };

  /* Vekta: lodd med tall på mobilene, en klump på TV-en. Senere er ett metall merket feil, og det står på en annens mobil */
  const veier = (s, l) => l.kg + (s.feil[l.met] || 0);
  function vektrunde(s) {
    const r = s.r, k = mel(7, 9, s.n + 2), met = Object.keys(LODD); s.feil = {}; if (r) for (const m of stokk(met).slice(0, r > 1 ? 2 : 1)) s.feil[m] = en([-2, 2, 3]);
    prov(400, () => {
      s.l = stokk(Array.from({ length: 11 }, (_, i) => i + 2)).slice(0, k).map((kg, i) => ({ kg, met: met[i % 3], paa: 0 })); if (s.l.some(l => veier(s, l) < 1)) return false;
      const m = tal(3, k - 2); s.fasit = stokk(s.l.map((_, i) => i)).slice(0, m); s.W = s.fasit.reduce((a, i) => a + veier(s, s.l[i]), 0);
      return s.W > 12 && Object.keys(s.feil).every(f => s.fasit.some(i => s.l[i].met === f)) && s.l.every(l => veier(s, l) < s.W);
    });
  }
  G.vekt = {
    navn: 'Vekta', oppdrag: s => `Legg lodd på vekta til den står helt i vater, og lås den.`, kort: s => `Klump ${s.r + 1} av ${s.R}`,
    lag({ n, niva }) { const s = { r: 0, R: niva > 1 ? 3 : 2, n }; vektrunde(s); return s },
    diff: s => s.l.reduce((a, l) => a + (l.paa ? veier(s, l) : 0), 0) - s.W,
    hender: s => s.l.length + 1, spor: s => s.r ? 1 + Object.keys(s.feil).length : 0,
    tlf: s => ({ l: Math.ceil(s.sperr || 0), hd: [...s.l.map(l => ({ kg: l.kg, met: l.met, paa: l.paa })), { spak: 1, klar: s.l.some(l => l.paa) ? 1 : 0 }], sp: s.r ? [{ t: `Klumpen veier nøyaktig ${s.W} kilo.` }, ...Object.entries(s.feil).map(([m, d]) => ({ t: `Loddene av ${LODD[m][0]} er merket feil. Hvert av dem veier ${Math.abs(d)} kilo ${d > 0 ? 'mer' : 'mindre'} enn det som står.` }))] : [] }),
    gjor(s, i, v, hen) {
      if (s.vent || s.ferdig || s.sperr > 0) return false; if (i === s.l.length) { if (this.diff(s)) { s.sperr = 6; for (const l of s.l) l.paa = 0; hen.push({ e: 'feil' }, { e: 'straff', s: 10 }) } else if (s.r + 1 < s.R) { s.vent = 2; hen.push({ e: 'delvis' }) } else { s.ferdig = 1; hen.push({ e: 'ferdig' }) } return true }
      const l = s.l[i]; if (!l) return false; l.paa = v ? 1 : 0; hen.push({ e: 'lodd', i, paa: l.paa }); return true;
    },
    tikk(s, c, hen) {
      if (s.vent) { s.vent -= c.dt; if (s.vent <= 0) { s.vent = 0; s.r++; vektrunde(s); hen.push({ e: 'nytt' }) } return }
      if (s.sperr > 0) s.sperr -= c.dt;
    },
    tips: s => s.r ? 'Noen lodd er merket feil. Les sporene høyt, regn ut hva loddene egentlig veier, og finn en sum som er lik klumpen.' : 'Den tyngste siden synker. Begynn med store lodd, og bytt til mindre når dere nærmer dere.',
    hint(s) { const i = s.l.findIndex((l, i) => !l.paa === s.fasit.includes(i)); if (i < 0) return 'Vekta er i vater. Lås den.'; const l = s.l[i]; return `Loddet av ${LODD[l.met][0]} som er merket ${l.kg} kilo, skal ${l.paa ? 'ikke ligge' : 'ligge'} på vekta.` },
  };

  /* Tannhjul: hvert hjul passer bare der avstanden stemmer */
  const RAD = [.72, 1, 1.32, 1.7], TENN = [10, 14, 18, 24];
  const avst = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  G.hjul = {
    navn: 'Tannhjulene', oppdrag: () => 'Sett hjulene på riktig aksel, så kraften når helt fram til låsen. Dra så i spaken.', kort: s => `${s.h.filter(h => h.a >= 0).length} av ${s.h.length} hjul henger oppe`,
    lag({ n, niva }) {
      const k = mel(6, 7, n + 1 + (niva ? 1 : 0));
      return prov(6000, () => {
        const T = Array.from({ length: k }, () => tal(0, 3)); if (new Set(T).size < 3) return null; const P = [{ x: 0, y: 0, r: 1 }], alleR = [...T.map(t => RAD[t]), 1]; let v = R() * 1.4 - .7;
        for (const r of alleR) { const q = P[P.length - 1]; v = mel(-1.35, 1.35, -Math.sign(v || 1) * (.2 + R() * 1.1)); const d = q.r + r; P.push({ x: q.x + Math.cos(v) * d, y: q.y + Math.sin(v) * d, r }) }
        for (let i = 0; i < P.length; i++) for (let j = i + 2; j < P.length; j++) if (avst(P[i], P[j]) < P[i].r + P[j].r + .3) return null;
        const x = P.map(p => p.x), y = P.map(p => p.y), bx = Math.max(...P.map(p => p.x + p.r)) - Math.min(...P.map(p => p.x - p.r)), by = Math.max(...P.map(p => p.y + p.r)) - Math.min(...P.map(p => p.y - p.r)); if (bx > 15.5 || by > 6.6) return null;
        const cx = (Math.max(...P.map(p => p.x + p.r)) + Math.min(...P.map(p => p.x - p.r))) / 2, cy = (Math.max(...P.map(p => p.y + p.r)) + Math.min(...P.map(p => p.y - p.r))) / 2, Q = P.map(p => ({ x: +(p.x - cx).toFixed(3), y: +(p.y - cy).toFixed(3), r: p.r }));
        const ak = Q.slice(1, -1).map(({ x, y }) => ({ x, y })), rek = stokk(T.map((_, i) => i)); return { inn: Q[0], ut: Q[Q.length - 1], ak, h: rek.map(i => ({ t: T[i], a: -1, rett: i })), led: stokk(T.map((t, i) => `På aksel ${'ABCDEFG'[i]} skal det henge et hjul med ${TENN[t]} tenner.`)).slice(0, mel(0, k, n - k - 1)) };
      });
    },
    /* Hvilke hjul som går rundt, og om noen klemmer. Hjul: { x, y, r, id } der id er -1 for drivhjulet, -2 for låsen */
    gang(s) {
      const L = [{ ...s.inn, id: -1 }, { ...s.ut, id: -2 }, ...s.h.flatMap((h, i) => h.a < 0 ? [] : [{ ...s.ak[h.a], r: RAD[h.t], id: i }])], N = L.map(() => []), klem = [];
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const d = avst(L[i], L[j]) - L[i].r - L[j].r; if (d < -.05) klem.push([L[i].id, L[j].id]); else if (d < .06) { N[i].push(j); N[j].push(i) } }
      const gaar = { [-1]: 1 }, ko = [0], ledd = []; while (ko.length) { const i = ko.pop(); for (const j of N[i]) if (gaar[L[j].id] === undefined) { gaar[L[j].id] = 1; ledd.push([L[i].id, L[j].id, Math.atan2(L[j].y - L[i].y, L[j].x - L[i].x)]); ko.push(j) } }
      return { klem, ledd, gaar: klem.length ? {} : gaar, hel: !klem.length && gaar[-2] !== undefined };
    },
    hender: s => s.h.length + 1, spor: s => s.led.length, tlf: s => ({ sp: s.led.map(t => ({ t })), l: Math.ceil(s.sperr || 0), n: s.ak.length, tatt: s.ak.map((_, a) => s.h.findIndex(h => h.a === a)), hd: [...s.h.map(h => ({ t: h.t, a: h.a })), { spak: 1, klar: s.h.every(h => h.a >= 0) ? 1 : 0 }] }),
    gjor(s, i, v, hen, u) {
      if (s.ferdig || s.sperr > 0) return false; if (i === s.h.length) { if (s.h.some(h => h.a < 0)) { hen.push({ e: 'opptatt', u }); return false } if (this.gang(s).hel) { s.gaar = 1; hen.push({ e: 'spak' }) } else { s.sperr = 6; hen.push({ e: 'feil' }, { e: 'straff', s: 10 }) } return true }
      const h = s.h[i]; if (!h || s.gaar) return false; if (v < 0) { h.a = -1; hen.push({ e: 'av' }); return true } if (!s.ak[v] || s.h.some((x, j) => j !== i && x.a === v)) { hen.push({ e: 'opptatt', u }); return false } h.a = v; hen.push({ e: 'paa', i, klem: this.gang(s).klem.length > 0 }); return true;
    },
    tikk(s, c, hen) { if (s.sperr > 0) s.sperr -= c.dt; HOLD(s, !!s.gaar, c.dt, 1.6, hen) },
    tips: () => 'Store hjul passer der det er langt mellom akslene, små der det er kort. Begynn ved drivhjulet, og gå mot låsen. Tennene skal så vidt møtes.',
    hint(s) { const i = s.h.findIndex(h => h.a < 0 || h.a !== h.rett && RAD[h.t] !== RAD[s.h.find(x => x.rett === h.a)?.t]); if (i < 0) return 'Alle hjulene henger riktig. Dra i spaken.'; return `Et hjul med ${TENN[s.h[i].t]} tenner passer på aksel ${'ABCDEFG'[s.h[i].rett]}.` },
  };

  /* Vogna: hver mobil har sin retning og sin bit av kartet. Veggene på TV-en ses først når vogna har truffet dem */
  G.vogn = {
    navn: 'Vogna i mørket', oppdrag: s => s.nk.some(k => !k.t) ? 'Kjør vogna til begge nøklene. Veggene ser dere bare på mobilene. Treffer dere en vegg, må dere begynne på nytt.' : 'Kjør vogna til porten.', kort: s => `${s.nk.filter(k => k.t).length} av ${s.nk.length} nøkler`,
    lag({ n, niva }) {
      const w = 7 + (niva > 1 ? 1 : 0), h = niva ? 5 : 4, H = Array(w * h).fill(1), V = Array(w * h).fill(1), sett = new Set([0]), sti = [0]; // H = vegg til høyre, V = vegg under
      while (sti.length) { const c = sti[sti.length - 1], x = c % w, y = c / w | 0, l = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => x + a >= 0 && x + a < w && y + b >= 0 && y + b < h && !sett.has(c + a + b * w)); if (!l.length) { sti.pop(); continue } const [a, b] = en(l), d = c + a + b * w; if (a) H[a > 0 ? c : d] = 0; else V[b > 0 ? c : d] = 0; sett.add(d); sti.push(d) }
      for (let i = 0; i < (niva ? 3 : 5); i++) { const c = tal(0, w * h - 1); if (R() < .5 && c % w < w - 1) H[c] = 0; else if (c < w * (h - 1)) V[c] = 0 }
      const start = (h >> 1) * w, ut = tal(0, h - 1) * w + w - 1, D = this.avstander({ w, h, H, V }, start), l = stokk(Array.from({ length: w * h }, (_, i) => i).filter(i => i !== ut && i !== start && D[i] > 3)), a = l[0], b = l.find(i => Math.abs(i % w - a % w) + Math.abs((i / w | 0) - (a / w | 0)) > 3) ?? l[1];
      const ra = n > 4 ? 2 : 1, m = ra > 1 ? mel(3, 5, Math.ceil(n / 2)) : mel(2, 4, n); return { w, h, H, V, v: start, start, ut, nk: [{ c: a, t: 0 }, { c: b, t: 0 }], sett: [], kart: Array.from({ length: m * ra }, (_, i) => [Math.round(w * (i % m) / m), Math.round(w * (i % m + 1) / m), ...(ra < 2 ? [0, h] : i < m ? [0, h >> 1] : [h >> 1, h])]) };
    },
    aapen(s, c, d) { const x = c % s.w, y = c / s.w | 0; return d === 0 ? y > 0 && !s.V[c - s.w] : d === 1 ? x < s.w - 1 && !s.H[c] : d === 2 ? y < s.h - 1 && !s.V[c] : x > 0 && !s.H[c - 1] },
    steg: (s, c, d) => c + [-s.w, 1, s.w, -1][d],
    avstander(s, fra) { const D = Array(s.w * s.h).fill(99), k = [fra]; D[fra] = 0; for (const c of k) for (let d = 0; d < 4; d++) if (this.aapen(s, c, d)) { const e = this.steg(s, c, d); if (D[e] > D[c] + 1) { D[e] = D[c] + 1; k.push(e) } } return D },
    hender: () => 4, spor: s => s.kart.length, tlf: s => ({ w: s.w, h: s.h, v: s.v, ut: s.ut, nk: s.nk.map(k => k.t ? -1 : k.c), hd: [0, 1, 2, 3].map(d => ({ d })), sp: s.kart.map(([a, b, c, d]) => { const inni = i => i % s.w >= a && i % s.w < b && (i / s.w | 0) >= c && (i / s.w | 0) < d, r = i => (i / s.w | 0) >= c && (i / s.w | 0) < d; return { a, b, c, d, H: s.H.filter((_, i) => inni(i)).join(''), V: s.V.filter((_, i) => inni(i)).join(''), L: a ? s.H.filter((_, i) => i % s.w === a - 1 && r(i)).join('') : '1'.repeat(d - c), T: c ? s.V.slice((c - 1) * s.w + a, (c - 1) * s.w + b).join('') : '1'.repeat(b - a) } }) }),
    gjor(s, d, v, hen) {
      if (s.ferdig || s.sperr > 0 || d < 0 || d > 3) return false; if (!this.aapen(s, s.v, d)) { const k = s.v + ':' + d, ny = !s.sett.includes(k); if (ny) s.sett.push(k); hen.push({ e: 'krasj', d }); if (ny) hen.push({ e: 'straff', s: 5 }); s.v = s.fra ?? s.start; s.sperr = 1.2; return true } // tilbake til forrige nøkkel, så ingen kommer fram ved å prøve seg
      s.v = this.steg(s, s.v, d); hen.push({ e: 'kjor', d }); const k = s.nk.find(k => !k.t && k.c === s.v); if (k) { k.t = 1; s.fra = s.v; hen.push({ e: 'nokkel' }) } if (s.v === s.ut) { if (s.nk.every(k => k.t)) { s.ferdig = 1; hen.push({ e: 'ferdig' }) } else hen.push({ e: 'stengt' }) } return true;
    },
    tikk(s, c) { if (s.sperr > 0) s.sperr -= c.dt },
    tips: () => 'Mobilene har hver sin bit av kartet. Bruk bokstavene og tallene, og bli enige om hele veien til nøkkelen før dere kjører.',
    hint(s) { const mal = s.nk.filter(k => !k.t).map(k => k.c), D = this.avstander(s, s.v), til = mal.length ? mal.sort((a, b) => D[a] - D[b])[0] : s.ut, F = this.avstander(s, til), L = []; let c = s.v; while (c !== til && L.length < 5) { const d = [0, 1, 2, 3].find(d => this.aapen(s, c, d) && F[this.steg(s, c, d)] < F[c]); L.push(['opp', 'høyre', 'ned', 'venstre'][d]); c = this.steg(s, c, d) } return `Herfra: ${L.join(', ')}.` },
  };

  /* Trykket: ventilene virker på flere målere samtidig, og målene står på mobilene */
  const MALER = ['til venstre', 'i midten', 'til høyre'];
  G.trykk = {
    navn: 'Pumpene', oppdrag: () => 'Skru på ventilene til alle tre målerne viser riktig tall. Tallene har dere på mobilene.', kort: s => `${this_ok(s)} av 3 målere står riktig`,
    lag({ n, niva }) {
      const k = mel(niva ? 5 : 4, 6, n + (niva ? 1 : 0));
      return prov(3000, () => {
        const w = Array.from({ length: k }, () => { const a = [0, 0, 0], [x, y] = stokk([0, 1, 2]); a[x] = en([1, 2]); a[y] = niva ? en([-1, 1, -2]) : en([-1, 1]); return a }), f = w.map(() => tal(0, 4)), b = [0, 1, 2].map(() => tal(2, 8)), v = w.map(() => 0), s = { w, f, b, v }, m = this.les(s, f, 1);
        if (new Set(w.map(String)).size < k || [0, 1, 2].some(j => w.filter(a => a[j]).length < 2) || f.filter(x => x).length < Math.min(k, 3) || m.some((x, j) => x < 1 || x > 11 || Math.abs(x - b[j]) < 1)) return null; return { ...s, mal: m, niva, led: stokk(f.flatMap((x, i) => [`Ventil ${i + 1} kan stå på et ${x % 2 ? 'oddetall' : 'partall'}.`, `Ventil ${i + 1} kan stå på ${x < 2 ? '0 eller 1' : x > 2 ? '3 eller 4' : '2'}.`])).slice(0, mel(0, 9, n - 3)) };
      });
    },
    les: (s, v = s.v, raa) => [0, 1, 2].map(j => { const x = s.b[j] + v.reduce((a, q, i) => a + q * s.w[i][j], 0); return raa ? x : mel(0, 12, x) }),
    hender: s => s.w.length, spor: s => 3 + s.led.length, tlf: s => ({ hd: s.v.map((v, i) => ({ v, ...(s.vis || s.niva < 2 && s.pr?.[i] ? { e: s.w[i].map((x, j) => [j, x]).filter(x => x[1]) } : {}) })), sp: [...s.mal.map((m, j) => ({ t: `Måleren ${MALER[j]} skal stå på ${m}.`, f: G.trykk.les(s)[j] === m ? 1 : 0 })), ...s.led.map(t => ({ t }))] }),
    gjor(s, i, v, hen) { if (!(i in s.v) || s.ferdig || v < 0 || v > 4) return false; if (s.v[i] !== v) (s.pr ||= {})[i] = 1; s.v[i] = v | 0; hen.push({ e: 'skru', i }); return true },
    tikk(s, c, hen) { HOLD(s, this_ok(s) === 3, c.dt, 1.8, hen) },
    tips: () => 'Hver ventil flytter to målere, opp eller ned. Skru på én om gangen. Mobilen viser hva ventilen gjør, så regn sammen til alle tre stemmer.',
    hint(s) { const i = s.v.findIndex((v, i) => v !== s.f[i]); return i < 0 ? 'Slipp ventilene. Alt står riktig.' : `Ventil ${i + 1} skal stå på ${s.f[i]}.` },
  };
  const this_ok = s => G.trykk.les(s).filter((x, j) => x === s.mal[j]).length;

  /* Takten: krystallene synger en rekke, og hver spiller slår sin. Etter hvert er noen slag mørke, og de står på en annens mobil */
  function taktrunde(s) { const mork = mel(0, 6, (s.n || 0) - 6), l = Math.max(3 + s.r + (s.niva ? 1 : 0), mork ? mork + 2 : 0); s.sek = []; while (s.sek.length < l) { const x = tal(0, s.k.length - 1); if (x !== s.sek[s.sek.length - 1]) s.sek.push(x) } s.skjult = stokk(s.sek.map((_, i) => i)).slice(0, Math.max(mork, Math.min(s.r, 2))).sort((a, b) => a - b); s.pos = 0; s.fase = 'vis'; s.t = 0 }
  G.takt = {
    navn: 'Krystallene synger', oppdrag: s => `Hør og se rekken, og slå den tilbake i samme rekkefølge.`, kort: s => `Runde ${s.r + 1} av ${s.R}`,
    TAKT: .62, START: 1.1,
    lag({ n, niva }) { const s = { niva, n, r: 0, R: niva > 1 ? 4 : 3, k: stokk(Object.keys(KRY)).slice(0, mel(4, 6, n)) }; taktrunde(s); return s },
    hender: s => s.k.length, spor: s => s.skjult.length, tlf: s => ({ fase: s.fase, pos: s.pos, n: s.sek.length, hd: s.k.map(f => ({ f })), sp: s.skjult.map(i => ({ t: `Slag nummer ${i + 1} er mørkt på TV-en. Det er den ${KRY[s.k[s.sek[i]]][1]} krystallen.` })) }),
    gjor(s, i, v, hen, u, naa) {
      if (s.fase !== 'svar' || s.ferdig) return false; if (s.sist && s.sist[0] === i && naa - s.sist[1] < 700) return false; s.sist = [i, naa]; // to som deler en krystall, slår gjerne samtidig
      if (s.sek[s.pos] !== i) { hen.push({ e: 'feil', i }, { e: 'straff', s: 5 }); s.pos = 0; s.fase = 'vis'; s.t = -1; return true }
      s.pos++; hen.push({ e: 'slag', i }); if (s.pos < s.sek.length) return true; if (s.r + 1 < s.R) { s.r++; taktrunde(s); s.t = -1.4; hen.push({ e: 'delvis' }, { e: 'nytt' }) } else { s.ferdig = 1; hen.push({ e: 'ferdig' }) } return true;
    },
    tikk(s, c, hen) { if (s.fase !== 'vis') return; const f = Math.floor((s.t - this.START) / this.TAKT); s.t += c.dt; const g = Math.floor((s.t - this.START) / this.TAKT); if (g !== f && g >= 0 && g < s.sek.length) hen.push({ e: 'syng', i: s.skjult.includes(g) ? -1 : s.sek[g], nr: g }); if (g >= s.sek.length) { s.fase = 'svar'; hen.push({ e: 'svar' }) } },
    tips: s => s.skjult.length ? 'Noen slag er mørke på TV-en. Fargen står på en av mobilene, så les opp nummeret og fargen før dere slår.' : 'Si fargene høyt sammen mens krystallene synger. Da vet alle når det er deres tur.',
    hint(s) { return `Neste slag er den ${KRY[s.k[s.sek[s.pos]]][1]} krystallen, og så ${s.sek[s.pos + 1] === undefined ? 'er dere i mål' : `den ${KRY[s.k[s.sek[s.pos + 1]]][1]}`}.` },
    igjen(s) { s.fase = 'vis'; s.t = 0; s.pos = 0 },
  };

  /* Stjernene: mobilen viser et stjernebilde, og på TV-en er det bare prikker */
  G.stjerner = {
    navn: 'Stjernekartet', pek: 'pek', oppdrag: s => `Finn ${s.b.length} stjernebilder på himmelen. Pek med mobilen, og trykk når dere er sikre.`, kort: s => `${s.b.filter(b => b.f).length} av ${s.b.length} stjernebilder`,
    lag({ n, niva }) {
      const k = mel(3, 7, n + (n < 4 ? 1 : 0) + (n < 2 ? 1 : 0)), N = stokk(Object.keys(BILDER)).slice(0, k), st = .105;
      return prov(500, () => {
        const b = []; for (const id of N) { let p; for (let i = 0; i < 60 && !p; i++) { const q = { x: .1 + R() * .8, y: .24 + R() * .44 }; if (b.every(o => Math.hypot((o.x - q.x) * 1.78, o.y - q.y) > .27)) p = q } if (!p) return null; b.push({ id, x: +p.x.toFixed(4), y: +p.y.toFixed(4), v: +(niva > 1 ? (R() - .5) * 2.4 : niva ? (R() - .5) * .9 : 0).toFixed(3), f: 0, p: 0 }) }
        const s = { niva, n, st, b, stoy: [] }, alle = b.flatMap(q => this.punkter(s, q)); for (let i = 0; i < 900 && s.stoy.length < 34 + niva * 14; i++) { const p = [.03 + R() * .94, .1 + R() * .7]; if ([...alle, ...s.stoy].every(q => Math.hypot((q[0] - p[0]) * 1.78, q[1] - p[1]) > .045)) s.stoy.push([+p[0].toFixed(4), +p[1].toFixed(4)]) } return s;
      });
    },
    punkter: (s, b) => BILDER[b.id][0].map(([x, y]) => { const c = Math.cos(b.v), z = Math.sin(b.v); return [b.x + (x * c - y * z) * s.st / 1.78, b.y + (x * z + y * c) * s.st] }),
    /* På middels og vanskelig har én bildet, og en annen må peke. finn = utdelingen av hvem som peker */
    delt: s => s.n > 1 && (s.niva > 0 || s.n > 7), hender: s => G.stjerner.delt(s) ? s.b.length : 0, spor: s => s.b.length,
    tlf: s => ({ delt: G.stjerner.delt(s) ? 1 : 0, sperr: Object.fromEntries(Object.entries(s.sperr || {}).map(([u, t]) => [u, Math.ceil(t)])), hd: G.stjerner.delt(s) ? s.b.map(b => ({ id: b.id, f: b.f })) : [], sp: s.b.map(b => ({ id: b.id, f: b.f })) }),
    /* u trykker på (x, y). Bare den som har bildet, eller den som skal lete, kan svare, og et galt svar gir en pause */
    pekt(s, u, { x, y }, eier, hen) {
      if (s.ferdig || s.sperr?.[u] > 0) return false; const i = s.b.findIndex((b, i) => !b.f && (eier[i] || []).includes(u) && Math.hypot((x - b.x) * 1.78, y - b.y) < .06);
      if (i < 0) { (s.sperr ||= {})[u] = 8; hen.push({ e: 'feil' }, { e: 'straff', s: 5 }); return true } s.b[i].f = s.b[i].p = 1; hen.push({ e: 'funn', i, u: [u] }); if (s.b.every(b => b.f)) { s.ferdig = 1; hen.push({ e: 'ferdig' }) } return true;
    },
    tikk(s, c) { for (const u in s.sperr) if ((s.sperr[u] -= c.dt) <= 0) delete s.sperr[u] },
    tips: s => G.stjerner.delt(s) ? 'Den som har bildet, forklarer formen. Den som leter, peker midt i stjernebildet og trykker. Det kan stå litt på skrå.' : 'Finn de samme prikkene på TV-en som på mobilen. Pek midt i stjernebildet, og trykk når du er sikker.',
    hint(s) { const b = s.b.find(b => !b.f && !b.g) || s.b.find(b => !b.f); b.g = 1; return `${b.id} står ${b.y < .42 ? 'høyt' : b.y > .62 ? 'lavt' : 'midt på himmelen'}${b.y < .42 || b.y > .62 ? ' på himmelen' : ''}, ${b.x < .36 ? 'til venstre' : b.x > .64 ? 'til høyre' : 'nær midten'}. Den blinker nå.` },
  };

  /* Speilene: 8 retninger. Et speil i stilling k sender retning d videre i k - d */
  const DX = [1, 1, 0, -1, -1, -1, 0, 1], DY = [0, 1, 1, 1, 0, -1, -1, -1];
  G.speil = {
    navn: 'Lysstrålen', oppdrag: () => 'Send strålen innom alle speilene og inn i riktig krystall. Mobilene sier hvilke det ikke er.', kort: s => `Strålen treffer ${this_innom(s)} av ${s.sp.length} speil`, W: 9, H: 5,
    lag({ n, niva }) {
      const k = mel(4, 6, n + 1 + (niva > 1 ? 1 : 0)), { W, H } = this;
      return prov(20000, () => {
        const y0 = tal(1, H - 2), sp = [], opptatt = new Set(), vei = new Set(); let x = -1, y = y0, d = 0;
        for (let i = 0; i <= k; i++) { let L = []; for (let j = 1, a = x + DX[d], b = y + DY[d]; a >= 0 && a < W && b >= 0 && b < H && !opptatt.has(a + b * W); j++, a += DX[d], b += DY[d]) L.push([a, b]); if (i || 1) L = L.filter(([a, b], j) => !vei.has(a + b * W) && (j > 0 || i)); if (!L.length) return null; const [a, b] = en(L); for (let p = x + DX[d], q = y + DY[d]; p !== a || q !== b; p += DX[d], q += DY[d]) vei.add(p + q * W); opptatt.add(a + b * W); x = a; y = b; if (i === k) break; const e = en([1, 2, 3, 5, 6, 7].map(z => (d + z) % 8)); sp.push({ x: a, y: b, f: (d + e) % 8 }); d = e }
        const F = stokk(['rod', 'bla', 'gronn', 'gul']), form = stokk([0, 0, 1, 1]), kr = [{ x, y, f: F[0], form: form[0] }]; for (let i = 1; i < 4; i++) { const l = []; for (let a = 0; a < W; a++) for (let b = 0; b < H; b++) if (!opptatt.has(a + b * W) && !vei.has(a + b * W)) l.push([a, b]); if (!l.length) return null; const [a, b] = en(l); opptatt.add(a + b * W); kr.push({ x: a, y: b, f: F[i], form: form[i] }) }
        const alt = [...sp, ...kr]; if (alt.some((p, i) => alt.some((q, j) => j > i && Math.abs(p.x - q.x) + Math.abs(p.y - q.y) < 2))) return null; // luft mellom dem, så navnelappene får plass
        const rek = stokk([0, 1, 2, 3]), s = { y0, sp: sp.map(p => ({ ...p, k: (p.f + tal(1, 7)) % 8 })), kr: rek.map(i => kr[i]), mal: rek.indexOf(0) }; if (this.straale(s).treff >= 0) return null;
        const fas = { ...s, sp: s.sp.map(p => ({ ...p, k: p.f })) }; if (this.straale(fas).treff !== s.mal) return null; s.led = this.ledetraader(s, n); for (const i of stokk(s.sp.map((_, i) => i))) if (n > 6 && s.led.length < n) s.led.push(`Speil ${i + 1} skal ${['ligge vannrett', 'helle ned mot høyre', 'helle ned mot høyre', 'helle ned mot høyre', 'stå loddrett', 'helle opp mot høyre', 'helle opp mot høyre', 'helle opp mot høyre'][s.sp[i].f]}.`); return s;
      });
    },
    ledetraader(s, n) { const m = s.kr[s.mal], a = s.kr.filter(k => k !== m), sm = a.filter(k => k.form === m.form); return stokk(n < 3 && sm.length < 2 ? [`Den riktige krystallen er ${m.form ? 'rund' : 'spiss'}.`, ...sm.map(k => `Den riktige krystallen er ikke ${KRY[k.f][0]}.`)] : a.map(k => `Den riktige krystallen er ikke ${KRY[k.f][0]}.`)) },
    straale(s) {
      const P = [[-1, s.y0]], { W, H } = G.speil; let x = -1, y = s.y0, d = 0, treff = -1; const truffet = [];
      for (let i = 0; i < 90; i++) { x += DX[d]; y += DY[d]; if (x < 0 || x >= W || y < 0 || y >= H) { P.push([x, y]); break } const k = s.kr.findIndex(k => k.x === x && k.y === y); if (k >= 0) { P.push([x, y]); treff = k; break } const m = s.sp.findIndex(p => p.x === x && p.y === y); if (m >= 0) { const e = ((s.sp[m].k - d) % 8 + 8) % 8; if (e !== d) { P.push([x, y]); if (!truffet.includes(m)) truffet.push(m); if (e === (d + 4) % 8) break; d = e } } }
      return { P, treff, truffet };
    },
    hender: s => s.sp.length, spor: s => s.led.length, tlf: s => ({ hd: s.sp.map(p => ({ k: p.k })), sp: s.led.map(t => ({ t })) }),
    gjor(s, i, v, hen) { const p = s.sp[i]; if (!p || s.ferdig) return false; p.k = (p.k + (v > 0 ? 1 : 7)) % 8; hen.push({ e: 'vri', i }); return true },
    tikk(s, c, hen) { const S = this.straale(s), t = S.treff; if (t !== s.sistT) { s.sistT = t; s.gal = 0; s.ro = 0 } if (t >= 0 && t !== s.mal) { const f = s.gal; s.gal += c.dt; if (f < 1.6 && s.gal >= 1.6) hen.push({ e: 'feil' }, { e: 'straff', s: 10 }) } HOLD(s, t === s.mal && S.truffet.length === s.sp.length, c.dt, 1.5, hen) },
    tips: () => 'Les alle sporene, så er det bare én krystall igjen. Følg strålen fra lampa, og vri ett speil om gangen til den går mot det neste. Alle må brukes.',
    hint(s) { const L = this.straale(s).truffet, i = L.find(i => s.sp[i].k !== s.sp[i].f) ?? s.sp.findIndex(p => p.k !== p.f); if (i < 0) return 'Alle speilene står riktig.'; const v = ((s.sp[i].f - s.sp[i].k) % 8 + 8) % 8; return `Speil ${i + 1} skal vris ${v > 4 ? 8 - v : v} hakk mot ${v > 4 ? 'venstre' : 'høyre'}.` },
  };

  const this_innom = s => G.speil.straale(s).truffet.length;

  /* Runene: rekkefølgen kan bare regnes ut når alle leser opp det de har */
  const REGEL = { rett: ([a, b]) => p => p.indexOf(b) === p.indexOf(a) + 1, for: ([a, b]) => p => p.indexOf(a) < p.indexOf(b), nr: ([a, n]) => p => p[n] === a, ikke: ([a, n]) => p => p[n] !== a, mellom: ([a, n]) => p => Math.abs(p.indexOf(a) - p.indexOf(n)) === 2 };
  const perm = l => l.length < 2 ? [l] : l.flatMap((x, i) => perm([...l.slice(0, i), ...l.slice(i + 1)]).map(p => [x, ...p]));
  G.runer = {
    navn: 'Runesteinene', oppdrag: s => `Trykk de ${s.k.length} runene i riktig rekkefølge. Alle har en bit av svaret.`, kort: s => `${s.tr.length} av ${s.k.length} runer lyser`,
    lag({ n, niva }) {
      const k = 6, sym = stokk(Object.keys(TEGN)).slice(0, k), fas = stokk(sym.map((_, i) => i)), ant = mel(3, 7, n + 1);
      const T = i => TEGN[sym[i]][0], alle = perm(sym.map((_, i) => i)), por = i => ['først', 'som nummer to', 'som nummer tre', 'som nummer fire', 'som nummer fem', 'som nummer seks'][i];
      const lag = ([r, a]) => [r, a, r === 'rett' ? `${T(a[0])} kommer rett før ${T(a[1]).toLowerCase()}.` : r === 'for' ? `${T(a[0])} kommer en gang før ${T(a[1]).toLowerCase()}.` : r === 'nr' ? `${T(a[0])} kommer ${a[1] === k - 1 ? 'sist' : por(a[1])}.` : r === 'ikke' ? `${T(a[0])} kommer ikke ${a[1] === k - 1 ? 'sist' : por(a[1])}.` : `Det er én rune mellom ${T(a[0]).toLowerCase()} og ${T(a[1]).toLowerCase()}.`];
      return prov(300, () => {
        const pos = i => fas.indexOf(i), kand = []; for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) if (a !== b) { if (pos(b) === pos(a) + 1) kand.push(['rett', [a, b]]); else if (pos(a) < pos(b)) kand.push(['for', [a, b]]); if (a < b && Math.abs(pos(a) - pos(b)) === 2) kand.push(['mellom', [a, b]]) } for (let a = 0; a < k; a++) kand.push(['ikke', [a, en([0, k - 1].filter(x => x !== pos(a)))]]);
        let L = [], igjen = alle; const nr = en(fas); L.push(['nr', [nr, pos(nr)]]); igjen = igjen.filter(REGEL.nr([nr, pos(nr)]));
        for (const r of stokk(kand)) { if (igjen.length === 1) break; const e = igjen.filter(REGEL[r[0]](r[1])); if (e.length < igjen.length * .8) { L.push(r); igjen = e } } if (igjen.length !== 1) return null;
        for (const r of [...L]) { const u = L.filter(x => x !== r); if (alle.filter(p => u.every(q => REGEL[q[0]](q[1])(p))).length === 1) L = u } // ingen regel er til overs
        if (L.length > ant + 1 || L.length < Math.min(ant, 3)) return null; const T2 = stokk(kand.map(lag).map(x => x[2])), led = L.map(lag).map(x => x[2]); for (const x of T2) if (led.length < n && !led.includes(x)) led.push(x); return { k: sym, fas, led: stokk(led), reg: L, tr: [], feil: null };
      });
    },
    hender: s => s.k.length, spor: s => s.led.length, tlf: s => ({ hd: s.k.map((id, i) => ({ id, nr: s.tr.indexOf(i) })), sp: s.led.map(t => ({ t })), feil: s.feil }),
    gjor(s, i, v, hen) { if (s.ferdig || s.vent || s.sperr > 0 || !(i in s.k)) return false; const j = s.tr.indexOf(i); if (j >= 0) { s.tr.splice(j, 1); hen.push({ e: 'av', i }); return true } s.tr.push(i); s.feil = null; hen.push({ e: 'rune', i, nr: s.tr.length }); if (s.tr.length === s.k.length) s.vent = 1; return true },
    tikk(s, c, hen) { if (s.sperr > 0) s.sperr -= c.dt; if (!s.vent || s.ferdig) return; s.vent -= c.dt; if (s.vent > 0) return; s.vent = 0; const r = s.tr.filter((x, i) => x === s.fas[i]).length; if (r === s.k.length) { s.ferdig = 1; hen.push({ e: 'ferdig' }) } else { s.feil = r; s.tr = []; s.sperr = 6; hen.push({ e: 'feil', r }, { e: 'straff', s: 10 }) } },
    tips: () => 'Les opp alle sporene. Sett først runen som har fast plass, og så de andre rundt den. Vent med å trykke til hele rekken er klar.',
    hint(s) { const i = s.tr.findIndex((x, i) => x !== s.fas[i]), n = i < 0 ? s.tr.length : i; return `${TEGN[s.k[s.fas[n]]][0]} kommer ${n ? 'som nummer ' + (n + 1) : 'først'}${n + 1 < s.k.length ? `, og så kommer ${TEGN[s.k[s.fas[n + 1]]][0].toLowerCase()}` : ''}.` },
  };

  /* Døra: platene fra de andre gåtene, noe å telle på TV-en, og til slutt må alle holde samtidig */
  const PLATE = ['Kobberplata', 'Messingplata', 'Stålplata'], bestemt = ['kobberplata', 'messingplata', 'stålplata'];
  G.dor = {
    navn: 'Døra ut', oppdrag: s => s.fase === 'hold' ? 'Koden er riktig. Alle må holde inne knappen samtidig!' : 'Still inn de fire hjulene. Bruk platene dere har samlet, og se dere rundt.', kort: s => s.fase === 'hold' ? 'Hold alle sammen' : 'Fire hjul',
    lag({ n: folk = 1, niva, plater, rom }) {
      const ik = stokk(['sol', 'mane', 'stjerne', 'krone', 'nokkel', 'ild']).slice(0, 4), [en1, fl, i] = ROM[rom].telle, n = tal(3, 8), H = plater.map((tall, p) => { let d = 0; if (niva) for (let j = 0; j < 9 && (!d || tall + d < 0 || tall + d > 9); j++) d = en([-3, -2, -1, 1, 2, 3]); if (tall + d < 0 || tall + d > 9) d = 0; return { m: tall + d, t: `tallet på ${bestemt[p]}${d ? `, ${d > 0 ? 'pluss' : 'minus'} ${Math.abs(d)}` : ''}` } }); H.push({ m: n, t: `antallet ${fl} dere ser på TV-en` });
      const rek = stokk([0, 1, 2, 3]); return { ik, ant: n, fase: 'kode', h: rek.map(j => ({ v: tal(0, 9), m: H[j].m })), led: stokk(rek.map((j, i) => i)).map(i => `Hjulet med ${TEGN[ik[i]][0].toLowerCase()}: ${H[rek[i]].t}.`).concat(stokk(rek.flatMap((j, i) => { const q = `Hjulet med ${TEGN[ik[i]][0].toLowerCase()} skal stå på`, m = H[j].m; return [`${q} et ${m % 2 ? 'oddetall' : 'partall'}.`, `${q} ${m < 5 ? '4 eller lavere' : '5 eller høyere'}.`] })).slice(0, mel(0, 8, folk - 4))), rom };
    },
    hender: s => s.fase === 'hold' ? 0 : 4, spor: s => s.fase === 'hold' ? 0 : s.led.length, tlf: s => ({ fase: s.fase, hd: s.h.map((h, i) => ({ v: h.v, ik: s.ik[i] })), sp: s.led.map(t => ({ t })) }),
    gjor(s, i, v, hen) { const h = s.h[i]; if (!h || s.fase !== 'kode') return false; h.v = (h.v + (v > 0 ? 1 : 9)) % 10; hen.push({ e: 'tall', i }); return true },
    tikk(s, c, hen) {
      if (s.fase === 'kode') { s.ro = s.h.every(h => h.v === h.m) ? (s.ro || 0) + c.dt : 0; if (s.ro >= 1.2) { s.fase = 'hold'; s.p = 0; hen.push({ e: 'delvis' }, { e: 'nytt' }) } return }
      if (s.ferdig) return; const ok = c.n > 0 && c.hold.length >= c.n; s.hn = c.hold.length; s.p = mel(0, 1, (s.p || 0) + (ok ? c.dt / 3 : -c.dt)); if (s.p >= 1) { s.ferdig = 1; hen.push({ e: 'ferdig' }) }
    },
    tips: s => s.fase === 'hold' ? 'Alle som er med, må holde fingeren på knappen til bolten er helt ute.' : 'Hvert spor hører til ett tegn på døra. Den som har plata, sier tallet på den. Resten teller dere på TV-en.',
    hint(s) { if (s.fase === 'hold') return 'Alle som er med, må holde fingeren på knappen til bolten er helt ute.'; const i = s.h.findIndex(h => h.v !== h.m); return i < 0 ? 'Alle hjulene står riktig.' : `Hjulet med ${TEGN[s.ik[i]][0].toLowerCase()} skal stå på ${s.h[i].m}.` },
  };

  /* Gåtene som kan stå i hvilket som helst rom, ligger i escape-gater.js */
  const V = { mel, tal, en, stokk, prov, HOLD, TEGN, KRY, fyll, rnd: () => R() }, felles = (typeof module === 'object' ? require('./escape-gater.js') : ESCMER)(G, V); (typeof module === 'object' ? require('./escape-nye.js') : ESCNYE)(G, { ...V, ...felles });

  const ROM = {
    smia: { navn: 'Smia', gater: ['kabler', 'vekt', 'hjul', 'dor'], om: 'Kom dere ut før vakthundene slippes løs', telle: ['hestesko', 'hestesko', 0],
      tekst: ['Dere er nye lærlinger i smia. Mester Grim har låst og gått hjem uten å se at dere er igjen.', 'Når klokka slår, slipper nattevakta vakthundene løs. Få på strømmen, finn tannhjulene og kom dere ut før det.'],
      steg: ['Strømmen er på. Tannhjulene dere trenger, ligger i skapet som vekta låser.', 'Skapet gikk opp, og der lå tannhjulene. Sett dem på plass, så løfter de bommen foran døra.', 'Tannhjulene går rundt, og bommen er løftet. Nå gjenstår bare kodelåsen.'], dor: 'Døra ut',
      seier: 'Dere kom dere ut av smia!', klar: 'Dere var ute før klokka slo. Nattevakta og hundene fant bare en tom smie.',
      tom: 'Klokka skal til å slå.', tapt: 'Klokka slo, og hundene fant dere. Mester Grim måtte stå opp og slippe dere ut.' },
    gruva: { navn: 'Gruva', gater: ['vogn', 'takt', 'trykk', 'dor'], om: 'Heisen har stoppet, og vannet stiger', telle: ['lykt', 'lykter', 0],
      tekst: ['Dere er på det dypeste nivået i gruva. Heisen har stoppet, og vannet stiger.', 'Hent nøklene, åpne porten til pumperommet og få pumpene i gang. Da går heisen igjen.'],
      steg: ['Nøklene åpnet porten. Innenfor stenger en krystalldør pumperommet. Slå krystallene i riktig rekkefølge.', 'Krystalldøra gikk opp. Få pumpene i gang før vannet når dere.', 'Pumpene går, men vannet synker sakte. Heisen har strøm igjen, men døra inn til den er låst.'], dor: 'Døra til heisen',
      seier: 'Dere kom dere opp av gruva!', klar: 'Pumpene holdt vannet unna, og heisen tok dere opp i dagslyset.',
      tom: 'Vannet når dere til livet.', tapt: 'Vannet steg for høyt til at heisen kunne gå. Redningslaget måtte heise dere opp med tau.' },
    tarnet: { navn: 'Stjernetårnet', gater: ['stjerner', 'runer', 'speil', 'dor'], om: 'Ved midnatt låser tårnet seg i hundre år', telle: ['stearinlys', 'stearinlys', 0],
      tekst: ['Dere er øverst i et gammelt stjernetårn. Ved midnatt låser det seg og åpner ikke igjen før om hundre år.', 'Stjernene, runene og månelyset viser veien ut. Finn den før klokka slår tolv.'],
      steg: ['Stjernebildene fikk runene på veggen til å lyse. Trykk dem i riktig rekkefølge.', 'Runene åpnet luka i taket, og månelyset slipper inn. Send strålen til riktig krystall.', 'Krystallen lyser på døra til trappa. Nå gjenstår bare kodelåsen.'], dor: 'Døra til trappa',
      seier: 'Dere kom dere ut av tårnet!', klar: 'Dere løp ned trappa, og tårnet låste seg bak dere da klokka slo tolv.',
      tom: 'Klokka er straks tolv.', tapt: 'Klokka slo tolv, og tårnet låste seg med dere inni. Nå må noen bygge en veldig lang stige.' },
    kjeller: { navn: 'Alkymistens kjeller', gater: ['eliksir', 'ror', 'felles', 'dor'], om: 'Slokk ilden og kom dere ut av røyken', telle: ['grønn flaske', 'grønne flasker', 0],
      tekst: ['Dere er i kjelleren til en alkymist. En gryte koker over, og rommet fylles av røyk som gjør dere trøtte.', 'Bland motgiften, slokk ilden under gryta og finn veien ut før dere sovner.'],
      steg: ['Motgiften virker, og dere er våkne igjen. Før vannet til riktig kran, så ilden slokner.', 'Ilden er slokket, men røyken henger igjen. Nå ser dere tegnene alkymisten har etterlatt seg.', 'Tegnene viste dere en skjult dør. Nå gjenstår bare kodelåsen.'], dor: 'Den skjulte døra',
      seier: 'Dere kom dere ut av kjelleren!', klar: 'Ilden er slokket, røyken er borte, og dere står ute i frisk luft.',
      tom: 'Røyken blir tettere.', tapt: 'Røyken fylte kjelleren, og dere sovnet. Alkymisten kom hjem og bar dere ut.' },
    skuta: { navn: 'Skuta', gater: ['tau', 'kule', 'skatt', 'dor'], om: 'Finn kartet før piratene er tilbake', telle: ['livbøye', 'livbøyer', 0],
      tekst: ['Pirater har låst dere inne i lasterommet på skuta si. De er på øya og leter etter skatter.', 'Skattekartet har de glemt om bord. Finn det, og kom dere ut før de er tilbake.'],
      steg: ['Lasta er nede, og dere kommer fram til kista. Den åpner seg når kula har vært innom alle lyktene.', 'Kista gikk opp, og der lå skattekartet. Finn ut hvor skattene ligger.', 'Nå vet dere hvor skattene er. Bare døra til dekket står igjen.'], dor: 'Døra til dekket',
      seier: 'Dere tok skattene fra piratene!', klar: 'Dere rodde i land med kartet og gravde opp skattene. Piratene leter fortsatt.',
      tom: 'Piratene ror tilbake til skuta.', tapt: 'Piratene kom tilbake og tok kartet. De fikk skattene, og dere fikk skrelle potetene.' },
    hvelvet: { navn: 'Bankhvelvet', gater: ['vitner', 'laser', 'safe', 'dor'], om: 'Finn tyvene og bevis at dere er uskyldige', telle: ['gullbarre', 'gullbarrer', 0],
      tekst: ['Dere er låst inne i hvelvet i en bank. Noen har stjålet kronjuvelen, og politiet tror det var dere.', 'Finn ut hvem tyvene er, hent kronjuvelen og beviset, og kom dere ut før lufta blir dårlig.'],
      steg: ['Dere vet hvem tyvene er. De gjemte kronjuvelen bak laserne, så hent den ut.', 'Dere har kronjuvelen. Beviset mot tyvene ligger i safen, så åpne den.', 'Dere har beviset. Nå gjenstår bare døra til hvelvet.'], dor: 'Døra til hvelvet',
      seier: 'Dere beviste at dere er uskyldige!', klar: 'Dere kom dere ut med kronjuvelen og beviset. Politiet har tatt tyvene, og alle vet at dere er uskyldige.',
      tom: 'Lufta begynner å bli dårlig.', tapt: 'Lufta ble dårlig, og vakta måtte åpne hvelvet for dere. Da var tyvene langt borte.' },
    ubaten: { navn: 'Ubåten', gater: ['morse', 'sonar', 'akvariet', 'dor'], om: 'Kom dere opp fra havbunnen før lufta tar slutt', telle: ['dykkerhjelm', 'dykkerhjelmer', 0],
      tekst: ['Dere er i en ubåt som har gått til bunns. Motoren er død, og lufta holder ikke lenge.', 'Et redningsskip blinker til dere. Tyd signalet, finn minene som ligger i veien, og kom dere opp.'],
      steg: ['Dere tydet signalet, og redningsskipet er på vei. Finn minene, så det kan komme trygt fram.', 'Minene er funnet. Redningsskipet kjenner igjen stedet på dyrene rundt dere, så tell dem og meld fra.', 'Redningsskipet fant dere og heiste båten opp. Nå må dere bare få opp luka.'], dor: 'Luka',
      seier: 'Dere kom dere opp fra havbunnen!', klar: 'Luka gikk opp, og dere klatret over i redningsskipet. Alle er trygge.',
      tom: 'Lufta begynner å ta slutt.', tapt: 'Lufta tok slutt før luka gikk opp. Redningsfolkene måtte skjære hull i båten og hente dere ut.' },
    nattoget: { navn: 'Nattoget', gater: ['tunnel', 'kasser', 'veksler', 'dor'], om: 'Stans toget før det når den ødelagte brua', telle: ['koffert', 'kofferter', 0],
      tekst: ['Dere sitter bakerst i nattoget. Lokføreren ble igjen på forrige stasjon, og toget går for full fart.', 'Lenger framme er brua borte. Kom dere fram til lokomotivet, og stans toget før det når dit.'],
      steg: ['Dere husket koden, og døra til lastevogna gikk opp. Der sperrer den gule kassa veien videre.', 'Veien er fri. Men andre tog står i veien på linja, så bruk sporvekslene og send dem til riktig stasjon.', 'Linja er fri, og dere står foran lokomotivet. Bak døra er bremsen.'], dor: 'Døra til lokomotivet',
      seier: 'Dere stanset toget!', klar: 'Dere kom dere inn i lokomotivet og dro i bremsen. Toget stanset like før brua, og alle om bord er trygge.',
      tom: 'Toget er nesten framme ved brua.', tapt: 'Toget nådde brua før dere fikk bremset. Alle hoppet av i siste liten, men toget kjørte utfor.' },
    museet: { navn: 'Museet', gater: ['mosaikk', 'bokkode', 'falsk', 'dor'], om: 'Avslør tyvene før de kommer tilbake', telle: ['vase', 'vaser', 0],
      tekst: ['Dere er låst inne på et museum om natta. Tyver har byttet ut noen av skattene med kopier.', 'Snart kommer de tilbake for å hente de ekte. Finn ut hva som er byttet, og kom dere ut før det.'],
      steg: ['Mosaikken er hel igjen, og nå kan dere lese innskriften. Ordet i den låser opp montrene.', 'Montrene er åpne. Bruk katalogen, og finn tingene som er falske.', 'Dere vet hva tyvene har byttet ut. Nå må dere ut og varsle politiet.'], dor: 'Døra ut',
      seier: 'Dere avslørte tyvene!', klar: 'Dere kom dere ut og varslet politiet. Tyvene er tatt, og de ekte skattene er tilbake på museet.',
      tom: 'Tyvene er på vei inn.', tapt: 'Tyvene kom tilbake og stakk av med de ekte skattene. Vakta fant dere neste morgen.' },
    romstasjon: { navn: 'Romstasjonen', gater: ['reaktor', 'bolger', 'panel', 'dor'], om: 'Nå redningskapselen før strømmen tar slutt', telle: ['oksygenflaske', 'oksygenflasker', 0],
      tekst: ['Dere er på en romstasjon høyt over jorda. En stein har truffet den, og strømmen svikter.', 'Få reaktoren i gang, få kontakt med jorda og kom dere hjem med redningskapselen.'],
      steg: ['Reaktoren går, men den holder ikke lenge. Radioen har strøm, så finn signalet fra jorda.', 'Jorda svarer og har sendt dere håndboka for kapselen. Bruk den, og rett feilen.', 'Kapselen er klar til å fly. Nå må dere bare gjennom luka.'], dor: 'Luka til kapselen',
      seier: 'Dere kom dere trygt hjem!', klar: 'Kapselen løsnet fra stasjonen og landet i havet. Et skip plukket dere opp.',
      tom: 'Det er nesten ikke strøm igjen.', tapt: 'Strømmen tok slutt før dere nådde kapselen. Nå må dere vente på en rakett fra jorda.' },
    pyramiden: { navn: 'Pyramiden', gater: ['tegning', 'masker', 'hiero', 'dor'], om: 'Sett graven i stand, så slipper dere ut', telle: ['gullbille', 'gullbiller', 0],
      tekst: ['Dere er inne i en pyramide, og en stein har stengt veien ut. Her ligger en dronning begravd.', 'Hun slipper dere ut når graven hennes er i stand igjen. Bli ferdige før faklene slokner.'],
      steg: ['Bildet på veggen er helt igjen. Sett maskene tilbake i nisjene sine.', 'Maskene er på plass. Nå vil dronningen at dere leser det som står på veggen.', 'Graven er i stand, og dronningen har vist dere en skjult dør. Nå gjenstår bare låsen.'], dor: 'Den skjulte døra',
      seier: 'Dronningen slapp dere ut!', klar: 'Graven er i stand igjen, og den skjulte døra førte dere ut i sola.',
      tom: 'Faklene er i ferd med å slokne.', tapt: 'Faklene sloknet før dere var ferdige. Forskere gravde dere ut neste dag.' },
    urmaker: { navn: 'Urmakeren', gater: ['klokker', 'ringer', 'tidslinje', 'dor'], om: 'Få klokkene i gang igjen før midnatt', telle: ['timeglass', 'timeglass', 0],
      tekst: ['Dere er låst inne i verkstedet til en urmaker. Klokkene går feil, og derfor starter den samme dagen på nytt hver midnatt.', 'Rett klokkene og kom dere ut før klokka slår tolv. Da blir det endelig i morgen.'],
      steg: ['Klokkene viser riktig tid. Nå må viserne som spinner, stoppes på riktig tall.', 'Viserne står stille. Men fortiden er blandet sammen, så heng hendelsene i riktig rekkefølge.', 'Tiden går framover igjen. Nå må dere bare ut før klokka slår tolv.'], dor: 'Døra ut',
      seier: 'Endelig ble det i morgen!', klar: 'Dere gikk ut av døra og inn i en ny dag. Klokkene går riktig, og dagen starter ikke på nytt lenger.',
      tom: 'Klokka er straks tolv.', tapt: 'Klokka slo tolv, og dagen startet på nytt. Dere er tilbake i verkstedet, og klokkene går feil igjen.' },
    hotellet: { navn: 'Spøkelseshotellet', gater: ['heis', 'orgel', 'logner', 'dor'], om: 'Gi spøkelset fred før klokka slår tolv', telle: ['nøkkel', 'nøkler', 0],
      tekst: ['Dere er på et hotell der det spøker, og alle dørene har låst seg. De som er her når klokka slår tolv, blir spøkelser selv.', 'Spøkelset slipper dere ut når hun får fred. Finn ut hva hun savner.'],
      steg: ['I etasjene fant dere notene til sangen hun savner. Spill den for henne på orgelet.', 'Hun kjente igjen sangen. Hun vil takke dere, men flytter seg fra rom til rom. Finn henne.', 'Dere fant henne, og hun har fått fred. Nå gjenstår bare låsen på hoveddøra.'], dor: 'Hoveddøra',
      seier: 'Dere slapp ut av hotellet!', klar: 'Spøkelset har fått fred, og dere var ute før klokka slo tolv.',
      tom: 'Klokka er straks tolv.', tapt: 'Klokka slo tolv før dere var ute. Nå spøker dere på hotellet, dere også.' },
  };
  const NIVA = ['Lett', 'Middels', 'Vanskelig'], TID = [20, 15, 12];
  /* Stjerner for rommet: alle tre krever at en tredel av tiden er igjen, og høyst ett hint */
  const stjerner = ({ ute, igjen, tid, hint, mer }) => !ute ? 0 : mer ? 1 : igjen >= tid / 3 && hint <= 1 ? 3 : hint <= 3 ? 2 : 1;
  const poeng = ({ lost, igjen, hint, ute }) => Math.max(0, lost * 100 + (ute ? Math.floor(igjen / 1000) : 0));
  /* Siktet pakkes i ett tall fra 0 til 100, som databasen tar imot: tusendeler av bredden og høyden */
  const pakk = (x, y) => Math.round(mel(0, 1, x) * 999) / 10 + Math.round(mel(0, 1, y) * 999) / 10000, pakkUt = v => { const n = Math.round(v * 10000), a = Math.floor(n / 1000); return { x: a / 999, y: (n - a * 1000) / 999 } };
  return { GATER: G, ROM, NIVA, TID, TEGN, KRY, LODD, BILDER, RAD, TENN, PLATE, MALER, fordel, hold, sporhold, fyll, stjerner, poeng, pakk, pakkUt, veier, tal, mel, stokk, fro(f) { R = f || Math.random } };
})();
if (typeof module === 'object') module.exports = ESC;
