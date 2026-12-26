/* E-post til eieren når noen ber om tilgang til Forge Games. Google Apps Script på eierens egen konto, gratis.
   Oppsett: script.google.com → nytt prosjekt → lim inn denne, og appsscript.json under → kjør start() én gang og godta.
   Sender bare til kontoen den kjører på. Svaret gis på siden, ikke her.

   appsscript.json:
   { "timeZone": "Europe/Oslo", "exceptionLogging": "STACKDRIVER", "runtimeVersion": "V8",
     "oauthScopes": ["https://www.googleapis.com/auth/firebase.database", "https://www.googleapis.com/auth/userinfo.email",
       "https://www.googleapis.com/auth/script.external_request", "https://www.googleapis.com/auth/script.send_mail", "https://www.googleapis.com/auth/script.scriptapp"] } */
const DB = 'https://forge-games-live-default-rtdb.europe-west1.firebasedatabase.app', SIDE = 'https://forge-games-live.web.app/#tilgang';

function start() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('sjekk').timeBased().everyMinutes(1).create();
  sjekk();
}

function sjekk() {
  const r = UrlFetchApp.fetch(DB + '/soknad.json', { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } });
  const alle = JSON.parse(r.getContentText()) || {}, P = PropertiesService.getScriptProperties(), sendt = JSON.parse(P.getProperty('sendt') || '[]');
  const nye = Object.keys(alle).filter(u => !sendt.includes(u + alle[u].t));
  if (nye.length) {
    if (MailApp.getRemainingDailyQuota() < 1) return; // prøver igjen når kvoten er tilbake
    const hvem = nye.slice(0, 20).map(u => alle[u].h === 'tv' ? `${alle[u].n} (TV eller PC, kode ${alle[u].k})` : `${alle[u].e} (Google-konto)`);
    if (nye.length > 20) hvem.push(`og ${nye.length - 20} til`);
    MailApp.sendEmail(Session.getEffectiveUser().getEmail(), nye.length === 1 ? 'Forge Games: noen ber om tilgang' : `Forge Games: ${nye.length} ber om tilgang`,
      `${hvem.join('\n')}\n\nGodkjenn eller avslå her:\n${SIDE}\n\nKjenner du dem ikke, velger du Avslå.`);
  }
  // husker bare dem som fortsatt venter
  const naa = JSON.stringify(Object.keys(alle).slice(0, 200).map(u => u + alle[u].t)); if (naa !== P.getProperty('sendt')) P.setProperty('sendt', naa);
}
