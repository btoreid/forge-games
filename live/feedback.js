/* «Gi feedback» i alle spillene (Bjørn 1.1.2027). Brukes av index.html og alle sidene i live/, og trenger bare config.js.
   En knapp er et element med data-fb="Spillnavn" (tomt = navnet øverst på siden). Feedback.lenke er en ferdig knapp for sidene i live/.
   På mobilsidene til TV-spillene legger fila knappen inn selv: ved «Forlat spillet» i lobbyen og på sluttskjermen, og under «Avslutt» i menyen.
   Skjemaet sendes til feedback/<id> i databasen, der bare eieren kan lese. Ingen trenger å være logget inn: sendingen bruker en midlertidig bruker som slettes etterpå.
   Uten nett blir det liggende på enheten (forge.fb.ko) og sendes neste gang en side med spill åpnes. Eieren leser det på forsiden, /#feedback. */
'use strict';
const Feedback = (() => {
  const C = window.FORGE_LIVE || {}, EMU = location.hostname === 'localhost', KO = 'forge.fb.ko', UTKAST = 'forge.fb.utkast', MAKS = 2000;
  const ID = EMU ? 'http://localhost:9099/identitytoolkit.googleapis.com' : 'https://identitytoolkit.googleapis.com', API = EMU ? 'emu' : C.apiKey, DB = EMU ? 'http://localhost:9000' : (C.databaseURL || '').replace(/\/$/, '');
  const paa = EMU || !!API && /\.web\.app$|(^|\.)forgeas\.no$/.test(location.hostname); // den installerte appen har ikke nett
  const les = (k, d, l = localStorage) => { try { return JSON.parse(l.getItem(k)) ?? d } catch (e) { return d } };
  const sett = (k, v, l = localStorage) => { try { v == null ? l.removeItem(k) : l.setItem(k, JSON.stringify(v)); return true } catch (e) { return false } };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const TYPER = [['feil', 'Feil'], ['forslag', 'Forslag'], ['ros', 'Ros']], lenke = '<button type="button" class="gfb-k" data-fb="">Gi feedback</button>';
  const sideNavn = () => document.querySelector('header b, header h1')?.textContent.trim() || '';
  const versjon = () => typeof UTGAVE === 'string' ? UTGAVE : '';
  const enhet = () => { const u = navigator.userAgent, s = (u.match(/Android [\d.]+|iPhone OS [\d_]+|iPad|Windows|Mac OS X|CrOS|Linux/) || ['Ukjent'])[0].replace(/_/g, '.').replace('iPhone OS', 'iPhone, iOS'), b = (u.match(/(?:Edg|SamsungBrowser|Firefox|CriOS|Chrome|Version)\/\d+/) || [''])[0].replace('/', ' ').replace('Version', 'Safari').replace('CriOS', 'Chrome').replace('Edg ', 'Edge '); return [s, b, `${innerWidth}×${innerHeight}`].filter(Boolean).join(' · ').slice(0, 80) };
  const mittNavn = () => { const t = les('forge.live.navn', ''); if (t && typeof t === 'string') return t.slice(0, 30); try { const A = les('forge.konto', null); return (JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(A.k.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0)))).name || '').slice(0, 30) } catch (e) { return '' } };

  /* ---------- sending ---------- */
  const post = async (u, b) => { const r = await fetch(`${ID}/v1/accounts:${u}?key=${API}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b), signal: AbortSignal.timeout(8000) }); if (!r.ok) throw Error(u + ' ' + r.status); return r.json() };
  let gaar = null;
  /* Tømmer køen. Sant når alt er sendt. Det som ikke går, blir liggende i høyst 30 dager */
  const send = () => gaar ??= (async () => {
    let ko = les(KO, []).filter(x => x?.id && Date.now() - x.l < 2592e6); if (!ko.length) { sett(KO, null); return true }
    let t; try { t = (await post('signUp', { returnSecureToken: true })).idToken } catch (e) { return false }
    for (const { id, l, ...x } of ko) try {
      const r = await fetch(`${DB}/feedback/${id}.json?auth=${t}${EMU ? '&ns=forge' : ''}`, { method: 'PUT', body: JSON.stringify({ ...x, t: { '.sv': 'timestamp' } }), signal: AbortSignal.timeout(8000) });
      if (r.ok) { ko = les(KO, []).filter(y => y.id !== id); sett(KO, ko.length ? ko : null) }
    } catch (e) {}
    post('delete', { idToken: t }).catch(() => {});
    return !les(KO, []).length;
  })().finally(() => gaar = null);

  /* ---------- skjemaet ---------- */
  let D = null, fraSkjerm = null;
  function apne(spill, anker) {
    if (D) return; const om = spill || 'Forge Games', u = les(UTKAST, {}, sessionStorage), d = D = document.createElement('dialog'); fraSkjerm = anker || null;
    d.id = 'gfb'; d.setAttribute('aria-labelledby', 'gfbTittel');
    d.innerHTML = `<form><h2 id="gfbTittel">Feedback på ${esc(om)}</h2><div class="gfb-t" role="group" aria-label="Hva slags feedback">${TYPER.map(([k, t]) => `<button type="button" data-t="${k}" aria-pressed="${u.s === om && u.k === k}">${t}</button>`).join('')}</div>
<label for="gfbTekst">Hva vil du si fra om?</label><textarea id="gfbTekst" rows="5" maxlength="${MAKS}">${esc(u.s === om ? u.x : '')}</textarea>
<label for="gfbNavn">Navn, hvis du vil</label><input id="gfbNavn" maxlength="30" autocomplete="off" value="${esc(u.s === om ? u.n : mittNavn())}">
<p>Går til den som lager spillene, med spillet, versjonen og hva slags enhet du bruker. <a href="${location.pathname.includes('/live/') ? '../' : ''}personvern.html" target="_blank" rel="noopener">Personvern</a></p>
<div class="gfb-b"><button type="button" data-lukk>Avbryt</button><button type="submit">Send</button></div></form>`;
    const f = d.querySelector('form'), x = d.querySelector('#gfbTekst'), n = d.querySelector('#gfbNavn'), send1 = d.querySelector('[type=submit]'), type = () => d.querySelector('[aria-pressed=true]')?.dataset.t || '';
    const utkast = () => { send1.disabled = !x.value.trim(); sett(UTKAST, x.value.trim() ? { s: om, x: x.value, n: n.value, k: type() } : null, sessionStorage) };
    utkast(); f.oninput = utkast;
    d.onkeydown = d.onkeyup = d.onkeypress = e => e.stopPropagation(); // spillene bak hører på tastene
    d.onpointerdown = d.onpointerup = d.onpointermove = e => e.stopPropagation();
    d.onclose = () => { d.remove(); D = null };
    d.onclick = e => { e.stopPropagation(); const b = e.target.closest('button'); if (!b) return; if ('lukk' in b.dataset) d.close(); else if (b.dataset.t) { const p = b.getAttribute('aria-pressed') !== 'true'; for (const y of d.querySelectorAll('[data-t]')) y.setAttribute('aria-pressed', p && y === b); utkast() } };
    f.onsubmit = async e => {
      e.preventDefault(); e.stopPropagation(); const tekst = x.value.trim().slice(0, MAKS), navn = n.value.trim().slice(0, 30), k = type(); if (!tekst || send1.disabled) return; send1.disabled = true; send1.textContent = 'Sender …'; fraSkjerm = null;
      const id = Array.from(crypto.getRandomValues(new Uint8Array(20)), v => 'abcdefghijkmnpqrstuvwxyz23456789'[v & 31]).join('');
      if (!sett(KO, [...les(KO, []), { id, l: Date.now(), s: om.slice(0, 40), x: tekst, v: versjon().slice(0, 12), d: enhet(), ...(navn ? { n: navn } : {}), ...(k ? { k } : {}) }].slice(-20))) { send1.disabled = false; send1.textContent = 'Send'; return feil(f, 'Det er ikke plass til mer på telefonen.') }
      if (gaar) await gaar; await send(); sett(UTKAST, null, sessionStorage); const sendt = !les(KO, []).some(y => y.id === id);
      f.innerHTML = `<h2 id="gfbTittel" tabindex="-1">Takk!</h2><p role="status">${sendt ? 'Feedbacken er sendt.' : 'Feedbacken er tatt vare på og sendes av seg selv når det er kontakt.'}</p><div class="gfb-b"><button type="button" class="pri" data-lukk>Lukk</button></div>`; f.querySelector('[data-lukk]').focus();
    };
    document.body.append(d); d.showModal(); x.focus({ preventScroll: true });
  }
  const feil = (f, t) => { let p = f.querySelector('.gfb-f'); if (!p) { p = document.createElement('p'); p.className = 'gfb-f'; p.setAttribute('role', 'alert'); f.querySelector('.gfb-b').before(p) } p.textContent = t };
  document.addEventListener('click', e => { const b = e.target.closest?.('[data-fb]'); if (!b) return; e.stopPropagation(); e.preventDefault(); apne(b.dataset.fb || sideNavn(), b.closest('#m')) }, true);

  document.head.insertAdjacentHTML('beforeend', `<style>${paa ? '' : '[data-fb]{display:none!important}'}
button.gfb-k.gfb-k{min-height:44px;padding:0 8px;border:0;background:none;color:inherit;font:500 16px/1.2 Inter,system-ui,sans-serif;text-decoration:underline;text-underline-offset:3px}.nede .gfb-r{display:flex;justify-content:center;gap:4px 20px}.gfb-r>*{flex:0 1 auto;width:auto;margin:0;font-size:16px;min-height:44px!important}.nede .gfb-r>.hkn{flex:1 1 0;min-height:48px!important}.nede .gfb-r:has(.hkn){align-items:center;gap:8px}.gfb-r>.gfb-k{white-space:nowrap}p.gfb-m{margin:10px 0 0;text-align:center}
#gfb{box-sizing:border-box;width:27em;max-width:calc(100vw - 24px);max-height:calc(100dvh - 24px);overflow:auto;padding:20px;border:0;border-radius:18px;background:var(--panel);color:var(--ink);font:500 16px/1.4 Inter,system-ui,sans-serif;text-align:left}#gfb::backdrop{background:#000b}
#gfb h2{margin:0 0 14px;font:900 25px/1.15 Outfit,system-ui,sans-serif;letter-spacing:0;color:var(--ink);overflow-wrap:anywhere}#gfb p{margin:12px 0 0;color:var(--mute);font-size:14px;line-height:1.4;text-align:left}#gfb p[role=status]{color:var(--ink);font-size:16px}#gfb p.gfb-f{color:#ff9c8f}#gfb a{color:var(--ember)}
#gfb label{display:block;margin:14px 0 6px;color:var(--ink);font-size:15px;font-weight:500}#gfb textarea,#gfb input{box-sizing:border-box;display:block;width:100%;height:auto;min-height:48px;margin:0;padding:11px 12px;border:1px solid #666;border-radius:12px;background:#0f0f0f;color:var(--ink);font:500 16px/1.4 Inter,system-ui,sans-serif;text-align:left;resize:none;user-select:text;-webkit-user-select:text}
#gfb button{flex:1;min-width:0;min-height:48px;margin:0;padding:0 12px;border:0;border-radius:12px;background:#34332f;color:var(--ink);font:700 16px/1 Inter,system-ui,sans-serif;text-decoration:none}#gfb .gfb-b{display:flex;gap:10px;margin-top:16px}#gfb [type=submit],#gfb .pri{background:var(--ember);color:#111}#gfb button:disabled{opacity:.45}
#gfb .gfb-t{display:flex;gap:0;padding:3px;border-radius:13px;background:#0f0f0f}#gfb .gfb-t button{min-height:44px;border-radius:10px;background:none;color:var(--mute);font-weight:500}#gfb .gfb-t [aria-pressed=true]{background:#34332f;color:var(--ember);font-weight:700}
#gfb :focus-visible{outline:3px solid #fff;outline-offset:1px}@media(max-height:620px){#gfb{padding:14px 16px}#gfb textarea{height:84px}#gfb h2{font-size:21px;margin-bottom:10px}}</style>`);

  if (paa) {
    /* Mobilsidene til TV-spillene tegner #m på nytt hele tiden, og gjester har ingen meny. Derfor settes knappen inn her, likt på alle */
    const M = document.getElementById('m'), TV = M && document.getElementById('hb');
    if (TV) {
      const legg = () => {
        if (!M.querySelector('[data-fb]')) {
          const ut = M.querySelector('.nede>:is(.link,.hkn):is([data-x=ut],[data-x=hjem])'), bunn = M.querySelector('.nede.bunn');
          if (ut) { const r = document.createElement('div'); r.className = 'gfb-r'; ut.replaceWith(r); r.innerHTML = lenke; r.append(ut) }
          else if (bunn) bunn.insertAdjacentHTML('beforebegin', `<p class="gfb-m">${lenke}</p>`);
        }
        /* Spillet går videre bak skjemaet: lukk det, så ingen går glipp av et spørsmål. Teksten er der neste gang */
        if (D && fraSkjerm === M && !M.querySelector('[data-fb]')) D.close();
      };
      new MutationObserver(legg).observe(M, { childList: true, subtree: true }); legg();
    }
    setTimeout(() => { if (les(KO, null)) send() }, 3000); addEventListener('online', () => { if (les(KO, null)) send() });
  }
  return { paa, lenke: paa ? lenke : '', apne, send };
})();
