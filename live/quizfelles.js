/* Felles for ForgeQuiz på TV (quiz-tv.html), mobil (quiz.html) og alene (quiz-solo.html) */
'use strict';
const BOK = ['A', 'B', 'C', 'D'], QT = [10, 20, 30, 45], QN = [5, 10, 15, 20];
const qregler = (o, av, k) => [o.n + ' spørsmål', o.t + ' sekunder', o.lvl[0] === 'j' ? o.lvl === 'jalle' ? 'Fra 5 til 10 år' : JUNIOR.NIVAA.find(x => x[0] === o.lvl)[1] + ' år' : 'Nivå: ' + NIVAA.find(x => x[0] === o.lvl)[1].toLowerCase(), ...(k ? [av.length ? `${k - av.length} av ${k} kategorier` : 'Alle kategorier'] : []), 'Riktig svar gir 100 poeng', ...(o.fart ? ['Rask gir opptil 100 til'] : []), ...(o.rekke ? ['★ Bonus for flere rette på rad'] : []), ...(o.dobbel ? ['Siste spørsmål teller dobbelt'] : [])];
const QREGEL = [['fart', 'Rask gir mer poeng'], ['rekke', '★ Bonus for flere på rad'], ['dobbel', 'Siste spørsmål teller dobbelt'], ['auto', 'Går videre av seg selv']];
/* ForgeJunior (barnequizen) på TV bruker de samme sidene. Nivået er alderen, og TV-en kan lese opp */
const JREGEL = [['les', 'TV-en leser opp'], ...QREGEL];
const nivaRad = o => o.lvl[0] === 'j' ? MENY.seg('Alder', 'lvl', JUNIOR.NIVAA, o.lvl) : MENY.seg('Nivå', 'lvl', NIVAA, o.lvl), regelRader = o => o.lvl[0] === 'j' ? JREGEL : QREGEL;
/* Hvert tredje ordspørsmål er satt av til den som spiller alene, og vises aldri på TV. Da bruker ingen opp spørsmålene for de andre, og ingen har sett svaret før. Trenger qid fra brukt.js. */
const forSolo = b => parseInt(qid(b.q).slice(-4), 36) % 3 === 0;
/* Poeng for et riktig svar: rk = rette på rad med dette, ms = tid brukt eller null. x har f (rask teller), t (sekunder), rk (bonus på rad) og dob. Gir [poeng, bonusen av dem] */
const poengFor = (x, rk, ms) => { const g = x.dob ? 2 : 1, b = x.rk ? Math.min(50, (rk - 1) * 10) : 0; return [g * (100 + b + (x.f && ms != null ? Math.round(100 * (1 - Math.min(1, ms / x.t / 1000))) : 0)), g * b] };
/* Velger ett spørsmål fra lista f: riktig nivå, og sjelden samme gruppe eller kategori som dem som er med fra før */
const LVW = { easy: [1, .05, .002], mix: [1, 1, .6], hard: [.002, .12, 1] };
function plukk(f, qs, lvl, tommel = {}) {
  const g = {}, k = {}, st = {}; qs.forEach(b => { g[b.g] = (g[b.g] || 0) + 1; k[b.c] = (k[b.c] || 0) + 1 }); f.forEach(b => st[b.c] = (st[b.c] || 0) + 1);
  const w = f.map(b => LVW[lvl][b.l - 1] * .08 ** (g[b.g] || 0) * .4 ** (k[b.c] || 0) * (tommel[b.q] ? 2 : 1) * (b.g === 'flagg' ? 10 : 1) / Math.sqrt(st[b.c])); let x = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let j = 0; j < f.length; j++) if ((x -= w[j]) < 0) return f[j]; return f[f.length - 1];
}
const nivaNavn = l => l === 'jalle' ? '5–10 år' : l[0] === 'j' ? JUNIOR.NIVAA.find(x => x[0] === l)[1] + ' år' : NIVAA.find(x => x[0] === l)[1];
