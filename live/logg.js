/* Tidligere spill i ForgeQuiz og ForgeJunior. Loggen har navn på andre, så nøkkelen begynner med «forge.» og blir bare på denne enheten (se `med` i index.html).
   const LG = Logg('forge.quiz.logg'); LG.skriv({ id, n, of, p: [{ n: navn, p: poeng, r: rette, k: plass }] }); LG.html() gir siden, LG.slett(id). Krever esc, fmt, les og lagre fra felles.js. */
'use strict';
function Logg(nokkel) {
  const alle = () => { const l = les(nokkel, []); return Array.isArray(l) ? l.filter(x => x && x.id && Array.isArray(x.p)) : [] };
  const dato = t => new Date(t).toLocaleString('nb-NO', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const pst = (r, n) => n ? Math.round(r / n * 100) + ' %' : '–';
  const slettKnapp = g => `<button type="button" data-logg="${esc(g.id)}" aria-label="Slett spillet fra ${dato(g.t)}">Slett</button>`;
  const hode = (g, t) => `<div class="lgh"><span>${dato(g.t)}<small>${esc(t)}${g.niv ? `, ${esc(g.niv.toLowerCase())}` : ''}</small></span>${slettKnapp(g)}</div>`;
  const antall = g => g.n < g.of ? `Avbrutt etter ${g.n} av ${g.of} spørsmål` : g.n + ' spørsmål';
  return {
    alle,
    /* Samme id skrives over, så en retting på sluttbildet også retter loggen. De 200 siste spillene beholdes. */
    skriv(e) { const l = alle(), i = l.findIndex(x => x.id === e.id); if (i < 0) l.unshift({ t: Date.now(), ...e }); else l[i] = { ...e, t: l[i].t }; lagre(nokkel, l.slice(0, 200)) },
    slett(id) { lagre(nokkel, alle().filter(x => x.id !== id)) },
    /* Flere spillere: tabell over alle som har vært med, så spillene. kort = det som får plass på en TV uten rulling */
    html(kort) {
      const l = alle(), S = {}; if (!l.length) return '<p class="lgt">Ingen spill er lagret ennå. De kommer hit når en runde er ferdig.</p>';
      for (const g of l) for (const x of g.p) { const s = S[x.n.toLowerCase()] ??= { n: x.n, g: 0, w: 0, r: 0, q: 0 }; s.g++; s.r += x.r; s.q += x.q ?? g.n; if (g.n >= g.of && g.p.length > 1 && x.k === 1) s.w++ }
      const T = Object.values(S).sort((a, b) => b.w - a.w || b.r / b.q - a.r / a.q);
      return `<table class="lgs"><thead><tr><th>Navn</th><th>Spill</th><th>Seire</th><th>Rette</th></tr></thead><tbody>${T.slice(0, kort ? 5 : 200).map(s => `<tr><td>${esc(s.n)}</td><td>${s.g}</td><td>${s.w}</td><td>${pst(s.r, s.q)}</td></tr>`).join('')}</tbody></table><div class="lgl">${l.slice(0, kort ? 3 : 200).map(g => `<section>${hode(g, antall(g))}${g.p.slice(0, kort ? 3 : 99).map(x => `<div class="lgn${x.k === 1 ? ' en' : ''}"><i>${x.k}</i><span>${esc(x.n)}</span><b>${fmt(x.p)} p</b></div>`).join('')}${kort && g.p.length > 3 ? `<div class="lgn"><i></i><span class="mute">og ${g.p.length - 3} til</span></div>` : ''}</section>`).join('')}</div>`;
    },
    /* Én spiller: snittet øverst, så rundene */
    alene() {
      const l = alle(); if (!l.length) return '<p class="lgt">Ingen runder er lagret ennå. De kommer hit når du er ferdig med en.</p>'; const s = l.reduce((a, g) => [a[0] + g.p[0].r, a[1] + g.n], [0, 0]);
      return `<div class="lgt3"><div><b>${l.length}</b>${l.length === 1 ? 'runde' : 'runder'}</div><div><b>${pst(s[0], s[1])}</b>rette</div><div><b>${fmt(Math.max(...l.map(g => g.p[0].p)))}</b>beste poeng</div></div><div class="lgl">${l.map(g => `<section>${hode(g, antall(g))}<div class="lgn"><span>${g.p[0].r} av ${g.n} rette</span><b>${fmt(g.p[0].p)} p</b></div></section>`).join('')}</div>`;
    },
  };
}
/* Ikon over liten tekst: historikk er ikke et valg for runden */
const LOGGIKON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/></svg>', LOGGKNAPP = (a, t = 'Tidligere spill') => `<div class="mer"><button type="button" ${a}>${LOGGIKON}${t}</button></div>`;
