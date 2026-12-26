/* Gjør et spørsmål til fire valg. Brukes av quiz-tv.html, og testes av tools/test/quiz-valg.js.
   Ordspørsmål: riktig svar og tre av de gale, i tilfeldig rekkefølge. Tallspørsmål fra Forge0-100: tre tall i nærheten, sortert. */
'use strict';
const VALG = (() => {
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), blandet = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = rnd(0, i);[l[i], l[j]] = [l[j], l[i]] } return l };
  const AAR = / Svar med de to siste sifrene( i årstallet)?\.$/;
  const PST = /[Hh]vor (mange|stor) prosent/;
  const helt = b => b.y ? +b.n.match(/\d{3,4}/)[0] : b.a; // hele årstallet
  /* Tre andre tall fra lista som ligger nærmest, med litt tilfeldighet */
  const fraListe = (a, l) => { const n = [...new Set(l)].filter(x => x !== a).sort((x, y) => Math.abs(x - a) - Math.abs(y - a)).slice(0, 6); return blandet(n).slice(0, 3) };
  /* Riktig svar havner like ofte på hver plass: k tall legges under og resten over */
  function rundt(a, steg, min, maks, rute = 1) {
    for (let f = 0; f < 60; f++) {
      const k = rnd(0, 3), ut = []; let x = a; const hopp = () => Math.max(rute, Math.round(steg * (.7 + Math.random() * .8) / rute) * rute);
      for (let i = 0; i < k; i++) ut.push(x -= hopp()); x = a; for (let i = k; i < 3; i++) ut.push(x += hopp());
      if (ut.every(v => v >= min && v <= maks)) return ut;
    }
    const ut = []; for (let d = rute; ut.length < 3; d += rute) for (const v of [a + d, a - d]) if (v >= min && v <= maks && ut.length < 3) ut.push(v); return ut;
  }
  function tallene(b, bank, naa = new Date().getFullYear()) {
    const a = helt(b), gr = () => bank.filter(x => x.g === b.g).map(helt);
    if (['olsommer', 'olvinter', 'fotballvm', 'landkode', 'atom'].includes(b.g)) return fraListe(a, gr());
    if (b.y) return rundt(a, a >= 2000 ? 3 : a >= 1950 ? 5 : a >= 1800 ? 11 : 40, 1, naa);
    if (b.g === 'bokstaver') return rundt(a, a > 20 ? 3 : 1, 3, 100);
    if (b.c === 'Tall og regning' && b.g !== 'omregning') { const s = [...new Set([a + 10, a - 10, a + 1, a - 1, a + 2, a - 2, a + 5, a - 5])].filter(v => v > 0 && v !== a); return blandet(s).slice(0, 3) }
    if (b.g === 'breddegrad') return rundt(a, 9, 0, 90);
    if (b.g === 'alder') return rundt(a, 7, 15, 105);
    if (b.g === 'innsatt') return rundt(a, 5, 12, 90);
    const pst = PST.test(b.q), maks = pst ? 100 : 1e4, min = a > 2 ? 1 : 0;
    if (a <= 4) return rundt(a, 1, min, maks); if (a <= 12) return rundt(a, pst || /mtrent/.test(b.q) ? 3 : 1.6, min, maks);
    if (a >= 20 && a % 10 === 0) return rundt(a, a >= 50 ? 12 : 9, a >= 40 ? 10 : 5, maks, a >= 40 ? 10 : 5);
    return a >= 15 && a % 5 === 0 ? rundt(a, Math.max(5, a * .2), 5, maks, 5) : pst && a > 90 ? rundt(a, 4, min, maks) : rundt(a, Math.max(2.4, a * .17), min, maks);
  }
  /* Gir { q, c, l, e, valg: [4 tekster], r: hvilken som er riktig, fl: flagget eller im: bildet som vises, hvis det er noe } */
  const fast = t => String(t).replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0');
  function lag(b, bank) { const x = bygg(b, bank); return { ...x, q: fast(x.q), e: fast(x.e), valg: x.valg.map(fast) } }
  function bygg(b, bank) {
    if (b.w) { let valg = blandet([b.r, ...blandet(b.w).slice(0, 3)]); if (valg.every(x => /^\d[\d ]*( [a-zæøå%]+)?$/.test(x))) valg.sort((x, y) => parseInt(x.replace(/\s/g, '')) - parseInt(y.replace(/\s/g, ''))); const [q, fl] = b.q.split('#'); return { q, ...(!fl ? {} : fl.length > 5 ? { im: fl } : { fl }), c: b.c, l: b.l, g: b.g, e: b.e, valg, r: valg.indexOf(b.r) } }
    const a = helt(b), pst = PST.test(b.q) ? ' %' : '', valg = [a, ...tallene(b, bank)].sort((x, y) => x - y);
    return { q: b.q.replace(AAR, ''), c: b.c, l: b.l, g: b.g, e: b.e || b.n && !b.y && b.n || '', tall: 1, valg: valg.map(x => x + pst), r: valg.indexOf(a) };
  }
  return { lag, tallene, helt };
})();
if (typeof module !== 'undefined') module.exports = VALG;
