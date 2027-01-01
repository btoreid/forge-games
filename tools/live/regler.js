/* Legger tools/live/regler.json ut i databasen. Kjøres av .github/workflows/utlegging.yml etter at testen `regler` er grønn.
   TOKEN=<tilgangsnøkkel> node tools/live/regler.js [adresse]      (krever hele git-historikken)
   Stopper når reglene som er live aldri har stått i historikken: da er de endret for hånd og skal ikke skrus tilbake. */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const FIL = 'tools/live/regler.json', rot = path.join(__dirname, '../..'), git = (...a) => execFileSync('git', a, { cwd: rot, encoding: 'utf8', maxBuffer: 1e8 });
const sorter = v => v && typeof v == 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sorter(v[k])])) : v;
const lik = t => JSON.stringify(sorter(JSON.parse(t)));
const flat = (v, p = '', u = {}) => { for (const k in v) v[k] && typeof v[k] == 'object' ? flat(v[k], p + '/' + k, u) : u[p + '/' + k] = v[k]; return u };
(async () => {
  const ny = fs.readFileSync(path.join(rot, FIL), 'utf8'), db = process.argv[2] || fs.readFileSync(path.join(rot, 'live/config.js'), 'utf8').match(/databaseURL: '([^']+)'/)[1];
  const u = new URL(db); u.pathname = '/.settings/rules.json'; const h = { authorization: 'Bearer ' + process.env.TOKEN };
  const hent = async () => { const r = await fetch(u, { headers: h }), t = await r.text(); if (!r.ok) throw Error(`Fikk ikke lest reglene som er live (${r.status}): ${t.slice(0, 300)}`); return t };
  const live = await hent(); let L; try { L = lik(live) } catch (e) { throw Error('Reglene som er live, er endret for hånd (ikke ren JSON). Legg dem inn i ' + FIL + ' først.') }
  if (L === lik(ny)) return console.log('Reglene som er live, er allerede like. Ingenting å gjøre.');
  if (git('rev-parse', '--is-shallow-repository').trim() === 'true') throw Error('Trenger hele git-historikken (fetch-depth: 0)');
  const kjent = git('log', '--format=%H', '--', FIL).trim().split('\n').find(c => { try { return lik(git('show', `${c}:${FIL}`)) === L } catch (e) { return false } });
  const a = flat(JSON.parse(live)), b = flat(JSON.parse(ny)), ulikt = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => a[k] !== b[k]);
  console.log('Forskjell mellom live og ' + FIL + ':\n' + ulikt.map(k => (k in a ? k in b ? '  endret  ' : '  fjernes ' : '  ny      ') + k).join('\n'));
  if (!kjent) throw Error('Reglene som er live, har aldri stått i ' + FIL + ' på denne grenen. Legg dem inn der først, eller kjør en nyere utlegging.');
  const r = await fetch(u, { method: 'PUT', headers: h, body: ny }); if (!r.ok) throw Error(`Reglene ble avvist (${r.status}), de gamle gjelder fortsatt: ${(await r.text()).slice(0, 500)}`);
  if (lik(await hent()) !== lik(ny)) throw Error('Reglene er sendt, men det som er live er ikke likt');
  console.log('Lagt ut. Avløste reglene fra ' + kjent.slice(0, 7) + '.');
})().catch(e => { console.log('::error::' + e.message.replace(/\n/g, ' ')); process.exit(1) });
