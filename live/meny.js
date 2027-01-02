/* Byggeklosser til menyene i live-spillene. Utseendet ligger i meny.css. Krever esc fra felles.js. */
'use strict';
const MENY = (() => {
  const apne = new Set(); // hvilke lister som står åpne når menyen tegnes på nytt
  document.addEventListener('toggle', e => { const i = e.target.dataset?.fold; if (i) e.target.open ? apne.add(i) : apne.delete(i) }, true);
  const navn = (t, s) => `<span>${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</span>`;
  const valg = (k, v, l, on) => `<button type="button" aria-pressed="${!!on}" data-o="${esc(k + ':' + v)}">${esc(l)}</button>`;
  const fold = (id, t, verdi, html) => `<details data-fold="${id}"${apne.has(id) ? ' open' : ''}><summary class="mrad"><span>${esc(t)}</span><b>${esc(verdi)}</b></summary>${html}</details>`;
  const knapp = (t, ikon, a, c = '') => `<button type="button" class="hkn${c ? ' ' + c : ''}" data-ik="${ikon}" ${a}><span>${esc(t)}</span></button>`;
  return {
    /* Handlinger: noe som skjer med en gang. Store knapper med ikon, øverst i menyen eller i bunnlinja, aldri nederst i det som ruller.
       ikon = et av navnene under data-ik i meny.css, a = attributtet som sier hva knappen gjør. Tomme elementer i lista hoppes over */
    knapp, handlinger: l => `<div class="hdl" role="group" aria-label="Handlinger">${l.filter(Boolean).join('')}</div>`,
    /* Bunnlinja i menyen på mobilen: Avslutt og den gule knappen side om side */
    bunn: (t, a) => `<div class="nede bunn">${knapp('Avslutt', 'ut', 'data-k="slutt" aria-label="Avslutt spillet"', 'av')}<button type="button" class="go" ${a}>${t}</button></div>`,
    /* Reglene og innstillingene som gjelder, der ingen kan trykke: en liste med navn til venstre og verdi til høyre, aldri bokser. l = [[navn, verdi], …] */
    regler: l => `<dl class="rgl${l.length > 4 ? ' mange' : ''}">${l.map(([t, v]) => `<div><dt>${esc(t)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`,
    /* Spillerne i innstillingene på TV-en: én rad per navn, med det man kan gjøre til høyre. l = [{ u, n, farge, mer }], mer = egne knapper for spillet. Tekstene må stå i html-trygg form i mer */
    spillere: (l, sjef) => l.length ? `<h3>Spillere</h3>${l.map(p => `<div class="mrad sp1"><i class="dot" style="background:${p.farge}"></i><span>${esc(p.n)}</span>${p.mer || ''}${l.length > 1 ? `<button type="button" data-gi="${esc(p.u)}" aria-pressed="${p.u === sjef}" aria-label="${p.u === sjef ? esc(p.n) + ' styrer fra mobilen' : 'La ' + esc(p.n) + ' styre'}">${p.u === sjef ? 'Styrer' : 'La styre'}</button>` : ''}<button type="button" data-kast="${esc(p.u)}" aria-label="Ta ut ${esc(p.n)}">Ta ut</button></div>`).join('')}` : '',
    forlatKnapp: knapp('Forlat spillet', 'ut', 'data-x="ut"', 'av bred'),
    /* TV-en: knappene under «Pause», og de to øverst i innstillingene. Trykkene går til samme sted som knappene øverst */
    pause(l) { const p = document.getElementById('pau'), h = `<span>Pause</span>${MENY.handlinger(l)}`; if (p.dataset.h !== h) { p.innerHTML = h; p.dataset.h = h } p.onclick = e => { if (e.target.closest('button')) document.getElementById('kn').onclick(e) } },
    avsluttKnapp: knapp('Avslutt spillet', 'ut', 'data-slutt', 'av'),
    full: () => `<button type="button" data-k="full" data-ik="full" aria-label="${document.fullscreenElement ? 'Avslutt fullskjerm' : 'Fullskjerm'}" title="${document.fullscreenElement ? 'Avslutt fullskjerm' : 'Fullskjerm'}"></button>`,
    /* Spørsmålet før et spill avsluttes, likt overalt. igang = () => om spillet fortsatt går */
    avslutt: (igang, gjor) => MENY.sikker({ t: 'Avslutte spillet?', p: () => 'Stillingen så langt blir resultatet.', ja: 'Avslutt', nei: 'Spill videre', gjelder: igang, gjor }),
    avsluttTv: () => MENY.avslutt(() => !['lobby', 'end'].includes(G.ph), () => { document.getElementById('inn').close(); kommando('slutt') }),
    forlat: (igang, gjor) => MENY.sikker({ t: 'Forlate spillet?', p: () => 'De andre spiller videre. Du kan bli med igjen med samme kode.', ja: 'Forlat', nei: 'Bli', gjelder: igang, gjor }),
    /* Ett av noen få valg. l = [[verdi, tekst], …] eller bare verdier */
    seg: (t, k, l, naa) => `<div class="mrad">${navn(t)}<div class="seg" role="group" aria-label="${esc(t)}">${l.map(x => Array.isArray(x) ? x : [x, x]).map(([v, n]) => valg(k, v, n, v === naa)).join('')}</div></div>`,
    /* Ett av mange valg, der et bilde sier mest. l = [[verdi, navn, bilde, forklaring], …] */
    bilder: (t, k, l, naa) => `<div class="bilv" role="group" aria-label="${esc(t)}">${l.map(([v, n, b, s]) => `<button type="button" data-o="${k}:${v}" aria-pressed="${v === naa}"><img src="${b}" alt="" width="640" height="360"><b>${esc(n)}</b>${s ? `<small>${esc(s)}</small>` : ''}</button>`).join('')}</div>`,
    /* Av eller på. a = attributtet som sier hva knappen gjør */
    bryter: (t, s, on, a) => `<button type="button" class="mrad br" aria-pressed="${!!on}" ${a}>${navn(t, s)}</button>`,
    lenke: (t, s, a) => `<button type="button" class="mrad vid" ${a}>${navn(t, s)}</button>`,
    fold,
    /* alle = true gir knapper for å velge og velge bort alt. Siden må da tåle at ingen kategorier er valgt (kat:* og kat:-) */
    kategorier: (K, av, alle) => fold('kat', 'Kategorier', av.length === K.length ? 'Ingen' : av.length ? `${K.length - av.length} av ${K.length}` : 'Alle', `${alle ? `<div class="kalle"><button type="button" data-o="kat:*"${av.length ? '' : ' disabled'}>Velg alle</button><button type="button" data-o="kat:-"${av.length < K.length ? '' : ' disabled'}>Velg bort alle</button></div>` : ''}<div class="ks">${K.map(k => valg('kat', k, k, !av.includes(k))).join('')}</div>`),
    /* La en annen styre: velg et navn, og bekreft med den gule knappen. l = [[id, navn, farge], …] uten den som styrer nå, valgt = id */
    styr: (l, valgt) => { const v = l.find(x => x[0] === valgt); return `<h1>La en annen styre</h1><div class="sty" role="group" aria-label="Hvem skal styre?">${l.map(([u, n, f]) => `<button type="button" data-hv="${esc(u)}" aria-pressed="${u === valgt}"><i class="dot" style="background:${f}"></i><span>${esc(n)}</span></button>`).join('')}</div><div class="nede"><button type="button" class="go" ${v ? `data-gi="${esc(v[0])}"` : 'disabled'}>${v ? `La ${esc(v[1])} styre` : 'Velg hvem som skal styre'}</button></div>` },
    /* Spør før noe som ikke kan gjøres om. x = { t: spørsmålet, p: () => teksten under, ja, nei: knappene, gjelder: () => om det fortsatt er aktuelt, gjor }.
       Lukker seg selv når det ikke gjelder lenger, og tar ikke imot trykk det første halve sekundet, så et dobbelttrykk ikke svarer ja */
    sikker(x) {
      if (document.getElementById('sikker')) return; const d = document.createElement('dialog'), t0 = performance.now(); d.id = 'sikker'; d.setAttribute('aria-labelledby', 'sikkert');
      d.innerHTML = `<h2 id="sikkert">${esc(x.t)}</h2><p>${esc(x.p())}</p><div><button type="button" data-nei autofocus>${esc(x.nei)}</button><button type="button" class="ja" data-ja>${esc(x.ja)}</button></div>`;
      const ur = setInterval(() => { if (!x.gjelder()) return d.close(); const p = d.querySelector('p'), t = x.p(); if (p.textContent !== t) p.textContent = t }, 150);
      d.onclose = () => { clearInterval(ur); d.remove() };
      d.onclick = e => { const b = e.target.closest('button'); if (performance.now() - t0 < 500 || (!b && e.target !== d)) return; const ja = b && 'ja' in b.dataset && x.gjelder(); d.close(); if (ja) x.gjor() };
      document.body.append(d); d.showModal();
    },
    /* Spørsmålene over «Vis svaret» og «Hopp over» i spillene med spørsmål. svart = () => [hvor mange som har svart, hvor mange som er med] */
    sikkerSvar: (svart, slutt, gjelder, gjor) => MENY.sikker({ t: 'Vise svaret nå?', p: () => { const [a, n] = svart(); return (a ? `${n - a} av ${n} har ikke svart ennå.` : 'Ingen har svart ennå.') + (slutt ? ' ' + slutt : '') }, ja: 'Vis svaret', nei: 'Vent på svar', gjelder, gjor }),
    sikkerHopp: (gjelder, gjor) => MENY.sikker({ t: 'Hoppe over spørsmålet?', p: () => 'Dere får et nytt spørsmål, og ingen får poeng for dette.', ja: 'Hopp over', nei: 'Behold spørsmålet', gjelder, gjor }),
    /* Lukker innstillingene på TV-en. Står alltid sist i #inn, i sin egen bunnlinje */
    ferdig: '<div class="ferdig"><button type="button" class="pri" data-lukk>Ferdig</button></div>',
    lyd: (t, on) => MENY.bryter(t, '', on, `data-k="lyd" data-v="${on ? 0 : 1}"`),
  };
})();
/* Hodet øverst på alle sidene i live/: ambolten fra logoen, «FORGE» tykk og spillnavnet tynt. Utseendet er .fhode i meny.css.
   Sidene skriver bare <h1>ForgeQuiz</h1> eller <b>ForgeQuiz</b> i <header>; versjonsknappen (#vn) fra nytt.js får stå. */
(() => {
  const AMBOLT = '<svg viewBox="0 -23.1 361.8 255.1" aria-hidden="true"><path fill-rule="evenodd" d="M0 21.8H111.6V101.1H53.5L0 47.1ZM246.7 0V17.5L277.4 48.7 247.6 78.5 216.3 47.8H196.1L164.4 79V99.2L195.7 130.4 206 130.9 206.2 141.5 237.5 172.3H257.7L275.1 154.3 307.3 187.6H330.3V232H246.9L213.6 198H184.2L152 232H68.3V187.6H91.4L133.8 143.3V113.9L122.8 102.2V13.8L136.4 0ZM282.7-23.1H294.7L319.8 2.1V14L294.7 39.1H282.7L257.6 14V2.1ZM324.8 17.5H336.7L361.8 42.6V54.6L336.7 79.7H324.8L299.6 54.6V42.6ZM282.7 58.4H294.7L319.8 83.5V95.4L294.7 120.6H282.7L257.6 95.4V83.5ZM200 58.3H212L237.1 83.4V95.4L212 120.5H200L174.9 95.4V83.4ZM241.4 99.7H253.3L278.5 124.8V136.7L253.3 161.9H241.4L216.3 136.7V124.8Z"/></svg>';
  /* Det som står i hodet for et navn som starter på Forge. Brukes også på live/deler.html */
  MENY.hodet = t => `${AMBOLT}<em>Forge<i>${esc(t.slice(5))}</i></em>`;
  const hode = () => {
    const n = document.querySelector('header>h1,header>b'); if (!n || n.querySelector(':scope>svg,img')) return;
    const vn = n.querySelector('#vn'), t = [...n.childNodes].filter(x => x !== vn).map(x => x.textContent).join('').trim(); if (!/^Forge./.test(t)) return;
    [...n.childNodes].forEach(x => x !== vn && x.remove()); n.classList.add('fhode'); n.setAttribute('aria-label', t);
    n.insertAdjacentHTML('afterbegin', MENY.hodet(t));
  };
  hode(); document.addEventListener('DOMContentLoaded', hode);
  /* Noen sider skriver navnet på nytt (ForgeQuiz blir ForgeJunior). Da tegnes hodet igjen */
  const n = document.querySelector('header>h1,header>b'); if (n) new MutationObserver(hode).observe(n, { childList: true });
})();
