/* Hvilke spørsmål som er brukt. Listen er felles for alle rom og alle live-spill og ligger i databasen under brukt/<id> = tidspunkt.
   Bruk: const B = Brukt(N, 'gammel nøkkel i localStorage'); await B.hent() før en runde trekkes, B.velg(liste) gir de ubrukte, B.merk(q) når spørsmålet vises.
   id er en hash av spørsmålsteksten, så nye spørsmål forskyver ingenting, og samme tekst i to spill regnes som ett spørsmål.
   Er et spørsmål skrevet om, brukes den gamle teksten (OMSKREVET i bank.js), så det ikke kommer på nytt. */
'use strict';
const QID = {}, qid = t => QID[t] ??= (() => { if (typeof OMSKREVET !== 'undefined') t = OMSKREVET[t] || t; let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677) }
  a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).padStart(11, '0') })();
function Brukt(N, gammel) {
  const K = 'forge.live.sett', L = les(K, {}); let ko = les(K + '.ko', []), sender = null, henter = null;
  const gem = () => { lagre(K, L); lagre(K + '.ko', ko.length ? ko : null) };
  /* Sender det som ikke er lagret i databasen ennå. Uten nett blir det liggende til neste gang. */
  const send = () => sender ??= (async () => { await 0; try { while (ko.length) { const d = ko.slice(0, 400); await N.patch('brukt', Object.fromEntries(d.map(i => [i, SV]))); ko = ko.filter(i => !d.includes(i)); gem() } } catch (e) {} finally { sender = null } })();
  const B = {
    /* Henter listen. Svarer senest etter ms, så et tregt nett aldri stopper spillet. */
    hent(ms = 2500) {
      henter ??= (async () => { try { Object.assign(L, await N.get('brukt')); const g = gammel && les(gammel, null); if (Array.isArray(g)) { for (const q of g) if (!L[qid(q)]) { L[qid(q)] = N.tid(); ko.push(qid(q)) } lagre(gammel, null) } gem(); send() } catch (e) {} finally { henter = null } })();
      return Promise.race([henter, new Promise(f => setTimeout(f, ms))]);
    },
    har: q => !!L[qid(q)],
    ledige: l => l.reduce((n, b) => n + !L[qid(b.q)], 0),
    /* De ubrukte i listen. Er alle brukt, kommer de som ble brukt for lengst siden. */
    velg(l) { const f = l.filter(b => !L[qid(b.q)]); return f.length ? f : [...l].sort((a, b) => L[qid(a.q)] - L[qid(b.q)]).slice(0, Math.max(5, l.length / 10 | 0)) },
    merk(q) { const i = qid(q); L[i] = N.tid(); if (!ko.includes(i)) ko.push(i); gem(); send() },
  };
  return B;
}
