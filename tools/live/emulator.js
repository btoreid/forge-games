/* Lokal test av live/: node tools/live/emulator.js <mappe med firebase-database-emulator-*.jar>
   Starter databaseemulatoren (9000) med reglene våre, en liten innloggingsattrapp (9099) og nettsiden (8123). */
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const rot = path.join(__dirname, '../..'), mappe = process.argv[2], jar = fs.readdirSync(mappe).find(f => /^firebase-database.*jar$/.test(f));
const j = spawn('java', ['-jar', path.join(mappe, jar), '--port', '9000', '--host', '127.0.0.1'], { stdio: 'ignore' });
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url'), tok = u => { const t = Date.now() / 1000 | 0; return `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: u, user_id: u, ...(u[0] === 'g' ? { email: u.slice(1) + '@test.no', email_verified: true, name: 'Test ' + u.slice(1) } : {}), iat: t, auth_time: t, exp: t + 3600, aud: 'forge', iss: 'https://securetoken.google.com/forge', firebase: { sign_in_provider: u[0] === 'g' ? 'google.com' : 'anonymous', identities: {} }, provider_id: u[0] === 'g' ? 'google.com' : 'anonymous' })}.` };
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }; let n = 0;
const a = http.createServer((q, s) => { let d = ''; q.on('data', x => d += x).on('end', () => { if (q.method === 'OPTIONS') { s.writeHead(204, cors); return s.end() }
  /* Google-konto: brukeren er g + navnet i e-postadressen i det liksom-id_token testen lager */
  const g = q.url.includes('signInWithIdp') && 'g' + JSON.parse(Buffer.from(new URLSearchParams(JSON.parse(d).postBody).get('id_token').split('.')[1], 'base64url')).email.split('@')[0];
  const u = g || d.match(/refresh_token=(\w+)/)?.[1] || 'u' + (++n) + Math.random().toString(36).slice(2, 10); s.writeHead(200, { ...cors, 'content-type': 'application/json' });
  s.end(JSON.stringify(q.url.includes('/token') ? { user_id: u, id_token: tok(u), refresh_token: u, expires_in: '3600' } : { localId: u, idToken: tok(u), refreshToken: u, expiresIn: '3600' })) }) }).listen(9099);
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2', png: 'image/png', svg: 'image/svg+xml', webp: 'image/webp' };
const w = http.createServer((q, s) => { let f = path.join(rot, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { s.writeHead(e ? 404 : 200, { 'content-type': (T[f.split('.').pop()] || 'application/octet-stream') + ';charset=utf-8' }); s.end(e ? '' : b) }) }).listen(8123);
const slutt = () => { j.kill(); a.close(); w.close(); process.exit() }; process.on('SIGTERM', slutt); process.on('SIGINT', slutt);
(async () => { const r = fs.readFileSync(path.join(__dirname, 'regler.json')); for (let i = 0; i < 60; i++) { try { const x = await fetch('http://127.0.0.1:9000/.settings/rules.json?ns=forge', { method: 'PUT', headers: { authorization: 'Bearer owner' }, body: r }); console.log(x.ok ? 'klar' : 'reglene ble avvist: ' + await x.text()); return } catch (e) { await new Promise(f => setTimeout(f, 300)) } } console.log('emulatoren startet ikke') })();
