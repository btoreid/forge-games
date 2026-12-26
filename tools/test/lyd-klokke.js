// Musikken og tikkingen skal falle sammen med tallene på klokka: måler når lydene er lagt inn, mot når tallet skifter på skjermen
const { chromium } = require('playwright'); (async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); let feil = 0; const sjekk = (ok, t) => { console.log(ok ? 'ok  ' : 'ERR ', t); if (!ok) feil = 1 };
  const prov = async (f, start, ase = false) => {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' })).newPage(); p.on('pageerror', e => sjekk(false, f + ' ' + e.message));
    await p.addInitScript(() => { window.SLAGA = []; window.TALLA = []; const s0 = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (t) { const c = this.context, f = Math.round(this.frequency.value), l = Math.min(.4, c.outputLatency || c.baseLatency || 0); SLAGA.push([f, performance.now() + (t - c.currentTime + l) * 1000]); return s0.call(this, t) }; let sist = ''; const se = () => { const e = document.querySelector('#ur'), t = e && !e.hidden ? e.textContent : ''; if (t !== sist) { TALLA.push([t, performance.now()]); sist = t } }; addEventListener('DOMContentLoaded', () => new MutationObserver(se).observe(document.body, { subtree: true, childList: true, characterData: true })) });
    await p.goto('http://localhost:8123/live/' + f + '.html'); await p.waitForSelector('.kode'); await p.mouse.click(300, 650); await p.evaluate(start); await p.waitForTimeout(12500);
    const r = await p.evaluate(() => { const S = TALLA.slice(1).filter(([t], i) => t && TALLA[i][0] && +t === +TALLA[i][0] - 1), naer = t => S.map(x => t - x[1]).sort((a, b) => Math.abs(a) - Math.abs(b))[0], fra = S[1]?.[1], til = S.at(-1)?.[1], ut = f => SLAGA.filter(x => f.includes(x[0]) && x[1] > fra - 100 && x[1] < til + 100).map(x => Math.round(naer(x[1]))); return { n: S.length, slag: ut([2048, 2158]), tikk: ut([1487, 560, 760]).filter(x => Math.abs(x) < 124), siste: S.at(-1)?.[0] } });
    const verst = l => Math.max(...l.map(Math.abs)); sjekk(r.n > 8 && r.slag.length > 7 && verst(r.slag) < 45, `${f}: ${r.slag.length} hammerslag, verste avvik ${verst(r.slag)} ms`); if (f !== 'tv') sjekk(r.tikk.length >= 4 && verst(r.tikk) < 45, `${f}: ${r.tikk.length} tikk, verste avvik ${verst(r.tikk)} ms`)
  };
  const falsk = 'send=()=>{};Vekk.rydd=()=>false;styrer=()=>false;G.pl={a:{n:"Anna",c:0,v:null,pt:[],dt:[],sv:[],od:[],bn:[],ib:[],tb:[],start:0,nr:1,cid:0}};P={a:{n:"Anna",t:N.tid()}};';
  await Promise.all([
    prov('iqtest-tv', falsk + 'G.qs=[IQ.lag("rekker",1,{...hjelp(),brukt:[],har:[]})];IQ.steg(G.qs);G.i=0;G.t=12;G.ph="ask";G.kort="";dl=N.tid()+12330;vis()'),
    prov('quiz-tv', falsk + 'G.qs=[VALG.lag(QBANK[0],BANK)];G.i=0;G.t=12;G.ph="ask";G.intro=false;dl=N.tid()+12330;vis()'),
    prov('tv', falsk + 'G.qs=[BANK[0]];G.i=0;G.t=12;G.ph="ask";G.opt.t=12;dl=N.tid()+12330;vis()'),
  ]); await b.close(); process.exit(feil)
})().catch(e => { console.log('STOPP', e.message.slice(0, 600)); process.exit(1) });
