// Leser siden i Chrome på emulatoren: node android/test/sjekk.js <navn> <adresse> <hub|laast>
const [navn, adr, skal] = process.argv.slice(2), vent = ms => new Promise(f => setTimeout(f, ms));
(async () => { let sist = '';
  for (let i = 0; i < 16; i++, await vent(1500)) try {
    const t = (await (await fetch('http://localhost:9222/json')).json()).find(x => x.type == 'page' && x.url.startsWith(adr)); if (!t) { sist = 'ingen side'; continue }
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((a, b) => { ws.onopen = a; ws.onerror = () => b(Error('ws')) });
    ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { returnByValue: true, expression: `({vis:document.documentElement.classList.contains('laast')?'laast':document.body?.dataset.view,knapp:!!document.getElementById('kontoInn')?.offsetHeight,sw:!!navigator.serviceWorker?.controller,hele:screen.height-innerHeight<2,hoyde:innerHeight+'/'+screen.height,versjon:document.getElementById('verBtn')?.textContent})` } }));
    const r = await new Promise(f => { ws.onmessage = e => f(JSON.parse(e.data).result.result.value) }); ws.close(); sist = JSON.stringify(r);
    if (r.vis == skal && r.hele && (skal == 'hub' || r.knapp)) { console.log('ja ', navn, sist); process.exit(0) }
  } catch (e) { sist = e.message }
  console.log('NEI', navn, sist); process.exit(1) })();
