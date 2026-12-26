/* Inngangen til TV-spillene på mobilen, felles for Forge0-100, ForgeQuiz og ForgeRumble: siden med TV-koden skal stå i ro, og koden kan skannes. */
'use strict';
const Inngang = (() => {
  const el = (h) => { const t = document.createElement('template'); t.innerHTML = h; return t.content.firstElementChild }, $ = s => document.querySelector(s);
  document.head.append(el(`<style>.krad{display:flex;gap:8px}.krad input{flex:1;min-width:0}.krad button{flex:none;height:54px;display:flex;align-items:center;gap:8px;font-weight:700;border:2px solid var(--ember)}.krad svg{width:24px;height:24px}
.igjen button{min-height:58px;font-weight:700;border:2px solid var(--ember)}.igjen{animation:igjen 200ms}@keyframes igjen{from{opacity:0}}main:has(input:focus) .igjen{display:none}
#skann{position:fixed;inset:0;z-index:20;background:#000;display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:max(20px,env(safe-area-inset-top)) 16px max(20px,env(safe-area-inset-bottom));text-align:center}#skann video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#skann>*:not(video){position:relative}#skann p{margin:0;background:#0F0F0FE0;border-radius:14px;padding:12px 16px;font-weight:700}#skann i{width:min(66vw,44vh);aspect-ratio:1;border:4px solid var(--ember);border-radius:24px}#skann button{width:100%;max-width:488px;min-height:58px;font-weight:700}</style>`));
  const IKON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M7 12h10"/></svg>';
  const kode = () => (location.hash.slice(1).toUpperCase().match(/^[A-Z]{4}$/) || [''])[0];
  const feil = t => { const f = $('#f'), e = $('#feil'), b = $('#f .go'); if (!f || !e) return false; e.textContent = t; b.disabled = false; b.textContent = 'Bli med'; return true };

  /* Skjemaet er tegnet: legg skanneknappen ved siden av feltet, med mindre koden alt er kjent fra QR-koden */
  function skjema() {
    const i = $('#kode'); if (!i || kode() || !navigator.mediaDevices?.getUserMedia || !matchMedia('(any-pointer:coarse)').matches) return;
    const r = el('<div class="krad"></div>'), b = el(`<button type="button" id="sk" aria-label="Skann QR-koden på TV-en">${IKON}Skann</button>`); i.replaceWith(r); r.append(i, b);
    b.onclick = async () => { const k = await skann(); if (!k) return; if (k.feil) return feil(k.feil); i.value = k.kode; feil(''); if ($('#navn').value.trim()) $('#f').requestSubmit(); else $('#navn').focus() };
  }

  async function leser() {
    try { if ((await window.BarcodeDetector?.getSupportedFormats())?.includes('qr_code')) { const d = new BarcodeDetector({ formats: ['qr_code'] }); return async v => (await d.detect(v)).map(x => x.rawValue) } } catch (e) {}
    if (!window.jsQR) await new Promise((ok, nei) => { const s = document.createElement('script'); s.src = 'jsqr.js'; s.onload = ok; s.onerror = nei; document.head.append(s) });
    const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
    return async v => { const k = Math.min(1, 640 / Math.max(v.videoWidth, v.videoHeight)); c.width = v.videoWidth * k; c.height = v.videoHeight * k; x.drawImage(v, 0, 0, c.width, c.height); const r = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height); return r ? [r.data] : [] };
  }
  /* Åpner kameraet og gir { kode }, { feil } eller null når man avbryter. Tilbakeknappen lukker kameraet, ikke siden. */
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
          try { if (v.readyState > 1) for (const t of await les(v)) { const k = /\/live\/[a-z-]*(?:\.html)?#([A-Z]{4})$/i.exec(t); if (k) { navigator.vibrate?.(40); lukk({ kode: k[1].toUpperCase() }); break } p.textContent = 'Den QR-koden er ikke fra et Forge-spill' } } catch (e) {}
          await new Promise(f => setTimeout(f, 120));
        }
      })();
    });
  }

  /* Åpner siden. Lastes den på nytt midt i et spill, står koden i adressen, og man går rett inn igjen. Kommer man fra forsiden, står skjemaet i ro, og et spill som fortsatt går, tilbys nederst. */
  async function start(N, RK, navn, hjem, blimed) {
    const r = les(RK, null), fersk = r && navn && Date.now() - r.t < 108e5;
    if (fersk && kode() === r.R) { $('#m').innerHTML = `<div class="midt">${SMIE.laster('Kobler til …')}</div>`; return blimed(r.R, navn) }
    hjem(); if (!fersk || kode()) return;
    try {
      const me = await N.uid(), s = await N.get(`rooms/${r.R}/s`); if (!s?.pl?.[me]) return lagre(RK, null);
      const f = $('#f'); if (!f || $('#f .go').disabled) return;
      const b = el(`<div class="nede igjen"><button type="button">Fortsett i spillet ${esc(r.R)}</button></div>`); b.firstChild.onclick = e => { e.target.disabled = true; e.target.textContent = 'Kobler til …'; blimed(r.R, navn) }; $('#m').append(b);
    } catch (e) {}
  }

  /* Tastaturet dekker nederste del: flytt bare når feltet man skriver i, faktisk er skjult, og først når tastaturet har falt til ro */
  let vt; const vis = () => { clearTimeout(vt); vt = setTimeout(() => { const e = document.activeElement; if (!e?.matches?.('input')) return; const a = e.getBoundingClientRect(), m = $('#m').getBoundingClientRect(), n = $('#m .nede:not(.igjen)'); if (a.top < m.top || a.bottom > m.bottom - (n?.offsetHeight || 0)) e.scrollIntoView({ block: 'center' }) }, 150) };
  return { skjema, feil, start, vis };
})();
