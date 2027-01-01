// Låtene i live/laater.js: notene går opp, hvert spørsmål får ny låt, pause fortsetter samme låt, lobbyen bytter, og hvert rom i ForgeEscape har sin egen stemning
const { chromium } = require('playwright'), path = require('path'), live = path.join(__dirname, '../../live/'), { LAATER, SPILLELISTE } = require(live + 'laater.js'), ESC = require(live + 'escape.js');
let feil = 0; const sjekk = (ok, t) => { console.log(ok ? 'ok  ' : 'ERR ', t); if (!ok) feil = 1 }, ren = s => s.replace(/ /g, '');
const galt = []; for (const [n, L] of Object.entries(LAATER)) {
  const N = L.N || 16; for (const k of ['bass', 'komp', 'arp', 'tr', 'sk', 'ha', 'ti', 'puls']) if (L[k] && ren(L[k]).length !== N) galt.push(`${n} ${k}`); if (L.stem) { if (!L.mot.length || !L.lyder.length) galt.push(n); continue }
  if (L.mel) { const t = L.mel.split(' '); if (t.some(x => x.length !== N) || L.akk.length % t.length && t.length % L.akk.length) galt.push(n + ' mel') } if (L.mel && !L.i[0] || L.komp && !L.i[3] || L.arp && !L.i[4]) galt.push(n + ' i');
}
sjekk(!galt.length, 'notene går opp ' + galt); sjekk(Object.values(SPILLELISTE).flatMap(x => Object.values(x).flat()).every(n => LAATER[n]), 'spillelistene peker på låter som finnes'); sjekk(Object.keys(ESC.ROM).every(r => LAATER[r]?.stem), 'alle rommene i ForgeEscape har egen stemning');
const liste = (g, r) => SPILLELISTE[g]?.[r] || SPILLELISTE.felles[r], spill = ['felles', 'hundre', 'tusen', 'iq', 'rumble', 'junior', 'escape'], like = []; spill.forEach((g, i) => spill.slice(i + 1).forEach(h => { if (liste(g, 'lobby').every(n => liste(h, 'lobby').includes(n))) like.push(g + '/' + h) }));
sjekk(!like.length, 'hvert spill har sin egen lobby ' + like); sjekk(!liste('hundre', 'spill').some(n => liste('felles', 'spill').includes(n)), 'Forge0-100 og ForgeQuiz deler ingen spørsmålslåter');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => sjekk(false, e.message)); await p.goto('http://localhost:8123/personvern.html'); for (const f of ['laater.js', 'lyd.js']) await p.addScriptTag({ path: live + f });
  const r = await p.evaluate(() => {
    const ny = s => Lyd('prove', s, new OfflineAudioContext(1, 44100, 44100)), l = ny('quiz'), n = SPILLELISTE.felles.spill.length, sett = []; let paus = true;
    for (let i = 0; i < n * 2; i++) { l.musikk('intro', undefined, undefined, i); l.musikk('spill', undefined, undefined, i); const a = l.laat; l.musikk(null); l.musikk('spill', undefined, undefined, i); if (l.laat !== a) paus = false; sett.push(a); l.musikk(null) }
    const e = ny('escape'); e.musikk('rom:gruva'); const rom = e.laat; e.musikk('rom:finnesikke'); const ukjent = e.laat;
    const o = ny('quiz'), lob = []; o.musikk('lobby'); for (let t = 1; t < 300; t++) { o.fram(t); if (lob.at(-1) !== o.laat) lob.push(o.laat) }
    const alle = Object.keys(LAATER).filter(x => { try { const q = ny('quiz'); q.musikk('rom:' + x, () => .9); q.fram(20); return false } catch (e) { return true } });
    const h = ny('hundre'), hs = []; for (let i = 0; i < 8; i++) { h.musikk('spill', undefined, undefined, i); hs.push(h.laat); h.musikk(null) }
    return { hs: new Set(hs).size, alle, n, forste: new Set(sett.slice(0, n)).size, rad: sett.some((x, i) => x === sett[i - 1]), paus, rom, ukjent, lob };
  });
  sjekk(!r.alle.length, 'alle låtene lar seg spille ' + r.alle); sjekk(r.forste === r.n, `${r.forste} av ${r.n} spørsmål på rad med hver sin låt`); sjekk(!r.rad, 'aldri samme låt to ganger på rad'); sjekk(r.paus, 'samme låt etter pause'); sjekk(r.hs === 8, 'Forge0-100: åtte spørsmål på rad med hver sin låt'); sjekk(r.rom === 'gruva' && r.ukjent === 'rommet', 'rommets egen stemning, og en felles for ukjente rom'); sjekk(r.lob.length > 2, 'lobbyen bytter låt: ' + r.lob);
  await b.close(); process.exit(feil);
})().catch(e => { console.log('STOPP', e.message.slice(0, 600)); process.exit(1) });
