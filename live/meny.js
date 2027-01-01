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
    /* Av eller på. a = attributtet som sier hva knappen gjør */
    bryter: (t, s, on, a) => `<button type="button" class="mrad br" aria-pressed="${!!on}" ${a}>${navn(t, s)}</button>`,
    lenke: (t, s, a) => `<button type="button" class="mrad vid" ${a}>${navn(t, s)}</button>`,
    fold,
    /* alle = true gir knapper for å velge og velge bort alt. Siden må da tåle at ingen kategorier er valgt (kat:* og kat:-) */
    kategorier: (K, av, alle) => fold('kat', 'Kategorier', av.length === K.length ? 'Ingen' : av.length ? `${K.length - av.length} av ${K.length}` : 'Alle', `${alle ? `<div class="kalle"><button type="button" data-o="kat:*"${av.length ? '' : ' disabled'}>Velg alle</button><button type="button" data-o="kat:-"${av.length < K.length ? '' : ' disabled'}>Velg bort alle</button></div>` : ''}<div class="ks">${K.map(k => valg('kat', k, k, !av.includes(k))).join('')}</div>`),
    /* La en annen styre: velg et navn, og bekreft med den gule knappen. l = [[id, navn, farge], …] uten den som styrer nå, valgt = id */
    styr: (l, valgt) => { const v = l.find(x => x[0] === valgt); return `<h1>La en annen styre</h1><p class="mute">Den du velger, får knappene for å starte, pause og endre spillet. Du spiller videre som før.</p><div class="sty" role="group" aria-label="Hvem skal styre?">${l.map(([u, n, f]) => `<button type="button" data-hv="${esc(u)}" aria-pressed="${u === valgt}"><i class="dot" style="background:${f}"></i><span>${esc(n)}</span></button>`).join('')}</div><div class="nede"><button type="button" class="go" ${v ? `data-gi="${esc(v[0])}"` : 'disabled'}>${v ? `La ${esc(v[1])} styre` : 'Velg hvem som skal styre'}</button></div>` },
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
