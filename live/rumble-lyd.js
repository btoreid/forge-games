/* Støt, hammer og smelte i ForgeRumble. Musikken og av/på-valget ligger i lyd.js. Lydene lages her og nå med Web Audio: ingen lydfiler. Nettleseren slipper dem først til etter et trykk på siden (ikke på Chromecast). */
'use strict';
const RLYD = (() => {
  let c, ut, paaslaatt = true, brus, sist = -1; const klar = () => paaslaatt && c?.state === 'running';
  function vekk() { if (!c) { const K = window.AudioContext || window.webkitAudioContext; if (!K) return; c = new K(); ut = c.createDynamicsCompressor(); ut.threshold.value = -10; ut.knee.value = 6; ut.ratio.value = 6; ut.attack.value = .002; const g = c.createGain(); g.gain.value = 1.6; ut.connect(g).connect(c.destination); brus = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = brus.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 } if (c.state === 'suspended') c.resume().catch(() => {}) }
  let pan = null; const mal = () => pan || ut;
  const tone = (f, v, l, type = 'sine', d = 0, til) => { const t = c.currentTime + d, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (til) o.frequency.exponentialRampToValueAtTime(til, t + l); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0008, t + l); o.connect(g).connect(mal()); o.start(t); o.stop(t + l + .02) };
  const sus = (f, v, l, q = 1, type = 'bandpass', d = 0) => { const t = c.currentTime + d, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = brus; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + l); s.connect(b).connect(g).connect(mal()); s.start(t, Math.random() * .4, l + .05) };
  const metall = (f, v, l, d = 0) => [1, 2.76, 5.4, 8.9].forEach((k, i) => tone(f * k, v / (i + 1.4), l / (i * .6 + 1), 'sine', d));
  const om = f => (...a) => { if (klar()) f(...a) };
  return { vekk, paa: p => { paaslaatt = p; if (p) vekk() },
    smell: om((v, x = 0) => { if (c.currentTime - sist < .035) return; sist = c.currentTime; const s = Math.min(1, v / 120); if (c.createStereoPanner) { pan = c.createStereoPanner(); pan.pan.value = Math.max(-.7, Math.min(.7, x / 130)); pan.connect(ut); const p = pan; setTimeout(() => p.disconnect(), 1200) } metall(420 + Math.random() * 160, .16 + s * .4, .12 + s * .3); sus(2600, .1 + s * .2, .05); if (s > .45) tone(110, s * .5, .14, 'sine', 0, 50); pan = null }),
    hammer: om(() => { tone(150, .9, .3, 'sine', 0, 45); metall(250, .3, .7); sus(1400, .4, .1) }),
    fres: om(() => { sus(3800, .3, .8, .6, 'highpass'); tone(240, .16, .3, 'triangle', 0, 70) }), kant: om(() => { sus(220, .5, .35, .8); tone(75, .35, .3, 'sine', 0, 40) }),
    malm: om(() => { tone(1180, .16, .16); tone(1770, .16, .3, 'sine', .07) }), klar: om(() => metall(880, .15, .16)), tikk: om((s, d) => metall(s === 1 ? 760 : 560, .2 + (5 - s) * .02, .11, d)),
    vinn: om(() => [392, 494, 587, 784].forEach((f, i) => { tone(f, .2, .5, 'triangle', i * .11); tone(f * 2, .06, .4, 'sine', i * .11) })) };
})();
