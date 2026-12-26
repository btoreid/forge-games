/* Lages av tools/pwa.py fra tools/nytt.mal.js, tools/nytt.txt og «Versjon» i index.html. Endre ikke live/nytt.js for hånd.
   Lastes sammen med siden, så UTGAVE er versjonen siden faktisk kjører, også når det ligger en nyere ute. */
'use strict';
const UTGAVE = '1.181', NYTT = [["1.181", ["Versjonen står øverst på alle skjermer. Trykk på den for å se hva som er nytt.", "ForgeIQ: 3-2-1 før alt som skal huskes, og lurespørsmål røpes ikke før svaret vises.", "ForgeEscape: tre nye rom, Alkymistens kjeller, Skuta og Bankhvelvet, og ingen gåter kan løses med flaks.", "«Ferdig» i innstillingene er nå en egen gul knapp nederst.", "Færre omlastinger: TV-en og mobilene henter ny versjon bare når noen starter et spill.", "50 nye låter i TV-spillene, og egen stemning i hvert rom i ForgeEscape."]], ["1.180", ["ForgeIQ: IQ-en regnes strengere, dere kan velge 10 og 15 sekunder, og svar kan rettes fra resultatlista.", "TV-spillene: lyden følger nå nedtellingen."]], ["1.179", ["ForgeQuiz og ForgeJunior: svarene står likt på TV-en og mobilen, og TV-en sier fra når lyden trenger et klikk."]], ["1.178", ["ForgeEscape: kortene blir liggende hos samme spiller, og dere kan få tips og skrive notater."]], ["1.177", ["ForgeIQ er nytt: IQ-oppgaver og lurespørsmål på TV-en, der alle svarer på mobilen."]], ["1.176", ["Går du ut av et TV-spill, kommer du inn igjen med samme navn og poeng.", "TV-en og mobilene henter ny versjon selv mellom spillene.", "Koden på TV-en er lettere å skanne."]]];
(() => {
  const liste = NYTT.map(([v, l]) => `<section><h3>${v}</h3>${l.map(t => `<p>${t}</p>`).join('')}</section>`).join('');
  const hub = document.getElementById('verBtn');
  if (hub) { // forsiden: tallet står i selve siden, så det vises også uten denne filen
    const ov = document.getElementById('nyttSetOv'), lukk = () => { ov.hidden = true; hub.focus() };
    document.getElementById('nyttListe').innerHTML = liste; hub.disabled = false;
    hub.onclick = () => { ov.hidden = false; ov.querySelector('.card').scrollTop = 0; document.getElementById('nyttLukk').focus({ preventScroll: true }) };
    document.getElementById('nyttLukk').onclick = lukk; ov.onclick = e => { if (e.target === ov) lukk() };
    addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) { e.stopImmediatePropagation(); lukk() } }, true);
    return;
  }
  const h = document.querySelector('header'), navn = h?.querySelector('h1,b'); if (!navn) return;
  document.head.insertAdjacentHTML('beforeend', `<style>
header>h1,header>b{position:relative;overflow:visible!important;padding-bottom:var(--vnp)!important}
:root{--vnp:13px;--vns:12px}@media(min-width:900px){body:has(#kn){--vnp:1.1rem;--vns:1.1rem}}
#vn,#vn:hover{position:absolute;inset:0 0 -6px;width:auto;min-width:0;height:auto;min-height:0;margin:0;padding:0 0 6px;display:flex;align-items:flex-end;border:0;border-radius:.3em;background:none;color:#c9c9c2;-webkit-text-stroke:0;letter-spacing:0;font:500 var(--vns)/1 Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums;text-align:left;cursor:pointer}#vn::after{content:attr(data-v)}
#nytt{box-sizing:border-box;width:30em;max-width:calc(100vw - 32px);max-height:86vh;overflow:auto;padding:1.4em;border:0;border-radius:1.1em;background:var(--panel);color:var(--ink);font:500 16px/1.4 Inter,system-ui,sans-serif}#nytt::backdrop{background:#000b}body:has(#kn) #nytt{font-size:max(16px,1.3rem)}
#nytt h2{font:900 1.6em/1.1 Outfit,system-ui,sans-serif;margin:0 0 .5em;color:var(--ink)}#nytt section{display:flex;flex-wrap:wrap;padding:.6em 0 .6em 3.6em;border-bottom:1px solid #2b2b2a}
#nytt h3{font:700 1em/1.4 Inter,system-ui,sans-serif;width:3.6em;margin:0 0 0 -3.6em;color:var(--ember);font-variant-numeric:tabular-nums}#nytt p{flex:1 0 100%;margin:0;font-size:1em}#nytt h3+p{flex:1 1 0}#nytt p+p{margin-top:.3em}
#nytt button{display:block;width:100%;min-height:3em;margin-top:1.1em;border:0;border-radius:.8em;background:var(--ember);color:#0f0f0f;font:700 1em Inter,system-ui,sans-serif}</style>`);
  const b = document.createElement('button'); b.type = 'button'; b.id = 'vn'; b.dataset.ver = ''; b.dataset.v = UTGAVE; /* vises med ::after, så teksten i overskriften fortsatt bare er navnet */ b.setAttribute('aria-label', `Versjon ${UTGAVE}. Se hva som er nytt`);
  const heng = () => { if (b.parentNode !== navn) navn.append(b) }; // siden kan skrive navnet på nytt (ForgeJunior)
  heng(); new MutationObserver(heng).observe(navn, { childList: true });
  document.addEventListener('click', e => { // alt med data-ver åpner lista
    const k = e.target.closest('[data-ver]'); if (!k) return; e.stopPropagation(); if (document.getElementById('nytt')) return;
    const d = document.createElement('dialog'); d.id = 'nytt'; d.setAttribute('aria-labelledby', 'nyttT');
    d.innerHTML = `<h2 id="nyttT">Nytt</h2>${liste}<button type="button">Lukk</button>`;
    d.onclose = () => d.remove(); d.onkeydown = x => x.stopPropagation();
    d.onclick = x => { x.stopPropagation(); if (x.target === d || x.target.closest('button')) d.close() };
    document.body.append(d); d.showModal(); d.scrollTop = 0; k.blur();
  }, true);
})();
