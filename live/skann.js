/* Skanner QR-koden på TV-en med kameraet: await SKANN() gir { kode, side }, { feil } eller null. Brukes av inngang.js og av forsiden (index.html), som henter fila først når noen trykker. */
'use strict';
const SKANN = (() => {
  const ROT = document.currentScript.src.replace(/[^/]*$/, ''), el = h => { const t = document.createElement('template'); t.innerHTML = h; return t.content.firstElementChild };
  document.head.append(el(`<style>#skann{position:fixed;inset:0;z-index:20;background:#000;display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:max(20px,env(safe-area-inset-top)) 16px max(20px,env(safe-area-inset-bottom));text-align:center}#skann video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#skann>*:not(video){position:relative}#skann p{margin:0;background:#0F0F0FE0;border-radius:14px;padding:12px 16px;font-weight:700}#skann i{width:min(66vw,44vh);aspect-ratio:1;border:4px solid var(--ember);border-radius:24px}#skann .kn{display:flex;gap:8px;width:100%;max-width:488px}#skann button{flex:1;min-height:58px;font-weight:700}#skann button[hidden]{display:none}#skann .zo[aria-pressed=true]{background:var(--ember);color:#111}</style>`));
  /* To lesere sammen: den i nettleseren er raskest, men finnes ikke på iPhone og svikter på noen Android-mobiler. ZXing leser også små, skrå og uskarpe koder, og ser på hele bildet, midten og et forstørret utsnitt etter tur. */
  const UTSNITT = [[1, 1920], [.7, 1200], [.4, 1000]]; // [andel av kortsiden, lengste side i piksler]
  let zx; const hentZx = () => zx ??= (async () => {
    if (!window.ZXingWASM) await new Promise((ok, nei) => { const s = document.createElement('script'); s.src = ROT + 'qrleser.js'; s.onload = ok; s.onerror = () => { s.remove(); nei(Error('qrleser')) }; document.head.append(s) });
    await ZXingWASM.prepareZXingModule({ overrides: { locateFile: () => ROT + 'qrleser.wasm' }, fireImmediately: true });
  })().catch(e => { zx = null; throw e });
  async function leser() {
    let egen = null, feil = 0, runde = 0, klar = false, c, x; const hent = hentZx().then(() => { klar = true });
    try { if ((await window.BarcodeDetector?.getSupportedFormats())?.includes('qr_code')) egen = new BarcodeDetector({ formats: ['qr_code'] }) } catch (e) {}
    if (egen) hent.catch(() => {}); else await hent;
    return async v => {
      if (egen) try { const r = await egen.detect(v); feil = 0; if (r.length) return r.map(q => q.rawValue) } catch (e) { if (++feil > 4) { egen = null; if (!klar) await hentZx().then(() => { klar = true }) } }
      if (!klar) return [];
      const [andel, maks] = UTSNITT[runde++ % UTSNITT.length], W = v.videoWidth, H = v.videoHeight, m = Math.min(W, H) * andel, w = andel < 1 ? m : W, h = andel < 1 ? m : H, k = Math.min(maks / Math.max(w, h), andel < 1 ? 2 : 1);
      if (!c) { c = document.createElement('canvas'); x = c.getContext('2d', { willReadFrequently: true }) }
      c.width = w * k; c.height = h * k; x.drawImage(v, (W - w) / 2, (H - h) / 2, w, h, 0, 0, c.width, c.height);
      return (await ZXingWASM.readBarcodes(x.getImageData(0, 0, c.width, c.height), { formats: ['QRCode'], tryInvert: false, maxNumberOfSymbols: 2 })).map(q => q.text);
    };
  }
  /* Skarpt bilde og hovedkameraet. Noen Android-mobiler gir vidvinkelen eller et kamera uten autofokus når de har flere bak. */
  const MAAL = { width: { ideal: 1920 }, height: { ideal: 1080 } }, aapne = v => navigator.mediaDevices.getUserMedia({ audio: false, video: { ...v, ...MAAL } });
  async function kamera() {
    const s = await aapne({ facingMode: 'environment' });
    try {
      const nr = l => +(/camera2? (\d+), facing back/i.exec(l)?.[1] ?? NaN), her = nr(s.getVideoTracks()[0].label); if (!(her > 0)) return s;
      const best = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput' && nr(d.label) < her).sort((a, b) => nr(a.label) - nr(b.label))[0]; if (!best) return s;
      s.getTracks().forEach(t => t.stop()); return await aapne({ deviceId: { exact: best.deviceId } }).catch(() => aapne({ facingMode: 'environment' }));
    } catch (e) { return s }
  }
  /* Fokus, zoom og lys, der mobilen lar siden styre det. applyConstraints glemmer det som ikke nevnes, så alt sendes hver gang. */
  function styring(spor) {
    const kan = spor.getCapabilities?.() || {}, na = {}, maks = Math.min(2, kan.zoom?.max || 1);
    const sett = async o => { Object.assign(na, o); try { await spor.applyConstraints({ ...MAAL, advanced: [na] }) } catch (e) {} };
    if (kan.focusMode?.includes?.('continuous')) sett({ focusMode: 'continuous' });
    return { kanZoome: maks >= 1.5, zoom: paa => sett({ zoom: paa ? maks : Math.max(1, kan.zoom.min || 1) }), morkere: () => { const e = kan.exposureCompensation; if (e?.min < 0) sett({ exposureCompensation: Math.max(e.min, -1) }) } };
  }
  /* Åpner kameraet og gir { kode, side } (side = siden i live/, '' for Forge0-100), { feil } eller null når man avbryter. Tilbakeknappen lukker kameraet, ikke siden. */
  function skann() {
    return new Promise(ferdig => {
      const d = el('<div id="skann" role="dialog" aria-label="Skann QR-koden"><video playsinline muted autoplay></video><p role="status">Starter kameraet …</p><i></i><div class="kn"><button type="button" class="zo" aria-pressed="false" hidden>Zoom</button><button type="button">Avbryt</button></div></div>'), v = d.firstChild, p = d.children[1], zo = d.querySelector('.zo'); let strom, svar = null, gaar = false, slutt = false;
      const lukket = () => { slutt = true; removeEventListener('popstate', lukket); document.removeEventListener('visibilitychange', skjult); strom?.getTracks().forEach(t => t.stop()); d.remove(); ferdig(svar) };
      const lukk = s => { if (slutt || gaar) return; gaar = true; svar = s; history.back() }, skjult = () => document.hidden && lukk(null);
      document.activeElement?.blur(); document.body.append(d); history.pushState({ skann: 1 }, ''); addEventListener('popstate', lukket); document.addEventListener('visibilitychange', skjult); d.lastChild.lastChild.onclick = () => lukk(null);
      (async () => {
        try { hentZx().catch(() => {}); strom = await kamera() }
        catch (e) { return lukk({ feil: e.name === 'NotAllowedError' ? 'Kameraet er ikke tillatt. Skriv koden.' : 'Fant ikke noe kamera. Skriv koden.' }) }
        if (slutt) return strom.getTracks().forEach(t => t.stop());
        let les; try { v.srcObject = strom; await v.play(); les = await leser() } catch (e) { return lukk({ feil: 'Skanningen virker ikke. Skriv koden.' }) }
        const HER = 'Pek kameraet mot QR-koden', st = styring(strom.getVideoTracks()[0]), fra = Date.now(), gaatt = ms => Date.now() - fra > ms; let rort = false, naer = false, mork = false, annen = 0;
        const zoom = paa => { naer = paa; zo.setAttribute('aria-pressed', paa); st.zoom(paa) };
        p.textContent = HER; zo.hidden = !st.kanZoome; zo.onclick = () => { rort = true; zoom(!naer) };
        while (!slutt && !gaar) {
          try { if (v.readyState > 1) for (const t of await les(v)) { const k = /\/live\/((?:[a-z]{1,12}\.html)?)#([A-Z]{4})$/i.exec(t); if (k) { navigator.vibrate?.(40); lukk({ kode: k[2].toUpperCase(), side: k[1].toLowerCase() }); break } annen = Date.now() } } catch (e) {}
          if (st.kanZoome && !rort && !naer && gaatt(2500)) zoom(true); // den som står nær, er ferdig før dette
          if (!mork && gaatt(5000)) { mork = true; st.morkere() } // en lys TV i et mørkt rom blir ofte utbrent
          const t = Date.now() - annen < 2500 ? 'Den QR-koden er ikke fra et Forge-spill' : gaatt(9000) ? 'Gå litt nærmere TV-en, eller skriv koden' : HER; if (p.textContent !== t) p.textContent = t;
          await new Promise(f => setTimeout(f, 60));
        }
      })();
    });
  }
  return skann;
})();
