/* Byggeklosser til menyene i live-spillene. Utseendet ligger i meny.css. Krever esc fra felles.js. */
'use strict';
const MENY = (() => {
  const apne = new Set(); // hvilke lister som står åpne når menyen tegnes på nytt
  document.addEventListener('toggle', e => { const i = e.target.dataset?.fold; if (i) e.target.open ? apne.add(i) : apne.delete(i) }, true);
  const navn = (t, s) => `<span>${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</span>`;
  const valg = (k, v, l, on) => `<button type="button" aria-pressed="${!!on}" data-o="${esc(k + ':' + v)}">${esc(l)}</button>`;
  const fold = (id, t, verdi, html) => `<details data-fold="${id}"${apne.has(id) ? ' open' : ''}><summary class="mrad"><span>${esc(t)}</span><b>${esc(verdi)}</b></summary>${html}</details>`;
  return {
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
    lyd: (t, on) => MENY.bryter(t, '', on, `data-k="lyd" data-v="${on ? 0 : 1}"`),
  };
})();
