// Leser siden i Chrome på emulatoren: node android/test/sjekk.js <navn> <adresse> <hub|laast|lenke>
const [navn, adr, skal] = process.argv.slice(2), vent = ms => new Promise(f => setTimeout(f, ms));
(async () => { let sist = '';
  for (let i = 0; i < 16; i++, await vent(1500)) try {
    const liste = await (await fetch('http://localhost:9222/json', { signal: AbortSignal.timeout(4000) })).json(), t = liste.find(x => x.type == 'page' && x.url.startsWith(skal == 'lenke' ? new URL(adr).origin : adr)); if (!t) { sist = 'ingen side, bare ' + liste.map(x => x.type + ' ' + x.url).join(' | '); continue }
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((a, b) => { ws.onopen = a; ws.onerror = () => b(Error('ws')); setTimeout(() => b(Error('ws svarer ikke')), 4000) });
    ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { returnByValue: true, expression: `({href:location.href,vis:document.documentElement.classList.contains('laast')?'laast':document.body?.dataset.view,knapp:!!document.getElementById('kontoInn')?.offsetHeight,sw:!!navigator.serviceWorker?.controller,hele:screen.height-innerHeight<2,hoyde:innerHeight+'/'+screen.height,versjon:document.getElementById('verBtn')?.textContent})` } }));
    const r = await new Promise((f, b) => { ws.onmessage = e => f(JSON.parse(e.data).result.result.value); setTimeout(() => b(Error('siden svarer ikke')), 4000) }); ws.close(); sist = JSON.stringify(r);
    if (skal == 'lenke' ? r.href == adr && r.hele : r.vis == skal && r.sw && r.hele && (skal == 'hub' || r.knapp)) { console.log('ja ', navn, 'forsøk ' + (i + 1), sist); process.exit(0) }
  } catch (e) { sist = e.message }
  console.log('NEI', navn, sist); process.exit(1) })();
