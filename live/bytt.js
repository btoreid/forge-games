/* Bytte mellom TV-spillene uten at noen må koble til på nytt. Rommet, koden og spillerne er de samme; bare siden på TV-en og på mobilene skiftes.
   TV: Bytt.tv(id, nøkkelen spillet lagres under) øverst på siden, Bytt.husk() i gem, Bytt.arv(me) i nyttRom og Bytt.til(id) når den som styrer, bytter.
   I lobbyen: Bytt.lenke(kode) i QR-koden, så bildet er helt likt i alle spill, og Bytt.skann(adresse) som overskrift, så den sier fra at alle fortsatt er med.
   Mobil: Bytt.folg(s, spill, RK, R) først i inn. Den viser også «Tilkoblet TV-en» under toppen. TV-siden skriver nytt innhold i rommet, og da går mobilene etter. Et nytt TV-spill legges i SPILL.
   Krever felles.js og meny.js. */
'use strict';
const Bytt = (() => {
  const SPILL = { hundre: ['Forge0-100', 'tv.html', 'Gjett et tall fra 0 til 100'], tusen: ['Forge0-1000', 'tusen-tv.html', 'Gjett et tall fra 0 til 1000'], quiz: ['ForgeQuiz', 'quiz-tv.html', 'Raskest riktig svar får mest'], junior: ['ForgeJunior', 'quiz-tv.html?junior', 'Quiz for barn fra 5 til 10 år'], iqtest: ['ForgeIQ', 'iqtest-tv.html', 'IQ-oppgaver og lurespørsmål'], rumble: ['ForgeRumble', 'rumble-tv.html', 'Dytt de andre ut i smelta'], escape: ['ForgeEscape', 'escape-tv.html', 'Kom dere ut av rommet'] };
  const BK = 'forge.live.skjerm', idAv = s => s.spill === 'quiz' ? s.jr ? 'junior' : 'quiz' : s.spill || 'hundre';
  let her = '', GK = '', borte = false, d;
  /* Bildene lages fra rutene på forsiden av tools/pwa.py. Farget flate bak, så de ser like store ut */
  const bilde = i => `<img src="../icons/${i === 'junior' ? 'junior.webp' : `spill-${i}.svg`}" alt="" decoding="sync">`;
  const rader = (naa, valgt) => `<div class="sty" role="group" aria-label="Velg spill">${Object.entries(SPILL).filter(([i]) => i !== naa).map(([i, [n, , t]]) => `<button type="button" data-til="${i}"${valgt === undefined ? '' : ` aria-pressed="${i === valgt}"`}>${bilde(i)}<span>${esc(n)}<small>${esc(t)}</small></span></button>`).join('')}</div>`;
  /* Stripa under toppen på mobilen: du er tilkoblet. Etter et bytte sier den at ingen trenger å skanne på nytt. Under spillet er den bare en prikk ved navnet, så den ikke tar plass. */
  const FK = 'forge.byttet', ses = (k, v) => { try { return v === undefined ? sessionStorage.getItem(k) : v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v) } catch (e) { return null } };
  /* Toppen på mobilen: telleren («2. av 4») skal aldri klippes til «2. a…». Spillnavnet krymper til den får plass. */
  const toppen = () => requestAnimationFrame(() => { const b = document.querySelector('header > b'), h = document.getElementById('hv'); if (!b || !h) return; b.style.fontSize = ''; for (let f = parseFloat(getComputedStyle(b).fontSize), hd = b.parentNode; (h.scrollWidth > h.clientWidth || hd.scrollWidth > hd.clientWidth) && f > 11;) b.style.fontSize = --f + 'px' });
  let tk; function stripe(s, R) { toppen();
    const med = !!s?.pl?.[me], ro = s?.ph === 'lobby' || s?.ph === 'end';
    if (!tk) { if (!med) return;
      document.head.insertAdjacentHTML('beforeend', `<style>#tilk{flex:none;display:flex;align-items:center;gap:8px;min-height:26px;margin-top:4px;font:500 15px/1.3 Inter,system-ui,sans-serif;color:#9be3a6}#tilk i,.tkp header>b::after{content:"";flex:none;width:10px;height:10px;border-radius:50%;background:#4cc862}#tilk .av{display:none}body:has(#f) #tilk,.tkp #tilk{display:none}
#tilk.ny{align-items:flex-start;padding:12px 14px;border-radius:14px;background:#17351d;color:var(--ink)}#tilk.ny i{margin-top:6px}#tilk b{display:block;font-weight:700;font-size:17px}body:not(:has(#f)).tkp header>b::after{position:absolute;right:-7px;top:0;width:8px;height:8px}
body:has(#nett:not([hidden])) #tilk i,body:has(#nett:not([hidden])).tkp header>b::after{background:#f27a1a}body:has(#nett:not([hidden])) #tilk .paa{display:none}body:has(#nett:not([hidden])) #tilk .av{display:inline}</style>`);
      tk = document.createElement('div'); tk.id = 'tilk'; tk.setAttribute('role', 'status'); document.querySelector('header').after(tk) }
    const ny = med && s.ph === 'lobby' && ses(FK) === R, n = SPILL[idAv(s || {})]?.[0], h = !med ? '' : ny && n ? `<i></i><span class="paa"><b>Du er fortsatt tilkoblet</b>Nå spiller dere ${esc(n)}. Ikke skann koden på nytt.</span><span class="av">Kobler til igjen …</span>` : '<i></i><span class="paa">Tilkoblet TV-en</span><span class="av">Kobler til igjen …</span>';
    if (med && !ny) ses(FK, null); if (tk.dataset.h !== h) { tk.dataset.h = h; tk.className = ny && n ? 'ny' : ''; tk.innerHTML = h } tk.hidden = !med; document.body.classList.toggle('tkp', med && !ro);
  }
  const B = { SPILL,
    /* Ett sted å koble seg til, uansett hvilket spill TV-en står i */
    lenke: kode => new URL('stue.html#' + kode, location.href).href,
    /* Overskriften ved QR-koden. Er rommet tatt med fra et annet spill, er det bare nye som skal skanne */
    skann: adr => G.arv && Object.values(G.pl).some(p => !p.vk) ? `<h2>Dere er fortsatt tilkoblet</h2><p>Bare nye spillere skanner. Koden på <b>${esc(adr)}</b> er</p>` : `<h2>Skann koden for å bli med</h2><p>Eller gå til <b>${esc(adr)}</b> og skriv</p>`,
    /* Sant rett etter et bytte: mobilen er på vei inn i det nye spillet i samme rom */
    get nettopp() { return !!ses(FK) },
    /* ---- Mobilen ---- */
    folg(s, spill, RK, R) {
      const til = s?.spill || ''; if (!s || til === spill || !/^[a-z]{0,12}$/.test(til)) { stripe(s, R); return false } if (borte) return true; borte = true; ses(FK, R);
      lagre(RK, null); lagre(til ? `forge.${til}.rom` : 'forge.live.rom', { R, t: Date.now() }); location.replace(`${til ? til + '.html' : './'}#${R}`); return true;
    },
    handling: MENY.knapp('Bytt spill', 'bytt', 'data-x="bytt"'),
    navn: id => SPILL[id][0],
    /* Alle spillene, til mobilen i stua */
    liste: (valgt = '') => rader('', valgt),
    /* Alle spillene med store bilder, til TV-en. De deler bredden: én rad til og med åtte spill, så to. laast = bare til å se på */
    ruter: laast => { const n = Object.keys(SPILL).length; return rader('').replace('class="sty"', `class="sty ruter${n > 8 ? ' to' : ''}" style="--k:${n > 8 ? Math.ceil(n / 2) : n}"`).replace(/<button /g, laast ? '<button disabled ' : '<button ') },
    rad: () => MENY.lenke('Bytt spill', '', 'data-x="bytt"'),
    side: (S, valgt) => `<h1>Bytt spill</h1><p class="mute">Alle blir med videre.${['lobby', 'end'].includes(S.ph) ? '' : ' Runden dere holder på med, avsluttes uten resultat.'}</p>${rader(idAv(S), valgt)}<div class="nede"><button type="button" class="go" ${SPILL[valgt] ? `data-bytt="${valgt}"` : 'disabled'}>${SPILL[valgt] ? 'Bytt til ' + SPILL[valgt][0] : 'Velg et spill'}</button></div>`,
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
