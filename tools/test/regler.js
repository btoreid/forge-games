// Tester databasereglene alene, uten nettleser: hvem får lese og skrive hva. Kjøres på GitHub før reglene legges ut.
// Ny gren i tools/live/regler.json: legg den til i TESTET og skriv hva som skal være lov og ikke, ellers stopper utleggingen.
const fs = require('fs'), path = require('path'), DB = 'http://127.0.0.1:9000/', NS = 'regler' + Date.now().toString(36);
const TESTET = ['eier', 'stengt', 'soknad', 'medlem', 'invitasjon', 'lagring', 'brukt', 'rooms', 'feedback'];
const src = fs.readFileSync(path.join(__dirname, '../live/regler.json'), 'utf8'), R = JSON.parse(src).rules;
let feil = 0, n = 0; const krev = (t, v) => { n++; if (!v) { feil++; console.log('NEI', t) } };
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url'), T = Date.now() / 1000 | 0, NA = { '.sv': 'timestamp' };
const tok = (u, g) => `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: u, user_id: u, ...(g ? { email: u + '@test.no' } : {}), iat: T, auth_time: T, exp: T + 3600, aud: 'forge', iss: 'https://securetoken.google.com/forge', firebase: { sign_in_provider: g ? 'google.com' : 'anonymous', identities: {} } })}.`;
const kall = (m, sti, v, q = '', h) => fetch(DB + sti + '.json?ns=' + NS + q, { method: m, headers: h, body: v === undefined ? undefined : JSON.stringify(v) });
const rot = async (m, sti, v) => { const r = await kall(m, sti, v, '', { authorization: 'Bearer owner' }); if (!r.ok) throw Error('oppsett: ' + await r.text()); return r.json() };
const som = { ingen: '', eier: '&auth=' + tok('eier', 1), venn: '&auth=' + tok('venn', 1), ny: '&auth=' + tok('ny', 1), ute: '&auth=' + tok('ute', 1), gjest: '&auth=' + tok('gjest'), annen: '&auth=' + tok('annen'), ...Object.fromEntries(['to', 'tre', 'fire', 'fem'].map(x => [x, '&auth=' + tok(x, 1)])), tv: '&auth=' + tok('tv') };
const prov = (ja, hvem, m, sti, v) => kall(m, sti, v, som[hvem]).then(async r => { await r.text(); if (![200, 401].includes(r.status)) throw Error(`${m} ${sti}: uventet svar ${r.status}`); krev(`${hvem} ${m} /${sti} skal være ${ja ? 'lov' : 'stengt'}`, r.ok === ja) });
const lov = (...a) => prov(true, ...a), nei = (...a) => prov(false, ...a);

(async () => {
  // ingen regel på toppen: den ville gitt tilgang til alt under
  krev('ingen .read eller .write på toppen', !('.read' in R) && !('.write' in R));
  const grener = Object.keys(R).filter(k => k[0] !== '.');
  krev('alle grener har test: ' + grener.filter(k => !TESTET.includes(k)), grener.every(k => TESTET.includes(k)));
  krev('ingen gren er fjernet: ' + TESTET.filter(k => !grener.includes(k)), TESTET.every(k => grener.includes(k)));
  const s = await fetch(DB + '.settings/rules.json?ns=' + NS, { method: 'PUT', headers: { authorization: 'Bearer owner' }, body: src }); if (!s.ok) throw Error('reglene ble avvist: ' + await s.text());
  const K = 'a'.repeat(20), GAMMEL = 'b'.repeat(20), L = { r: 'x', f: '', z: 'z', t: NA }, ROM = { host: 'tv', t: NA }, P = { n: 'Gjest', t: 1 };
  await rot('PUT', '', { eier: 'eier', stengt: true, medlem: { eier: { h: 'google', t: 1 }, venn: { h: 'google', e: 'venn@test.no', t: 1 }, ute: { h: 'google', t: 1, av: true }, tv: { h: 'tv', n: 'Stue', k: 'AAAA', t: 1 } }, soknad: { soker: { h: 'tv', n: 'x', k: 'AAAA', t: 1 } }, lagring: { venn: { r: '1', f: '', z: 'hemmelig', t: 1 } }, invitasjon: { [K]: { t: Date.now() + 1e7 }, [GAMMEL]: { t: 1 } } });

  // uten innlogging er alt stengt, unntatt bryteren «stengt»
  await lov('ingen', 'GET', 'stengt');
  for (const h of ['ingen', 'gjest', 'venn', 'ny', 'eier']) { await nei(h, 'GET', ''); await nei(h, 'GET', 'noeannet'); await nei(h, 'PUT', 'noeannet', 1); await nei(h, 'GET', 'lagring'); await nei(h, 'GET', 'rooms'); await nei(h, 'PUT', 'eier', h) }
  for (const g of ['eier', 'soknad', 'medlem', 'invitasjon', 'brukt', 'lagring/venn', 'medlem/venn']) await nei('ingen', 'GET', g);
  for (const [g, v] of [['stengt', true], ['brukt/abcdefghijk', NA], ['rooms/AAAA', ROM], ['lagring/ny', L], ['soknad/ny', { h: 'tv', n: 'x', k: 'AAAA', t: NA }]]) await nei('ingen', 'PUT', g, v);

  // eieren
  await lov('eier', 'GET', 'eier'); await nei('venn', 'GET', 'eier');
  for (const g of ['soknad', 'medlem', 'invitasjon']) { await lov('eier', 'GET', g); for (const h of ['venn', 'ny', 'gjest']) await nei(h, 'GET', g) }
  for (const h of ['venn', 'ny', 'gjest']) { await nei(h, 'DELETE', 'stengt'); await nei(h, 'PUT', 'invitasjon/' + 'c'.repeat(20), { t: Date.now() + 1e6 }) }
  await nei('eier', 'PUT', 'invitasjon/' + 'c'.repeat(20), { t: Date.now() + 8 * 864e5 }); await lov('eier', 'PUT', 'invitasjon/' + 'c'.repeat(20), { t: Date.now() + 1e7 });

  // søknad om tilgang: bare sin egen, én gang, med sin egen adresse
  await nei('ny', 'PUT', 'soknad/annen', { h: 'google', e: 'ny@test.no', t: NA }); await nei('ny', 'PUT', 'soknad/ny', { h: 'google', e: 'eier@test.no', t: NA });
  await nei('gjest', 'PUT', 'soknad/gjest', { h: 'google', e: 'gjest@test.no', t: NA }); await nei('ny', 'PUT', 'soknad/ny', { h: 'google', e: 'ny@test.no', t: NA, x: 1 });
  await lov('ny', 'PUT', 'soknad/ny', { h: 'google', e: 'ny@test.no', t: NA }); await nei('ny', 'PUT', 'soknad/ny', { h: 'google', e: 'ny@test.no', t: NA });
  await lov('ny', 'GET', 'soknad/ny'); await nei('venn', 'GET', 'soknad/ny'); await nei('venn', 'DELETE', 'soknad/ny'); await lov('eier', 'DELETE', 'soknad/ny');

  // medlem: ingen slipper seg selv inn uten gyldig invitasjon, og en fjernet konto blir ute
  const M = i => ({ h: 'google', e: 'ny@test.no', t: NA, ...(i ? { i } : {}) });
  await nei('ny', 'PUT', 'medlem/ny', M()); await nei('ny', 'PUT', 'medlem/ny', M(GAMMEL)); await nei('ny', 'PUT', 'medlem/ny', M('d'.repeat(20))); await nei('ny', 'PUT', 'medlem/annen', M(K)); await nei('gjest', 'PUT', 'medlem/gjest', { h: 'tv', n: 'x', k: 'AAAA', t: NA });
  await nei('ute', 'DELETE', 'medlem/ute'); await nei('ute', 'PUT', 'medlem/ute', { h: 'google', e: 'ute@test.no', t: NA, i: K }); await nei('venn', 'PUT', 'medlem/venn/av', true); await nei('venn', 'DELETE', 'medlem/ute'); await nei('venn', 'GET', 'medlem/ute');
  await nei('ny', 'PUT', 'medlem/skjerm', { h: 'tv', n: 'x', k: 'BBBB', t: NA }); await nei('ute', 'PUT', 'medlem/skjerm', { h: 'tv', n: 'x', k: 'BBBB', t: NA }); await nei('venn', 'PUT', 'medlem/skjerm', { h: 'google', e: 'venn@test.no', t: NA }); await lov('venn', 'PUT', 'medlem/skjerm', { h: 'tv', n: 'x', k: 'BBBB', t: NA });

  // lagring: bare sin egen, bare Google-konto, og bare for medlemmer når det er stengt
  await lov('venn', 'GET', 'lagring/venn'); for (const h of ['eier', 'ny', 'gjest', 'ute']) await nei(h, 'GET', 'lagring/venn');
  await nei('ny', 'PUT', 'lagring/venn', { ...L, f: '1' }); await nei('ny', 'PUT', 'lagring/ny', L); await nei('ute', 'PUT', 'lagring/ute', L); await nei('gjest', 'PUT', 'lagring/gjest', L);
  await nei('venn', 'PUT', 'lagring/venn', { ...L, f: 'feil' }); await nei('venn', 'PUT', 'lagring/venn', { ...L, f: '1', x: 1 }); await lov('venn', 'PUT', 'lagring/venn', { ...L, f: '1' }); await nei('ny', 'DELETE', 'lagring/venn'); await lov('venn', 'DELETE', 'lagring/venn');

  // kode fra forgeas.no for et begrenset antall: telles ned i samme skriving som medlem, og bare da
  const KF = 'e'.repeat(20), N1 = { '.sv': { increment: -1 } }, MF = h => ({ h: 'google', e: h + '@test.no', t: NA, i: KF }), begge = h => ({ ['medlem/' + h]: MF(h), [`invitasjon/${KF}/n`]: N1 });
  await nei('eier', 'PUT', 'invitasjon/' + KF, { t: Date.now() + 1e7, f: 'ja' }); await nei('eier', 'PUT', 'invitasjon/' + KF, { t: Date.now() + 1e7, n: 101 }); await lov('eier', 'PUT', 'invitasjon/' + KF, { t: Date.now() + 1e7, f: true, n: 2 });
  await nei('to', 'PUT', 'medlem/to', MF('to')); await nei('to', 'PUT', `invitasjon/${KF}/n`, N1); await nei('to', 'PATCH', '', { 'medlem/to': MF('to'), [`invitasjon/${KF}/n`]: 2 }); await nei('to', 'PATCH', '', { 'medlem/to': MF('to'), [`invitasjon/${KF}/n`]: 0 });
  await lov('to', 'PATCH', '', begge('to')); await nei('to', 'PATCH', '', begge('to')); await nei('to', 'PUT', `invitasjon/${KF}/n`, N1); await nei('ute', 'PATCH', '', begge('ute')); await nei('venn', 'PATCH', '', begge('venn'));
  await nei('eier', 'DELETE', 'invitasjon'); // en gammel app skal ikke slette alle kodene på én gang
  const samtidig = await Promise.all(['tre', 'fire', 'fem'].map(h => kall('PATCH', '', begge(h), som[h]).then(r => r.ok))); krev('tre samtidig om siste plass: bare én slipper inn', samtidig.filter(Boolean).length === 1); krev('koden er brukt opp', await rot('GET', `invitasjon/${KF}/n`) === 0);

  // invitasjon slipper inn, og da virker lagring
  await lov('ny', 'PUT', 'medlem/ny', M(K)); await lov('ny', 'PUT', 'lagring/ny', L); await nei('ny', 'PUT', 'medlem/ny/av', true);

  // brukte spørsmål
  await lov('gjest', 'GET', 'brukt'); await nei('gjest', 'PUT', 'brukt/abcdefghijk', NA); await nei('tv', 'PUT', 'brukt/kort', NA); await nei('tv', 'PUT', 'brukt/abcdefghijk', 5); await lov('tv', 'PUT', 'brukt/abcdefghijk', NA); await nei('tv', 'DELETE', 'brukt/abcdefghijk'); await nei('tv', 'DELETE', 'brukt');

  // TV-rom: bare godkjente lager rom, og ingen andre styrer det
  await nei('gjest', 'PUT', 'rooms/AAAA', { host: 'gjest', t: NA }); await nei('tv', 'PUT', 'rooms/aaaa', ROM); await nei('tv', 'PUT', 'rooms/AAAA', { ...ROM, x: 1 }); await nei('tv', 'PUT', 'rooms/AAAA', { ...ROM, host: 'venn' }); await lov('tv', 'PUT', 'rooms/AAAA', ROM); await lov('tv', 'PUT', 'rooms/AAAA/s', { v: 1 });
  await nei('venn', 'PUT', 'rooms/AAAA', { host: 'venn', t: NA }); await nei('gjest', 'PUT', 'rooms/AAAA/s', { v: 2 }); await nei('gjest', 'DELETE', 'rooms/AAAA'); await nei('ingen', 'GET', 'rooms/AAAA/s'); await lov('gjest', 'GET', 'rooms/AAAA/s'); await nei('gjest', 'GET', 'rooms/AAAA');
  // spillerne: svaret ses bare av TV-en og den som svarte
  await lov('gjest', 'PUT', 'rooms/AAAA/p/gjest', { ...P, a: { k: 'q1', v: 50 } }); await nei('gjest', 'PUT', 'rooms/BBBB/p/gjest', P); await nei('annen', 'PUT', 'rooms/AAAA/p/gjest', P); await nei('annen', 'GET', 'rooms/AAAA/p/gjest'); await nei('annen', 'GET', 'rooms/AAAA/p'); await nei('ingen', 'GET', 'rooms/AAAA/p'); await lov('gjest', 'GET', 'rooms/AAAA/p/gjest'); await lov('tv', 'GET', 'rooms/AAAA/p');
  for (const x of [{ n: '' }, { n: 'x'.repeat(21) }, { a: { k: 'q', v: 101 } }, { c: { id: 1, k: 'x', v: 'x'.repeat(801) } }, { f: 'https://example.com/a.png' }, { x: 1 }]) await nei('gjest', 'PUT', 'rooms/AAAA/p/gjest', { ...P, ...x });
  await lov('tv', 'DELETE', 'rooms/AAAA');

  // feedback: alle innloggede kan sende, også gjester uten navn, men bare eieren kan lese og slette
  const FB = { s: 'ForgeQuiz', x: 'Knappen virker ikke', n: 'Kari', k: 'feil', v: '1.204', d: 'Android', t: NA }, F = i => 'feedback/' + String(i).padStart(20, 'f');
  await nei('ingen', 'PUT', F(1), FB); await lov('gjest', 'PUT', F(1), FB); await lov('gjest', 'PUT', F(1), FB); await lov('ute', 'PUT', F(2), { s: 'Generelt', x: 'Hei', t: NA });
  for (const h of ['ingen', 'gjest', 'annen', 'venn', 'tv']) { await nei(h, 'GET', 'feedback'); await nei(h, 'GET', F(1)); await nei(h, 'DELETE', F(1)); await nei(h, 'PUT', F(1), { ...FB, x: 'Noe annet' }); await nei(h, 'DELETE', 'feedback') }
  for (const x of [{ x: '' }, { x: 'x'.repeat(2001) }, { x: 5 }, { s: '' }, { s: 's'.repeat(41) }, { n: 'n'.repeat(31) }, { k: 'annet' }, { v: 'v'.repeat(13) }, { d: 'd'.repeat(81) }, { t: 1 }, { e: 'kari@test.no' }]) await nei('gjest', 'PUT', F(3), { ...FB, ...x });
  await nei('gjest', 'PUT', 'feedback/kort', FB); await nei('gjest', 'PUT', F(3), { s: 'ForgeQuiz', t: NA });
  // håndtert: bare eieren merker og angrer, og en håndtert melding kan ikke sendes på nytt og bli ny igjen
  const H = F(1) + '/h'; await nei('gjest', 'PUT', F(3), { ...FB, h: NA }); await nei('eier', 'PUT', F(3) + '/h', NA); await nei('eier', 'PUT', H, 5); await nei('gjest', 'PUT', H, NA); await lov('eier', 'PUT', H, NA);
  for (const h of ['ingen', 'gjest', 'venn']) { await nei(h, 'PUT', H, NA); await nei(h, 'DELETE', H) } await nei('gjest', 'PUT', F(1), FB); await lov('eier', 'DELETE', H); await lov('gjest', 'PUT', F(1), FB);
  await lov('eier', 'GET', 'feedback'); await lov('eier', 'DELETE', F(1));

  // åpen for alle innloggede når bryteren er av
  await lov('eier', 'DELETE', 'stengt'); await lov('gjest', 'PUT', 'rooms/CCCC', { host: 'gjest', t: NA }); await nei('gjest', 'PUT', 'lagring/gjest', L); await lov('eier', 'PUT', 'stengt', true);
  console.log(`${n - feil} av ${n} regeltester er riktige`); process.exit(feil ? 1 : 0);
})().catch(e => { console.log('STOPP', e.message); process.exit(1) });
