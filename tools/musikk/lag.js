// Lager lydprøver av låtene i live/laater.js og måler styrken:  node tools/musikk/lag.js <mappe> [låt …]
// --styrke skriver ny v på hver låt, så alle høres like sterke ut. Trenger playwright og ffmpeg.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const live = path.join(__dirname, '../../live/'), arg = process.argv.slice(2), skriv = arg.includes('--styrke'), [ut, ...kun] = arg.filter(a => a[0] !== '-');
const MAL = L => L.stem ? -33 : L.bpm ? -31 : -28; // LUFS: rommene i ForgeEscape ligger under samtalen, lobbyen litt over, og musikken under spørsmålene høyest
if (!ut) { console.log('Mangler mappe'); process.exit(1) }
(async () => {
  fs.mkdirSync(ut, { recursive: true }); const { LAATER } = require(live + 'laater.js'), b = await chromium.launch(); let kilde = fs.readFileSync(live + 'laater.js', 'utf8');
  const ko = kun.length ? [...kun] : Object.keys(LAATER), arbeid = async () => {
   const p = await b.newPage(); p.on('pageerror', e => { console.log('FEIL', e.message); process.exitCode = 1 }); await p.setContent('<p>'); for (const f of ['laater.js', 'lyd.js']) await p.addScriptTag({ path: live + f });
   for (let n; n = ko.shift();) {
    const t0 = Date.now(), L = LAATER[n], sek = L.stem ? 60 : 30, d = await p.evaluate(async ([n, sek]) => {
      const ac = new OfflineAudioContext(1, 44100 * sek, 44100), l = Lyd('prove', 'felles', ac); let d = 0; l.musikk('rom:' + n, () => d); for (let t = 0; t < sek - 1; t += .25) { d = t / sek; l.fram(t) }
      const x = (await ac.startRendering()).getChannelData(0), i = new Int16Array(x.length); for (let k = 0; k < x.length; k++) i[k] = Math.max(-1, Math.min(1, x[k])) * 32767; let s = ''; const u = new Uint8Array(i.buffer); for (let k = 0; k < u.length; k += 32768) s += String.fromCharCode(...u.subarray(k, k + 32768)); return btoa(s);
    }, [n, sek]);
    const mp3 = path.join(ut, n + '.mp3'), r = spawnSync('ffmpeg', ['-y', '-f', 's16le', '-ar', '44100', '-ac', '1', '-i', '-', '-af', 'ebur128=peak=true', '-b:a', '128k', mp3], { input: Buffer.from(d, 'base64') }).stderr.toString();
    const I = +r.match(/I:\s+(-?[\d.]+) LUFS\s+Threshold[\s\S]*$/)?.[1], topp = r.match(/Peak:\s+(-?[\d.]+)/)?.[1]; console.log(n.padEnd(14), 'styrke', I, 'topp', topp, 'laget på', ((Date.now() - t0) / 1000).toFixed(1), 's');
    if (skriv && I) { const v = +((L.v || 1) * 10 ** ((MAL(L) - I) / 20)).toFixed(2); kilde = kilde.replace(new RegExp(`^(  ${n}: \\{ )(?:v: [\\d.]+, )?`, 'm'), `$1v: ${v}, `) }
   }
  };
  await Promise.all([1, 2, 3, 4].map(arbeid));
  if (skriv) fs.writeFileSync(live + 'laater.js', kilde); await b.close();
})();
