/* Egen musikk og lyder for TV-spillene, laget med Web Audio. Ingen lydfiler. Låtene er skrevet i laater.js, som må lastes før musikken starter.
   Lyd(nøkkel for av/på, spillet i SPILLELISTE)
   LYD.musikk('lobby' | 'intro' | 'spill' | 'finale' | 'slutt' | 'rom:<rom i ForgeEscape>' | null, () => 0..1, () => sekunder igjen, id)   trekker en låt fra spillets liste. Andre felt sier hvor mye av tiden som er brukt, og musikken bygger seg opp etter det.
      Tredje felt gir sekundene som er igjen på klokka på skjermen, eller null uten klokke. Hammeren legges på sekundene. Fjerde felt er spørsmålet eller runden: nytt spørsmål gir ny låt
   LYD.demp(0..1) senker musikken en stund, når spillet har egne toner spillerne må høre
   LYD.nedtell(igjen, maks) kalles hver gang klokka tegnes: tikker idet tallet skifter, for de siste maks sekundene
   LYD.fx('slag' | 'trykk' | 'tikk' | 'rett' | 'feil' | 'seier'), LYD.sett(true/false), LYD.paa
   LYD.tv() på TV-sidene: vekker lyden når nettleseren eller maskinen har stoppet den, og sier fra på skjermen når det trengs et trykk eller lyden er slått av */
'use strict';
function Lyd(nokkel, stil = 'felles', ac) {
  const HZ = n => 440 * 2 ** ((n - 69) / 12); let c = ac || null, ut, stoy, spor = null, sak, dempet = 1, del = () => 0, rest = () => null, steg = 0, neste = 0, ur, mus, bunn = 0, skyv = null, tikket = 0;
  let paa = true; try { paa = localStorage.getItem(nokkel) !== 'false' } catch (e) {}
  function start() {
    if (!c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; c = new A() }
    if (!ut) {
      const k = c.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 4; ut = c.createGain(); ut.gain.value = paa ? .8 : 0; ut.connect(k); k.connect(c.destination);
      const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; stoy = b;
    }
    if (c.state !== 'running' && c.state !== 'closed' && !ac) c.resume().catch(() => {}); return true;
  }
  const kurve = (t, v, inn, l) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + inn); g.gain.exponentialRampToValueAtTime(.0001, t + l); return g };
  function tone(t, f, v, l, type = 'triangle', inn = .005, filter = 0, mal = mus) { const o = c.createOscillator(), g = kurve(t, v, inn, l); o.type = type; o.frequency.value = f; if (filter) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = filter; o.connect(q); q.connect(g) } else o.connect(g); g.connect(mal); o.start(t); o.stop(t + l + .02); return o }
  /* Hammer mot stål: skjeve overtoner som dør raskt */
  const stal = (t, f, v, l, mal = mus) => { [[1, 1], [2.76, .55], [5.4, .3], [8.93, .14]].forEach(([k, a]) => tone(t, f * k, v * a, l / Math.sqrt(k), 'sine', .002, 0, mal)); sus(t, v * .5, .03, 5200, mal) };
  function sus(t, v, l, f, mal = mus, inn = .002) { const s = c.createBufferSource(), q = c.createBiquadFilter(), g = kurve(t, v, inn, l); s.buffer = stoy; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = .8; s.connect(q); q.connect(g); g.connect(mal); s.start(t, Math.random() * .4, l + .05) }
  const dunk = (t, v) => { const o = tone(t, 120, v, .22, 'sine', .003); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(48, t + .12) };
  /* Låtene ligger i laater.js. Her er instrumentene som spiller dem */
  const SKALA = { moll: [0, 2, 3, 5, 7, 8, 10], harm: [0, 2, 3, 5, 7, 8, 11], dor: [0, 2, 3, 5, 7, 9, 10], dur: [0, 2, 4, 5, 7, 9, 11], mix: [0, 2, 4, 5, 7, 9, 10], lyd: [0, 2, 4, 6, 7, 9, 11], fry: [0, 1, 3, 5, 7, 8, 10], fryd: [0, 1, 4, 5, 7, 8, 10], hel: [0, 2, 4, 6, 8, 10, 12], dim: [0, 2, 3, 5, 6, 8, 9] };
  const gli = (o, t, f, l) => o.frequency.exponentialRampToValueAtTime(f, t + l), sving = (o, t, l, hz, dyp) => { const v = c.createOscillator(), g = c.createGain(); v.frequency.value = hz; g.gain.value = dyp; v.connect(g); g.connect(o.frequency); v.start(t); v.stop(t + l + .02) };
  /* (tidspunkt, frekvens, styrke, lengde) */
  const INST = {
    firkant: (t, f, v, l) => tone(t, f, v * .8, Math.max(.2, l), 'square', .004, 1900, rom), sag: (t, f, v, l) => tone(t, f, v * .9, Math.max(.16, l * 1.1), 'sawtooth', .006, 420 + 700 * trykk, mus),
    klimpre: (t, f, v, l) => { tone(t, f, v, Math.max(.35, l), 'triangle', .003, 0, rom); tone(t, f * 2, v * .35, .14, 'sawtooth', .002, 2600, rom) }, bjelle: (t, f, v) => { tone(t, f, v, 1.1, 'sine', .002, 0, rom); tone(t, f * 2.76, v * .28, .5, 'sine', .002, 0, rom); tone(t, f * 5.4, v * .1, .2, 'sine', .002, 0, rom) },
    marimba: (t, f, v) => { tone(t, f, v * 1.2, .38, 'sine', .002, 0, rom); tone(t, f * 4, v * .3, .09, 'sine', .001, 0, rom); sus(t, v * .2, .02, 1800, rom) }, 'fløyte': (t, f, v, l) => { const n = Math.max(.25, l); sving(tone(t, f, v, n, 'sine', .05, 0, rom), t, n, 5, f * .006); tone(t, f * 2, v * .16, n, 'sine', .06, 0, rom); sus(t, v * .1, .12, f * 2, rom, .02) },
    fele: (t, f, v, l) => { const n = Math.max(.24, l * 1.1); sving(tone(t, f, v * .6, n, 'sawtooth', .03, 2400, rom), t, n, 6, f * .007); tone(t, f * 1.004, v * .4, n, 'sawtooth', .04, 1700, rom) }, messing: (t, f, v, l) => { const n = Math.max(.2, l); tone(t, f, v * .7, n, 'sawtooth', .02, f * 3.2, rom); tone(t, f * .997, v * .5, n, 'square', .03, f * 2, rom) },
    trekkspill: (t, f, v, l) => { const n = Math.max(.25, l * 1.15); tone(t, f * .996, v * .45, n, 'square', .03, 2200, rom); tone(t, f * 1.005, v * .45, n, 'sawtooth', .03, 2000, rom) }, orgel: (t, f, v, l) => { const n = Math.max(.14, l); tone(t, f, v * .7, n, 'sine', .008, 0, rom); tone(t, f * 2, v * .4, n, 'sine', .008, 0, rom); tone(t, f * 3, v * .22, n, 'sine', .008, 0, rom) },
    rund: (t, f, v, l) => { tone(t, f, v * 1.3, Math.max(.3, l * 1.6), 'triangle', .008, 700, mus); tone(t, f * 2, v * .35, .2, 'sine', .006, 0, mus) }, fm: (t, f, v, l) => { const n = Math.max(.2, l * 1.2); tone(t, f, v, n, 'square', .004, 300 + 500 * trykk, mus); tone(t, f * 2, v * .3, .08, 'sawtooth', .002, 1400, mus) },
    pad: (t, f, v, l) => { tone(t, f * .997, v * .5, l * 1.1, 'sawtooth', l * .3, 900, rom); tone(t, f * 1.004, v * .5, l * 1.1, 'triangle', l * .3, 0, rom) }, 'spøk': (t, f, v, l) => { const n = Math.max(.6, l * 1.2), o = tone(t, f * .94, v, n, 'sine', .12, 0, rom); gli(o, t, f, .16); sving(o, t, n, 5.5, f * .018) } };
  /* Lydene i rommene i ForgeEscape: (tidspunkt, styrke) */
  const tilf = (a, b) => a + Math.random() * (b - a), STEMNING = {
    belg: (t, v) => { sus(t, v, 1.8, 420, mus, .8); sus(t + 2, v * .7, 1.6, 300, mus, .5) }, fjern: (t, v) => { stal(t, tilf(290, 330), v, 1.2, rom); if (Math.random() < .5) stal(t + .5, 310, v * .6, 1, rom) }, gnitring: (t, v) => { for (let i = 0; i < 4; i++) sus(t + tilf(0, .35), v * tilf(.4, 1), .02, tilf(1800, 4500)) },
    drypp: (t, v) => { const f = tilf(700, 1300); gli(tone(t, f, v, .12, 'sine', .002, 0, rom), t, f * 1.9, .09) }, rumling: (t, v) => { sus(t, v, 3.5, 90, mus, 1.2); tone(t, 44, v * .8, 3.5, 'sine', 1) }, hakke: (t, v) => { for (let i = 0; i < 3; i++) stal(t + i * .42, 640 + i * 9, v, .25, rom) }, vind: (t, v) => { const l = tilf(3, 5); sus(t, v, l, tilf(380, 700), rom, l * .45); sus(t + .6, v * .5, l, tilf(900, 1300), rom, l * .5) },
    gong: (t, v) => { stal(t, 98, v, 4, rom); tone(t, 147.5, v * .5, 3.5, 'sine', .02, 0, rom) }, boble: (t, v) => { const f = tilf(180, 420); gli(tone(t, f, v, .11, 'sine', .01, 0, rom), t, f * 2.4, .1) }, damp: (t, v) => sus(t, v, 1.4, 4200, rom, .25), bolge: (t, v) => sus(t, v, 3.2, tilf(350, 600), mus, 1.4), knirk: (t, v) => { const f = tilf(62, 90), o = tone(t, f, v, .9, 'sawtooth', .2, 650, rom); gli(o, t, f * 1.35, .5); sving(o, t, .9, 13, f * .12) },
    klokke: (t, v) => { for (let i = 0; i < 2; i++) stal(t + i * 1.6, 220, v, 2.6, rom) }, laas: (t, v) => { sus(t, v, .02, 3200, rom); tone(t, 1900, v * .4, .03, 'sine', .001, 0, rom) }, sonar: (t, v) => { sving(tone(t, 880, v, 1.8, 'sine', .01, 0, rom), t, 1.8, 3, 3); tone(t + .95, 880, v * .3, 1.4, 'sine', .02, 0, rom) }, 'ploystre': (t, v) => [311, 370, 466].forEach(f => { const o = tone(t, f, v, 2.4, 'triangle', .25, 1200, rom); gli(o, t, f * .97, 2.4) }),
    steg: (t, v) => { gli(tone(t, 95, v * 1.6, .1, 'sine', .003, 0, rom), t, 55, .08); sus(t, v * .4, .04, 700, rom) }, pip: (t, v) => tone(t, [1319, 1760, 988][Math.floor(Math.random() * 3)], v, .09, 'sine', .004, 0, rom), sand: (t, v) => sus(t, v, 2.6, 2600, rom, 1.1), tam: (t, v) => { gli(tone(t, 170, v * 1.4, .4, 'sine', .003, 0, rom), t, 85, .25); sus(t, v * .3, .05, 900, rom) },
    tikktakk: (t, v) => { const a = (steg >> 2) % 2; stal(t, a ? 1180 : 1560, v, .06); sus(t, v * .5, .015, a ? 1700 : 2600) }, urverk: (t, v) => { for (let i = 0; i < 5; i++) sus(t + i * .055, v, .012, 3800) } };
  const TOM = '', tegn = s => (s || TOM).replace(/ /g, ''), noter = s => [...tegn(s)].map((k, i, a) => { if (k === '.' || k === '-') return null; let l = 1; while (a[i + l] === '-') l++; return [parseInt(k, 36), l] });
  const lest = {}; function les(n) { if (lest[n]) return lest[n]; const L = LAATER[n], N = L.N || 16; return lest[n] = { ...L, n, N, sek: L.bpm ? 60 / L.bpm / (N === 12 ? 3 : 4) : 2 / N, v: L.v || 1, m: noter(L.mel), b: noter(L.bass), a: noter(L.arp), k: noter((L.komp || TOM).replace(/x/g, '0')), p: noter(L.puls), mot: (L.mot || []).map(noter) } }
  let L = null, rom, trykk = 0, motiv = null, sistMot = -1;
  /* Trinn i skalaen til frekvens. ned: hold bassen der høyttalere i TV-er kan gjengi den */
  const midi = d => { const s = SKALA[L.S], o = Math.floor(d / 7); return L.T + s[d - o * 7] + o * 12 }, hz = (d, o = 0) => HZ(midi(d) + o * 12), dypt = d => { let n = midi(d); while (n > 47) n -= 12; while (n < 31) n += 12; return HZ(n) };
  function takt(t) {
    const i = steg % L.N, bar = Math.floor(steg / L.N), r = L.akk ? L.akk[bar % L.akk.length] : 0, d = trykk = Math.min(1, Math.max(0, del())), sek = L.sek; if (L.stem) return stemning(t, i, bar);
    const klokket = !L.bpm, inn = x => !klokket || d >= x, omg = Math.floor(steg / (L.m.length || L.N * L.akk.length)), I = L.i, n = L.m[steg % (L.m.length || 1)], b = L.b[i], a = L.a[i], k = L.k[i], o = L.o || 0;
    if (b) INST[I[2]](t, dypt(r + b[0]), .24, b[1] * sek); if (n && inn((L.fra || 0) * .35)) INST[omg % 2 && I[1] || I[0]](t, hz(n[0], o + (L.T < 40 ? 2 : 1)), .13, n[1] * sek);
    if (a) INST[I[4]](t, hz(r % 7 + a[0], L.T < 38 ? 2 : 1), omg % 2 ? .075 : .06, sek * 1.5); if (k) for (const q of [0, 2, 4]) INST[I[3]](t, hz((r + q) % 7, L.T < 42 ? 2 : 1), .05, k[1] * sek);
    if (L.tr?.[i] === 'x') dunk(t, .3); if (L.sk?.[i] === 'x' && inn(.12)) { sus(t, .16, .11, 1700); tone(t, 185, .1, .08) } if (L.ha?.[i] === 'x' && inn(.06)) sus(t, i % 4 ? .045 : .06, .045, 7000); if (L.ti?.[i] === 'x') stal(t, i % 8 ? 1130 : 940, .024, .14);
    if (L.lyd && !i) for (const x of L.lyd) STEMNING[x](t, .05);
    if (klokket) { const h = L.N / 2; if (i % h === 0) stal(t, i ? 742 : 782, .045 * (L.h ?? 1), .22); if (d > .72 && i % 2 === 0) stal(t, i % 4 ? 1470 : 1110, .02, .08); if (d > .72 && i % h === h / 2) dunk(t, .2) } // hammeren på hvert sekund, og tettere mot slutten. Den skal ligge bak melodien (Bjørn 01.01.2027: «litt høy»)
  }
  /* Rommene i ForgeEscape: en drone, korte motiver med pauser imellom og lyder fra rommet. Alt trekkes underveis */
  function stemning(t, i, bar) {
    const N = L.N, o = 1 + (L.o || 0); if (i === 0 && bar % 4 === 0) L.drone.forEach((d, j) => { const l = L.sek * N * 4.4, f = HZ(midi(d) + (L.T < 36 ? 12 : 0)), v = .085 / (1 + j * .5); tone(t, f * .998, v, l, 'sawtooth', l * .35, 360, mus); tone(t, f * 1.003, v, l, 'triangle', l * .4, 0, mus) });
    if (L.p[i]) tone(t, dypt(0), .2, .3, 'triangle', .008, 500); if (L.tog) { if (i % 8 === 0 || i % 8 === 1) sus(t, .13, .06, 900); if (i % 8 === 4 || i % 8 === 5) sus(t, .09, .06, 600); if (i === 0) tone(t, 62, .25, .5) }
    if (!motiv && i === 0 && bar > 0 && Math.random() < .45) { let n; do n = Math.floor(Math.random() * L.mot.length); while (n === sistMot && L.mot.length > 1); sistMot = n; motiv = { n: L.mot[n], fra: steg, inst: L.i[Math.random() < .65 ? 0 : 1], o: Math.random() < .25 ? 1 : 0 } }
    if (motiv) { const x = Math.floor((steg - motiv.fra) / 2), halv = (steg - motiv.fra) % 2; if (x >= motiv.n.length) motiv = null; else if (!halv && motiv.n[x]) INST[motiv.inst](t, hz(motiv.n[x][0], o + motiv.o), .1, motiv.n[x][1] * L.sek * 2) }
    for (const [navn, hver, sjanse, v] of L.lyder) if (steg % hver === hver >> 1 && Math.random() < sjanse) STEMNING[navn](t + (hver > 4 ? Math.random() * L.sek : 0), v);
  }
  /* Neste låt fra bunken: alle spilles før noen kommer igjen, også fra kveld til kveld */
  function trekk(rolle) {
    const [rl, fast] = rolle.split(':'); if (fast) return LAATER[fast] ? fast : 'rommet'; const l = SPILLELISTE[stil]?.[rl] || SPILLELISTE.felles[rl] || SPILLELISTE.felles.lobby, kn = nokkel + '.' + stil + '.' + rl; let k = []; try { k = JSON.parse(localStorage.getItem(kn)) || [] } catch (e) {}
    if (!Array.isArray(k)) k = []; let igjen = l.filter(n => !k.includes(n)); if (!igjen.length) { k = k.slice(-1); igjen = l.length > 1 ? l.filter(n => n !== k[0]) : l } const n = igjen[Math.floor(Math.random() * igjen.length)]; try { localStorage.setItem(kn, JSON.stringify([...k, n])) } catch (e) {} return n;
  }
  /* Ny utgang for musikken, med ekko for låtene som har det */
  function buss() {
    const E = L.stem ? .5 : L.e || 0; mus = c.createGain(); mus.gain.value = nivaa(); mus.connect(ut); rom = mus; if (!E) return;
    rom = c.createGain(); rom.connect(mus); const d = c.createDelay(1), q = c.createBiquadFilter(), g = c.createGain(), inn = c.createGain(); d.delayTime.value = Math.min(.95, L.sek * (L.N === 12 ? 2 : L.N === 24 ? 4 : 3)); q.type = 'lowpass'; q.frequency.value = 2200; g.gain.value = L.stem ? .55 : .35; inn.gain.value = E; rom.connect(inn); inn.connect(d); d.connect(q); q.connect(mus); q.connect(g); g.connect(d);
  }
  const nivaa = () => 1.5 * L.v * dempet;
  /* Lyden høres litt etter at den er laget. Nettleseren sier omtrent hvor mye, men vet ikke om forsinkelsen i selve TV-en */
  const etter = () => Math.min(.4, c.outputLatency || c.baseLatency || 0);
  /* Legger stegene i musikken på klokka: steg 0, 8, 16 … høres idet tallet på skjermen skifter. Klokka i lydkortet og i maskinen går litt ujevnt mot hverandre, så små avvik jevnes ut */
  function paaKlokka() {
    const r = L.bpm ? null : rest(), ps = 1 / L.sek; if (r == null || !(r > 0)) { skyv = null; return } if (skyv == null) bunn = Math.ceil(r);
    const s = c.currentTime - etter() - (bunn - r); skyv = skyv == null || Math.abs(s - skyv) > .03 ? s : skyv + (s - skyv) * .1;
    const k = Math.max(0, Math.ceil((c.currentTime + .02 - skyv) * ps)); if (steg < k || steg > k + 16) steg = k; neste = skyv + steg / ps;
  }
  function nedtell(r, maks, spill = (n, om) => FX.tikk(c.currentTime + om)) {
    const n = Math.floor(r), om = r - n; if (n > maks || n < 1) { if (n > maks) tikket = 0; return } if (n === tikket || !paa || !start() || c.state !== 'running') return;
    const d = om - etter(); if (d < .25) { tikket = n; spill(n, Math.max(0, d)) }
  }
  function fram(til) {
    while (neste < til) {
      if (L.bpm && spor === 'lobby' && steg >= L.N * L.akk.length && neste - fra > 55 && steg % (L.N * L.akk.length) === 0) { const f = L.n; L = les(trekk(spor)); if (L.n !== f) { slipp(); buss(); steg = 0; fra = neste } else fra = neste } // lobbyen bytter låt etter et snaut minutt, ved slutten av en runde
      takt(neste); steg++; neste += L.sek;
    }
  }
  function slipp() { const g = mus; if (!g) return; g.gain.setTargetAtTime(0, c.currentTime + (L ? Math.max(0, neste - c.currentTime) : 0), .06); setTimeout(() => g.disconnect(), 2500); mus = null }
  /* id skiller ett spørsmål fra det neste. Samme navn og id etter en pause fortsetter med samme låt; ny id gir en ny låt */
  let fra = 0; function musikk(navn, f = () => 0, r = () => null, id = '') {
    del = f; rest = r; const nk = navn + '|' + id; if (navn === spor && (!navn || nk === sak)) return; clearInterval(ur); if (c && mus) { neste = 0; slipp() } spor = navn;
    if (!navn) return; if (typeof LAATER === 'undefined' || !start()) { spor = null; return } if (nk !== sak || !L) L = les(trekk(navn)); sak = nk; motiv = null; buss(); steg = 0; skyv = null; fra = neste = c.currentTime + .08;
    if (!ac) ur = setInterval(() => { if (c.state !== 'running') { neste = c.currentTime + .08; return } paaKlokka(); if (neste < c.currentTime) neste = c.currentTime + .05; fram(c.currentTime + (document.hidden ? 1.5 : .25)) }, 60);
  }
  /* Lydutgangen har stanset, for eksempel fordi TV-en var av: bygg den opp igjen og ta opp musikken der den var */
  function nystart() { const g = c; c = ut = skyv = null; try { g.close().catch(() => {}) } catch (e) {} if (start() && spor && L) { buss(); neste = c.currentTime + .08 } }
  function tv() {
    const TV = !matchMedia('(any-hover:hover) and (any-pointer:fine)').matches; let sist = -1, stille = 0, sov = 0, avTil = 0, varPaa = paa;
    document.body.insertAdjacentHTML('beforeend', '<div id="lydmld" role="status" hidden style="position:fixed;left:50%;bottom:.8rem;transform:translateX(-50%);z-index:5;pointer-events:none;background:#F9A800;color:#111;font-weight:700;font-size:1.5rem;padding:.5rem 1.4rem;border-radius:1rem;white-space:nowrap"></div>');
    const m = document.getElementById('lydmld'), si = t => { if (m.textContent !== t) m.textContent = t; m.hidden = !t };
    const sjekk = () => {
      if (varPaa !== paa) { varPaa = paa; avTil = paa ? 0 : Date.now() + 6000 }
      if (!paa) { sov = 0; return si(Date.now() < avTil ? 'Lyden på TV-en er slått av' : '') }
      if (spor && c) { if (c.state === 'closed') nystart(); else if (c.state !== 'running') c.resume().catch(() => {}); else if (c.currentTime === sist) { if (++stille > 2) { stille = 0; nystart() } } else stille = 0; sist = c.currentTime }
      sov = spor && c && c.state !== 'running' ? sov + 1 : 0; const t = document.getElementById('lydtips');
      si(sov > 2 && !(t && !t.hidden) ? TV ? 'Trykk OK på fjernkontrollen for å få lyd' : 'Klikk hvor som helst på TV-siden for å få lyd' : '');
    };
    setInterval(sjekk, 1000); document.addEventListener('visibilitychange', () => { if (!document.hidden && paa && c) start() }); navigator.mediaDevices?.addEventListener?.('devicechange', () => { if (c && paa) nystart() });
    for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => setTimeout(sjekk, 300));
  }
  const FX = {
    trykk: t => stal(t, 1040, .12, .14, ut), tikk: t => stal(t, 1487, .06, .1, ut), slag: t => { stal(t, 520, .3, 1.1, ut); const m = mus; mus = ut; dunk(t, .5); mus = m },
    rett: t => [74, 78, 81].forEach((n, i) => tone(t + i * .08, HZ(n), .2, .32, 'triangle', .005, 0, ut)), feil: t => [57, 53].forEach((n, i) => tone(t + i * .13, HZ(n), .2, .28, 'triangle', .008, 900, ut)),
    seier: t => { [62, 66, 69, 74].forEach((n, i) => { stal(t + i * .16, HZ(n + 12), .14, .7, ut); tone(t + i * .16, HZ(n), .2, .5, 'triangle', .008, 0, ut) });[62, 69, 74, 78].forEach(n => tone(t + .7, HZ(n), .13, 1.8, 'triangle', .02, 0, ut)) } };
  const fx = n => { if (!paa || !start() || !ac && c.state !== 'running') return; FX[n]((c.currentTime || 0) + .01) };
  if (!ac) for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { if (paa) start() }, true); // nettlesere krever et trykk før de spiller lyd
  return { musikk, demp(v) { if (v === dempet) return; dempet = v; if (mus && L) mus.gain.setTargetAtTime(nivaa(), c.currentTime, .15) }, get laat() { return spor && L ? L.n : null }, nedtell, fx, fram, start, tv, get paa() { return paa }, get klar() { return c?.state === 'running' }, sett(v) { paa = v; try { localStorage.setItem(nokkel, String(v)) } catch (e) {} if (v) start(); if (ut) ut.gain.setTargetAtTime(v ? .8 : 0, c.currentTime, .03) } };
}
const HOYT = av => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>${av ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M16.5 8.5a5 5 0 0 1 0 7M19.3 5.7a9 9 0 0 1 0 12.6"/>'}</svg>`;
