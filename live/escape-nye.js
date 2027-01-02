/* ForgeEscape: fjorten gåter til, så hver type gåte bare står i ett rom. Samme form og samme regel mot flaks som i escape-gater.js, og lastes før den.
   De er laget for mange spillere: antallet spor eller håndtak følger antallet mobiler opp til ti, så alle har noe de andre ikke har. */
'use strict';
const ESCNYE = (G, { mel, tal, en, stokk, prov, TEGN, KRY, rnd, sperret, laas, bom, vunnet, finn, fyll, smaa }) => {
  const N10 = 'ABCDEFGHIJKL', og = l => l.length < 2 ? String(l[0] ?? '') : l.slice(0, -1).join(', ') + ' og ' + l[l.length - 1], tekster = L => L.map(t => ({ t }));
  const innsendt = (s, hen, r, alle, vis) => { if (r === alle) vunnet(s, hen); else { s.r = vis ? r : null; bom(s, hen) } };

  /* ---- Tegnene alkymistene brukte: fem former med fire merker, tegnet med strek i 64 x 64 ---- */
  const FORMER = ['M32 11a16 16 0 1 0 .01 0z', 'M32 8L51 43H13Z', 'M13 11H51L32 46Z', 'M16 11H48V43H16Z', 'M43 9a18 18 0 1 0 0 35a23 23 0 0 1 0-35z'], MERKER = ['M32 28h.01', 'M6 29H58', 'M32 46V61M23 54H41', 'M32 3V52'], ALKY = FORMER.flatMap(f => MERKER.map(m => f + m));
  function tegnrunde(s) { const A = ALKY.length, alle = stokk(Array.from({ length: A }, (_, i) => i)), c = alle[0], rest = alle.slice(1), m = s.m; prov(4000, () => { const K = Array.from({ length: s.K }, () => [c]); for (const x of rest) { const uten = new Set([tal(0, s.K - 1)]); for (let i = 0; i < s.K; i++) if (rnd() < (s.K < 5 ? .3 : .45)) uten.add(i); K.forEach((k, i) => { if (!uten.has(i) && k.length < m) k.push(x) }) } for (const k of K) for (const x of stokk(rest)) { if (k.length >= m) break; if (!k.includes(x) && K.filter(q => q.includes(x)).length < s.K - 1) k.push(x) } if (K.some(k => k.length < m) || rest.some(x => K.every(k => k.includes(x)))) return false; s.c = c; s.kort = K.map(k => stokk(k)); return true }) }
  G.felles = {
    navn: 'De gamle tegnene', oppdrag: () => 'Ett tegn står på alle kortene. Finn det, og la den som har knappen, trykke.', kort: s => `${s.r} av ${s.R} tegn funnet`, ALKY,
    lag({ n, niva }) { const s = { niva, r: 0, R: 3 + (niva > 1 ? 1 : 0), K: mel(3, 12, n), m: 6 + niva, tatt: [], knapp: stokk(ALKY.map((_, i) => i)) }; tegnrunde(s); return s },
    hender: s => s.knapp.length, spor: s => s.kort.length, tlf: s => ({ l: laas(s), hd: s.knapp.map(g => ({ g })), sp: s.kort.map(k => ({ k })) }),
    gjor(s, i, v, hen) { if (s.ferdig || s.sperr > 0 || s.vent || !(i in s.knapp)) return false; const g = s.knapp[i]; if (g === s.c) { s.tatt.push(g); s.r++; hen.push({ e: 'rune', g }); if (s.r >= s.R) vunnet(s, hen); else s.vent = 1.6 } else { if (s.r) { s.r--; s.tatt.pop() } bom(s, hen); tegnrunde(s) } return true },
    tikk(s, c, hen) { sperret(s, c.dt); if (s.vent) { s.vent -= c.dt; if (s.vent <= 0) { s.vent = 0; tegnrunde(s); hen.push({ e: 'delvis' }, { e: 'nytt' }) } } },
    tips: () => 'La én beskrive tegnene på kortet sitt, ett om gangen. De andre sier nei med en gang de mangler det. Det som står igjen, er svaret.',
    hint(s) { const f = s.c >> 2, m = s.c & 3; return `Tegnet er ${['en sirkel', 'en trekant med spissen opp', 'en trekant med spissen ned', 'en firkant', 'en halvmåne'][f]} med ${['en prikk i midten', 'en strek på tvers', 'et kors under', 'en strek rett ned gjennom'][m]}.` },
  };

  /* ---- Laserne: figuren går av seg selv, og hver laser kan bare være av et øyeblikk ---- */
  function laserrunde(s) { const k = s.av.length; s.pos = stokk(s.av.map((_, i) => i)); s.x = 0; s.gaar = 0; s.av = s.av.map(() => 0); s.lad = s.av.map(() => 0); s.skj = stokk(s.pos.map((p, i) => p ? i : -1).filter(i => i >= 0)).slice(0, s.S); s.led = s.skj.map(i => `Laser ${N10[i]} er usynlig. Den står rett etter laser ${N10[s.pos.indexOf(s.pos[i] - 1)]}.`); return k }
  G.laser = {
    navn: 'Laserne', oppdrag: s => s.r ? 'Nå skal figuren ut igjen. Slå av hver laser akkurat når figuren kommer til den.' : 'Før figuren forbi laserne. Hver laser er bare av et øyeblikk, så trykk akkurat når det er din tur.', kort: s => s.r ? 'På vei ut' : 'På vei inn', AV: 1.8, LAD: 4.2,
    lag({ n, niva }) { const k = mel(6, 11, n + 1 + (niva > 1 ? 1 : 0)), s = { niva, r: 0, R: 2, fart: [.42, .5, .58][niva], S: mel(0, k - 3, Math.max(niva ? 2 : 0, n - 7)), av: Array(k).fill(0) }; laserrunde(s); return s },
    hender: s => s.av.length + 1, spor: s => s.led.length, tlf: s => ({ l: laas(s), hd: [...s.av.map((a, i) => ({ v: a > 0 ? 2 : s.lad[i] > 0 ? 1 : 0 })), { gaa: 1, v: s.gaar }], sp: tekster(s.led) }),
    gjor(s, i, v, hen) { if (s.ferdig || s.sperr > 0 || s.vent) return false; if (i === s.av.length) { s.gaar = s.gaar ? 0 : 1; hen.push({ e: 'kjor' }); return true } if (!(i in s.av) || s.av[i] > 0 || s.lad[i] > 0) return false; s.av[i] = this.AV; hen.push({ e: 'skru', i }); return true },
    tikk(s, c, hen) {
      sperret(s, c.dt); s.av.forEach((a, i) => { if (a > 0) { s.av[i] = Math.max(0, a - c.dt); if (!s.av[i]) s.lad[i] = this.LAD } else if (s.lad[i] > 0) s.lad[i] = Math.max(0, s.lad[i] - c.dt) }); if (s.vent) { s.vent -= c.dt; if (s.vent <= 0) { s.vent = 0; s.r++; laserrunde(s); hen.push({ e: 'delvis' }, { e: 'nytt' }) } return }
      if (s.ferdig || !s.gaar) return; const f = s.x; s.x += s.fart * c.dt; const i = s.pos.findIndex(p => f < p + 1 && s.x >= p + 1); if (i >= 0 && !(s.av[i] > 0)) { const q = s.x; s.x = 0; s.gaar = 0; s.sperr = 3; hen.push({ e: 'krasj', i, x: q }, { e: 'straff', s: 5 }); return }
      if (s.x >= s.av.length + .8) { s.gaar = 0; if (s.r + 1 >= s.R) vunnet(s, hen); else { s.vent = 1.8; hen.push({ e: 'nokkel' }) } }
    },
    tips: () => 'Les opp rekkefølgen på bokstavene først. Én teller høyt mens figuren går, og hver av dere trykker like før den er framme hos dere.',
    hint(s) { const L = s.pos.map((p, i) => [p, i]).sort((a, b) => a[0] - b[0]).filter(q => q[0] + 1 > s.x).map(q => N10[q[1]]); return L.length ? `Herfra kommer laserne i denne rekkefølgen: ${og(L)}.` : 'Alle laserne er passert.' },
  };

  /* ---- Sonaren: hver bøye vet hvor langt unna mina er. Avstanden telles bortover og opp eller ned ---- */
  const SB = 10, SH = 6, man = (a, b) => Math.abs(a % SB - b % SB) + Math.abs((a / SB | 0) - (b / SB | 0)), rute = c => N10[c % SB] + ((c / SB | 0) + 1), RT = n => `${n} ${n === 1 ? 'rute' : 'ruter'}`;
  function sonarrunde(s) {
    const alle = Array.from({ length: SB * SH }, (_, i) => i).filter(c => !s.b.includes(c));
    prov(600, () => {
      const t = en(alle); if (s.tatt.includes(t) || s.b.some(b => man(b, t) < 2)) return false; const kand = [];
      s.b.forEach((b, i) => { const d = man(b, t); kand.push({ f: c => man(b, c) === d, t: `Bøye ${i + 1} hører mina ${RT(d)} unna.` }); if (d > 3) kand.push({ f: c => man(b, c) > d - 2, t: `Mina er mer enn ${RT(d - 2)} fra bøye ${i + 1}.` }); s.b.forEach((q, j) => { if (d < man(q, t)) kand.push({ f: c => man(b, c) < man(q, c), t: `Mina er nærmere bøye ${i + 1} enn bøye ${j + 1}.` }) }) });
      const L = finn(alle, kand); if (!L || L.length > Math.max(4, s.n)) return false; s.t = t; s.led = stokk(fyll(L, kand, Math.max(3, s.n))).map(r => r.t); return true;
    }); s.v = -1;
  }
  G.sonar = {
    navn: 'Sonaren', oppdrag: s => `Finn de ${s.R} minene. Bøyene hører hvor langt unna de er. Tell ruter bortover og opp eller ned.`, kort: s => `${s.tatt.length} av ${s.R} miner funnet`, SB, SH, rute,
    lag({ n, niva }) { const b = []; prov(500, () => { b.length = 0; for (let i = 0; i < mel(4, 6, n); i++) { const c = tal(0, SB * SH - 1); if (b.some(q => man(q, c) < 3)) return false; b.push(c) } return true }); const s = { niva, n: mel(1, 12, n), b, tatt: [], bom: [], R: niva > 1 ? 4 : 3, v: -1 }; sonarrunde(s); return s },
    hender: () => SB + 1, spor: s => s.led.length, tlf: s => ({ l: laas(s), v: s.v, hd: [...Array.from({ length: SB }, (_, x) => ({ x })), { spak: 1, klar: s.v >= 0 ? 1 : 0 }], sp: tekster(s.led) }),
    gjor(s, i, v, hen) { if (s.ferdig || s.sperr > 0 || s.vent) return false; if (i < SB) { if (!(v >= 0 && v < SH)) return false; s.v = v * SB + i; hen.push({ e: 'tall' }); return true } if (s.v < 0) { hen.push({ e: 'opptatt' }); return false } if (s.v === s.t) { s.tatt.push(s.t); hen.push({ e: 'funn', c: s.t }); if (s.tatt.length >= s.R) vunnet(s, hen); else s.vent = 1.8 } else { if (!s.bom.includes(s.v)) s.bom.push(s.v); bom(s, hen) } return true },
    tikk(s, c, hen) { sperret(s, c.dt); if (s.vent) { s.vent -= c.dt; if (s.vent <= 0) { s.vent = 0; s.bom = []; sonarrunde(s); hen.push({ e: 'delvis' }, { e: 'nytt' }) } } },
    tips: () => 'Begynn med den bøya som er nærmest mina. Pek ut rutene som er riktig antall skritt unna, og la de neste sporene stryke resten.',
    hint(s) { const g = s.g ? 1 : 0; s.g = 1; return g ? `Mina ligger i rute ${rute(s.t)}.` : `Mina ligger i kolonne ${N10[s.t % SB]}.` },
  };

  /* ---- Koøyet: dyrene svømmer forbi, og hver har sitt å telle ---- */
  const ART = [['fisk', 'fisker'], ['blekksprut', 'blekkspruter'], ['manet', 'maneter']], DYRF = [['røde', '#ff5a4a'], ['blå', '#4aa3ff'], ['gule', '#ffc93c'], ['grønne', '#4fdc84']];
  G.akvariet = {
    navn: 'Koøyet', oppdrag: () => 'Tell dyrene utenfor, så skipet finner dere. Spørsmålet står på én mobil, og svaret stilles inn på en annen.', kort: s => `${s.v.filter(v => v >= 0).length} av ${s.v.length} svar`, ART, DYRF,
    lag({ n, niva }) {
      const k = mel(4, 10, n), N = [13, 16, 19][niva]; return prov(500, () => {
        const d = Array.from({ length: N }, () => [tal(0, 2), tal(0, 3), rnd() < .4 ? 1 : 0]), Q = [];
        DYRF.forEach(([f], i) => Q.push([d.filter(x => x[1] === i).length, `Hvor mange ${f} dyr er det?`])); ART.forEach(([, a], i) => { Q.push([d.filter(x => x[0] === i).length, `Hvor mange ${a} er det?`], [d.filter(x => x[0] === i && x[2]).length, `Hvor mange ${a} har striper?`]); DYRF.forEach(([f], j) => Q.push([d.filter(x => x[0] === i && x[1] === j).length, `Hvor mange ${f} ${a} er det?`])) }); Q.push([d.filter(x => x[2]).length, 'Hvor mange dyr har striper?']);
        const L = stokk(Q.filter(q => q[0] > 1 && q[0] < 10)).slice(0, k); if (L.length < k || new Set(L.map(q => q[0])).size < Math.min(4, k)) return null; return { niva, d, f: L.map(q => q[0]), led: L.map((q, i) => `Svar ${N10[i]}: ${q[1]}`), v: L.map(() => 0) };
      });
    },
    hender: s => s.v.length + 1, spor: s => s.led.length, tlf: s => ({ l: laas(s), r: s.r, hd: [...s.v.map((v, i) => ({ n: `Svar ${N10[i]}`, v })), { spak: 1, klar: s.v.every(v => v > 0) ? 1 : 0 }], sp: tekster(s.led) }),
    gjor(s, i, v, hen) { if (s.ferdig || s.sperr > 0) return false; if (i < s.v.length) { const x = mel(0, 9, s.v[i] + (v > 0 ? 1 : -1)); if (x === s.v[i]) return false; s.v[i] = x; hen.push({ e: 'tall', i }); return true } if (s.v.some(v => !v)) { hen.push({ e: 'opptatt' }); return false } innsendt(s, hen, s.v.filter((x, j) => x === s.f[j]).length, s.f.length, s.niva < 2); return true },
    tikk: (s, c) => { sperret(s, c.dt) },
    tips: () => 'Les spørsmålet ditt høyt med bokstaven foran. Tell to ganger hver, for dyrene svømmer foran hverandre. Dra i spaken når alle har svart.',
    hint(s) { const i = s.v.findIndex((v, i) => v !== s.f[i]); return i < 0 ? 'Alle svarene er riktige. Dra i spaken.' : `Svar ${N10[i]} er ${s.f[i]}.` },
  };

  /* ---- Tunnelen: se godt etter mens lyset er på, for spørsmålene kommer i mørket ---- */
  function tunnelrunde(s) {
    const m = s.m, id = stokk(Object.keys(TEGN)).slice(0, m), F = Object.keys(KRY); s.ting = id.map(t => ({ t, f: en(F) })); const Q = []; id.forEach((t, i) => { const n = smaa(t); Q.push([`Hvilken farge hadde ${n}?`, F, F.indexOf(s.ting[i].f), 'f'], [`I hvilken rute sto ${n}?`, id.map((_, j) => j + 1), i, 'n'], [`Hva sto i rute ${i + 1}?`, [...id].sort(), [...id].sort().indexOf(t), 't']) });
    const sett = {}, L = []; for (const q of stokk(Q)) { const k = q[0].match(/rute \d+/) ? id[+q[0].match(/\d+/)[0] - 1] : id.find(t => q[0].includes(smaa(t))), g = q[3] === 'f' ? 'f' : 'p'; if (sett[k + g] || L.length >= s.k) continue; sett[k + g] = 1; L.push(q) } s.q = L.map(([t, o, f, a]) => ({ t, o, f, a })); s.v = L.map(() => -1); s.fase = 'lys'; s.t = s.T;
  }
  G.tunnel = {
    navn: 'Tunnelen', oppdrag: s => s.fase === 'lys' ? 'Bildene er koden til neste vogn. Husk alle, for i tunnelen blir det mørkt.' : 'Svar på spørsmålene fra hukommelsen. Spør de andre hvis du er usikker.', kort: s => `Tunnel ${s.r + 1} av ${s.R}`,
    lag({ n, niva }) { const s = { niva, r: 0, R: 2 + (niva > 1 ? 1 : 0), m: mel(6, 9, 5 + niva + (n > 5 ? 2 : 0)), k: mel(5, 10, n), T: [11, 9, 7][niva] }; tunnelrunde(s); return s },
    hender: s => s.q.length + 2, spor: () => 0, tlf: s => ({ l: laas(s), r: s.rk, fase: s.fase, s: Math.ceil(s.t), hd: [...s.q.map((q, i) => s.fase === 'lys' ? {} : { t: q.t, o: q.o, a: q.a, v: s.v[i] }), { spak: 1, klar: s.fase !== 'lys' && s.v.every(v => v >= 0) ? 1 : 0 }, { igjen: 1 }] }),
    gjor(s, i, v, hen) {
      if (s.ferdig || s.sperr > 0 || s.vent || s.fase === 'lys') return false; const k = s.q.length; if (i < k) { if (!(v >= 0 && v < s.q[i].o.length)) return false; s.v[i] = v; hen.push({ e: 'tall', i }); return true }
      if (i === k + 1) { tunnelrunde(s); hen.push({ e: 'straff', s: 10 }, { e: 'nytt' }); return true } if (s.v.some(v => v < 0)) { hen.push({ e: 'opptatt' }); return false } const r = s.v.filter((x, j) => x === s.q[j].f).length; if (r === k) { s.rk = null; if (s.r + 1 >= s.R) vunnet(s, hen); else { s.vent = 1.6; hen.push({ e: 'delvis' }) } } else { s.rk = s.niva < 2 ? r : null; bom(s, hen) } return true;
    },
    tikk(s, c, hen) { sperret(s, c.dt); if (s.vent) { s.vent -= c.dt; if (s.vent <= 0) { s.vent = 0; s.r++; tunnelrunde(s); hen.push({ e: 'nytt' }) } return } if (s.fase === 'lys') { s.t -= c.dt; if (s.t <= 0) { s.t = 0; s.fase = 'mork'; hen.push({ e: 'stengt' }) } } },
    tips: () => 'Del rutene mellom dere før lyset går: to ruter på hver. Husk både tingen, fargen og nummeret. Dere kan se en gang til, men da blir det nye ting.',
    hint(s) { if (s.fase === 'lys') return 'Se på TV-en nå. Spørsmålene kommer når lyset går.'; const i = s.q.findIndex((q, i) => q.f !== s.v[i]); if (i < 0) return 'Alle svarene er riktige. Dra i spaken.'; const q = s.q[i], x = q.o[q.f]; return `${q.t} ${q.a === 'f' ? `Fargen var ${KRY[x][0]}.` : q.a === 't' ? `Det var ${smaa(x)}.` : `Rute ${x}.`}` },
  };

  /* ---- Sporvekslene: et tre med sju veksler og åtte stasjoner. Veksel 1 er roten, og under veksel k ligger 2k og 2k + 1 ---- */
  const STN = ['Fjellheim', 'Sjøvik', 'Granlia', 'Nordnes', 'Elvely', 'Solbakken', 'Havnes', 'Tunheim'];
  const nytog = s => { const f = s.tog.map(t => t.k); s.tog.push({ k: en(s.sy.map((_, i) => i).filter(i => !f.includes(i) && i !== s.sist)), t: 0, n: 1 }); s.sist = s.tog[s.tog.length - 1].k };
  G.veksler = {
    navn: 'Sporvekslene', oppdrag: () => 'Send hvert tog til riktig stasjon. Veksl sporene før toget kommer dit.', kort: s => `${s.m} av ${s.maal} tog er framme`, STN,
    lag({ n, niva }) { const k = mel(5, 8, n + 1), s = { niva, sy: stokk(Object.keys(TEGN)).slice(0, k), st: stokk(STN), nod: stokk([1, 2, 3, 4, 5, 6, 7]), v: Array.from({ length: 7 }, () => tal(0, 1)), m: 0, maal: [6, 8, 10][niva], fart: [.38, .46, .52][niva], tog: [], sist: -1 }; s.mal = stokk([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, k); s.led = s.sy.map((id, i) => `Toget med ${smaa(id)} skal til ${s.st[s.mal[i]]}.`); nytog(s); return s },
    hender: () => 7, spor: s => s.led.length, tlf: s => ({ hd: s.v.map(v => ({ v })), sp: tekster(s.led) }),
    gjor(s, i, v, hen) { if (s.ferdig || !(i in s.v)) return false; s.v[i] = s.v[i] ? 0 : 1; hen.push({ e: 'snu', i }); return true },
    tikk(s, c, hen) { if (s.ferdig) return; for (const t of [...s.tog]) { const f = Math.floor(t.t); t.t += c.dt * s.fart * (t.t < 1 ? .8 : 1); const g = Math.floor(t.t); if (g === f) continue; if (g <= 3) t.n = t.n * 2 + s.v[s.nod.indexOf(t.n)]; else { const st = t.n - 8, ok = s.mal[t.k] === st; s.tog.splice(s.tog.indexOf(t), 1); if (ok) { s.m++; hen.push({ e: 'ordre', st }); if (s.m >= s.maal) return vunnet(s, hen) } else { s.m = Math.max(0, s.m - 1); hen.push({ e: 'alarm', st }, { e: 'straff', s: 5 }) } } } const sis = s.tog[s.tog.length - 1]; if (!sis || sis.t > [9, 2.6, 2.1][s.niva]) nytog(s) },
    tips: () => 'Den som vet hvor toget skal, sier stasjonen. Følg sporet baklengs fra stasjonen, og rop numrene på vekslene som må snus.',
    hint(s) { const t = s.tog.find(t => t.t < 3) || s.tog[0], st = s.mal[t.k], L = []; let n = 1; for (let d = 2; d >= 0; d--) { const b = st >> d & 1; if (2 - d >= Math.min(2, Math.floor(t.t))) L.push([s.nod.indexOf(n) + 1, b]); n = n * 2 + b } return `Toget med ${smaa(s.sy[t.k])} skal til ${s.st[st]}: ${L.map(([i, b]) => `veksel ${i} ${b ? 'ned' : 'opp'}`).join(', ')}.` },
  };

  /* ---- Forfalskningene: katalogen viser hvordan samlingen skal se ut. Hver mobil har noen av sidene ---- */
  const SKJEV = ['mane', 'hammer', 'nokkel', 'ild', 'fjell'];
  G.falsk = {
    navn: 'Forfalskningene', oppdrag: s => `${s.F} av tingene i montrene er falske. Sammenlign dem med katalogen på mobilene.`, kort: s => `${s.v.filter(Boolean).length} merket, ${s.F} skal finnes`,
    lag({ n, niva }) {
      const N = n > 5 ? 24 : 18, F = [4, 5, 6][niva], T = Object.keys(TEGN), K = Object.keys(KRY), e = Array.from({ length: N }, () => ({ t: en(T), f: en(K), r: tal(0, 2), s: 0 })), ekte = e.map(x => ({ ...x })), fal = stokk(e.map((_, i) => i)).slice(0, F);
      for (const i of fal) { const x = e[i], m = niva > 1 && SKJEV.includes(x.t) && rnd() < .6 ? 3 : tal(0, niva ? 2 : 1); if (m === 0) x.f = en(K.filter(k => k !== x.f)); else if (m === 1) x.t = en(T.filter(k => k !== x.t)); else if (m === 2) x.r = (x.r + tal(1, 2)) % 3; else x.s = 1 } const P = mel(3, 12, n); return { niva, F, e, ekte, fal: fal.sort((a, b) => a - b), v: e.map(() => 0), sider: Array.from({ length: P }, (_, p) => e.map((_, i) => i).filter(i => Math.floor(i * P / N) === p)) };
    },
    hender: s => s.e.length + 1, spor: s => s.sider.length, tlf: s => ({ l: laas(s), r: s.r, hd: [...s.v.map(v => ({ v })), { spak: 1, klar: s.v.filter(Boolean).length === s.F ? 1 : 0 }], sp: s.sider.map(L => ({ L: L.map(i => ({ n: i + 1, ...s.ekte[i] })) })) }),
    gjor(s, i, v, hen) { if (s.ferdig || s.sperr > 0) return false; if (i < s.v.length) { s.v[i] = v ? 1 : 0; hen.push({ e: 'snu', i }); return true } if (s.v.filter(Boolean).length !== s.F) { hen.push({ e: 'opptatt' }); return false } innsendt(s, hen, s.fal.filter(i => s.v[i]).length, s.F, s.niva < 2); return true },
    tikk: (s, c) => { sperret(s, c.dt) },
    tips: () => 'Sjekk tegn, farge og form på rammen for hver ting på siden din. Den som finner noe galt, roper nummeret til den som har knappen.',
    hint(s) { const i = s.fal.find(i => !s.v[i]); if (i !== undefined) return `Nummer ${i + 1} er falsk.`; const j = s.v.findIndex((v, i) => v && !s.fal.includes(i)); return j < 0 ? 'Alle de falske er merket. Dra i spaken.' : `Nummer ${j + 1} er ekte.` },
  };

  /* ---- Feilsøkingen: TV-en viser lampene og målerne, og håndboka er delt på mobilene ---- */
  const LAMPE = [['rødt', '#ff4d4d'], ['grønt', '#3ddc84'], ['gult', '#ffc93c']], MAALER = ['Oksygen', 'Strøm', 'Varme'];
  G.panel = {
    navn: 'Feilsøkingen', oppdrag: () => 'Håndboka sier hvordan bryterne skal stå. Les av lampene og målerne på TV-en.', kort: s => `${s.v.length} brytere`, LAMPE, MAALER,
    lag({ n, niva }) {
      const k = mel(5, 10, n); return prov(400, () => {
        const la = Array.from({ length: 4 }, () => tal(0, 2)), mi = MAALER.map(() => tal(1, 9)); if (new Set(mi).size < 3) return null; const B = []; la.forEach((x, i) => LAMPE.forEach(([t], f) => B.push([x === f, `lampe ${i + 1} lyser ${t}`]))); LAMPE.forEach(([t], f) => { for (const q of [1, 2]) B.push([la.filter(x => x === f).length === q, `akkurat ${['', 'én lampe', 'to lamper'][q]} lyser ${t}`]) }); mi.forEach((x, i) => { const g = tal(3, 7), N = MAALER[i].toLowerCase(); B.push([x > g, `måleren for ${N} er over ${g}`], [x % 2 === 0, `måleren for ${N} viser et partall`]); mi.forEach((y, j) => i !== j && B.push([x > y, `${N} viser mer enn ${MAALER[j].toLowerCase()}`])) });
        const f = [], led = [], V = stokk(B); for (let i = 0; i < k; i++) { const b = `bryter ${N10[i]}`, j = i ? tal(0, i - 1) : 0; if (i && niva && rnd() < .4) { const z = tal(0, 3); f.push(z); led.push(z === f[j] ? `${b[0].toUpperCase() + b.slice(1)} skal stå likt som bryter ${N10[j]}.` : `Bryter ${N10[i]} og bryter ${N10[j]} skal bli ${z + f[j]} til sammen.`) } else { const [er, t] = V.pop(), x = tal(0, 3), y = (x + tal(1, 3)) % 4; f.push(er ? x : y); led.push(`Hvis ${t}, skal ${b} stå på ${x}. Ellers skal den stå på ${y}.`) } }
        const v = f.map(() => tal(0, 3)); return v.filter((x, i) => x === f[i]).length > k / 2 || new Set(f).size < 3 ? null : { niva, la, mi, f, v, led };
      });
    },
    hender: s => s.v.length + 1, spor: s => s.led.length, tlf: s => ({ l: laas(s), r: s.r, hd: [...s.v.map((v, i) => ({ n: `Bryter ${N10[i]}`, v })), { spak: 1, klar: 1 }], sp: tekster(s.led) }),
    gjor(s, i, v, hen) { if (s.ferdig || s.sperr > 0) return false; if (i < s.v.length) { if (!(v >= 0 && v <= 3) || v === s.v[i]) return false; s.v[i] = v; hen.push({ e: 'skru', i }); return true } innsendt(s, hen, s.v.filter((x, j) => x === s.f[j]).length, s.f.length, s.niva < 1); return true },
    tikk: (s, c) => { sperret(s, c.dt) },
    tips: () => 'Ta én side av håndboka om gangen. Alle sjekker TV-en sammen: stemmer det som står etter «hvis»? Begynn med bryter A.',
    hint(s) { const i = s.v.findIndex((v, i) => v !== s.f[i]); return i < 0 ? 'Alle bryterne står riktig. Dra i spaken.' : `Bryter ${N10[i]} skal stå på ${s.f[i]}.` },
  };

  /* ---- Hieroglyfene: fire ord i stein, og nøkkelen er delt på mobilene. Tegnet med strek i 64 x 64 ---- */
  const HIERO = {
    S: 'M5 42q8-22 17 0t17 0t18-18', O: 'M5 32q27-28 54 0q-27 28-54 0zM32 25a7 7 0 1 0 .01 0z', L: 'M30 59V22q0-15 15-16q3 18-15 27', M: 'M4 26l8-9 8 9 8-9 8 9 8-9 8 9 8-9M4 46l8-9 8 9 8-9 8 9 8-9 8 9 8-9', Å: 'M32 30c-17-11-12-25 0-25s17 14 0 25V60M15 37H49', N: 'M21 7H43M26 7V20Q7 36 22 57H42Q57 36 38 20V7', E: 'M7 56V45H20V33H33V21H46V9H57V56Z', T: 'M9 50a23 34 0 0 1 46 0Z',
    J: 'M12 20a8 8 0 1 1 15 2q22 3 30 26H32q-16-3-15-22M34 48V60M43 48V60M12 19L3 24', R: 'M32 7a14 14 0 1 0 .01 0zM15 42L7 58M32 44V60M49 42L57 58', H: 'M9 57V9H55V57H42V31H22V57', A: 'M32 13a14 19 0 1 0 .01 0zM32 13V51M18 25L5 16M46 25L59 16M18 42L5 52M46 42L59 52', Ø: 'M32 5V59M10 15H54M10 15L3 36H18ZM54 15L46 36H61Z', K: 'M23 60V21a11 11 0 1 1 22 0v8', I: 'M32 60V6M32 8q-17 14 0 30M32 8q17 14 0 30', D: 'M18 5V47H52L46 58H7V5Z', F: 'M4 32q21-24 40 0q-19 24-40 0zM44 32L60 18V46ZM15 29h.01', P: 'M3 39q29 27 58 0M31 46V7L51 31H31',
  }, ORD = id => TEGN[id][0].toUpperCase().replace(/^(SOL)A$|^(MÅNE)N$|^(STJERN)A$|^(HAMMER)EN$|^(NØKKEL)EN$|^(ILD)EN$|^(KRON)A$|^(FJELL)ET$|^(DRÅPE)N$/, (m, ...g) => { const x = g.slice(0, 9).find(Boolean); return x === 'STJERN' || x === 'KRON' ? x + 'E' : x });
  G.hiero = {
    navn: 'Hieroglyfene', oppdrag: s => `Tyd de ${s.F.length} ordene på veggen, og trykk på steinene i samme rekkefølge.`, kort: s => `${s.tr.length} av ${s.F.length} steiner`, HIERO, ORD,
    lag({ n, niva }) { const T = Object.keys(TEGN), F = stokk(T).slice(0, niva > 1 ? 5 : 4), B = new Set(F.flatMap(id => [...ORD(id)])), L = stokk([...new Set([...B, ...(niva ? Object.keys(HIERO) : [])])]), P = mel(3, Math.min(12, L.length), n); return { niva, F, sy: stokk(T), tr: [], led: Array.from({ length: P }, (_, p) => L.filter((_, i) => i % P === p).sort().join('')) } },
    hender: s => s.sy.length, spor: s => s.led.length, tlf: s => ({ l: laas(s), hd: s.sy.map((t, i) => ({ t, nr: s.tr.indexOf(i) })), sp: s.led.map(b => ({ b })) }),
    gjor(s, i, v, hen) { if (s.ferdig || s.sperr > 0 || !(i in s.sy)) return false; const j = s.tr.indexOf(i); if (j >= 0) { s.tr.splice(j, 1); hen.push({ e: 'av' }); return true } s.tr.push(i); hen.push({ e: 'rune', i }); if (s.tr.length === s.F.length) { if (s.tr.every((i, q) => s.sy[i] === s.F[q])) vunnet(s, hen); else { s.tr = []; bom(s, hen) } } return true },
    tikk: (s, c) => { sperret(s, c.dt) },
    tips: () => 'Ta ett ord om gangen. Én beskriver tegnet på veggen, og den som har det, sier bokstaven. Noen få bokstaver er ofte nok til å gjette ordet.',
    hint(s) { const q = s.g = Math.min(s.F.length, (s.g || 0) + 1); return `Ord ${q} er ${ORD(s.F[q - 1]).toLowerCase()}.` },
  };

  /* ---- Tidslinja: hver har noen hendelser, og rekken skal gå fra eldst til nyest. Alle årstallene er vanlig oppslagskunnskap ---- */
  const HEND = [[-66e6, 'Dinosaurene dør ut'], [-2560, 'Keopspyramiden bygges'], [80, 'Colosseum åpner i Roma'], [793, 'Vikingene angriper Lindisfarne'], [1349, 'Svartedauden kommer til Norge'], [1492, 'Columbus når Amerika'], [1814, 'Grunnloven skrives på Eidsvoll'], [1854, 'Norge får sin første jernbane'], [1876, 'Bell tar patent på telefonen'], [1903, 'Brødrene Wright flyr'], [1911, 'Amundsen når Sørpolen'], [1912, 'Titanic synker'], [1945, 'Andre verdenskrig slutter'], [1953, 'Hillary og Norgay når toppen av Mount Everest'], [1969, 'Første menneske på månen'], [1989, 'Berlinmuren faller'], [1994, 'OL på Lillehammer'], [2007, 'Den første iPhonen kommer']];
  G.tidslinje = {
    navn: 'Tidslinja', oppdrag: () => 'Heng hendelsene på rekke fra eldst til nyest. Hver av dere har sine.', kort: s => `${s.a.filter(a => a >= 0).length} av ${s.h.length} henger oppe`,
    lag({ n, niva }) { const k = mel(5, 10, n + (niva > 1 ? 1 : 0)), gap = [30, 15, 7][niva]; return prov(8000, () => { const L = stokk(HEND).slice(0, k), A = L.map(h => h[0]).sort((a, b) => a - b); if (A.some((a, i) => i && a - A[i - 1] < (k > 8 ? Math.min(gap, 15) : gap))) return null; return { niva, h: L.map(h => h[1]), aar: L.map(h => h[0]), f: L.map(h => A.indexOf(h[0])), a: L.map(() => -1) } }) },
    hender: s => s.h.length + 1, spor: () => 0, tlf: s => ({ l: laas(s), r: s.r, tatt: s.h.map((_, j) => s.a.indexOf(j)), hd: [...s.h.map((t, i) => ({ t, a: s.a[i] })), { spak: 1, klar: s.a.every(a => a >= 0) ? 1 : 0 }] }),
    gjor(s, i, v, hen) { if (s.ferdig || s.sperr > 0) return false; if (i < s.h.length) { if (v >= 0 && (!(v in s.h) || s.a.includes(v))) { hen.push({ e: 'opptatt' }); return false } s.a[i] = v < 0 ? -1 : v; hen.push({ e: v < 0 ? 'av' : 'paa', i }); return true } if (s.a.some(a => a < 0)) { hen.push({ e: 'opptatt' }); return false } innsendt(s, hen, s.a.filter((a, j) => a === s.f[j]).length, s.h.length, s.niva < 2); return true },
    tikk: (s, c) => { sperret(s, c.dt) },
    tips: () => 'Les opp hendelsene dine. Heng først opp den eldste og den nyeste, og bli enige om hvem som kommer før hvem av de andre.',
    hint(s) { const i = s.a.findIndex((a, i) => a !== s.f[i]); return i < 0 ? 'Alt henger riktig. Dra i spaken.' : `«${s.h[i]}» skal henge på plass ${s.f[i] + 1}.` },
  };

  /* ---- Låseringene: viserne går rundt, og hver skal stoppes på sitt tall ---- */
  G.ringer = {
    navn: 'Viserne', oppdrag: () => 'Stopp hver viser når den peker på riktig tall. Tallet har en annen av dere.', kort: s => `${s.l.filter(Boolean).length} av ${s.l.length} står`, avvik: (a, b) => { const d = ((a - b) % 12 + 12) % 12; return Math.min(d, 12 - d) },
    lag({ n, niva }) { const k = mel(5, 10, n); return { niva, v: Array.from({ length: k }, () => tal(0, 11)), m: Array.from({ length: k }, () => tal(1, 12)), f: Array.from({ length: k }, () => en([-1, 1]) * ([1.5, 1.9, 2.3][niva] + rnd() * .5)), l: Array(k).fill(0), w: Array(k).fill(0), rek: [] } },
    hender: s => s.v.length, spor: s => s.v.length, tlf: s => ({ hd: s.l.map((l, i) => ({ l, w: s.w[i] > 0 ? 1 : 0 })), sp: s.m.map((m, i) => ({ t: `Viser ${i + 1} skal stoppe på ${m}.`, f: s.l[i] })) }),
    gjor(s, i, v, hen) { if (s.ferdig || !(i in s.v) || s.l[i] || s.w[i] > 0) return false; if (this.avvik(s.v[i], s.m[i]) <= 1) { s.v[i] = s.m[i]; s.l[i] = 1; s.rek.push(i); hen.push({ e: 'paa', i }); if (s.l.every(Boolean)) vunnet(s, hen) } else { s.w[i] = 1.5; const j = s.rek.pop(); if (j !== undefined) s.l[j] = 0; hen.push({ e: 'feil', i, j }, { e: 'straff', s: 5 }) } return true },
    tikk(s, c) { if (s.ferdig) return; s.v.forEach((v, i) => { if (s.w[i] > 0) s.w[i] = Math.max(0, s.w[i] - c.dt); else if (!s.l[i]) s.v[i] = ((v + s.f[i] * c.dt) % 12 + 12) % 12 }) },
    tips: () => 'Finn først ut hvem som har tallet til viseren din. Følg den én runde, og trykk rett før den er framme. Et bomtrykk løsner en som sto.',
    hint(s) { const i = s.l.findIndex(l => !l); return i < 0 ? 'Alle viserne står.' : `Viser ${i + 1} skal stoppe på ${s.m[i]}.` },
  };

  /* ---- Orgelet: et rør klinger bare noen sekunder, så alle i akkorden må trykke samtidig ---- */
  G.orgel = {
    navn: 'Orgelet', oppdrag: s => `Spill akkord ${Math.min(s.r + 1, s.R)}. Alle rørene i den må klinge samtidig, og ingen andre.`, kort: s => `${s.r} av ${s.R} akkorder`, KLANG: [3.2, 2.8, 2.4],
    lag({ n, niva }) { const k = mel(6, 10, n + 1), c = niva > 1 ? 4 : 3, R = [4, 5, 5][niva], ak = []; while (ak.length < R) { const a = stokk(Array.from({ length: k }, (_, i) => i)).slice(0, c).sort((a, b) => a - b); if (!ak.some(q => String(q) === String(a))) ak.push(a) } return { niva, r: 0, R, ak, p: Array(k).fill(0), bit: stokk(ak.flatMap((a, r) => a.map(i => [r, i]))) } },
    hender: s => s.p.length, spor: s => s.bit.length, tlf: s => ({ l: laas(s), ak: Math.min(s.r + 1, s.R), hd: s.p.map(p => ({ p: p > 0 ? 1 : 0 })), sp: s.bit.map(([r, i]) => ({ r, t: `Akkord ${r + 1}: rør ${i + 1}`, f: r < s.r ? 1 : 0 })) }),
    gjor(s, i, v, hen) { if (s.ferdig || s.sperr > 0 || s.vent || !(i in s.p)) return false; s.p[i] = this.KLANG[s.niva]; hen.push({ e: 'pipe', i }); const A = s.p.flatMap((p, j) => p > 0 ? [j] : []), M = s.ak[s.r]; if (A.length < M.length) return true; if (String(A) === String(M)) { s.r++; s.vent = 1.2; if (s.r >= s.R) vunnet(s, hen); else hen.push({ e: 'delvis' }) } else { s.r = Math.max(0, s.r - 1); s.p = s.p.map(() => 0); s.sperr = 4; hen.push({ e: 'feil' }, { e: 'straff', s: 5 }) } return true },
    tikk(s, c) { sperret(s, c.dt); s.p = s.p.map(p => Math.max(0, p - c.dt)); if (s.vent) { s.vent = Math.max(0, s.vent - c.dt); if (!s.vent) s.p = s.p.map(() => 0) } },
    tips: () => 'Finn alle rørene i akkorden først, og hvem som har dem. Så teller én til tre, og alle trykker samtidig. Andre rør må være stille.',
    hint(s) { return `Akkord ${s.r + 1} er rør ${og(s.ak[Math.min(s.r, s.R - 1)].map(i => i + 1))}.` },
  };

  /* ---- Løgneren: alle gjestene har sett spøkelset, og akkurat én av dem lyver ---- */
  const GJEST = ['Baronen', 'Enkefruen', 'Kokken', 'Pikkoloen', 'Doktoren', 'Pianisten', 'Kapteinen', 'Grevinna', 'Gartneren', 'Portieren', 'Tryllekunstneren', 'Butleren'], DORF = [['rød', '#b8322a'], ['blå', '#2f6fb8'], ['grønn', '#2f8a55']];
  function lognrunde(s) {
    prov(6000, () => {
      const T = Object.keys(TEGN), d = Array.from({ length: 12 }, () => ({ f: tal(0, 2), t: en(T) })), t = tal(0, 11), K = [];
      for (const e of [0, 1, 2]) K.push([i => (i / 4 | 0) === e, `Hun er i ${e + 1}. etasje.`], [i => (i / 4 | 0) !== e, `Hun er ikke i ${e + 1}. etasje.`]); DORF.forEach(([n], f) => K.push([i => d[i].f === f, `Døra hennes er ${n}.`], [i => d[i].f !== f, `Døra hennes er ikke ${n}.`])); K.push([i => i % 2 === 1, 'Romnummeret er et partall.'], [i => i % 2 === 0, 'Romnummeret er et oddetall.'], [i => i % 4 < 2, 'Rommet ligger til venstre for trappa.'], [i => i % 4 > 1, 'Rommet ligger til høyre for trappa.'], [i => i % 4 === 0 || i % 4 === 3, 'Rommet ligger ytterst i gangen.'], [i => i % 4 === 1 || i % 4 === 2, 'Rommet ligger rett ved trappa.']); for (const a of stokk(T).slice(0, 4)) { const b = en(T.filter(x => x !== a)); K.push([i => d[i].t !== a, `Det er ikke ${smaa(a)} på døra.`], [i => d[i].t === a || d[i].t === b, `Det er enten ${smaa(a)} eller ${smaa(b)} på døra.`]) }
      const sanne = stokk(K.filter(k => k[0](t))), usanne = K.filter(k => !k[0](t)), L = stokk([...sanne.slice(0, s.S - 1), en(usanne)]), P = Array.from({ length: 12 }, (_, i) => L.filter(k => !k[0](i)).length); if (L.length < s.S || P.filter(x => x === 1).length !== 1) return false; const G2 = stokk(GJEST); s.d = d; s.t = t; s.led = L.map((k, i) => `${G2[i]}: «${k[1]}»`); s.log = G2[L.findIndex(k => !k[0](t))]; return true;
    });
  }
  G.logner = {
    navn: 'Løgneren', oppdrag: () => 'Finn rommet til spøkelset. Akkurat én av gjestene lyver, og resten snakker sant.', kort: s => `${s.r} av ${s.R} rom funnet`, DORF, nr: i => `${(i / 4 | 0) + 1}0${i % 4 + 1}`,
    lag({ n, niva }) { const s = { niva, r: 0, R: 3, S: mel(4 + (niva ? 1 : 0), 12, n) }; lognrunde(s); return s },
    hender: () => 12, spor: s => s.led.length, tlf: s => ({ l: laas(s), hd: s.d.map((d, i) => ({ n: G.logner.nr(i), f: d.f })), sp: tekster(s.led) }),
    gjor(s, i, v, hen) { if (s.ferdig || s.sperr > 0 || s.vent || !(i in s.d)) return false; s.apen = i; if (i === s.t) { s.r++; hen.push({ e: 'nokkel', i }); if (s.r >= s.R) vunnet(s, hen); else s.vent = 2 } else { s.r = Math.max(0, s.r - 1); bom(s, hen, 15); lognrunde(s) } return true },
    tikk(s, c, hen) { if (s.sperr > 0 && !sperret(s, c.dt)) s.apen = null; if (s.vent) { s.vent -= c.dt; if (s.vent <= 0) { s.vent = 0; s.apen = null; lognrunde(s); hen.push({ e: 'delvis' }, { e: 'nytt' }) } } },
    tips: () => 'Finn to gjester som sier imot hverandre. Da er en av dem løgneren, og alle de andre kan dere stole på.',
    hint(s) { const g = s.g === s.r ? 1 : 0; s.g = s.r; return g ? `Hun er i rom ${this.nr(s.t)}.` : `${s.log} lyver.` },
  };

  /* ---- Heisen: hver knapp flytter den et bestemt antall etasjer, og hver kan brukes én gang på turen ---- */
  const TOPP = 20; function heisvei(s, maks = 12, alle) { const ko = [{ e: s.e, b: s.b.reduce((m, x, i) => m | (x ? 1 << i : 0), 0) }], sett = new Set([ko[0].e + ':' + ko[0].b]), D = {}; for (const o of ko) { if (D[o.e] === undefined) D[o.e] = (o.L || []).length; if (!alle && o.e === s.mal) return o.L || []; if ((o.L || []).length >= maks) continue; s.k.forEach((d, i) => { const e = o.e + d; if (o.b >> i & 1 || e < 0 || e > TOPP || s.br.includes(e)) return; const b = o.b | 1 << i, n = e + ':' + b; if (sett.has(n)) return; sett.add(n); ko.push({ e, b, L: [...(o.L || []), i] }) }) } return alle ? D : null }
  const heistur = s => { s.b = s.k.map(() => 0); s.fra = s.e; const D = heisvei(s, 5, 1), m = 2 + (s.niva ? 1 : 0), L = Object.keys(D).map(Number).filter(e => e !== s.e && D[e] >= m && !s.br.includes(e)); if (!L.length) return false; s.mal = en(L.filter(e => D[e] === Math.max(...L.map(q => D[q])) || D[e] >= m)); return true };
  G.heis = {
    navn: 'Heisen', oppdrag: s => `Kjør heisen til etasje ${s.mal}, og åpne døra der. Hver knapp virker bare én gang på turen.`, kort: s => `Tur ${Math.min(s.r + 1, s.R)} av ${s.R}`, TOPP, vei: heisvei,
    lag({ n, niva }) { const k = mel(5, 10, n + 1); return prov(900, () => { const P = stokk([1, 2, 3, 4, 5, 6, 7, 8, 9]), K = P.slice(0, k).map((d, i) => i % 3 === 1 ? -d : d); while (K.length < k) { const d = -tal(1, 7); if (!K.includes(d)) K.push(d) } const s = { niva, k: stokk(K), e: 0, r: 0, R: 3, br: stokk(Array.from({ length: TOPP }, (_, i) => i + 1)).slice(0, mel(4, 8, n)), sett: [] }; if (!heistur(s)) return null; s.led = s.br.map(e => `Ikke stopp i etasje ${e}. Der spøker det.`); return s }) },
    hender: s => s.k.length + 2, spor: s => s.led.length, tlf: s => ({ l: laas(s), e: s.e, mal: s.mal, hd: [...s.k.map((d, i) => ({ d, b: s.b[i] })), { spak: 1, klar: 1 }, { hjem: 1, e: s.fra }], sp: tekster(s.led) }),
    gjor(s, i, v, hen) {
      if (s.ferdig || s.sperr > 0 || s.vent) return false; const k = s.k.length, hjem = () => { s.e = s.fra; s.b = s.k.map(() => 0) }; if (i < k) { const e = s.e + s.k[i]; if (!(i in s.k) || s.b[i] || e < 0 || e > TOPP) { hen.push({ e: 'opptatt' }); return false } s.b[i] = 1; s.e = e; if (s.br.includes(e)) { if (!s.sett.includes(e)) s.sett.push(e); hjem(); s.sperr = 3; hen.push({ e: 'krasj', et: e }, { e: 'straff', s: 10 }) } else hen.push({ e: 'kjor' }); return true }
      if (i === k + 1) { if (!s.b.some(Boolean)) return false; hjem(); hen.push({ e: 'av' }); return true } if (i !== k) return false; if (s.e !== s.mal) { hjem(); s.r = Math.max(0, s.r - 1); bom(s, hen); return true } s.r++; if (s.r >= s.R) vunnet(s, hen); else { s.vent = 1.6; hen.push({ e: 'nokkel' }) } return true;
    },
    tikk(s, c, hen) { sperret(s, c.dt); if (s.vent) { s.vent -= c.dt; if (s.vent <= 0) { s.vent = 0; if (!heistur(s)) { s.e = 0; heistur(s) } hen.push({ e: 'delvis' }, { e: 'nytt' }) } } },
    tips: () => 'Les opp tallene på knappene og hvilke etasjer som er farlige. Regn ut hele turen før noen trykker. Heisen stopper etter hvert trykk.',
    hint(s) { const v = heisvei(s); if (!v) return 'Herfra går det ikke. Kjør tilbake og begynn turen på nytt.'; return v.length ? `Neste knapp er ${s.k[v[0]] > 0 ? '+' : '−'}${Math.abs(s.k[v[0]])}.${v.length > 1 ? ` Så er det ${v.length - 1} til.` : ' Da er dere framme.'}` : 'Dere er framme. Åpne døra.' },
  };
};
if (typeof module === 'object') module.exports = ESCNYE;
