/* Egen musikk og lyder for TV-spillene, laget med Web Audio. Ingen lydfiler. Rytmen er hammer mot ambolt over en rolig bass i d-moll.
   LYD.musikk('lobby' | 'spill' | 'spill2' | 'finale' | null, () => 0..1)   andre felt sier hvor mye av tiden som er brukt, og musikken bygger seg opp etter det
   LYD.fx('slag' | 'trykk' | 'tikk' | 'rett' | 'feil' | 'seier'), LYD.sett(true/false), LYD.paa */
'use strict';
function Lyd(nokkel, ac) {
  const HZ = n => 440 * 2 ** ((n - 69) / 12); let c = ac || null, ut, stoy, spor = null, del = () => 0, steg = 0, neste = 0, ur, mus;
  let paa = true; try { paa = localStorage.getItem(nokkel) !== 'false' } catch (e) {}
  function start() {
    if (!c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; c = new A() }
    if (!ut) {
      const k = c.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 4; ut = c.createGain(); ut.gain.value = paa ? .8 : 0; ut.connect(k); k.connect(c.destination); mus = c.createGain(); mus.connect(ut);
      const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; stoy = b;
    }
    if (c.state === 'suspended' && !ac) c.resume().catch(() => {}); return true;
  }
  const kurve = (t, v, inn, l) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + inn); g.gain.exponentialRampToValueAtTime(.0001, t + l); return g };
  function tone(t, f, v, l, type = 'triangle', inn = .005, filter = 0, mal = mus) { const o = c.createOscillator(), g = kurve(t, v, inn, l); o.type = type; o.frequency.value = f; if (filter) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = filter; o.connect(q); q.connect(g) } else o.connect(g); g.connect(mal); o.start(t); o.stop(t + l + .02); return o }
  /* Hammer mot stål: skjeve overtoner som dør raskt */
  const stal = (t, f, v, l, mal = mus) => { [[1, 1], [2.76, .55], [5.4, .3], [8.93, .14]].forEach(([k, a]) => tone(t, f * k, v * a, l / Math.sqrt(k), 'sine', .002, 0, mal)); sus(t, v * .5, .03, 5200, mal) };
  function sus(t, v, l, f, mal = mus, inn = .002) { const s = c.createBufferSource(), q = c.createBiquadFilter(), g = kurve(t, v, inn, l); s.buffer = stoy; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = .8; s.connect(q); q.connect(g); g.connect(mal); s.start(t, Math.random() * .4, l + .05) }
  const dunk = (t, v) => { const o = tone(t, 120, v, .22, 'sine', .003); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(48, t + .12) };
  /* Takt = 16 steg. Grunntonene går over fire takter. */
  const ROT = { spill: [38, 38, 34, 36], lobby: [38, 41, 34, 36], spill2: [33, 41, 36, 43], finale: [38, 34, 36, 33] }, BPM = { lobby: 88, spill: 116, spill2: 108, finale: 132 };
  const BASS = { spill: [0, , , 0, , , 7, , 0, , , 0, , 12, , 7], spill2: [0, , 0, , , , 12, , , 0, , , 7, , 12, ,], finale: [0, , 0, 0, , , 0, , 0, , 0, 0, , , 12, 7] };
  const MEL2 = [[76, , , 72, , , 69, , , , 72, , 74, , 76, ,], [77, , , 72, , , 69, , , , 72, , 74, , 72, ,], [79, , , 76, , , 72, , , , 74, , 76, , 79, ,], [74, , , 71, , , 67, , , , 71, , 74, , 71, ,]], MEL1 = [[69, , , 74, , , 72, , , 69, , , 67, , 65, ,], [, , 65, , , 69, , , 74, , , 72, , , 69, ,], [70, , , 74, , , 77, , , 74, , , 72, , 70, ,], [, , 67, , , 72, , , 76, , , 74, , , 72, ,]];
  function takt(t) {
    const i = steg % 16, m = (steg >> 4) % 4, r = ROT[spor][m], MEL = spor === 'spill2' ? MEL2 : MEL1, bass = BASS[spor], fin = spor === 'finale', d = Math.min(1, Math.max(0, del()));
    if (spor === 'lobby') {
      if (i % 8 === 0) tone(t, HZ(r), .28, 1.1, 'triangle', .02, 500); if (i === 4 || i === 12) stal(t, 880, .045, .35); if (i % 16 === 0) sus(t, .05, 1.6, 420, mus, .7); // belgen
      const n = MEL[m][i]; if (n && i % 2 === 0 || n && m % 2) tone(t, HZ(n), .1, .5, 'triangle', .008);
    } else {
      if (bass[i] !== undefined) tone(t, HZ(r + bass[i]), spor === 'spill2' ? .2 : .3, .24, 'sawtooth', .006, 420 + d * 700); if (i % (fin ? 4 : 8) === 0) dunk(t, fin ? .4 : .5);
      if (i === 4 || i === 12) stal(t, 740, .13, .4); if ((fin || d > .25) && i % 4 === 2) sus(t, .06, .05, 7000);
      if (d > (fin ? .15 : .4)) { let n = MEL[m][i]; if (n && fin && m > 1) n -= m === 2 ? 0 : 3; if (n) tone(t, HZ(n), .12, .22, 'square', .004, 1800) }
      if (d > .72 && i % 2 === 0) stal(t, i % 4 ? 1480 : 1110, .05, .12); if (d > .72 && i % 4 === 2) dunk(t, .28);
    }
  }
  function fram(til) { while (neste < til) { takt(neste); steg++; neste += 60 / BPM[spor] / 4 } }
  function musikk(navn, f = () => 0) {
    del = f; if (navn === spor) return; clearInterval(ur); const g = mus; spor = navn;
    if (c && g) { g.gain.setTargetAtTime(0, c.currentTime, .06); mus = c.createGain(); mus.gain.value = navn === 'lobby' ? 1.4 : 1.7; mus.connect(ut); setTimeout(() => g.disconnect(), 1500) }
    if (!navn || !start()) return; if (mus.gain.value === 1) mus.gain.value = .8; steg = 0; neste = c.currentTime + .08;
    if (!ac) ur = setInterval(() => { if (c.state !== 'running') { neste = c.currentTime + .08; return } if (neste < c.currentTime) neste = c.currentTime + .05; fram(c.currentTime + (document.hidden ? 1.5 : .25)) }, 60);
  }
  const FX = {
    trykk: t => stal(t, 1040, .12, .14, ut), tikk: t => stal(t, 1480, .09, .1, ut), slag: t => { stal(t, 520, .3, 1.1, ut); const m = mus; mus = ut; dunk(t, .5); mus = m },
    rett: t => [74, 78, 81].forEach((n, i) => tone(t + i * .08, HZ(n), .2, .32, 'triangle', .005, 0, ut)), feil: t => [57, 53].forEach((n, i) => tone(t + i * .13, HZ(n), .2, .28, 'triangle', .008, 900, ut)),
    seier: t => { [62, 66, 69, 74].forEach((n, i) => { stal(t + i * .16, HZ(n + 12), .14, .7, ut); tone(t + i * .16, HZ(n), .2, .5, 'triangle', .008, 0, ut) });[62, 69, 74, 78].forEach(n => tone(t + .7, HZ(n), .13, 1.8, 'triangle', .02, 0, ut)) } };
  const fx = n => { if (!paa || !start() || !ac && c.state !== 'running') return; FX[n]((c.currentTime || 0) + .01) };
  if (!ac) for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { if (paa) start() }); // nettlesere krever et trykk før de spiller lyd
  return { musikk, fx, fram, start, get paa() { return paa }, get klar() { return c?.state === 'running' }, sett(v) { paa = v; try { localStorage.setItem(nokkel, String(v)) } catch (e) {} if (v) start(); if (ut) ut.gain.setTargetAtTime(v ? .8 : 0, c.currentTime, .03) } };
}
const HOYT = av => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>${av ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M16.5 8.5a5 5 0 0 1 0 7M19.3 5.7a9 9 0 0 1 0 12.6"/>'}</svg>`;
