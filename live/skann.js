/* Skanner QR-koden på TV-en med kameraet: await SKANN() gir { kode, side }, { feil } eller null. Brukes av inngang.js og av forsiden (index.html), som henter fila først når noen trykker. */
'use strict';
const SKANN = (() => {
  const ROT = document.currentScript.src.replace(/[^/]*$/, ''), el = h => { const t = document.createElement('template'); t.innerHTML = h; return t.content.firstElementChild };
  document.head.append(el(`<style>#skann{position:fixed;inset:0;z-index:20;background:#000;display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:max(20px,env(safe-area-inset-top)) 16px max(20px,env(safe-area-inset-bottom));text-align:center}#skann video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#skann>*:not(video){position:relative}#skann p{margin:0;background:#0F0F0FE0;border-radius:14px;padding:12px 16px;font-weight:700}#skann i{width:min(66vw,44vh);aspect-ratio:1;border:4px solid var(--ember);border-radius:24px}#skann button{width:100%;max-width:488px;min-height:58px;font-weight:700}</style>`));
  async function leser() {
    try { if ((await window.BarcodeDetector?.getSupportedFormats())?.includes('qr_code')) { const d = new BarcodeDetector({ formats: ['qr_code'] }); return async v => (await d.detect(v)).map(x => x.rawValue) } } catch (e) {}
    if (!window.jsQR) await new Promise((ok, nei) => { const s = document.createElement('script'); s.src = ROT + 'jsqr.js'; s.onload = ok; s.onerror = nei; document.head.append(s) });
    const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
    return async v => { const k = Math.min(1, 640 / Math.max(v.videoWidth, v.videoHeight)); c.width = v.videoWidth * k; c.height = v.videoHeight * k; x.drawImage(v, 0, 0, c.width, c.height); const r = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height); return r ? [r.data] : [] };
  }
  /* Åpner kameraet og gir { kode, side } (side = siden i live/, '' for Forge0-100), { feil } eller null når man avbryter. Tilbakeknappen lukker kameraet, ikke siden. */
  function skann() {
    return new Promise(ferdig => {
      const d = el('<div id="skann" role="dialog" aria-label="Skann QR-koden"><video playsinline muted autoplay></video><p role="status">Starter kameraet …</p><i></i><button type="button">Avbryt</button></div>'), v = d.firstChild, p = d.children[1]; let strom, svar = null, gaar = false, slutt = false;
      const lukket = () => { slutt = true; removeEventListener('popstate', lukket); document.removeEventListener('visibilitychange', skjult); strom?.getTracks().forEach(t => t.stop()); d.remove(); ferdig(svar) };
      const lukk = s => { if (slutt || gaar) return; gaar = true; svar = s; history.back() }, skjult = () => document.hidden && lukk(null);
      document.activeElement?.blur(); document.body.append(d); history.pushState({ skann: 1 }, ''); addEventListener('popstate', lukket); document.addEventListener('visibilitychange', skjult); d.lastChild.onclick = () => lukk(null);
      (async () => {
        try { strom = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } }) }
        catch (e) { return lukk({ feil: e.name === 'NotAllowedError' ? 'Kameraet er ikke tillatt. Skriv koden.' : 'Fant ikke noe kamera. Skriv koden.' }) }
        if (slutt) return strom.getTracks().forEach(t => t.stop());
        let les; try { v.srcObject = strom; await v.play(); les = await leser() } catch (e) { return lukk({ feil: 'Skanningen virker ikke. Skriv koden.' }) }
        p.textContent = 'Pek kameraet mot QR-koden på TV-en';
        while (!slutt && !gaar) {
          try { if (v.readyState > 1) for (const t of await les(v)) { const k = /\/live\/((?:[a-z]{1,12}\.html)?)#([A-Z]{4})$/i.exec(t); if (k) { navigator.vibrate?.(40); lukk({ kode: k[2].toUpperCase(), side: k[1].toLowerCase() }); break } p.textContent = 'Den QR-koden er ikke fra et Forge-spill' } } catch (e) {}
          await new Promise(f => setTimeout(f, 120));
        }
      })();
    });
  }
  return skann;
})();
