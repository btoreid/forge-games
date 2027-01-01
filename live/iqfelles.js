/* Felles for ForgeIQ på TV (iqtest-tv.html) og mobil (iqtest.html): valgene og reglene. Krever meny.js, felles.js og iqlag.js */
'use strict';
const BOK = ['A', 'B', 'C', 'D'], IQN = [6, 12, 18, 24], IQT = [10, 15, 20, 30, 45, 60], IDELER = Object.keys(IQ.DELER), DNAVN = Object.values(IQ.DELER);
const IQREGEL = [['fart', 'Raskt og riktig gir litt mer'], ['auto', 'Går videre av seg selv'], ['slov', 'Kår den sløveste kniven også']];
const nivaNavn = l => NIVAA.find(x => x[0] === l)[1];
const iqregler = o => [['Oppgaver', o.n], ['Tid', `${o.t} sekunder`], ['Nivå', nivaNavn(o.lvl)], ['Deler', o.off.length ? `${IDELER.length - o.off.length} av ${IDELER.length}` : 'Alle seks'], ['Alle starter på', 'IQ 100'], ...(o.fart ? [['Raskt og riktig', 'Gir litt mer']] : [])];
/* Radene i menyen. off er en liste med id-er, og knappene viser navnene */
const iqvalg = o => `${MENY.seg('Oppgaver', 'n', IQN, o.n)}${MENY.seg('Sekunder', 't', IQT, o.t)}${MENY.seg('Nivå', 'lvl', NIVAA, o.lvl)}${IQREGEL.map(([k, l]) => MENY.bryter(l, '', o[k], `data-o="${k}:"`)).join('')}${MENY.kategorier(DNAVN, o.off.map(d => IQ.DELER[d]))}`;
/* Et trykk på en rad gir nye valg, eller null når det ikke går (én del må være på) */
function iqendre(o, trykk) {
  const [k, ...r] = trykk.split(':'), v = r.join(':'), n = { ...o }; if (k === 'n' || k === 't') n[k] = +v; else if (k === 'lvl') n.lvl = v; else if (IQREGEL.some(x => x[0] === k)) n[k] = !o[k];
  else { const d = IDELER[DNAVN.indexOf(v)]; n.off = o.off.includes(d) ? o.off.filter(x => x !== d) : [...o.off, d]; if (n.off.length >= IDELER.length) return null } return n;
}
const iqgyldig = o => ({ n: IQN.includes(o.n) ? o.n : 12, t: IQT.includes(o.t) ? o.t : 30, lvl: NIVAA.some(x => x[0] === o.lvl) ? o.lvl : 'mix', fart: !!o.fart, auto: !!o.auto, slov: !!o.slov, off: (o.off || []).filter(d => IDELER.includes(d)) });
/* Slik regnes IQ-en, i lobbyen og på mobilen (reglene ligger i IQ.steg og IQ.endring) */
const iqpoeng = o => `Alle starter på 100, og det er også et vanlig resultat. Vanskelige oppgaver gir mest når du klarer dem. Lette oppgaver gir lite, men trekker mye når du bommer. Ikke noe svar teller som feil.${o.fart ? ' Raskt og riktig gir opptil 20 prosent ekstra.' : ''}`;
const pluss = n => n > 0 ? '+' + n : n < 0 ? '−' + -n : '0';
const sekunder = ms => (ms / 1000).toFixed(1).replace('.', ',') + '\u00a0s';
const KNIV = '<svg viewBox="0 0 108 40" aria-hidden="true"><path d="M2 14h34v13H6a4 4 0 0 1-4-4z" fill="#a9713c"/><circle cx="11" cy="20" r="2" fill="#3d2200"/><circle cx="27" cy="20" r="2" fill="#3d2200"/><path d="M36 11h52c10 0 17 4 18 9-7 6-16 4-22 7-3 1-6-2-9 0s-6-2-9 0-7-2-10 0-7-1-10 0-7-1-10 0z" fill="url(#iqh)"/></svg>';
