/* Spillene ligger på games.forgeas.no. De gamle adressene sender videre dit, med resten av lenken, framgangen, innloggingen og rommet. Lastes først i <head> i index.html og på spillsidene, og gjør ingenting på den nye adressen.
   Alt ligger etter #, så det når aldri en tjener. index.html tar imot («#flytt=»). Uten nett, eller når den nye adressen ikke svarer, blir man her og kan spille videre.
   En spillside som lastes på nytt eller åpnes fra en annen side her, blir stående: da er et TV-spill i gang. */
'use strict';
(() => {
  const NY = 'https://games.forgeas.no/', rot = location.hostname === 'btoreid.github.io' ? '/forge-games/' : '/', sti = location.pathname.slice(rot.length), h = location.hash;
  if (!/^(forge-games-live\.(web|firebaseapp)\.(app|com)|btoreid\.github\.io)$/.test(location.hostname) || !navigator.onLine || !window.CompressionStream) return;
  if (/^#flytt=|[#&](id_token|error)=/.test(h)) return; // noe er på vei inn her: det skal legges inn først
  if (sti.startsWith('live/') && (performance.getEntriesByType('navigation')[0]?.type === 'reload' || document.referrer.startsWith(location.origin + '/'))) return;
  const til = sti.replace(/^index\.html$/, '') + location.search + h, rotEl = document.documentElement, vis = () => { rotEl.style.visibility = '' };
  rotEl.style.visibility = 'hidden';
  (async () => {
    try {
      await fetch(NY + 'live/versjon.js', { mode: 'no-cors', cache: 'no-store', signal: AbortSignal.timeout(2500) });
      const d = {}; for (const k of Object.keys(localStorage)) if (k.startsWith('forge') && k !== 'forgegames.flyttet' && k !== 'forge.konto.inn') d[k] = localStorage.getItem(k);
      if (!Object.keys(d).length) return location.replace(NY + til);
      const b = new Uint8Array(await new Response(new Blob([JSON.stringify(d)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
      let s = ''; for (const x of b) s += String.fromCharCode(x);
      location.replace(NY + '#flytt=' + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') + '&til=' + encodeURIComponent(til));
      setTimeout(vis, 8000);
    } catch (e) { vis() }
  })();
})();
