/* TV-en og mobilene henter en ny versjon selv, bare når noen starter et spill, så flere versjoner på rad gir én omlasting. VERSJON kommer fra versjon.js, som tools/pwa.py --sw lager av innholdet i live/.
   TV: s.ver = VERSJON i utsending, Oppdater.start(kode, start) når noen starter, og Oppdater.fortsett(kode, start) til slutt i nyttRom.
   Mobil: Oppdater.mobil(() => S, kanNaa) én gang. kanNaa er sann i lobbyen og på sluttskjermen når ingen holder på med noe. */
'use strict';
const Oppdater = (() => {
  const LK = 'forge.live.lastet', SK = 'forge.live.start', ses = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v) } catch (e) { return null } };
  const proevd = () => (ses(LK) || '').split(','); // versjonene siden alt er lastet på nytt for
  let sett = 0, ny = '', borte = false, spor = null;
  /* Versjonen som ligger ute, når den er en annen enn denne siden. Hver versjon forsøkes bare én gang, så siden aldri laster seg selv på nytt i ring */
  const sjekk = ms => spor ||= fetch('versjon.js', { cache: 'no-store', signal: AbortSignal.timeout(ms) }).then(r => r.ok ? r.text() : '').then(t => { const v = t.match(/VERSJON = '(\w+)'/)?.[1]; if (!v) return ''; sett = Date.now(); return ny = v !== VERSJON && !proevd().includes(v) ? v : '' }).catch(() => '').finally(() => spor = null);
  const last = v => { if (borte) return; ses(LK, [...proevd().slice(-20), v].join()); if (!proevd().includes(v)) return false; borte = true; location.reload(); return true };
  const melding = t => { const e = document.createElement('div'); e.setAttribute('role', 'status'); e.style.cssText = 'position:fixed;left:50%;bottom:2rem;transform:translateX(-50%);z-index:9;background:#2f7d3b;color:#fff;padding:.7rem 1.6rem;border-radius:1rem;font-weight:700;font-size:1.5rem'; e.textContent = t; document.body.append(e); return e };
  return {
    get ute() { return borte },
    /* Start: finnes det en ny versjon, hentes den først, og spillet starter av seg selv når mobilene har fått tid til å gjøre det samme */
    async start(kode, start) {
      if (borte) return; ses(SK, null); await sjekk(1500); if (borte) return; if (!ny) return start();
      gem(); ses(SK, kode + '|' + Date.now()); if (!last(ny)) { ses(SK, null); start() }
    },
    fortsett(kode, start) {
      const [k, t] = (ses(SK) || '').split('|'); if (!k) return; ses(SK, null); if (k !== kode || Date.now() - t > 3e4) return;
      const e = melding('Ny versjon er hentet. Spillet starter straks.'); setTimeout(() => { e.remove(); if (['lobby', 'end'].includes(G.ph)) start() }, 5000);
    },
    /* Mobilen følger TV-en: har den en annen versjon, sjekkes det én gang om det ligger en nyere ute */
    mobil(hent, kan) { let sjekket = ''; setInterval(async () => { const s = hent(); if (borte || document.hidden || !s?.ver || s.ver === VERSJON || s.ver === sjekket || !kan(s)) return; const v = s.ver, t = sett; await sjekk(4000); if (sett === t) return; sjekket = v; if (!ny) return; const s2 = hent(); if (s2 && kan(s2)) last(ny); else sjekket = '' }, 500) },
  };
})();
