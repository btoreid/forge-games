/* Spillene ligger på games.forgeas.no. De gamle adressene sender videre dit, med resten av lenken, framgangen, innloggingen og rommet. Lastes først i <head> i index.html og på spillsidene, og gjør ingenting på den nye adressen.
   Alt ligger etter #, så det når aldri en tjener. index.html tar imot («#flytt=»). Er en konto inne, lagres framgangen på kontoen først (forgeSynk i index.html), så det samme aldri telles to ganger. En spillside går derfor innom forsiden her («#til=»).
   Man blir her uten nett, når den nye adressen eller lagringen ikke svarer, i en installert app, og når et TV-spill er i gang (siden er lastet på nytt, hentet fram igjen eller åpnet fra en annen side her). */
'use strict';
(() => {
  const NY = 'https://games.forgeas.no/', rot = location.hostname === 'btoreid.github.io' ? '/forge-games/' : '/', sti = location.pathname.slice(rot.length), h = location.hash, live = sti.startsWith('live/');
  if (!/^(forge-games-live\.(web|firebaseapp)\.(app|com)|btoreid\.github\.io)$/.test(location.hostname)) return;
  try {
    if (h === '#bli') { localStorage.setItem('forge.bli', '1'); history.replaceState(null, '', location.pathname) } // den nye adressen fikk ikke tatt imot
    if (localStorage.getItem('forge.bli') || sessionStorage.getItem('forge.bli')) return;
  } catch (e) { return }
  if (!navigator.onLine || !window.CompressionStream || navigator.standalone || !matchMedia('(display-mode: browser)').matches) return;
  if (/^#flytt=|[#&](id_token|error)=/.test(h)) return; // noe er på vei inn her: det skal legges inn først
  if (live && (performance.getEntriesByType('navigation')[0]?.type !== 'navigate' || document.referrer.startsWith(location.origin + '/'))) return;
  const innom = !live && h.startsWith('#til='), stil = document.documentElement.style;
  let til = sti.replace(/^index\.html$/, '') + location.search + h;
  if (innom) { try { til = decodeURIComponent(h.slice(5)) } catch (e) { til = '' } if (!/^live\/[^/\\]*$/.test(til.split(/[?#]/)[0])) til = '' }
  stil.visibility = 'hidden';
  const frist = (p, ms) => Promise.race([p, new Promise((_, nei) => setTimeout(nei, ms, Error('tid')))]);
  const bli = () => { if (!innom) return stil.visibility = ''; sessionStorage.setItem('forge.bli', '1'); location.replace(rot + til) };
  (async () => {
    try {
      await frist(fetch(NY + 'live/versjon.js', { mode: 'no-cors', cache: 'no-store' }), 2500);
      if (localStorage.getItem('forge.konto')) {
        if (live) return location.replace(rot + '#til=' + encodeURIComponent(til));
        if (document.readyState === 'loading') await frist(new Promise(f => addEventListener('DOMContentLoaded', f)), 5000);
        if (window.forgeSynk) await frist(window.forgeSynk(), 5000);
      }
      const d = {}; for (const k of Object.keys(localStorage)) if (k.startsWith('forge') && !/^(forgegames\.flyttet|forge\.konto\.(inn|id|paavei))$/.test(k)) d[k] = localStorage.getItem(k);
      let u = NY + til;
      if (Object.keys(d).length) {
        const b = new Uint8Array(await new Response(new Blob([JSON.stringify(d)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
        let s = ''; for (const x of b) s += String.fromCharCode(x);
        u = NY + '#flytt=' + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') + '&til=' + encodeURIComponent(til);
      }
      location.replace(u); setTimeout(() => stil.visibility = '', 8000);
    } catch (e) { bli() }
  })();
})();
