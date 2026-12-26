/* Pil tilbake til forsiden, øverst til venstre på startsidene til TV-spillene: siden for TV-koden (#f) på mobilen og forsiden (.lob) på TV-en.
   Borte så snart man er med i et spill, og på Chromecast, der ingen kan trykke. */
'use strict';
if (!/CrKey/.test(navigator.userAgent)) {
  const s = document.createElement('style'), a = document.createElement('a');
  s.textContent = '.tilb{position:relative;z-index:3;pointer-events:auto;flex:none;display:grid;place-items:center;width:44px;height:44px;margin:0 -8px 0 -12px;border-radius:12px;color:var(--ink);touch-action:manipulation;-webkit-tap-highlight-color:transparent}.tilb svg{width:26px;height:26px}.tilb:focus-visible{outline:3px solid #fff;outline-offset:-2px}body:not(:has(#f,#m.lob)) .tilb{display:none}#a:has(#m.lob) .tilb{width:max(3rem,44px);height:max(3rem,44px);margin:0 -.5rem 0 -.8rem}#a:has(#m.lob) .tilb svg{width:2.1rem;height:2.1rem}';
  a.className = 'tilb'; a.href = '../'; a.setAttribute('aria-label', 'Tilbake til Forge Games');
  a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  a.onclick = e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); location.replace(a.href) }; // så tilbake på mobilen ikke går inn hit igjen
  document.head.append(s); document.querySelector('header').prepend(a);
}
