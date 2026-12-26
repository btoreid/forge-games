/* Smietegninger som er felles for spillene på TV: svarikonene (ambolt, hammer, tang, ild) og lasteikonet der hammeren slår på ambolten.
   SMIE.ikon(0..3) gir en svg i tekstfargen. SMIE.laster('Lager et rom …') gir lasteikonet med tekst under. */
'use strict';
const SMIE = (() => {
  const AMBOLT = 'M9.8 37.3C16 36.6 24 36.1 32.4 35.9V34.1H37.8V31.7H86.6V38.3H84.6V44.6C78 48 72 50 66.6 51.6C63.6 54.5 62.6 58 63.4 61C66.5 62.4 70 63.4 73.2 64.1H74.4V72.4H67Q54.9 64.6 42.7 72.4H30.5V64.6L33.9 63.4C37 62.6 39.6 62 41.5 61C42.6 58 43.2 55 43.9 52.4C40 51 36 50.5 31.7 50C24 48.6 16 44 9.8 37.3Z';
  const NAVN = ['Ambolt', 'Hammer', 'Tang', 'Ild'];
  const TEGN = [
    `<path transform="translate(-4 -6) scale(.745)" d="${AMBOLT}"/>`,
    '<g transform="rotate(-42 32 32)"><rect x="28.6" y="22" width="6.8" height="40" rx="3.2"/><path d="M14 5h27c7 0 11 3 14 9l-3 1c-3-2-6-2-10-1v7H14a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/></g>',
    '<g fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 60L35 33C46 25 46 13 36 5"/><path d="M49 60L29 33C18 25 18 13 28 5"/></g><circle cx="32" cy="36" r="6.5"/>',
    '<path fill-rule="evenodd" d="M35 3c3 11 17 18 17 36 0 13-9 22-20 22S12 52 12 40c0-9 5-14 9-21 1 5 2 8 5 10 5-8 9-15 9-26zM33 33c-2 7-9 9-9 16 0 5 4 8 8 8s8-3 8-8c0-6-5-9-7-16z"/>'];
  const ikon = i => `<svg class="smi" viewBox="0 0 64 64" fill="currentColor" role="img" aria-label="${NAVN[i]}">${TEGN[i]}</svg>`;
  /* Ett slag varer 1,2 s: hammeren faller, gnistene fyker, og hammeren løftes rolig igjen */
  const GN = [[-46, -8], [-42, -26], [-30, -40], [-14, -50], [14, -48], [32, -38], [46, -22], [50, -4], [-26, -16], [30, -14]];
  const CSS = `.smi{display:block;width:1em;height:1em}
.sla{display:block;width:9em;height:7.4em;margin:0 auto;overflow:visible}.sla .ham{transform-origin:112px 44px;animation:sla-h 1.2s cubic-bezier(.2,0,0,1) infinite}.sla .gn path{opacity:0;animation:sla-g 1.2s cubic-bezier(.2,0,0,1) infinite}.sla .glo{animation:sla-l 1.2s linear infinite}
@keyframes sla-h{0%{transform:rotate(34deg);animation-timing-function:cubic-bezier(.6,0,1,1)}25%,33%{transform:none}90%,100%{transform:rotate(34deg)}}
@keyframes sla-g{0%,24%{opacity:0;transform:none}26%{opacity:1;transform:none}40%{opacity:1}62%,100%{opacity:0;transform:translate(var(--x),var(--y))}}
@keyframes sla-l{0%,24%,70%,100%{fill:#e06a10}27%{fill:#ffe08a}}
.slat{margin:.9em 0 0;text-align:center}@media(prefers-reduced-motion:reduce){.sla .ham,.sla .glo{animation:none!important}.sla .gn path{animation:none!important;opacity:.9;transform:translate(calc(var(--x)*.5),calc(var(--y)*.5))}}`;
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  const slag = () => `<svg class="sla" viewBox="0 0 124 102" aria-hidden="true"><path transform="translate(-2 27)" d="${AMBOLT}" fill="#8b8f94"/><rect class="glo" x="44" y="53" width="25" height="6" rx="2" fill="#e06a10"/><g class="ham"><rect x="58" y="41" width="58" height="6.4" rx="3" fill="#a9713c"/><path d="M47 28h18a2 2 0 0 1 2 2v21a2 2 0 0 1-2 2H47a2 2 0 0 1-2-2V30a2 2 0 0 1 2-2z" fill="#c9ccd1"/><path d="M45 47h22v4a2 2 0 0 1-2 2H47a2 2 0 0 1-2-2z" fill="#F5F5F2"/></g><g class="gn" fill="none" stroke="#F9A800" stroke-width="3" stroke-linecap="round">${GN.map(([x, y]) => { const l = Math.hypot(x, y) / 8, a = x < 0 ? 45 : 67; return `<path style="--x:${x}px;--y:${y}px" d="M${a} 53l${(x / l).toFixed(1)} ${(y / l).toFixed(1)}"/>` }).join('')}</g></svg>`;
  const laster = t => `<div class="slab" role="status">${slag()}${t ? `<p class="slat">${t}</p>` : ''}</div>`;
  return { ikon, slag, laster, NAVN };
})();
