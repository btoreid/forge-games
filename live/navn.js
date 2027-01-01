/* Deltakerne på TV-en, mens de svarer (svart) og i lobbyen (lobby): alle navnene får alltid plass i boksen de ligger i, også med 24 spillere.
   L = [{ b: bildet eller bokstaven som HTML, n: navnet, ok: har svart, nr: '2.' eller '', bort: mobilen er lagt bort }].
   Navnene står på faste plasser i én eller to spalter, og skriften blir så stor som plassen tillater. Stilen ligger i navn.css. */
const Navn = (() => {
  let sist = []; const c = document.createElement('canvas').getContext('2d');
  const MANGE = 8; // flere enn dette: smalere klokke, bredere felt og uten nummeret for hvem som svarte først
  function legg() {
    const [e, L, lobby] = sist; if (!e?.isConnected || !L.length) return;
    const g = e.firstElementChild; e.classList.remove('lagt'); const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), B = g.clientWidth, H = g.clientHeight, n = L.length; if (!B || !H) return;
    c.font = '600 100px Inter, system-ui, sans-serif'; const br = Math.max(...L.map(p => c.measureText(p.n).width)) / 100 + (lobby || n > MANGE ? 2.75 : 4.05); // i skriftstørrelser: navnet, bildet, luft og nummeret
    let best = null; for (let k = 1; k <= 2 && k <= n; k++) { const r = Math.ceil(n / k), hoy = H / r / 1.72, f = Math.min(1.5 * rem, hoy, (B - (k - 1) * .4 * rem) / k / br); if (!best || f > best.f + .5) best = { k, r, f } }
    g.style.cssText = `--k:${best.k};--r:${best.r};font-size:${best.f.toFixed(2)}px`; if (lobby) e.classList.add('lagt');
  }
  function svart(e, L) {
    if (!e) return; const fler = L.length > MANGE; e.closest('main')?.classList.toggle('fler', fler);
    e.innerHTML = `<div class="nv">${L.map(p => `<span class="${p.ok ? 'ok' : ''}${p.bort ? ' bort' : ''}">${p.b}<em>${esc(p.n)}</em>${fler ? '' : `<b>${p.ok ? p.nr : ''}</b>`}</span>`).join('')}</div>${fler ? `<p>${L.filter(p => p.ok).length} av ${L.length} har svart</p>` : ''}`; sist = [e, L]; legg();
  }
  /* I lobbyen i rommene med 3D-bilde bak: navnene tar plassen som er igjen under koden */
  function lobby(e, L) { if (!e) return; e.innerHTML = `<div class="nv">${L.map(p => `<span>${p.b}<em>${esc(p.n)}</em></span>`).join('')}</div>`; sist = [e, L, true]; legg() }
  addEventListener('resize', legg); document.fonts?.ready.then(legg);
  return { svart, lobby };
})();
