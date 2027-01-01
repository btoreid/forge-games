/* Teller ubrukte spørsmål i hver bank: node tools/live/sporsmal-vakt.js [grense i prosent]
   Skriver én linje per bank, og «lite=…» med tittelen på varselet når en bank er under grensen. Brukes av .github/workflows/sporsmal.yml */
const fs = require('fs'), path = require('path'), rot = path.join(__dirname, '../..'), les = f => fs.readFileSync(path.join(rot, 'live', f), 'utf8');
const kjor = (kode, ut) => new Function('window', 'localStorage', 'les', 'lagre', kode + ';return ' + ut);
const CFG = (() => { const w = {}; new Function('window', les('config.js'))(w); return w.FORGE_LIVE })();
const qid = kjor(les('brukt.js'), 'qid')();
const BANKER = [['Forge0-100', 'bank.js', 'BANK'], ['Forge0-1000', 'tusenbank.js', 'BANK'], ['ForgeQuiz (ordspørsmål)', 'quizbank.js', 'QBANK.filter(b => !forSolo(b))'], ['ForgeIQ', 'iqbank.js', 'IQBANK']];
(async () => {
  const post = async (p, b) => { const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:${p}?key=${CFG.apiKey}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }); if (!r.ok) throw Error(p + ' ' + r.status); return r.json() };
  const { idToken } = await post('signUp', { returnSecureToken: true });
  let d; try { const r = await fetch(`${CFG.databaseURL}/brukt.json?auth=${idToken}`); if (!r.ok) throw Error('brukt ' + r.status); d = await r.json() || {} } finally { await post('delete', { idToken }).catch(() => {}) }
  const grense = +(process.argv[2] || 15);
  for (const [navn, fil, v] of BANKER) { const b = kjor(les(fil) + les('brukt.js') + les('quizfelles.js'), v)(), n = b.filter(x => !d[qid(x.q)]).length, p = Math.floor(n / b.length * 100); console.log(`${navn}: ${n} av ${b.length} er ubrukte (${p} prosent)`); if (p < grense) console.log(`lite=${navn}`) }
})().catch(e => { console.error(e.message); process.exit(1) });
