/* Bytte mellom TV-spillene uten at noen må koble til på nytt. Rommet, koden og spillerne er de samme; bare siden på TV-en og på mobilene skiftes.
   TV: Bytt.tv(id, nøkkelen spillet lagres under) øverst på siden, Bytt.husk() i gem, Bytt.arv(me) i nyttRom og Bytt.til(id) når den som styrer, bytter.
   Mobil: Bytt.folg(s, spill, RK, R) først i inn. TV-siden skriver nytt innhold i rommet, og da går mobilene etter. Et nytt TV-spill legges i SPILL.
   Krever felles.js og meny.js. */
'use strict';
const Bytt = (() => {
  const SPILL = { hundre: ['Forge0-100', 'tv.html', 'Gjett et tall fra 0 til 100'], tusen: ['Forge0-1000', 'tusen-tv.html', 'Gjett et tall fra 0 til 1000'], quiz: ['ForgeQuiz', 'quiz-tv.html', 'Fire svar, raskest får mest'], junior: ['ForgeJunior', 'quiz-tv.html?junior', 'Quiz for barn fra 5 til 10 år'], iqtest: ['ForgeIQ', 'iqtest-tv.html', 'IQ-oppgaver. Hvem er skarpest?'], rumble: ['ForgeRumble', 'rumble-tv.html', 'Dytt de andre ut i smelta'], escape: ['ForgeEscape', 'escape-tv.html', 'Kom dere ut av rommet sammen'] };
  const BK = 'forge.live.skjerm', idAv = s => s.spill === 'quiz' ? s.jr ? 'junior' : 'quiz' : s.spill || 'hundre';
  let her = '', GK = '', borte = false, d;
  const rader = (naa, valgt) => `<div class="sty" role="group" aria-label="Velg spill">${Object.entries(SPILL).filter(([i]) => i !== naa).map(([i, [n, , t]]) => `<button type="button" data-til="${i}"${valgt === undefined ? '' : ` aria-pressed="${i === valgt}"`}><span>${esc(n)}<small>${esc(t)}</small></span></button>`).join('')}</div>`;
  const B = { SPILL,
    /* ---- Mobilen ---- */
    folg(s, spill, RK, R) {
      const til = s?.spill || ''; if (!s || til === spill || !/^[a-z]{0,12}$/.test(til)) return false; if (borte) return true; borte = true;
      lagre(RK, null); lagre(til ? `forge.${til}.rom` : 'forge.live.rom', { R, t: Date.now() }); location.replace(`${til ? til + '.html' : './'}#${R}`); return true;
    },
    handling: MENY.knapp('Bytt spill', 'bytt', 'data-x="bytt"'),
    rad: () => MENY.lenke('Bytt spill', '', 'data-x="bytt"'),
    side: (S, valgt) => `<h1>Bytt spill</h1><p class="mute">Alle blir med videre. Ingen trenger å skanne koden på nytt.${['lobby', 'end'].includes(S.ph) ? '' : ' Runden dere holder på med, avsluttes uten resultat.'}</p>${rader(idAv(S), valgt)}<div class="nede"><button type="button" class="go" ${SPILL[valgt] ? `data-bytt="${valgt}"` : 'disabled'}>${SPILL[valgt] ? 'Bytt til ' + SPILL[valgt][0] : 'Velg et spill'}</button></div>`,
    /* ---- TV-en ---- */
    tv(id, nokkel) {
      her = id; GK = nokkel;
      addEventListener('storage', e => { if (e.key !== BK || borte) return; const h = les(BK, null); if (h && h.id !== her && h.code === G?.code) { stopp(); location.replace('../') } }); // rommet er tatt med til et annet vindu
      document.body.insertAdjacentHTML('beforeend', '<dialog id="bytt" aria-label="Bytt spill"></dialog>'); d = document.getElementById('bytt');
      d.onclick = e => { const b = e.target.closest('button'); if (e.target === d || b && 'lukk' in b.dataset) return d.close(); if (!b?.dataset.til) return; b.disabled = true; B.til(b.dataset.til).then(ok => { if (!ok) { b.disabled = false; d.querySelector('p').textContent = 'Fikk ikke åpnet spillet. Sjekk nettet og prøv igjen.' } }) };
    },
    get ute() { return borte },
    tvHandling: MENY.knapp('Bytt spill', 'bytt', 'data-k="spill"'),
    knapp: '<button type="button" data-k="spill">Bytt spill</button>',
    vindu() { d.innerHTML = `<h2>Bytt spill</h2><p>Alle blir med videre.${['lobby', 'end'].includes(G.ph) ? '' : ' Runden dere holder på med, avsluttes uten resultat.'}</p>${rader(her)}<h3></h3><div><button type="button" data-lukk>Avbryt</button></div>`; if (!d.open) d.showModal() },
    /* Det neste spill trenger: rommet, hvem som styrer, og fargen til hver spiller */
    husk() { lagre(BK, { id: her, uid: G.uid, code: G.code, t: Date.now(), nr: G.nr, husk: G.husk || {}, pl: { ...G.arv, ...Object.fromEntries(Object.entries(G.pl).map(([u, p]) => [u, { c: p.c, ...(p.g ? { g: 1 } : {}) }])) } }) },
    async til(id) {
      if (!SPILL[id] || id === her || borte) return false; const url = SPILL[id][1];
      try { if (!(await fetch(url, { cache: 'no-cache', signal: AbortSignal.timeout(8000) })).ok) return false } catch (e) { return false } // uten nett blir TV-en stående i spillet den har
      if (borte) return false; gem(); stopp(); lagre(GK, { ...les(GK, {}), lagra: 0 }); lagre(BK, { ...les(BK, {}), bytt: Date.now() }); location.replace(url); return true;
    },
    /* Skal denne siden overta et rom fra et annet spill? Ja når noen nettopp byttet, og når spillet er åpnet fra forsiden mens mobilene fortsatt er med. */
    async arv(me) {
      const h = les(BK, null); if (!h || h.uid !== me || h.id === her || Date.now() - h.t > 108e5) return null;
      try {
        await N.put(`rooms/${h.code}/t`, SV); const P = await N.get(`rooms/${h.code}/p`) || {};
        if (!(Date.now() - h.bytt < 6e4) && !Object.values(P).some(p => N.tid() - p.t < 6e5)) return null;
        const arv = {}; for (const u of new Set([...Object.keys(h.pl || {}), ...Object.keys(P)])) arv[u] = { ...h.pl?.[u], cid: P[u]?.c?.id || 0 }; // cid: kommandoer fra forrige spill skal ikke kjøres om igjen
        return { P, G: { code: h.code, nr: h.nr || 0, husk: h.husk || {}, arv } };
      } catch (e) { if (e.nei) return null; throw e }
    },
  };
  /* Siden er på vei bort: ingenting mer skal lagres eller sendes herfra */
  function stopp() { borte = true; N.put = N.patch = N.del = () => new Promise(() => {}) }
  return B;
})();
