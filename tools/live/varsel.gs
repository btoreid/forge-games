/* E-post til eieren når noen ber om tilgang til Forge Games, og når noen sender feedback. Google Apps Script på eierens egen konto, gratis.
   Oppsett: script.google.com → nytt prosjekt → lim inn denne, og appsscript.json under → kjør start() én gang og godta.
   Endres skriptet, holder det å lime inn den nye koden og lagre: klokka fra start() kjører alltid den lagrede koden.
   Sender til kontoen den kjører på. Skal varslene til en annen adresse: Prosjektinnstillinger → Skriptegenskaper → legg til «mottaker» med adressen. Den skal aldri stå i koden. Svaret gis på siden, ikke her.

   appsscript.json:
   { "timeZone": "Europe/Oslo", "exceptionLogging": "STACKDRIVER", "runtimeVersion": "V8",
     "oauthScopes": ["https://www.googleapis.com/auth/firebase.database", "https://www.googleapis.com/auth/userinfo.email",
       "https://www.googleapis.com/auth/script.external_request", "https://www.googleapis.com/auth/script.send_mail", "https://www.googleapis.com/auth/script.scriptapp"] } */
const DB = 'https://forge-games-live-default-rtdb.europe-west1.firebasedatabase.app', ADR = 'https://forge-games-live.web.app/', SIDE = ADR + '#tilgang';

function start() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('sjekk').timeBased().everyMinutes(1).create();
  sjekk();
}

const mottaker = () => PropertiesService.getScriptProperties().getProperty('mottaker') || Session.getEffectiveUser().getEmail();

function sjekk() {
  try { feedback() } catch (e) { console.error(e) } // skal aldri stoppe forespørslene om tilgang
  tilgang();
}

const hent = (sti, m) => JSON.parse(UrlFetchApp.fetch(DB + '/' + sti + '.json', { method: m || 'get', headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } }).getContentText());

/* Én e-post med alt som er kommet siden sist. Feedback eldre enn ett år slettes. Femten e-poster om dagen er alltid satt av til forespørsler om tilgang */
function feedback() {
  const P = PropertiesService.getScriptProperties(), sist = +P.getProperty('feedback') || 0, alle = hent('feedback') || {}, naa = Date.now();
  Object.keys(alle).filter(k => alle[k].t < naa - 31536e6).forEach(k => hent('feedback/' + k, 'delete'));
  const nye = Object.values(alle).filter(x => x.t > sist).sort((a, b) => a.t - b.t);
  if (!nye.length || MailApp.getRemainingDailyQuota() < 16) return;
  const slag = { feil: 'Feil', forslag: 'Forslag', ros: 'Ros' }, spill = [...new Set(nye.map(x => x.s))];
  const tekst = nye.slice(-20).map(x => `${x.s}${slag[x.k] ? ', ' + slag[x.k].toLowerCase() : ''}${x.n ? ', fra ' + x.n : ''}:\n${x.x}\n(${[x.v && 'versjon ' + x.v, x.d].filter(Boolean).join(', ')})`);
  if (nye.length > 20) tekst.unshift(`${nye.length} nye. Her er de 20 siste.`);
  MailApp.sendEmail(mottaker(), `Forge Games: feedback på ${spill.length > 2 ? spill.length + ' spill' : spill.join(' og ')}`, `${tekst.join('\n\n')}\n\nAlt samlet:\n${ADR}#feedback`);
  P.setProperty('feedback', String(nye[nye.length - 1].t));
}

function tilgang() {
  const alle = hent('soknad') || {}, P = PropertiesService.getScriptProperties(), sendt = JSON.parse(P.getProperty('sendt') || '[]');
  const nye = Object.keys(alle).filter(u => !sendt.includes(u + alle[u].t));
  if (nye.length) {
    if (MailApp.getRemainingDailyQuota() < 1) return; // prøver igjen når kvoten er tilbake
    const hvem = nye.slice(0, 20).map(u => alle[u].h === 'tv' ? `${alle[u].n} (TV eller PC, kode ${alle[u].k})` : `${alle[u].e} (Google-konto)`);
    if (nye.length > 20) hvem.push(`og ${nye.length - 20} til`);
    MailApp.sendEmail(mottaker(), nye.length === 1 ? 'Forge Games: noen ber om tilgang' : `Forge Games: ${nye.length} ber om tilgang`,
      `${hvem.join('\n')}\n\nGodkjenn eller avslå her:\n${SIDE}\n\nKjenner du dem ikke, velger du Avslå.`);
  }
  // husker bare dem som fortsatt venter
  const naa = JSON.stringify(Object.keys(alle).slice(0, 200).map(u => u + alle[u].t)); if (naa !== P.getProperty('sendt')) P.setProperty('sendt', naa);
}
