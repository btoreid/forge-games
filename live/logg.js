/* Tidligere spill, likt i alle TV-spillene. Bare spillere som er logget inn med Google, kommer i loggen (Bjørn 26.12.2026).
   TV-loggen har navn på flere, så nøkkelen begynner med «forge.» og blir bare på den enheten. Loggen for den som spiller alene (forge<spill>.logg), følger Google-kontoen (REGEL i index.html).
   const LG = Logg(nøkkel, { en, flere, tittel, tall }); LG.skriv({ id, n, of, niv, gj: gjester, b: datasmeder, p: [{ n: navn, p: poeng, r: tallet i siste kolonne, k: plass, q: antall spørsmål }] }).
   en og flere er ordet for en runde, tittel er navnet på siste kolonne, enhet står bak poengene, og tall gjør summen { r, q } om til { vis, sort }, der høyest sort er best.
   På TV gir LoggTv(LG) vinduet, og innlogga(p, x) i innkomst ser hvem som er logget inn. På mobilen sender meldInn(N, sti) fra om innlogging, og loggTv(S.lg) er knappen. Krever felles.js og meny.css. */
'use strict';
const innlogget = () => !!les('forge.konto', null)?.u;
const pst = (r, n) => n ? Math.round(r / n * 100) + ' %' : '–';
function Logg(nokkel, { en = 'spørsmål', flere = 'spørsmål', tittel = 'Rette', enhet = ' p', tall = s => ({ vis: pst(s.r, s.q), sort: s.r / s.q }) } = {}) {
  const lager = () => { const d = les(nokkel, {}); return d && typeof d === 'object' ? d : {} }; // { id: spillet }
  const alle = () => Object.entries(lager()).filter(([, x]) => x && Array.isArray(x.p) && x.p.length).map(([id, x]) => ({ ...x, id })).sort((a, b) => b.t - a.t);
  const dato = t => new Date(t).toLocaleString('nb-NO', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const slettKnapp = g => `<button type="button" data-logg="${esc(g.id)}" aria-label="Slett spillet fra ${dato(g.t)}">Slett</button>`;
  const hode = (g, t) => `<div class="lgh"><span>${dato(g.t)}<small>${esc(t)}${g.niv ? `, ${esc(g.niv[0].toLowerCase() + g.niv.slice(1))}` : ''}</small></span>${slettKnapp(g)}</div>`;
  const antall = g => g.n < g.of ? `Avbrutt etter ${g.n} av ${g.of} ${flere}` : `${g.n} ${g.n === 1 ? en : flere}`;
  /* Vant spillet: ferdig spilt, og ikke alene */
  const seier = (g, x) => x.k === 1 && g.n >= g.of && g.p.length + (g.gj || 0) + (g.b || 0) > 1;
  return {
    alle, dato, pst, antall, hode, seier,
    /* Samme id skrives over, så en retting på sluttbildet også retter loggen. De 200 siste spillene beholdes. */
    skriv({ id, ...e }) { const d = lager(); d[id] = { ...e, t: d[id]?.t || Date.now() }; lagre(nokkel, d); for (const g of alle().slice(200)) this.slett(g.id) },
    slett(id) { const d = lager(); delete d[id]; lagre(nokkel, d) },
    /* Flere spillere: tabell over alle som har vært med, så spillene. kort = det som får plass på en TV uten rulling */
    html(kort) {
      const l = alle(), S = {}; if (!l.length) return '<p class="lgt">Ingen spill er lagret ennå. Spillere som er logget inn med Google på forsiden, kommer hit når en runde er ferdig.</p>';
      for (const g of l) for (const x of g.p) { const s = S[x.n.toLowerCase()] ??= { n: x.n, g: 0, w: 0, r: 0, q: 0 }; s.g++; s.r += x.r; s.q += x.q ?? g.n; if (seier(g, x)) s.w++ }
      const T = Object.values(S).sort((a, b) => b.w - a.w || tall(b).sort - tall(a).sort);
      return `<table class="lgs"><thead><tr><th>Navn</th><th>Spill</th><th>Seire</th><th>${tittel}</th></tr></thead><tbody>${T.slice(0, kort ? 5 : 200).map(s => `<tr><td>${esc(s.n)}</td><td>${s.g}</td><td>${s.w}</td><td>${tall(s).vis}</td></tr>`).join('')}</tbody></table><div class="lgl">${l.slice(0, kort ? 3 : 200).map(g => `<section>${hode(g, antall(g))}${g.p.slice(0, kort ? 3 : 99).map(x => `<div class="lgn${x.k === 1 ? ' en' : ''}"><i>${x.k}</i><span>${esc(x.n)}</span><b>${fmt(x.p)}${enhet}</b></div>`).join('')}${kort && g.p.length > 3 ? `<div class="lgn"><i></i><span class="mute">og ${g.p.length - 3} til</span></div>` : ''}${g.gj ? `<p class="lgg">${g.gj} ${g.gj === 1 ? 'gjest' : 'gjester'} uten innlogging</p>` : ''}</section>`).join('')}</div>`;
    },
    /* Én spiller: snittet øverst, så rundene */
    alene() {
      if (!innlogget()) return '<p class="lgt">Logg inn med Google på <a href="../">forsiden</a>, så lagres rundene dine her.</p>'; const l = alle(); if (!l.length) return '<p class="lgt">Ingen runder er lagret ennå. De kommer hit når du er ferdig med en.</p>'; const s = l.reduce((a, g) => [a[0] + g.p[0].r, a[1] + g.n], [0, 0]);
      return `<div class="lgt3"><div><b>${l.length}</b>${l.length === 1 ? 'runde' : 'runder'}</div><div><b>${pst(s[0], s[1])}</b>rette</div><div><b>${fmt(Math.max(...l.map(g => g.p[0].p)))}</b>beste poeng</div></div><div class="lgl">${l.map(g => `<section>${hode(g, antall(g))}<div class="lgn"><span>${g.p[0].r} av ${g.n} rette</span><b>${fmt(g.p[0].p)} p</b></div></section>`).join('')}</div>`;
    },
  };
}
/* Ikon over liten tekst: historikk er ikke et valg for runden */
const LOGGIKON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/></svg>', LOGGKNAPP = (a, t = 'Tidligere spill') => `<div class="mer"><button type="button" ${a}>${LOGGIKON}${t}</button></div>`;
const loggTv = apen => LOGGKNAPP(`data-k="logg" data-v="${apen ? 0 : 1}"`, apen ? 'Lukk loggen på TV-en' : 'Tidligere spill på TV-en'); // loggen ligger på TV-en og vises bare der
/* Sendt som en kommando, siden databasen bare tar imot felt den kjenner */
const meldInn = async (N, sti) => { if (!innlogget()) return; const v = await kontoMerke(sti.split('/')[1]); N.patch(sti, { c: { id: N.tid(), k: 'konto', ...(v ? { v } : {}) } }).catch(() => {}) };
const innlogga = (p, x) => { if (x.f || x.c?.k === 'konto') p.g = 1; if (x.c?.k === 'konto' && x.c.v) p.km = x.c.v };
/* Vinduet på TV-en. På TV uten mus får bare de siste spillene plass, og mobilen som styrer, åpner og lukker det. Bruker G, gem, send og PC fra siden.
   Et slettet spill får G.ul, så det ikke kommer tilbake når resultatet tegnes på nytt. */
function LoggTv(LG) {
  document.body.insertAdjacentHTML('beforeend', '<dialog id="logg" aria-label="Tidligere spill"></dialog>'); const d = document.getElementById('logg');
  const vis = paa => {
    if (!paa) return d.open && d.close(); d.className = PC ? '' : 'kort';
    d.innerHTML = `<div class="topl"><h2>Tidligere spill</h2>${PC ? '<button type="button" class="pri" data-lukk>Lukk</button>' : ''}</div>${LG.html(!PC)}`; if (!d.open) d.showModal();
  };
  d.onclick = e => {
    const b = e.target.closest('button'); if (e.target === d || b && 'lukk' in b.dataset) return d.close(); if (!b?.dataset.logg) return; if (!b.dataset.s) { b.dataset.s = 1; b.textContent = 'Sikker?'; return }
    LG.slett(b.dataset.logg); if (b.dataset.logg === G.r) { G.ul = G.r; gem() } const r = d.scrollTop; vis(true); d.scrollTop = r;
  };
  d.addEventListener('close', () => send());
  return {
    vis, apen: () => d.open, knapp: `<button type="button" class="iko" data-k="logg" aria-label="Tidligere spill" title="Tidligere spill">${LOGGIKON}</button>`,
    /* Resultatet fra tavla: bare de som er logget inn, føres med navn. rad(p) gir { r, q }. */
    for(T, spill, rad) {
      if (G.ph !== 'end' || G.ul === G.r || !spill.n) return; const inne = T.filter(p => p.g); if (!inne.length) return LG.slett(G.r);
      LG.skriv({ id: G.r, ...spill, gj: T.filter(p => !p.g && !p.bot).length, p: inne.map(p => ({ n: p.n, p: p.tot, k: p.r, ...rad(p) })) });
    },
  };
}
