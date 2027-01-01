#!/usr/bin/env python3
"""Siste steg i flyttingen til forgeas.no: ny kontaktadresse, nye lenker og Forge AS som ansvarlig i personvernteksten (Bjørn valgte det 01.01.2027). Kjøres når games.forgeas.no svarer og post@forgeas.no tar imot e-post.

    python3 tools/flytting/forgeas.py          viser hva som endres
    python3 tools/flytting/forgeas.py --skriv  endrer filene
    … --epost                                  bare kontaktadressen, ikke lenker og personverntekst
    … --personvern                             bare Forge AS som ansvarlig (personvernteksten og be-om-tilgang), ikke lenker

Den leter i hele repoet, så den tar med nye sider også. Etterpå: ny versjon og linje i tools/nytt.txt, python3 tools/pwa.py --sw, og lim inn varsel.gs på nytt i Apps Script.
"""
import re, subprocess, sys
from pathlib import Path
R = Path(__file__).resolve().parents[2]
GML, NY = 'forge-games-live.web.app', 'games.forgeas.no'
E_GML, E_NY = 'forge-games-kontakt@googlegroups.com', 'post@forgeas.no'
ALLE = [(E_GML, E_NY)]
EGNE = {
    'index.html': [('const NY_ADRESSE=false', 'const NY_ADRESSE=true')],
    'personvern.html': [(GML, f'{NY} (tidligere {GML})', f'{NY} (formerly {GML})')],
    'tools/live/varsel.gs': [(f"ADR = 'https://{GML}/'", f"ADR = 'https://{NY}/'")],
    'README.md': [('Spill: https://btoreid.github.io/forge-games/', f'Spill: https://{NY}/')],
}
# Personvernteksten: (det som byttes, det nye). Settes inn én gang.
PV = [
    ('Den slettes fra databasen når den er fulgt opp, og senest etter ett år.', 'Den slettes fra databasen senest etter ett år.'),
    ('It is deleted from the database once it has been followed up, and after one year at the latest.', 'It is deleted from the database after one year at the latest.'),
    ('og den som driver siden, får det på e-post', 'og Forge AS får det på e-post'),
    ('and the person running the site gets them by email', 'and Forge AS gets them by email'),
    ('Den som driver siden, får den på e-post og er den eneste som kan lese den.', 'Forge AS får den på e-post, og ingen andre kan lese den.'),
    ('The person running the site gets it by email and is the only one who can read it.', 'Forge AS gets it by email, and no one else can read it.'),
    ('Et privat prosjekt for familie og venner', 'Forge AS, org.nr. 837 386 292'),
    ('A private project for family and friends', 'Forge AS, Norwegian company no. 837 386 292'),
    ('<h2>Kort fortalt</h2>', """<h2>Hvem som er ansvarlig</h2>
<p>Forge AS, org.nr. 837 386 292, er ansvarlig for personopplysningene i Forge Games. Skriv til <a href="mailto:post@forgeas.no">post@forgeas.no</a> om du lurer på noe eller vil bruke rettighetene dine.</p>

<h2>Kort fortalt</h2>"""),
    ('<h2>Barn</h2>', """<h2>Hvorfor vi har lov til å bruke opplysningene</h2>
<ul>
<li>Google-konto, lagret framgang og spill på TV: vi trenger opplysningene for å gi deg tjenesten du har bedt om (personvernforordningen artikkel 6 nr. 1 bokstav b).</li>
<li>Tilgang, feedback og tekniske logger: vi har en berettiget interesse i å styre hvem som slipper inn, rette feil og holde tjenesten trygg (artikkel 6 nr. 1 bokstav f).</li>
</ul>
<p>Du velger selv om du vil gi oss opplysningene. Uten Google-konto kan du ikke spille alene på nettsiden, men du kan være gjest i et TV-spill med et kallenavn.</p>

<h2>Hvor lenge vi lagrer</h2>
<ul>
<li>Google-konto og framgang: til du sletter kontoen.</li>
<li>Forespørsel om tilgang: til den er besvart. Listen over godkjente: til du sletter kontoen eller ber oss fjerne deg.</li>
<li>TV-rom: til samme TV lager et nytt rom, eller til du ber oss slette det. Den tilfeldige bruker-id-en til gjester har ingen fast slettefrist.</li>
<li>Feedback: høyst ett år i databasen.</li>
</ul>

<h2>Hvem som får opplysningene</h2>
<p>Google leverer innlogging, database, nettsted og e-postvarsler, og behandler opplysningene for oss. Databasen ligger i Belgia. Google kan også behandle opplysninger utenfor EØS, blant annet i USA, og bruker da EUs regler for overføring (EU-U.S. Data Privacy Framework og EUs standardavtaler). Vi selger ikke opplysninger og deler dem ikke med andre.</p>

<h2>Rettighetene dine</h2>
<p>Du kan be om å få se, rette, slette eller få utlevert opplysningene om deg, be oss begrense bruken, og protestere mot det vi gjør ut fra berettiget interesse. Vi svarer senest innen en måned. Mener du at vi gjør noe galt, kan du klage til <a href="https://www.datatilsynet.no/">Datatilsynet</a>.</p>

<h2>Barn</h2>"""),
    ('<h2>In short</h2>', """<h2>Who is responsible</h2>
<p>Forge AS, Norwegian company no. 837 386 292, is the controller of the personal data in Forge Games. Write to <a href="mailto:post@forgeas.no">post@forgeas.no</a> with questions or to use your rights.</p>
<h2>In short</h2>"""),
    ('<h2>Children</h2>', """<h2>Why we may use the data</h2>
<ul>
<li>Google account, saved progress and TV play: we need the data to provide the service you asked for (GDPR Article 6(1)(b)).</li>
<li>Access, feedback and technical logs: we have a legitimate interest in controlling who gets in, fixing errors and keeping the service safe (Article 6(1)(f)).</li>
</ul>
<p>Giving us the data is your choice. Without a Google account you cannot play alone on the website, but you can be a guest in a TV game with a nickname.</p>
<h2>How long we keep it</h2>
<ul>
<li>Google account and progress: until you delete the account.</li>
<li>Access request: until it is answered. The list of approved users: until you delete the account or ask us to remove you.</li>
<li>TV rooms: until the same TV creates a new room, or you ask us to delete it. The random user id of guests has no fixed deletion date.</li>
<li>Feedback: one year at most in the database.</li>
</ul>
<h2>Who receives the data</h2>
<p>Google provides sign-in, the database, the website and email alerts, and processes the data for us. The database is in Belgium. Google may also process data outside the EEA, including in the USA, and then uses the EU rules for transfers (the EU-U.S. Data Privacy Framework and the EU standard contractual clauses). We do not sell the data or share it with others.</p>
<h2>Your rights</h2>
<p>You can ask to see, correct, delete or receive the data about you, ask us to restrict its use, and object to what we do on the basis of legitimate interest. We answer within one month. If you think we are doing something wrong, you can complain to the Norwegian Data Protection Authority, <a href="https://www.datatilsynet.no/en/">Datatilsynet</a>.</p>
<h2>Children</h2>"""),
]
HER = Path(__file__).resolve().relative_to(R).as_posix()
skriv, bare_epost, bare_pv, feil = '--skriv' in sys.argv, '--epost' in sys.argv, '--personvern' in sys.argv, 0
for f in subprocess.check_output(['git', 'ls-files'], cwd=R, text=True).split('\n'):
    if not f or f == HER or Path(f).suffix not in {'.html', '.js', '.md', '.gs', '.py', '.txt'}: continue
    t = gml = (R / f).read_text(encoding='utf8')
    for a, b in ALLE: t = t.replace(a, b)
    if not bare_epost and f == 'personvern.html' and 'Hvem som er ansvarlig' not in t:
        for a, b in PV:
            if t.count(a) != 1: print(f'STOPP {f}: fant {t.count(a)} av «{a}»'); feil = 1
            t = t.replace(a, b, 1)
    if not bare_epost and f == 'live/felles.js': t = t.replace('sendes på e-post til den som driver siden.', 'sendes på e-post til Forge AS.')
    for a, *b in [] if bare_epost or bare_pv else EGNE.get(f, []):
        if b[0] in t: continue  # er byttet fra før
        if t.count(a) != len(b): print(f'STOPP {f}: ventet {len(b)} av «{a}», fant {t.count(a)}'); feil = 1; continue
        for x in b: t = re.sub(r'(?<!tidligere )(?<!formerly )' + re.escape(a), lambda m: x, t, count=1)
    if t != gml:
        print(f, sum(x != y for x, y in zip(gml.split('\n'), t.split('\n'))), 'linjer')
        if skriv and not feil: (R / f).write_text(t, encoding='utf8')
sys.exit(feil)
