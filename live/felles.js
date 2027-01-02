/* Felles for TV (tv.html) og mobil (index.html): Firebase over REST og EventSource, uten SDK. */
'use strict';
const CFG = { ...window.FORGE_LIVE };
const EMU = location.hostname === 'localhost'; // lokal test: tools/live/emulator.js
if (EMU) Object.assign(CFG, { apiKey: 'emu', databaseURL: 'http://localhost:9000' });
const KLAR = !!(CFG.apiKey && CFG.databaseURL);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const fmt = n => String(n).replace('-', '−').replace(/\B(?=(\d{3})+$)/g, ' ');
const COL = ['#d9405f', '#1f7ae0', '#12a06a', '#f27a1a', '#8a3ffc', '#0097a5', '#d64cae', '#7a5a3a', '#5b6ee1', '#a16207', '#c2410c', '#4d7c0f'];
const les = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch (e) { return d } };
const lagre = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} };
/* Profilbildet fra Google-kontoen på forsiden. Bare adressen sendes til rommet, og bare når spilleren ikke har skrudd det av. På TV-en ligger det oppå bokstaven, som er der hvis bildet ikke kan hentes. */
const BILDE = /^https:\/\/lh\d\.googleusercontent\.com\/[\w\/=.-]{1,400}$/, bildeOk = u => typeof u === 'string' && BILDE.test(u) ? u : '';
const mittBilde = () => bildeOk(les('forge.konto', null)?.b), visBilde = () => les('forge.live.bilde', true) !== false;
const bildeAv = p => p.f ? `<img src="${esc(p.f)}" alt="" referrerpolicy="no-referrer" decoding="sync" onerror="this.remove()">` : '';
const SV = { '.sv': 'timestamp' };
/* Reglene for runden i korte ord, til forsiden på TV-en og mobilene */
/* Forge0-1000 er de samme sidene med TUSEN satt (tools/forge1000/bygg.py). TI er hvor mye større alt er */
const TI = window.TUSEN ? 10 : 1, MAKSTALL = 100 * TI;
/* Årstall med fire siffer (Forge0-1000, y = 1): svaret er hele året, og det sendes delt på 100 fordi databasen bare tar tall fra 0 til 100 */
const HELAAR = y => TI > 1 && !!y, DELT = y => HELAAR(y) ? 100 : TI, OVRE = y => HELAAR(y) ? 2100 : MAKSTALL;
const regler = (o, av, k) => [['Spørsmål', o.n], ['Tid', o.t ? o.t + ' sekunder' : 'Ingen grense'], ['Nivå', NIVAA.find(x => x[0] === o.lvl)[1]], ['Kategorier', av.length === k ? 'Ingen valgt' : av.length ? `${k - av.length} av ${k}` : 'Alle'], ...(o.bull ? [['Helt riktig', `${10 * TI} poeng mindre`]] : []), ...(o.fart ? [['Tempo teller', `+${TI} for hver før deg`]] : []), ...(o.hel ? [['Årstall', 'Teller hele veien']] : [])];
/* Forge0-100 på én linje, for den som aldri har spilt før */
const IDE = `${TI > 1 ? 'Svarene er tall fra 0 til 1000, eller et helt årstall' : 'Alle svar er tall fra 0 til 100'}. Bommer du med ${7 * TI}, får du ${7 * TI} poeng.${TI > 1 ? ' Hvert år feil gir 10.' : ''} Lavest sum vinner.`;
/* Varsel når det er lite igjen av ubrukte spørsmål. ny = antall ubrukte med valgene som er gjort, n = spørsmål i runden */
const fåNye = (ny, n) => ny == null || ny >= 3 * n ? '' : ny ? `Bare ${ny} ${ny === 1 ? 'nytt' : 'nye'} spørsmål igjen med disse valgene.` : 'Alle spørsmål med disse valgene er brukt. De som er lengst siden, kommer igjen.';
/* Spørsmålet uten svarhjelpen, til bruk når fasiten er vist */
const kortQ = t => t.replace(/ Svar med (?:bare )?de to siste sifrene(?: i årstallet)?\.?$/, '');
const NIVAA = [['easy', 'Lettere'], ['mix', 'Blandet'], ['hard', 'Vanskeligere']];

/* rolle: 'tv' eller 'mobil'. De har hver sin anonyme bruker, og den huskes så en låst mobil kommer tilbake som samme spiller. */
function Nett(rolle) {
  const KEY = 'forge.live.' + rolle; let A = les(KEY, null), venter = null;
  /* Tiden på tjeneren, lik på TV-en og alle mobilene. Hvert svar på en skriving med SV forteller hva klokka var mellom sending og mottak, så et tregt
     svar gir en usikker måling. Den brukes bare når den er bedre enn det vi har, eller når de to ikke kan stemme samtidig (klokka på enheten er stilt eller den har sovet). */
  const naa = () => performance.now(); let skeiv = Date.now() - naa(), feil = Infinity, maalt = 0, for0 = Date.now() - naa();
  const tid = () => { const f = Date.now() - naa(), d = f - for0; if (Math.abs(d) > 1000) { for0 = f; feil = Infinity; if (d > 0) skeiv += d } return naa() + skeiv }; // framover = kan ha sovet, bakover = klokka er stilt
  const maal = (t, a, b) => { tid(); const f = (b - a) / 2, ny = t - (a + b) / 2, usikker = feil + (b - maalt) / 200; if (f <= usikker || Math.abs(ny - skeiv) > f + usikker) { skeiv = ny; feil = f; maalt = b } };
  const id = EMU ? 'http://localhost:9099/identitytoolkit.googleapis.com' : 'https://identitytoolkit.googleapis.com';
  const st = EMU ? 'http://localhost:9099/securetoken.googleapis.com' : 'https://securetoken.googleapis.com';
  async function hent() {
    if (A?.r) {
      const r = await fetch(`${st}/v1/token?key=${CFG.apiKey}`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(A.r) });
      if (r.ok) { const d = await r.json(); return ny(d.user_id, d.id_token, d.refresh_token, d.expires_in) }
      if (r.status !== 400) throw Error('token ' + r.status);
    }
    const r = await fetch(`${id}/v1/accounts:signUp?key=${CFG.apiKey}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"returnSecureToken":true}' });
    if (!r.ok) throw Error('innlogging ' + r.status);
    const d = await r.json(); return ny(d.localId, d.idToken, d.refreshToken, d.expiresIn);
  }
  const ny = (u, k, r, s) => { A = { u, k, r, x: Date.now() + (s - 120) * 1000 }; lagre(KEY, A); return A };
  const token = async frisk => { if (!frisk && A?.k && A.x > Date.now()) return A.k; venter ??= hent().finally(() => venter = null); return (await venter).k };
  const url = (p, t) => `${CFG.databaseURL.replace(/\/$/, '')}/${p}.json?auth=${t}${EMU ? '&ns=forge' : ''}`;
  async function kall(m, p, b) {
    for (let n = 0; ; n++) {
      const c = new AbortController(), ur = setTimeout(() => c.abort(), 8000);
      try {
        const adr = url(p, await token(n > 0 && n < 2)), fra = naa(), r = await fetch(adr, { method: m, signal: c.signal, body: b === undefined ? undefined : JSON.stringify(b) });
        if (r.ok) { const til = naa(), d = await r.json(), t = b === SV ? d : b?.t === SV ? d?.t : null; if (typeof t === 'number') maal(t, fra, til); return d }
        if (r.status !== 401 || n) throw Object.assign(Error(m + ' ' + r.status), { nei: r.status });
      } catch (e) { if (e.nei || n > 3) throw e; await new Promise(f => setTimeout(f, 400 * 2 ** n)) }
      finally { clearTimeout(ur) }
    }
  }
  /* Følger en gren. fn får hele grenen hver gang noe endres. Kobler seg opp igjen selv. */
  function lytt(p, fn, status = () => {}) {
    let es, d = null, sist = 0, stopp = false, feil = 0, plan = null, gen = 0;
    const sett = (sti, v, flett) => {
      const s = sti.split('/').filter(Boolean);
      if (!s.length) { d = flett ? { ...d, ...v } : v }
      else { if (!d || typeof d !== 'object') d = {}; let o = d; while (s.length > 1) { const k = s.shift(); o = o[k] = o[k] && typeof o[k] === 'object' ? o[k] : {} } if (flett) o[s[0]] = { ...o[s[0]], ...v }; else if (v === null) delete o[s[0]]; else o[s[0]] = v }
      const vask = o => { if (o && typeof o === 'object') for (const k in o) if (o[k] === null) delete o[k]; else vask(o[k]) }; vask(d);
    };
    const igjen = ms => { if (stopp) return; es?.close(); es = null; clearTimeout(plan); plan = setTimeout(opne, ms) };
    async function opne() {
      const g = ++gen; let t; try { t = await token(feil > 1) } catch (e) { feil++; status(false); return igjen(Math.min(8000, 700 * 2 ** feil)) }
      if (stopp || g !== gen) return; es?.close(); const x = es = new EventSource(url(p, t)); sist = Date.now();
      const inn = f => e => { if (x !== es) return; const m = JSON.parse(e.data); sist = Date.now(); feil = 0; status(true); sett(m.path, m.data, f); fn(d) };
      x.addEventListener('put', inn(false)); x.addEventListener('patch', inn(true));
      x.addEventListener('keep-alive', () => sist = Date.now());
      for (const k of ['auth_revoked', 'cancel']) x.addEventListener(k, () => { if (x === es) { feil = Math.max(feil, 2); igjen(300) } });
      x.onerror = () => { if (x !== es) return; feil++; status(false); igjen(Math.min(8000, 400 * 2 ** feil)) };
    }
    const vakt = setInterval(() => { if (es && Date.now() - sist > 65000) igjen(0) }, 5000);
    const synlig = e => { if (!document.hidden && (e?.type === 'online' || Date.now() - sist > 3000)) igjen(0) };
    const borte = () => { status(false); igjen(3000) };
    document.addEventListener('visibilitychange', synlig); addEventListener('online', synlig); addEventListener('offline', borte);
    opne(); return () => { stopp = true; es?.close(); clearInterval(vakt); clearTimeout(plan); document.removeEventListener('visibilitychange', synlig); removeEventListener('online', synlig); removeEventListener('offline', borte) };
  }
  return { uid: async () => { await token(); return A.u }, put: (p, b) => kall('PUT', p, b), patch: (p, b) => kall('PATCH', p, b), get: p => kall('GET', p), del: p => kall('DELETE', p), lytt,
    /* Ett kall som en annen bruker enn siden selv: Google-kontoen fra forsiden. forny gir en ny nøkkel uten å røre det forsiden har lagret */
    som: async (m, p, t, b) => { const r = await fetch(url(p, t), { method: m, signal: AbortSignal.timeout(8000), body: b === undefined ? undefined : JSON.stringify(b) }); if (!r.ok) throw Object.assign(Error(m + ' ' + r.status), { nei: r.status }); return r.json() },
    forny: async k => { const r = await fetch(`${st}/v1/token?key=${CFG.apiKey}`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(k.r) }); if (!r.ok) throw Object.assign(Error('token ' + r.status), r.status === 400 ? { nei: 400 } : {}); const d = await r.json(); return { k: d.id_token, x: Date.now() + (d.expires_in - 120) * 1000 } },
    tid };
}
/* Spillene på nettet er låst til Google-kontoen er godkjent (se forgeSky.inne i index.html). Sidene der man spiller alene, sender den som ikke er inne til innloggingen. TV-sidene har tilgang() under, og gjester med kode slipper inn. */
/* En godkjent Google-konto er logget inn i denne nettleseren */
const kontoInne = () => { const A = les('forge.konto', null); return !!A && !!(A.g ?? les('forge.konto.base', null)?.u === A.u) };
const laast = () => (/\.(web|firebaseapp)\.(app|com)$|\.github\.io$|(^|\.)forgeas\.no$/.test(location.hostname) || EMU && !!localStorage.getItem('forge.test.laast')) && !kontoInne();
const krevInn = () => { if (laast()) { document.documentElement.hidden = true; location.replace('../') } };
/* Navnet fra Google-kontoen som er logget inn i denne nettleseren (navnet står i Firebase-nøkkelen), ellers tomt */
const googleNavn = () => { const A = les('forge.konto', null); if (!A?.u) return ''; let n = ''; try { n = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(A.k.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0)))).name || '' } catch (e) {} return (n || (A.e || '').split('@')[0]).trim() };
const fornavn = () => googleNavn().split(/\s+/)[0].slice(0, 14);
/* Er siden bare for inviterte (stengt i databasen), må skjermen godkjennes én gang før den kan lage rom. Håndheves av regler.json; dette er bare
   spørsmålet på skjermen. Kommer tilbake når skjermen har lov. Gjester med kode trenger det ikke. */
async function tilgang(N, M) {
  if (await N.get('stengt').catch(() => 0) !== true) return;
  const me = await N.uid(), SK = 'forge.live.sokt', bokstav = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), x => 'BCDFGHJKLMNPRSTVXZ'[x % 18]).join('');
  const sok = async n => { await N.put('soknad/' + me, { h: 'tv', n, k: bokstav(), t: SV }); lagre(SK, me) };
  /* Er en godkjent Google-konto logget inn her, går den god for skjermen, så ingen må spørre */
  let G = null, sperret = false; const konto = les('forge.konto', null);
  const gaaGod = async () => {
    if (!konto?.u || sperret) return false;
    if (!G || G.x < Date.now()) G = konto.x > Date.now() ? konto : await N.forny(konto);
    const m = await N.som('GET', 'medlem/' + konto.u, G.k); if (!m?.t || m.av) return false;
    await N.som('PUT', 'medlem/' + me, G.k, { h: 'tv', n: googleNavn().slice(0, 30) || 'TV', k: bokstav(), t: SV }); return true;
  };
  for (let vist = '', bedt; ;) {
    const m = await N.get('medlem/' + me); if (m?.t && !m.av) { lagre(SK, null); return }
    let s = await N.get('soknad/' + me);
    if (!m && await gaaGod().catch(e => { if (e.nei) sperret = true; return false })) { if (s) await N.del('soknad/' + me).catch(() => {}); continue }
    if (!s && !m && !vist && /CrKey/.test(navigator.userAgent)) { await sok('Chromecast'); continue } // ingen tastatur der
    const nei = !!m?.av || (!s && les(SK, null) === me), nå = s ? s.k : nei ? 'nei' : 'spør';
    if (nå !== vist) { vist = nå;
      M.innerHTML = s ? `<div class="mld til" role="status"><h2>Forespørselen er sendt</h2><p>Ta kontakt med administrator for å få den godkjent. Spillet starter da av seg selv.</p><p>Kode: <b>${esc(s.k)}</b></p></div>`
        : m?.av ? '<div class="mld til"><h2>Denne skjermen har ikke lenger tilgang</h2></div>'
        : `<form class="mld til"><h2>${nei ? 'Forespørselen ble ikke godkjent' : 'Bare for inviterte'}</h2><p>Skjermen må godkjennes én gang før den kan starte spill. De som skanner koden på skjermen, trenger ikke spørre.</p><label for="tiln">Hvem spør?</label><input id="tiln" maxlength="30" autocomplete="off" required placeholder="Navnet ditt" value="${esc(googleNavn().slice(0, 30))}"><button class="pri">Be om tilgang</button><p class="feil" role="alert"></p><div class="lagres"><p>Forespørselen går til Forge AS. <a href="../personvern.html">Les mer om personvern</a></p></div></form>`;
      const f = M.querySelector('form'); if (f) { f.querySelector('input').focus({ preventScroll: true }); f.onsubmit = async e => { e.preventDefault(); const n = f.querySelector('input').value.trim(); if (!n || f.sender) return; f.sender = 1; try { await sok(n); bedt?.() } catch (x) { f.sender = 0; f.querySelector('.feil').textContent = 'Fikk ikke sendt. Prøv igjen.' } } }
    }
    await new Promise(r => { bedt = r; setTimeout(r, 4000) });
  }
}
/* TV-en: den som går ut av siden, forsvinner fra lista etter ett minutt uten livstegn, og med en gang når de velger «Forlat spillet». Spillet venter ikke på dem.
   De blir liggende i G.pl med vk, så poengene står, og er på plass igjen når mobilen melder seg. spillere() og tavle() tar ikke med dem som har vk.
   Bruker G, P, N og rot() fra TV-siden. nett(ok) kalles med tilstanden fra N.lytt, rydd() i innkomst og i den faste runden, glem() når et nytt spill starter, og liste() blir s.vk. */
const Vekk = {
  fra: Infinity, sist: 0, TID: 6e4,
  fersk(x) { return !!x && N.tid() - x.t < this.TID },
  /* Har TV-en vært uten nett eller sovet, er alt den vet gammelt. Da stilles klokka, og mobilene får tid til å melde seg før noen tas bort */
  nett(ok) {
    if (!ok) { this.fra = Infinity; return } if (this.fra < Infinity || this.spor) return; const jeg = this.spor = {};
    N.put(rot() + '/t', SV).then(() => { this.fra = Date.now() + 15e3 }, () => {}).finally(() => { if (this.spor === jeg) this.spor = null });
  },
  /* Sant når noen er tatt bort fra lista eller er kommet tilbake. ut(uid) kalles for hver som tas bort */
  rydd(ut) {
    const naa = Date.now(), sov = naa - this.sist > 5000; this.sist = naa; if (sov && this.fra < Infinity) { this.nett(false); this.nett(true) }
    let ny = false; for (const [u, p] of Object.entries(G.pl)) { const x = P[u];
      if (p.vk) { if (x?.n && !x.b && this.fersk(x)) { delete p.vk; ny = true } }
      else if (G.ph !== 'end' && this.fra < Infinity && (x ? naa > this.fra && !this.fersk(x) : G.ph !== 'lobby')) { p.vk = 1; ny = true; ut?.(u) } } // resultatlista står urørt til neste spill
    return ny;
  },
  /* Et nytt spill starter: de som er borte, er ikke med. Kommer de tilbake, blir de med som andre som kommer sent, med samme farge */
  glem() { for (const [u, p] of Object.entries(G.pl)) if (p.vk || this.fra < Infinity && Date.now() > this.fra && !this.fersk(P[u])) { (G.arv ||= {})[u] = { c: p.c, cid: p.cid, ...(p.g ? { g: 1 } : {}) }; delete G.pl[u] } },
  /* Alle som er borte fra lista, men ikke tatt ut av den som styrer. Mobilen deres venter da på å komme på plass igjen */
  liste() { const l = [...Object.keys(P).filter(u => !G.pl[u]), ...Object.keys(G.pl).filter(u => G.pl[u].vk)]; return l.length ? { vk: Object.fromEntries(l.map(u => [u, 1])) } : {} },
};
/* Hvem som styrer TV-spillene (Bjørn 2.1.2027): kontoen som startet økten, er admin hele veien, til den selv gir styringen fra seg. Ingen andre overtar fordi de kom først eller fordi
   mobilen til admin er borte; da styres spillet fra skjermen. Er skjermen ikke logget inn, eller kan den ikke styres med mus, styrer den som kom først, for ellers kan ingen starte.
   TV-en kjenner igjen admin når mobilen og nettleseren med TV-siden er logget inn med samme Google-konto. Mobilen sender bare et merke laget av rommet og kontoen (meldInn i logg.js),
   så TV-en får ikke vite hvilken konto andre har. husk()._e = mobilen til admin, husk()._g = den som har fått styringen. Begge følger med når spillet byttes.
   Regelen skal aldri stå som tekst i spillet. */
const kontoMerke = async rom => { const u = les('forge.konto', null)?.u; if (!u) return ''; try { return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(rom + ':' + u))).slice(0, 16), b => b.toString(16).padStart(2, '0')).join('') } catch (e) { return '' } };
function admin() {
  const rom = G.code; if (admin.rom !== rom) { admin.rom = rom; admin.m = ''; kontoMerke(rom).then(m => { if (admin.rom === rom) admin.m = m }) }
  const h = husk(), f = h._e; if (!admin.m || f && G.pl[f] && !G.pl[f].vk) return; // samme konto på to mobiler: den første beholder plassen
  const t = Object.entries(G.pl).find(([u, p]) => p.km === admin.m && !p.vk && u !== f); if (!t) return;
  t[1].nr = f ? h[f] : Math.min(...Object.values(h).filter(Number.isFinite)) - 1; h[t[0]] = t[1].nr; h._e = t[0];
}
/* Den som skal styre nå, '' når det er skjermen. l = spillerne i den rekkefølgen de kom. Kalles i styrer() på TV-siden */
function sjefen(l) {
  admin(); const h = husk(), finn = u => l.find(p => p.u === u), her = p => p && P[p.u] && N.tid() - P[p.u].t < 60000;
  if (les('forge.konto', null)?.u) { const g = finn(h._g), m = her(g) ? g : finn(h._e); if (m || PC) return m?.u || '' }
  return (l.find(her) || finn(G.master) || l[0])?.u || '';
}
/* Styringen er gitt til u. Får admin den tilbake, gjelder den vanlige regelen igjen */
const gitt = u => { const h = husk(); if (u === h._e) delete h._g; else h._g = u };
/* Linja på forsiden av TV-en om hvem som styrer. m = spilleren som styrer nå */
const styrtekst = m => m ? `<p><b>${esc(m.n)}</b> styrer spillet.</p>` : '';
/* TV-spillene i 3D castes ofte som en Chrome-fane, og da lager maskinen video samtidig som den tegner. Derfor tegnes de aldri i mer enn full HD */
const skala = () => Math.min(1.5, devicePixelRatio || 1, Math.sqrt(1920 * 1080 / (innerWidth * innerHeight)));
/* Følger med på om bildet går jevnt: kalles med ms siden forrige bilde. Under 28 bilder i sekundet, eller mer enn tre rykk, i to perioder på 2,5 s på rad gir senk(tung).
   kost() er ms ett bilde tar å tegne. tung er sann når det er tegningen som er treg, ellers er det castingen eller noe annet på maskinen, og da hjelper det også å tegne mindre.
   Slipper nettleseren bare til noen få ganger i sekundet (skjult vindu), senkes det bare når tegningen er treg. */
function Jevn(kost, senk) {
  let t = 0, n = 0, rykk = 0, rad = 0;
  return ms => {
    if (ms > 1500) { t = n = rykk = rad = 0; return } t += ms; n++; if (ms > 80) rykk++; if (t < 2500) return;
    const snitt = t / n; rad = snitt > 36 || rykk > 3 ? rad + 1 : 0; t = n = rykk = 0; if (rad < 2) return;
    rad = 0; const tung = kost() > 28; if (tung || snitt < 180) senk(tung);
  };
}
/* Skjermen skal ikke sovne midt i en runde */
function vaaken() { // låsen slippes når siden skjules eller strømmen er lav, så den hentes på nytt ved neste trykk
  let l, i = false; const f = async () => { if (document.hidden || i || l && !l.released) return; i = true; try { l = await navigator.wakeLock?.request('screen') } catch (e) {} i = false }; document.addEventListener('visibilitychange', f); addEventListener('pointerdown', f); f();
}
