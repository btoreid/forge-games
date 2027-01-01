/* Inngangen til TV-spillene på mobilen, felles for Forge0-100, ForgeQuiz og ForgeRumble: siden med TV-koden skal stå i ro, og koden kan skannes. */
'use strict';
const Inngang = (() => {
  const el = (h) => { const t = document.createElement('template'); t.innerHTML = h; return t.content.firstElementChild }, $ = s => document.querySelector(s);
  document.head.append(el(`<style>.krad{display:flex;gap:8px}.krad input{flex:1;min-width:0}.krad button{flex:none;height:54px;display:flex;align-items:center;gap:8px;font-weight:700;border:2px solid var(--ember)}.krad svg{width:24px;height:24px}
.igjen button{min-height:58px;font-weight:700;border:2px solid var(--ember)}.igjen{animation:igjen 200ms}@keyframes igjen{from{opacity:0}}main:has(input:focus) .igjen{display:none}#vb{margin-top:14px}#vb img{flex:none;width:34px;height:34px;border-radius:50%;object-fit:cover;margin-right:12px}#vb span{flex:1}</style>`));
  const IKON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M7 12h10"/></svg>';
  const kode = () => (location.hash.slice(1).toUpperCase().match(/^[A-Z]{4}$/) || [''])[0];
  const feil = t => { const f = $('#f'), e = $('#feil'), b = $('#f .go'); if (!f || !e) return false; e.textContent = t; b.disabled = false; b.textContent = 'Bli med'; return true };

  /* Skjemaet er tegnet: legg skanneknappen ved siden av feltet, med mindre koden alt er kjent fra QR-koden */
  function skjema() {
    if (mittBilde()) { const b = el(MENY.bryter('Vis bildet mitt på TV-en', '', visBilde(), 'id="vb"')); b.prepend(el(`<img src="${esc(mittBilde())}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">`)); b.onclick = () => { lagre('forge.live.bilde', !visBilde()); b.setAttribute('aria-pressed', visBilde()) }; $('#navn').after(b) }
    const i = $('#kode'); if (!i || kode() || !navigator.mediaDevices?.getUserMedia || !matchMedia('(any-pointer:coarse)').matches) return;
    const r = el('<div class="krad"></div>'), b = el(`<button type="button" id="sk" aria-label="Skann QR-koden på TV-en">${IKON}Skann</button>`); i.replaceWith(r); r.append(i, b);
    b.onclick = async () => { const k = await SKANN(); if (!k) return; if (k.feil) return feil(k.feil); i.value = k.kode; feil(''); if ($('#navn').value.trim()) $('#f').requestSubmit(); else $('#navn').focus() };
  }

  /* Bildet sendes for seg selv, så ingen stenges ute hvis databasen ikke tar imot det */
  const bilde = (N, sti) => { if (mittBilde()) N.patch(sti, { f: visBilde() ? mittBilde() : null }).catch(() => {}) };

  /* Åpner siden. Lastes den på nytt midt i et spill, står koden i adressen, og man går rett inn igjen. Kommer man fra forsiden, står skjemaet i ro, og et spill som fortsatt går, tilbys nederst. */
  async function start(N, RK, navn, hjem, blimed) {
    const r = les(RK, null), fersk = r && navn && Date.now() - r.t < 108e5;
    let sk = null; try { sk = sessionStorage.getItem('forge.skannet'); sessionStorage.removeItem('forge.skannet') } catch (e) {} // koden er nettopp skannet fra forsiden: rett inn når navnet er kjent
    if (navn && sk && sk === kode()) { $('#m').innerHTML = `<div class="midt">${SMIE.laster('Kobler til …')}</div>`; return blimed(sk, navn) }
    if (fersk && kode() === r.R) { $('#m').innerHTML = `<div class="midt">${SMIE.laster(Bytt.nettopp ? 'Du er fortsatt tilkoblet. Henter spillet …' : 'Kobler til …')}</div>`; return blimed(r.R, navn) }
    hjem(); if (!fersk || kode()) return;
    try {
      const me = await N.uid(), s = await N.get(`rooms/${r.R}/s`); if (!s?.pl?.[me] && !s?.vk?.[me]) return lagre(RK, null);
      const f = $('#f'); if (!f || $('#f .go').disabled) return;
      const b = el(`<div class="nede igjen"><button type="button">Fortsett i spillet ${esc(r.R)}</button></div>`); b.firstChild.onclick = e => { e.target.disabled = true; e.target.textContent = 'Kobler til …'; blimed(r.R, navn) }; $('#m').append(b);
    } catch (e) {}
  }

  /* Tastaturet dekker nederste del: flytt bare når feltet man skriver i, faktisk er skjult, og først når tastaturet har falt til ro */
  let vt; const vis = () => { clearTimeout(vt); vt = setTimeout(() => { const e = document.activeElement; if (!e?.matches?.('input')) return; const a = e.getBoundingClientRect(), m = $('#m').getBoundingClientRect(), n = $('#m .nede:not(.igjen)'); if (a.top < m.top || a.bottom > m.bottom - (n?.offsetHeight || 0)) e.scrollIntoView({ block: 'center' }) }, 150) };
  return { skjema, bilde, feil, start, vis };
})();
