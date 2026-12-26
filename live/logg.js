/* Tidligere spill i ForgeQuiz og ForgeJunior. Bare spillere som er logget inn med Google, kommer i loggen (Bjørn 26.12.2026).
   TV-loggen har navn på flere, så nøkkelen begynner med «forge.» og blir bare på den enheten. Loggen for den som spiller alene (forgequiz.logg), følger Google-kontoen (REGEL i index.html).
   const LG = Logg('forge.quiz.logg'); LG.skriv({ id, n, of, gj: gjester, p: [{ n: navn, p: poeng, r: rette, k: plass }] }); LG.html() gir siden, LG.slett(id). Krever esc, fmt, les og lagre fra felles.js. */
'use strict';
const innlogget = () => !!les('forge.konto', null)?.u;
function Logg(nokkel) {
  const lager = () => { const d = les(nokkel, {}); return d && typeof d === 'object' ? d : {} }; // { id: spillet }
  const alle = () => Object.entries(lager()).filter(([, x]) => x && Array.isArray(x.p) && x.p.length).map(([id, x]) => ({ ...x, id })).sort((a, b) => b.t - a.t);
  const dato = t => new Date(t).toLocaleString('nb-NO', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const pst = (r, n) => n ? Math.round(r / n * 100) + ' %' : '–';
  const slettKnapp = g => `<button type="button" data-logg="${esc(g.id)}" aria-label="Slett spillet fra ${dato(g.t)}">Slett</button>`;
  const hode = (g, t) => `<div class="lgh"><span>${dato(g.t)}<small>${esc(t)}${g.niv ? `, ${esc(g.niv.toLowerCase())}` : ''}</small></span>${slettKnapp(g)}</div>`;
  const antall = g => g.n < g.of ? `Avbrutt etter ${g.n} av ${g.of} spørsmål` : g.n + ' spørsmål';
  return {
    alle,
    /* Samme id skrives over, så en retting på sluttbildet også retter loggen. De 200 siste spillene beholdes. */
    skriv({ id, ...e }) { const d = lager(); d[id] = { ...e, t: d[id]?.t || Date.now() }; lagre(nokkel, d); for (const g of alle().slice(200)) this.slett(g.id) },
    slett(id) { const d = lager(); delete d[id]; lagre(nokkel, d) },
    /* Flere spillere: tabell over alle som har vært med, så spillene. kort = det som får plass på en TV uten rulling */
    html(kort) {
      const l = alle(), S = {}; if (!l.length) return '<p class="lgt">Ingen spill er lagret ennå. Spillere som er logget inn med Google på forsiden, kommer hit når en runde er ferdig.</p>';
      for (const g of l) for (const x of g.p) { const s = S[x.n.toLowerCase()] ??= { n: x.n, g: 0, w: 0, r: 0, q: 0 }; s.g++; s.r += x.r; s.q += x.q ?? g.n; if (g.n >= g.of && g.p.length + (g.gj || 0) > 1 && x.k === 1) s.w++ }
      const T = Object.values(S).sort((a, b) => b.w - a.w || b.r / b.q - a.r / a.q);
      return `<table class="lgs"><thead><tr><th>Navn</th><th>Spill</th><th>Seire</th><th>Rette</th></tr></thead><tbody>${T.slice(0, kort ? 5 : 200).map(s => `<tr><td>${esc(s.n)}</td><td>${s.g}</td><td>${s.w}</td><td>${pst(s.r, s.q)}</td></tr>`).join('')}</tbody></table><div class="lgl">${l.slice(0, kort ? 3 : 200).map(g => `<section>${hode(g, antall(g))}${g.p.slice(0, kort ? 3 : 99).map(x => `<div class="lgn${x.k === 1 ? ' en' : ''}"><i>${x.k}</i><span>${esc(x.n)}</span><b>${fmt(x.p)} p</b></div>`).join('')}${kort && g.p.length > 3 ? `<div class="lgn"><i></i><span class="mute">og ${g.p.length - 3} til</span></div>` : ''}${g.gj ? `<p class="lgg">${g.gj} ${g.gj === 1 ? 'gjest' : 'gjester'} uten innlogging</p>` : ''}</section>`).join('')}</div>`;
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
