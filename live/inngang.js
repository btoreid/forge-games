/* Inngangen til TV-spillene på mobilen, felles for Forge0-100, ForgeQuiz og ForgeRumble: siden med TV-koden skal stå i ro, og koden kan skannes. */
'use strict';
const Inngang = (() => {
  const el = (h) => { const t = document.createElement('template'); t.innerHTML = h; return t.content.firstElementChild }, $ = s => document.querySelector(s);
  document.head.append(el(`<style>.krad{display:flex;gap:8px}.krad input{flex:1;min-width:0}.krad button{flex:none;height:54px;display:flex;align-items:center;gap:8px;font-weight:700;border:2px solid var(--ember)}.krad svg{width:24px;height:24px}
.igjen button{min-height:58px;font-weight:700;border:2px solid var(--ember)}.igjen{animation:igjen 200ms}@keyframes igjen{from{opacity:0}}main:has(input:focus) .igjen{display:none}#vb{margin-top:14px}#vb img{flex:none;width:34px;height:34px;border-radius:50%;object-fit:cover;margin-right:12px}#vb span{flex:1}
#nb{flex:0 1000 auto;min-width:44px;max-width:46vw;display:flex;align-items:center;justify-content:flex-end;gap:7px;padding:0 4px;background:none;border:0;color:var(--ink);font-size:16px}#nb svg{flex:none;width:18px;height:18px;color:var(--mute)}#nb strong{font:700 16px/1.2 Inter,system-ui,sans-serif;color:inherit;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#a header #hv{flex:none}#a header:has(#hb:not([hidden])) #hv:not(.ur){flex:0 1 auto}
body:has(#f) #nb,body:has(.bnavn) #nb{display:none}@media(max-width:519px){.trang #nb strong,.smal #nb{display:none}.trang #nb{flex:none;width:44px;padding:0;justify-content:center}header:has(#nb:not([hidden])) #hb{padding:0 10px}header:has(#hb:not([hidden])):has(#nb:not([hidden])){gap:6px}}@media(max-width:419px){#a header:has(#hb:not([hidden])):has(#nb:not([hidden]))>b{font-size:17px}}
.mnavn{white-space:nowrap}.bnavn{display:inline-grid;place-items:center;vertical-align:middle;width:48px;height:48px;min-height:0;min-width:0;margin:-12px -14px -12px -8px;padding:0;border:0;border-radius:50%;background:none;color:var(--mute)}.bnavn svg{width:22px;height:22px}
#navnd{box-sizing:border-box;width:420px;max-width:calc(100vw - 32px);margin:max(24px,10vh) auto auto;padding:20px;border:0;border-radius:18px;background:var(--panel);color:var(--ink)}#navnd::backdrop{background:#000b}#navnd h2{font:900 26px/1.1 Outfit,system-ui,sans-serif;margin:0 0 12px}#navnd input{background:#0f0f0f}#navnd form>div{display:flex;gap:8px;margin-top:14px}#navnd div button{flex:1;width:auto;min-height:52px;font-size:18px;font-weight:700}#navnd [data-nei]{background:#333}</style>`));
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
    /* QR-koden er skannet med kameraet på mobilen, og en konto er logget inn: rett inn, uten skjema. Navnet kan byttes etterpå. Den som forlot spillet og laster siden på nytt, får skjemaet */
    if (kode() && kontoInne() && (navn || fornavn()) && performance.getEntriesByType('navigation')[0]?.type === 'navigate') { $('#m').innerHTML = `<div class="midt">${SMIE.laster('Kobler til …')}</div>`; return blimed(kode(), navn || fornavn()) }
    hjem(); if (!fersk || kode()) return;
    try {
      const me = await N.uid(), s = await N.get(`rooms/${r.R}/s`); if (!s?.pl?.[me] && !s?.vk?.[me]) return lagre(RK, null);
      const f = $('#f'); if (!f || $('#f .go').disabled) return;
      const b = el(`<div class="nede igjen"><button type="button">Fortsett i spillet ${esc(r.R)}</button></div>`); b.firstChild.onclick = e => { e.target.disabled = true; e.target.textContent = 'Kobler til …'; blimed(r.R, navn) }; $('#m').append(b);
    } catch (e) {}
  }

  /* Tastaturet dekker nederste del: flytt bare når feltet man skriver i, faktisk er skjult, og først når tastaturet har falt til ro */
  let vt; const vis = () => { clearTimeout(vt); vt = setTimeout(() => { const e = document.activeElement; if (!e?.matches?.('input')) return; const a = e.getBoundingClientRect(), m = $('#m').getBoundingClientRect(), n = $('#m .nede:not(.igjen)'); if (a.top < m.top || a.bottom > m.bottom - (n?.offsetHeight || 0)) e.scrollIntoView({ block: 'center' }) }, 150) };
  /* Navnebytte, likt i alle TV-spillene: navnet med en blyant til høyre (Bjørn 2.1.2027: bare ikonet, ingen egen knapp med tekst). I lobbyen står det i «Du er med, …» (navn(n)), ellers øverst.
     Bare navnet skrives i databasen. TV-en kjenner spilleren på brukeren, så poeng, farge, plass og svar står som før.
     Et TV-spill kaller navnebytte() én gang og navnet(p.n) når det tegner. naa() gir { rom, me, pl } når man er med i et spill, ellers null. */
  const BLYANT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 3L8 18.9z"/></svg>';
  const navn = n => `<span class="mnavn">${esc(n)}<button type="button" class="bnavn" data-navn aria-label="Bytt navn">${BLYANT}</button></span>`;
  let nk = null;
  const navnet = n => { if (!nk) return; nk.hidden = false; const e = nk.firstChild; if (e.textContent !== n) { e.textContent = n; nk.setAttribute('aria-label', `Bytt navn, ${n}`) } };
  function navnebytte(o) {
    nk = el(`<button type="button" id="nb" data-navn hidden><strong></strong>${BLYANT}</button>`); $('#hv').after(nk);
    document.addEventListener('click', e => { if (e.target.closest?.('[data-navn]')) spor(o) });
  }
  function spor(o) {
    const x = o.naa(); if (!x || $('#navnd')) return;
    const d = el(`<dialog id="navnd" aria-labelledby="navnt"><form novalidate><h2 id="navnt">Bytt navn</h2><input maxlength="14" autocomplete="off" enterkeyhint="done" aria-labelledby="navnt" value="${esc(x.pl[x.me].n)}"><p class="feil" role="alert"></p><p class="mute">Poengene og plassen din følger med.</p><div><button type="button" data-nei>Avbryt</button><button class="go">Lagre</button></div></form></dialog>`), i = d.querySelector('input'), f = d.querySelector('.feil'), b = d.querySelector('.go');
    d.querySelector('[data-nei]').onclick = () => d.close(); d.onclick = e => { if (e.target === d) d.close() }; d.onclose = () => d.remove();
    d.addEventListener('keydown', e => e.stopPropagation()); // siden under tar imot tall og bokstaver som svar
    d.querySelector('form').onsubmit = async e => {
      e.preventDefault(); if (b.disabled) return; const y = o.naa(), n = i.value.trim().slice(0, 14).trim(); if (!y) return d.close();
      if (!n) { f.textContent = 'Skriv navnet ditt.'; return i.focus() }
      if (n === y.pl[y.me].n) return d.close();
      if (Object.entries(y.pl).some(([u, p]) => u !== y.me && p.n.toLowerCase() === n.toLowerCase())) { f.textContent = `${n} er opptatt. Velg et annet navn.`; return i.focus() }
      b.disabled = true; f.textContent = '';
      try { await o.N.patch(`rooms/${y.rom}/p/${y.me}`, { n }); lagre(o.NK, n); d.close(); o.beskjed('Navnet er byttet.') } catch (e) { b.disabled = false; f.textContent = 'Fikk ikke lagret. Sjekk nettet og prøv igjen.' }
    };
    document.body.append(d); d.showModal(); i.focus(); i.select();
  }
  return { skjema, bilde, feil, start, vis, navnebytte, navnet, navn };
})();
