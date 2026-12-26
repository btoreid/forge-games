/* ForgeJunior: trekker spørsmål for barn, tegner bildene og leser opp. Brukes av junior.html (alene), quiz-tv.html?junior og quiz.html.
   Halvparten av spørsmålene lages av bildene mens spillet går (tell, finn, regn, les), resten kommer fra juniorbank.js.
   Et bilde skrives som navnet i tools/junior/bilder.txt. «eple*4» er fire epler, «kl330» er en klokke som viser halv fire. Krever FLAGG fra flagg.js. */
'use strict';
const JUNIOR = (() => {
  const NIVAA = [['j1', '5–6'], ['j2', '7–8'], ['j3', '9–10'], ['jalle', 'Alle']], KOL = 16, RAD = Math.ceil(JBILDER.length / KOL);
  const B = Object.fromEntries(JBILDER.map(([n, best, fl, g], i) => [n, { n, best, fl, g, i }]));
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), en = l => l[rnd(0, l.length - 1)], bland = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = rnd(0, i);[l[i], l[j]] = [l[j], l[i]] } return l };
  const stor = t => t[0].toUpperCase() + t.slice(1), av = (...g) => JBILDER.filter(b => g.includes(b[3])).map(b => B[b[0]]);
  const TALLORD = ['null', 'én', 'to', 'tre', 'fire', 'fem', 'seks', 'sju', 'åtte', 'ni', 'ti', 'elleve', 'tolv'];

  /* ---- Bilder. Alle er 1em høye, så størrelsen settes med font-size ---- */
  const FORM = { sirkel: '<circle cx="50" cy="50" r="42"/>', trekant: '<path d="M50 9L94 88H6z"/>', kvadrat: '<path d="M12 12h76v76H12z"/>', rektangel: '<path d="M3 26h94v48H3z"/>', sekskant: '<path d="M27 10h46l24 40-24 40H27L3 50z"/>', oval: '<ellipse cx="50" cy="50" rx="46" ry="29"/>' };
  function klokke(t) {
    const h = t / 100 | 0, m = t % 100, v = (a, r) => { a = a * Math.PI / 180; return `${(50 + r * Math.sin(a)).toFixed(1)} ${(50 - r * Math.cos(a)).toFixed(1)}` };
    return `<svg class="jb" viewBox="0 0 100 100" role="img" aria-label="En klokke"><circle cx="50" cy="50" r="47" fill="#fff" stroke="#23211d" stroke-width="5"/>${Array.from({ length: 12 }, (_, i) => { const [x, y] = v((i + 1) * 30, 35.5).split(' '); return `<text x="${x}" y="${+y + 4.4}" text-anchor="middle" font-family="Outfit,sans-serif" font-weight="900" font-size="13" fill="#23211d">${i + 1}</text>` }).join('')}<path d="M50 50L${v(h * 30 + m / 2, 19)}" stroke="#C2410C" stroke-width="7.500" stroke-linecap="round"/><path d="M50 50L${v(m * 6, 28)}" stroke="#23211d" stroke-width="4.500" stroke-linecap="round"/><circle cx="50" cy="50" r="4.500" fill="#23211d"/></svg>`;
  }
  const ett = (n, s = '') => /^kl\d+$/.test(n) ? klokke(+n.slice(2)) : FORM[n] ? `<svg class="jb" viewBox="0 0 100 100" role="img" aria-label="${n}" fill="#1f7ae0">${FORM[n]}</svg>` : B[n] ? `<i class="jb jp" role="img" aria-label="${n}" style="background-position:${B[n].i % KOL * 100 / (KOL - 1)}% ${(B[n].i / KOL | 0) * 100 / (RAD - 1)}%${s}"></i>` : '';
  function bilde(t, bred) { const [n, k] = t.split('*'); if (!k) return ett(n); const kol = bred ? Math.min(+k, +k > 5 ? Math.ceil(k / 2) : 5) : Math.ceil(Math.sqrt(k)); return `<span class="jf${bred ? ' jv' : ''}" role="img" aria-label="${bred ? 'Tell bildene' : `${k} ${B[n].fl}`}" style="--k:${kol}">${ett(n).repeat(+k)}</span>` }
  const st = document.createElement('style'); st.textContent = `.jb{display:block;width:1em;height:1em;flex:none}.jp{background:url(junior.webp) 0 0/${KOL * 100}% ${RAD * 100}%}.jf{display:flex;flex-wrap:wrap;justify-content:center;align-content:center;width:1em;height:1em}.jf .jb{font-size:calc(1em/var(--k))}.jf.jv{width:calc(var(--k)*.5em);height:auto}.jf.jv .jb{font-size:.5em}`; document.head.append(st);

  /* ---- Spørsmål som lages underveis ---- */
  const KAT = { dyr: 'Dyr', smådyr: 'Dyr', mat: 'Mat', kjøretøy: 'Kjøretøy', klær: 'Kropp og klær', kropp: 'Kropp og klær', natur: 'Natur' }, kat = g => KAT[g] || 'Hverdag';
  const bv = (o, a, w) => { const v = bland([a, ...w]); return { ...o, valg: v, r: v.indexOf(a) } };
  const bb = (o, a, w, vis = true) => { const v = bland([a, ...w]); return { ...o, valg: v.map(x => stor(x.n)), ...(vis ? { vb: v.map(x => x.n) } : {}), r: v.indexOf(a) } }; // svarene er bilder
  const tall = (o, a, steg = 1, min = 0) => { for (; ;) { const k = rnd(0, 3), v = [0, 1, 2, 3].map(i => a + (i - k) * steg); if (v[0] >= min) return { ...o, valg: v.map(String), r: k } } };
  const andre = (a, l, n = 3) => bland(l.filter(x => x.n !== a.n)).slice(0, n);
  const TELL = JBILDER.filter(b => ['dyr', 'smådyr', 'mat', 'kjøretøy', 'leker'].includes(b[3]) && !/^(blåbær|kirsebær|druer|ost|melk|honning|popkorn|rutsjebane|flaggermus|mus|mygg)$/.test(b[0])).map(b => B[b[0]]);
  const GR = ['dyr', 'dyr', 'dyr', 'smådyr', 'mat', 'mat', 'kjøretøy', 'natur', 'verktøy', 'ting', 'leker', 'instrument', 'klær', 'bygg', 'sport'];
  const FLL = { no: 'Norge', se: 'Sverige', dk: 'Danmark', fi: 'Finland', is: 'Island', de: 'Tyskland', fr: 'Frankrike', it: 'Italia', gb: 'Storbritannia', jp: 'Japan', nl: 'Nederland', pl: 'Polen', ch: 'Sveits', ua: 'Ukraina', gr: 'Hellas', cn: 'Kina', jm: 'Jamaica', tr: 'Tyrkia' };
  const klokka = t => { const h = t / 100 | 0; return t % 100 ? `Halv ${TALLORD[h % 12 + 1].replace('én', 'ett')}` : stor(TALLORD[h].replace('én', 'ett')) };
  const LAG = {
    1: {
      finn() { const g = en(GR), l = av(g), a = en(l); return bb({ q: `Hvor er ${a.best}?`, c: kat(g), e: '' }, a, andre(a, l)) },
      tell() { const a = en(TELL), n = rnd(1, 6); return tall({ q: `Hvor mange ${a.fl} er det?`, c: 'Tall', b: a.n + '*' + n, e: '' }, n, 1, 1) },
      flest() { const a = en(TELL), v = bland([1, 2, 3, 4, 5, 6]).slice(0, 4), m = Math.max(...v); return { q: `Hvor er det flest ${a.fl}?`, c: 'Tall', valg: v.map(String), vb: v.map(k => a.n + '*' + k), r: v.indexOf(m), e: '' } },
      ulik() { const [x, y] = bland([['dyr', 'dyr'], ['mat', 'mat'], ['kjøretøy', 'kjøretøy'], ['klær', 'klær'], ['instrument', 'instrumenter']]).slice(0, 2), a = en(av(y[0])); return bb({ q: 'Hvilket bilde passer ikke sammen med de andre?', c: 'Tenk', e: `De andre er ${x[1]}.` }, a, bland(av(x[0])).slice(0, 3)) },
      etter() { const n = rnd(1, 9); return tall({ q: `Hvilket tall kommer etter ${n}?`, c: 'Tall', e: `${n}, ${n + 1}.` }, n + 1, 1, 1) },
      pluss() { const a = rnd(1, 3), b = rnd(1, 2); return tall({ q: `Hva er ${a} + ${b}?`, c: 'Tall', e: `${a} + ${b} = ${a + b}` }, a + b, 1, 1) },
    },
    2: {
      les() { const kort = g => av(g).filter(x => x.n.length < 8), g = en(GR.filter(g => kort(g).length > 3)), l = kort(g), a = en(l); return bb({ q: 'Hva er dette?', c: 'Les', b: a.n, e: '' }, a, andre(a, l), false) },
      bokstav() { const l = av('dyr', 'mat', 'kjøretøy', 'ting').filter(x => x.n.length < 8), a = en(l), s = a.n[0]; return bb({ q: `Hvilket ord begynner på ${s.toUpperCase()}?`, c: 'Bokstaver', e: '' }, a, bland(l.filter(x => x.n[0] !== s)).slice(0, 3)) },
      mangler() { const a = en(av('dyr', 'mat', 'kjøretøy').filter(x => /^[a-zæøå]{3,7}$/.test(x.n))), i = rnd(0, a.n.length - 1), r = a.n[i].toUpperCase(), vok = 'AEIOUYÆØÅ', L = [...(vok.includes(r) ? vok : 'BDFGHJKLMNPRSTV')].filter(x => x !== r), ord = [...a.n.toUpperCase()].map((x, j) => j === i ? '_' : x).join(' '); return bv({ q: `Hvilken bokstav mangler? ${ord}`, t: 'Hvilken bokstav mangler?', c: 'Bokstaver', b: a.n, e: a.n.toUpperCase() }, r, bland(L).slice(0, 3)) },
      pluss() { const a = rnd(2, 12), b = rnd(2, Math.min(9, 20 - a)); return tall({ q: `Hva er ${a} + ${b}?`, c: 'Tall', e: `${a} + ${b} = ${a + b}` }, a + b, 1) },
      minus() { const a = rnd(5, 18), b = rnd(1, Math.min(9, a - 1)); return tall({ q: `Hva er ${a} − ${b}?`, c: 'Tall', e: `${a} − ${b} = ${a - b}` }, a - b, 1) },
      tell() { const a = en(TELL), n = rnd(6, 12); return tall({ q: `Hvor mange ${a.fl} er det?`, c: 'Tall', b: a.n + '*' + n, e: '' }, n, 1, 1) },
      klokke() { const a = rnd(1, 12), w = bland(Array.from({ length: 12 }, (_, i) => i + 1).filter(x => x !== a)).slice(0, 3); return bv({ q: 'Hva er klokka?', c: 'Klokka', b: 'kl' + a * 100, e: `Den korte viseren peker på ${a}.` }, klokka(a * 100), w.map(x => klokka(x * 100))) },
      dobbelt() { const a = rnd(2, 10); return tall({ q: `Hva er det dobbelte av ${a}?`, c: 'Tall', e: `${a} + ${a} = ${2 * a}` }, 2 * a, 1, 1) },
    },
    3: {
      gange() { const a = rnd(2, 10), b = rnd(3, 9); return tall({ q: `Hva er ${a} · ${b}?`, c: 'Tall', e: `${a} · ${b} = ${a * b}` }, a * b, a, 1) },
      dele() { const b = rnd(2, 9), s = rnd(3, 10); return tall({ q: `Hva er ${b * s} : ${b}?`, c: 'Tall', e: `${s} · ${b} = ${b * s}` }, s, 1, 1) },
      pluss() { const a = rnd(15, 59), b = rnd(12, 39); return tall({ q: `Hva er ${a} + ${b}?`, c: 'Tall', e: `${a} + ${b} = ${a + b}` }, a + b, en([1, 10]), 1) },
      minus() { const a = rnd(40, 99), b = rnd(11, a - 12); return tall({ q: `Hva er ${a} − ${b}?`, c: 'Tall', e: `${a} − ${b} = ${a - b}` }, a - b, en([1, 10]), 1) },
      rekke() { const s = rnd(3, 9), f = rnd(1, 9), l = [0, 1, 2, 3].map(i => f + i * s); return tall({ q: `Hvilket tall er det neste? ${l.join(', ')}, …`, t: `Hvilket tall er det neste? ${l.join(', ')}`, c: 'Tall', e: `Tallene øker med ${s} hver gang.` }, f + 4 * s, 1, 1) },
      klokke() { const f = () => rnd(1, 12) * 100 + 30, a = f(), h = a / 100 | 0, w = new Set([(h % 12 + 1) * 100 + 30, h * 100]); while (w.size < 3) { const x = f(); if (x !== a) w.add(x) } return bv({ q: 'Hva er klokka?', c: 'Klokka', b: 'kl' + a, e: 'Den lange viseren peker på 6, så klokka er halv.' }, klokka(a), [...w].map(klokka)) },
      flagg() { const k = en(Object.keys(FLL)); return bv({ q: 'Hvilket land har dette flagget?', c: 'Verden', fl: k, e: '' }, FLL[k], bland(Object.keys(FLL).filter(x => x !== k)).slice(0, 3).map(x => FLL[x])) },
    },
  };
  const VEKT = { finn: 2.2, tell: 1.6, les: 1.6, flagg: 1.6, gange: 1.6 };

  /* Teksten på et svar. De yngste kan ikke lese lange ord, så der står det bare korte ord under bildene, og ellers bare bildet */
  const tekst = (x, i) => x.vb && (x.vb[i].includes('*') || x.l === 1 && x.valg.some(v => v.length > 6)) ? '' : x.valg[i];

  /* Et spørsmål fra banken, med svarene i tilfeldig rekkefølge. Tall sorteres. */
  function fraBank(b) {
    let v = bland([b.r, ...b.w]); if (v.every(x => /^\d/.test(x))) v.sort((x, y) => parseFloat(x) - parseFloat(y));
    return { q: b.q, c: b.c, e: b.e, ...(b.b ? { b: b.b } : {}), valg: v.map(stor), ...(b.vb ? { vb: v } : {}), r: v.indexOf(b.r), id: b.q + (b.b || ''), bank: 1 };
  }
  /* n spørsmål for nivået. har = de som er med fra før, sett = {id: når det sist ble vist}, så de som er lengst siden, kommer igjen først */
  function trekk(lvl, n, har = [], sett = {}) {
    const qs = [...har];
    for (let forsok = 0; qs.length < n && forsok < 400; forsok++) {
      const l = lvl === 'jalle' ? 1 + qs.length % 3 : +lvl[1], K = {}, G = {}; for (const x of qs) { K[x.c] = (K[x.c] || 0) + 1; if (x.g) G[x.g] = (G[x.g] || 0) + 1 } let x;
      if (Math.random() < [0, .45, .42, .32][l]) {
        const t = Object.keys(LAG[l]).map(g => [g, (VEKT[g] || 1) * .12 ** (G[l + g] || 0)]); let s = Math.random() * t.reduce((a, b) => a + b[1], 0), g = t.find(b => (s -= b[1]) < 0)?.[0] || t[0][0];
        x = LAG[l][g](); x.g = l + g; x.id = x.q + (x.b || x.fl || '') + (x.vb ? x.valg[x.r] : '');
      } else {
        const m = new Set(qs.map(y => y.id)), f = JBANK.filter(b => b.l === l && !m.has(b.q + (b.b || ''))), ny = f.filter(b => !sett[b.q + (b.b || '')]), p = ny.length ? ny : f.sort((a, b) => sett[a.q + (a.b || '')] - sett[b.q + (b.b || '')]).slice(0, 15);
        const min = Math.min(...p.map(b => K[b.c] || 0)); x = fraBank(en(p.filter(b => (K[b.c] || 0) === min)));
      }
      if (qs.some(y => y.id === x.id || isNaN(x.valg[x.r]) && y.valg[y.r] === x.valg[x.r])) continue; // ikke samme svar to ganger i en runde
      qs.push({ ...x, l });
    }
    return qs;
  }

  /* ---- Opplesing med stemmen som ligger i telefonen eller nettleseren ---- */
  const uttale = t => t.replace(/(\d) \+ /g, '$1 pluss ').replace(/(\d) − /g, '$1 minus ').replace(/(\d) · /g, '$1 ganger ').replace(/(\d) : /g, '$1 delt på ').replace(/ = /g, ' er ').replace(/\b(\d+)\. (?=[a-z])/g, '$1. ').replace(/[«»]/g, '');
  const S = window.speechSynthesis; let stemme = null, lastet = false, gang = 0;
  const finn = () => { const l = S?.getVoices() || []; if (l.length) lastet = true; const no = l.filter(v => /^(nb|no|nn)([-_]|$)/i.test(v.lang)); stemme = no.find(v => /google|natural|online/i.test(v.name)) || no.find(v => /^nb/i.test(v.lang)) || no[0] || null }; finn(); S?.addEventListener?.('voiceschanged', finn);
  const ti = () => { gang++; S?.cancel() };
  /* Leser opp og kaller ferdig() når det er slutt, også når telefonen ikke kan lese */
  function si(t, ferdig = () => {}) {
    ti(); const g = gang; let slutt = false; const f = () => { if (!slutt) { slutt = true; if (g === gang) ferdig() } }; if (!S || lastet && !stemme || !t) return setTimeout(f, 0);
    const u = new SpeechSynthesisUtterance(uttale(t)); u.lang = stemme?.lang?.replace('_', '-') || 'nb-NO'; if (stemme) u.voice = stemme; u.rate = .92; u.pitch = 1.05; u.onend = u.onerror = f; si.u = u; // beholdes, ellers kan Chrome glemme å si fra
    setTimeout(() => { if (g === gang) S.speak(u) }, 60); setTimeout(f, 3000 + t.length * 110);
  }
  /* Det som skal leses: spørsmålet, og svarene når de er ord uten bilder */
  const tale = x => (x.t || x.q) + (x.valg && !x.vb && !x.valg.every(v => /^(\d+|.)$/.test(v)) && !/^Hva er dette/.test(x.q) ? ' ' + x.valg.slice(0, 3).join(', ') + ' eller ' + x.valg[3] + '?' : '');
  return { NIVAA, trekk, bilde, si, ti, tale, LAG, fraBank, tekst, B, get stemme() { return S ? stemme ? true : lastet ? false : null : false } };
})();
