// Leser siden i Chrome på emulatoren: node android/test/sjekk.js <navn>
const navn = process.argv[2], vent = ms => new Promise(f => setTimeout(f, ms));
(async () => { let sist = '';
  for (let i = 0; i < 20; i++, await vent(1500)) try {
    const t = (await (await fetch('http://localhost:9222/json')).json()).find(x => x.type == 'page' && x.url.startsWith('http://localhost:8123/')); if (!t) { sist = 'ingen side'; continue }
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((a, b) => { ws.onopen = a; ws.onerror = () => b(Error('ws')) });
    ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { returnByValue: true, expression: `({vis:document.body?.dataset.view,best:localStorage['forgeslide.best'],vann:localStorage['forgewater.solved'],navn:localStorage['forge100.log'],app:localStorage['forge.app'],ref:document.referrer,modus:matchMedia('(display-mode: fullscreen)').matches,hoyde:innerHeight+'/'+screen.height,url:location.href})` } }));
    const r = await new Promise(f => { ws.onmessage = e => f(JSON.parse(e.data).result.result.value) }); ws.close(); sist = JSON.stringify(r);
    if (r.vis == 'hub' && r.best == '4321' && r.vann == '{"1":7}' && !r.navn && r.app) { console.log('ja ', navn, sist); process.exit(0) }
  } catch (e) { sist = e.message }
  console.log('NEI', navn, sist); process.exit(1) })();
