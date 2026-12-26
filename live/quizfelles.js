/* Felles for ForgeQuiz på TV (quiz-tv.html), mobil (quiz.html) og alene (quiz-solo.html) */
'use strict';
const BOK = ['A', 'B', 'C', 'D'], QT = [10, 20, 30, 45], QN = [5, 10, 15, 20];
const qregler = (o, av, k) => [o.n + ' spørsmål', o.t + ' sekunder', o.lvl[0] === 'j' ? o.lvl === 'jalle' ? 'Fra 5 til 10 år' : JUNIOR.NIVAA.find(x => x[0] === o.lvl)[1] + ' år' : 'Nivå: ' + NIVAA.find(x => x[0] === o.lvl)[1].toLowerCase(), ...(k ? [av.length ? `${k - av.length} av ${k} kategorier` : 'Alle kategorier'] : []), 'Riktig svar gir 100 poeng', ...(o.fart ? ['Rask gir opptil 100 til'] : []), ...(o.rekke ? [`★ Bonus for flere rette på rad${o.hent !== false ? ', mest nede på lista' : ''}`] : o.hent !== false ? ['Ekstra for rette på rad nede på lista'] : []), ...(o.dobbel ? ['Siste spørsmål teller dobbelt'] : [])];
const QREGEL = [['fart', 'Rask gir mer poeng'], ['rekke', '★ Bonus for flere på rad'], ['hent', 'Ekstra for rette på rad nede på lista'], ['dobbel', 'Siste spørsmål teller dobbelt'], ['auto', 'Går videre av seg selv']];
/* ForgeJunior (barnequizen) på TV bruker de samme sidene. Nivået er alderen, og TV-en kan lese opp */
const JREGEL = [['les', 'TV-en leser opp'], ...QREGEL];
const nivaRad = o => o.lvl[0] === 'j' ? MENY.seg('Alder', 'lvl', JUNIOR.NIVAA, o.lvl) : MENY.seg('Nivå', 'lvl', NIVAA, o.lvl), regelRader = o => o.lvl[0] === 'j' ? JREGEL : QREGEL;
/* Hvert tredje ordspørsmål er satt av til den som spiller alene, og vises aldri på TV. Da bruker ingen opp spørsmålene for de andre, og ingen har sett svaret før. Trenger qid fra brukt.js. */
const forSolo = b => parseInt(qid(b.q).slice(-4), 36) % 3 === 0;
/* Poeng for et riktig svar: rk = rette på rad med dette, ms = tid brukt eller null. x har f (rask teller), t (sekunder), rk (bonus på rad) og dob. Gir [poeng, bonus på rad av dem, tidsbonus av dem] */
const poengFor = (x, rk, ms) => { const g = x.dob ? 2 : 1, b = x.rk ? Math.min(50, (rk - 1) * 10) : 0; const f = x.f && ms != null ? Math.round(100 * (1 - Math.min(1, ms / x.t / 1000))) : 0; return [g * (100 + b + f), g * b, g * f] };
const sekunder = ms => (ms / 1000).toFixed(1).replace('.', ',') + '\u00a0s';
/* Innhentingsbonusen (Bjørn 26.12.2026): den som ligger i nederste halvdel og har minst to rette på rad, får 50 ekstra for to på rad, 100 for tre og 150 for fire eller flere.
   Aldri mer enn halve avstanden til den som leder, så bonusen alene gir aldri ledelsen. l = poengene til alle før spørsmålet, jeg = mine */
const innhenting = (l, jeg, rk) => { const b = rk > 1 && l.filter(t => t > jeg).length * 2 >= l.length ? Math.min(150, (rk - 1) * 50, Math.floor((Math.max(...l) - jeg) / 2)) : 0; return b < 10 ? 0 : b };
const GLOD = '<svg class="stj" viewBox="0 0 24 24" aria-label="Innhentingsbonus"><path d="M12.500 1.500c.6 4-1.700 5.700-3.500 8-1 1.300-.9 2.600-.5 3.800C7 12.700 6.300 11.300 6.200 9.800 4.500 11.500 3.500 13.600 3.500 15.500a8.500 7.500 0 0 0 17 0c0-5.500-4.500-7.500-8-14z"/></svg>';
/* Bilder (Bjørn 26.12.2026): omtrent 30 prosent av spørsmålene har et bilde eller et flagg. Plassene er tilfeldige, men antallet i en runde er fast.
   vilBilde sier om neste plass skal ha bilde. qs = de som er med, n = antall til slutt */
const BILDEANDEL = .3, medBilde = b => !!(b.im || b.fl || b.w && b.q.includes('#')), vilBilde = (qs, n) => Math.random() * (n - qs.length) < Math.round(n * BILDEANDEL) - qs.filter(medBilde).length;
/* Navnet på fotografen vises først sammen med svaret, for lisensen (CC BY 2.0) krever det */
const foto = x => `<div class="foto"><img src="bilder/${esc(x.im)}.webp" alt="Bildet spørsmålet handler om"></div>`, fotograf = x => x.im && FOTO[x.im] ? `<p class="fotograf">Foto: ${esc(FOTO[x.im])}, CC BY 2.0</p>` : '';
/* Henter bildene i lista på forhånd, og gir dem som ikke kom innen ms. harBilde: spørsmålet kan vises uten nett */
const HENTET = {}, hentBilder = async (l, ms) => { const im = l.map(x => x.im).filter(Boolean);
  await Promise.race([Promise.all(im.map(k => HENTET[k] || new Promise(f => { const i = new Image; i.onload = () => { HENTET[k] = i; f() }; i.onerror = f; i.src = `bilder/${k}.webp` }))), new Promise(f => setTimeout(f, ms))]); return im.filter(k => !HENTET[k]) }, harBilde = b => !/#b/.test(b.q) || b.q.split('#')[1].length < 6 || !!HENTET[b.q.split('#')[1]];
/* Trekker en runde og henter bildene. Kommer ikke alle, trekkes den på nytt med bare de bildene som er kommet */
async function medBilder(trekk, ms) { const l = trekk(false); return (await hentBilder(l, ms)).length ? trekk(true) : l }
/* Velger ett spørsmål fra lista f: riktig nivå, og sjelden samme gruppe eller kategori som dem som er med fra før */
const LVW = { easy: [1, .05, .002], mix: [1, 1, .6], hard: [.002, .12, 1] };
function plukk(f, qs, lvl, tommel = {}) {
  const g = {}, k = {}, st = {}; qs.forEach(b => { g[b.g] = (g[b.g] || 0) + 1; k[b.c] = (k[b.c] || 0) + 1 }); f.forEach(b => st[b.c] = (st[b.c] || 0) + 1);
  const w = f.map(b => LVW[lvl][b.l - 1] * .08 ** (g[b.g] || 0) * .4 ** (k[b.c] || 0) * (tommel[b.q] ? 2 : 1) / Math.sqrt(st[b.c])); let x = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let j = 0; j < f.length; j++) if ((x -= w[j]) < 0) return f[j]; return f[f.length - 1];
}
const nivaNavn = l => l === 'jalle' ? '5–10 år' : l[0] === 'j' ? JUNIOR.NIVAA.find(x => x[0] === l)[1] + ' år' : NIVAA.find(x => x[0] === l)[1];
