/* Bytte mellom TV-spillene uten at noen må koble til på nytt. Rommet, koden og spillerne er de samme; bare siden på TV-en og på mobilene skiftes.
   TV: Bytt.tv(id, nøkkelen spillet lagres under) øverst på siden, Bytt.husk() i gem, Bytt.arv(me) i nyttRom og Bytt.til(id) når den som styrer, bytter.
   I lobbyen: Bytt.lenke(kode) i QR-koden, så bildet er helt likt i alle spill, og Bytt.skann(adresse) som overskrift, så den sier fra at alle fortsatt er med.
   Mobil: Bytt.folg(s, spill, RK, R) først i inn. Den viser også «Tilkoblet TV-en» under toppen. TV-siden skriver nytt innhold i rommet, og da går mobilene etter. Et nytt TV-spill legges i SPILL.
   Krever felles.js og meny.js. */
'use strict';
const Bytt = (() => {
  const SPILL = { hundre: ['Forge0-100', 'tv.html', 'Gjett et tall fra 0 til 100'], tusen: ['Forge0-1000', 'tusen-tv.html', 'Gjett et tall fra 0 til 1000'], quiz: ['ForgeQuiz', 'quiz-tv.html', 'Fire svar, vær raskest'], junior: ['ForgeJunior', 'quiz-tv.html?junior', 'Quiz for barn fra 5 til 10 år'], iqtest: ['ForgeIQ', 'iqtest-tv.html', 'IQ-nøtter og lurespørsmål'], rumble: ['ForgeRumble', 'rumble-tv.html', 'Dytt de andre ut i smelta'], escape: ['ForgeEscape', 'escape-tv.html', 'Kom dere ut av rommet'] };
  /* Adressen mobilene skal til: alltid den nye, også fra en TV som fortsatt står på en gammel adresse, for der er appen og innloggingen */
  const ROT = /\.(web\.app|firebaseapp\.com|github\.io)$/.test(location.hostname) ? 'https://games.forgeas.no/live/' : new URL('./', location.href).href;
  const BK = 'forge.live.skjerm', idAv = s => s.spill === 'quiz' ? s.jr ? 'junior' : 'quiz' : s.spill || 'hundre';
  let her = '', GK = '', borte = false, d;
  /* Bildene lages fra rutene på forsiden av tools/pwa.py. Farget flate bak, så de ser like store ut */
  const bilde = i => `<img src="../icons/${i === 'junior' ? 'junior.webp' : `spill-${i}.svg`}" alt="" decoding="sync">`;
  const rader = (naa, valgt) => `<div class="sty" role="group" aria-label="Velg spill">${Object.entries(SPILL).filter(([i]) => i !== naa).map(([i, [n, , t]]) => `<button type="button" data-til="${i}"${valgt === undefined ? '' : ` aria-pressed="${i === valgt}"`}>${bilde(i)}<span>${esc(n)}<small>${esc(t)}</small></span></button>`).join('')}</div>`;
  /* Mobilen viser «● Tilkoblet» ved siden av versjonsnummeret under logoen, likt i alle spill og hele tiden, så det aldri tar plass fra spillet. Uten nett står det «Kobler til …» i oransje.
     Rett etter et bytte kommer også stripa under toppen, som sier at ingen trenger å skanne på nytt. */
  const FK = 'forge.byttet', ses = (k, v) => { try { return v === undefined ? sessionStorage.getItem(k) : v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v) } catch (e) { return null } };
  /* Toppen på mobilen: telleren («2. av 4») skal aldri klippes til «2. a…». Er det trangt, går navnet ved blyanten bort først, og så krymper spillnavnet til telleren får plass. */
  const toppen = () => requestAnimationFrame(() => { const b = document.querySelector('header > b'), h = document.getElementById('hv'); if (!b || !h) return; b.style.fontSize = ''; const hh = b.parentNode, n = document.querySelector('#nb strong'); hh.classList.remove('trang', 'smal'); hh.classList.toggle('trang', !!n && (n.scrollWidth > n.clientWidth || h.scrollWidth > h.clientWidth || hh.scrollWidth > hh.clientWidth)); for (let f = parseFloat(getComputedStyle(b).fontSize), hd = b.parentNode; (h.scrollWidth > h.clientWidth || hd.scrollWidth > hd.clientWidth) && f > 11;) b.style.fontSize = --f + 'px'; hh.classList.toggle('smal', h.scrollWidth > h.clientWidth || hh.scrollWidth > hh.clientWidth) });
  addEventListener('resize', () => { if (document.body.classList.contains('tkp')) toppen() });
  let tk; function stripe(s, R) { toppen();
    const med = !!s?.pl?.[me];
    if (!tk) { if (!med) return;
      document.head.insertAdjacentHTML('beforeend', `<style>#tilk{display:flex;gap:8px;align-items:flex-start;flex:none;margin-top:8px;padding:12px 14px;border-radius:14px;background:#17351d;color:var(--ink);font:500 15px/1.3 Inter,system-ui,sans-serif}#tilk i{flex:none;width:10px;height:10px;margin-top:6px;border-radius:50%;background:#4cc862}#tilk b{display:block;font-weight:700;font-size:17px}#tilk .av{display:none}body:has(#f) #tilk{display:none}#tilk:not(.ny){position:absolute;width:1px;height:1px;margin:0;padding:0;overflow:hidden;clip-path:inset(50%)}
.tkp:not(:has(#f)) #vn::before{content:"Tilkoblet";order:2;margin-left:.6em;padding-left:.95em;color:#9be3a6;white-space:nowrap;background:radial-gradient(circle at .32em 50%,#4cc862 .29em,transparent .33em)}
@media(max-width:340px){.tkp:not(:has(#f)) #vn::before{content:""!important;height:1em}}
body:has(#nett:not([hidden])) #tilk i{background:#f27a1a}.tkp:not(:has(#f)):has(#nett:not([hidden])) #vn::before{content:"Kobler til …";color:#ffb37a;background-image:radial-gradient(circle at .32em 50%,#f27a1a .29em,transparent .33em)}body:has(#nett:not([hidden])) #tilk .paa{display:none}body:has(#nett:not([hidden])) #tilk .av{display:inline}</style>`);
      tk = document.createElement('div'); tk.id = 'tilk'; tk.setAttribute('role', 'status'); document.querySelector('header').after(tk) }
    const ny = med && s.ph === 'lobby' && ses(FK) === R, n = SPILL[idAv(s || {})]?.[0], h = !med ? '' : ny && n ? `<i></i><span class="paa"><b>Du er fortsatt tilkoblet</b>Nå spiller dere ${esc(n)}. Ikke skann koden på nytt.</span><span class="av">Kobler til igjen …</span>` : '<i></i><span class="paa">Tilkoblet TV-en</span><span class="av">Kobler til igjen …</span>';
    if (med && !ny) ses(FK, null); if (tk.dataset.h !== h) { tk.dataset.h = h; tk.className = ny && n ? 'ny' : ''; tk.innerHTML = h } tk.hidden = !med; document.body.classList.toggle('tkp', med);
  }
  /* Varsel på TV-en når noen blir tilkoblet eller frakoblet (Bjørn 2.1.2027), likt i lobbyen og alle TV-spillene. Det ligger oppå logoen øverst til venstre i noen sekunder, så det aldri dekker spørsmål, svar, navn eller knapper.
     En mobil som låses et øyeblikk eller henter siden på nytt, gir ikke varsel: LAAST er tiden etter at mobilen er lagt bort, TAUS er tiden uten livstegn (mobilen melder seg hvert 12. sekund). De som kommer samtidig, samles i ett varsel.
     Den som er med fra før når siden åpnes, eller følger med fra et annet spill, gir heller ikke varsel. Har TV-en selv vært uten nett, vet den ikke noe før Vekk.fra. */
  const V = { LAAST: 2e4, TAUS: 32e3, VIS: 4500, kjent: null, kode: '', mangler: {}, inn: [], ut: [], fra: 0, til: 0,
    tekst(l, t) { const n = l.length; return `${n < 3 ? l.join(' og ') : n === 3 ? `${l[0]}, ${l[1]} og ${l[2]}` : `${l[0]}, ${l[1]} og ${n - 2} til`} er ${t}` },
    html: (l, paa) => `<i></i><span>${esc(V.tekst(l, paa ? 'tilkoblet' : 'frakoblet'))}</span>`,
    sjekk() {
      if (borte || !G?.pl) return; const naa = Date.now(), e = document.getElementById('varsel');
      if (V.kode !== G.code) { V.kode = G.code; V.kjent = {}; V.inn = []; V.ut = []; for (const u of Object.keys({ ...G.arv, ...G.pl })) V.kjent[u] = { n: G.pl[u]?.n || P[u]?.n || '', paa: true } }
      const sikker = naa > Vekk.fra && naa - Vekk.sist < 5000; // ellers er det TV-en som har vært borte
      for (const u of new Set([...Object.keys(V.kjent), ...Object.keys(G.pl)])) {
        const x = P[u], p = G.pl[u]; if (p?.bot) continue; const k = V.kjent[u] ||= { n: '', paa: false }, alder = x ? N.tid() - x.t : 0; if (p) k.n = p.n; if (x) delete V.mangler[u]; else V.mangler[u] ||= naa;
        if (!k.paa && p && x && !x.b && alder < V.TAUS) { k.paa = true; V.meld(k.n, 'inn', 'ut') }
        else if (k.paa && sikker && (x ? alder > (x.b ? V.LAAST : V.TAUS) : naa - V.mangler[u] > 2500)) { k.paa = false; V.meld(k.n, 'ut', 'inn') }
      }
      if (naa < V.til) return; const s = V.ut.length ? 'ut' : 'inn'; if (!V[s].length || naa - V.fra < 1500) { if (naa > V.til + 400) e.hidden = true; document.body.classList.remove('varsles'); return e.classList.remove('paa') }
      const l = V[s], paa = s === 'inn', h = document.querySelector('header > h1').getBoundingClientRect(), kn = [...document.querySelectorAll('#kn button')].find(b => b.offsetWidth), em = parseFloat(getComputedStyle(document.documentElement).fontSize), x = h.left, H = document.querySelector('header').getBoundingClientRect();
      e.className = paa ? '' : 'av'; e.hidden = false; e.style.left = x + 'px'; e.style.top = H.top + H.height / 2 + 'px'; e.style.width = ''; V[s] = [];
      const plass = (kn ? kn.getBoundingClientRect().left : innerWidth) - x - em * .6, trang = () => e.offsetWidth > plass; // knappene øverst skal alltid kunne trykkes
      e.innerHTML = V.html(l, paa); if (l.length > 2 && trang()) e.innerHTML = `<i></i><span>${l.length} er ${paa ? 'tilkoblet' : 'frakoblet'}</span>`; if (trang()) { e.classList.add('to'); e.style.width = plass + 'px' }
      e.classList.add('paa'); document.body.classList.add('varsles'); V.til = naa + V.VIS;
    },
    /* Ut og inn igjen før det er vist, er ingenting å si fra om. Det gjelder også den som bytter nettleser og får plassen sin tilbake */
    meld(n, s, m) { if (!n) return; const i = V[m].indexOf(n); if (i >= 0) return V[m].splice(i, 1); if (!V.inn.length && !V.ut.length) V.fra = Date.now(); if (!V[s].includes(n)) V[s].push(n) },
  };
  const B = { SPILL, varsel: V,
    /* Ett sted å koble seg til, uansett hvilket spill TV-en står i */
    rot: ROT, lenke: kode => ROT + 'stue.html#' + kode,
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
    ruter: (laast, naa = '') => { const n = Object.keys(SPILL).filter(i => i !== naa).length; return rader(naa).replace('class="sty"', `class="sty ruter${n > 8 ? ' to' : ''}" style="--k:${n > 8 ? Math.ceil(n / 2) : n}"`).replace(/<button /g, laast ? '<button disabled ' : '<button ') },
    rad: () => MENY.lenke('Bytt spill', '', 'data-x="bytt"'),
    side: (S, valgt) => `<h1>Bytt spill</h1><p class="mute">Alle blir med videre.${['lobby', 'end'].includes(S.ph) ? '' : ' Runden dere holder på med, avsluttes uten resultat.'}</p>${rader(idAv(S), valgt)}<div class="nede"><button type="button" class="go" ${SPILL[valgt] ? `data-bytt="${valgt}"` : 'disabled'}>${SPILL[valgt] ? 'Bytt til ' + SPILL[valgt][0] : 'Velg et spill'}</button></div>`,
    /* ---- TV-en ---- */
    tv(id, nokkel) {
      her = id; GK = nokkel;
      addEventListener('storage', e => { if (e.key !== BK || borte) return; const h = les(BK, null); if (h && h.id !== her && h.code === G?.code) { stopp(); location.replace('../') } }); // rommet er tatt med til et annet vindu
      document.body.insertAdjacentHTML('beforeend', '<div id="varsel" role="status" hidden></div><dialog id="bytt" aria-label="Bytt spill"></dialog>'); setInterval(V.sjekk, 500); d = document.getElementById('bytt');
      d.onclick = e => { const b = e.target.closest('button'); if (e.target === d || b && 'lukk' in b.dataset) return d.close(); if (!b?.dataset.til) return; b.disabled = true; B.til(b.dataset.til).then(ok => { if (!ok) { b.disabled = false; d.querySelector('p').textContent = 'Fikk ikke åpnet spillet. Sjekk nettet og prøv igjen.' } }) };
    },
    get ute() { return borte },
    tvHandling: MENY.knapp('Bytt spill', 'bytt', 'data-k="spill"'),
    knapp: '<button type="button" data-k="spill">Bytt spill</button>',
    vindu() { d.innerHTML = `<h2>Bytt spill</h2><p>Alle blir med videre.${['lobby', 'end'].includes(G.ph) ? '' : ' Runden dere holder på med, avsluttes uten resultat.'}</p>${B.ruter(false, her)}<h3></h3><div><button type="button" data-lukk>Avbryt</button></div>`; if (!d.open) d.showModal() },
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
