"""Bygger flervalgsspørsmålene til ForgeQuiz: python3 tools/quiz/bygg.py
Leser sporsmal.txt og tabell.txt, lager «hvem/hvilket»-spørsmål av banken til Forge0-100 (live/bank.js), og skriver live/quizbank.js.
Kjør den på nytt når bygg.py i tools/forge100 er kjørt. Tallspørsmålene gjøres om til fire valg av live/quizvalg.js mens spillet går."""
import html, json, pathlib, re
from collections import Counter
from flagg import FLAGG
H = pathlib.Path(__file__).parent; ROOT = H.parent.parent
BANK = json.loads(re.search(r'const BANK=(\[.*\])\.map', (ROOT / 'live/bank.js').read_text(encoding='utf-8'), re.S)[1])
KATS = {b[0] for b in BANK}; ut = []; sett = set()
def linjer(f): return [l.rstrip() for l in (H / f).read_text(encoding='utf-8').split('\n') if l.strip() and not l.startswith('# ')]
def legg(c, l, q, riktig, gale, e='', g=''):
    gale = list(dict.fromkeys(gale)); assert c in KATS, c; assert l in (1, 2, 3), q; assert len(gale) >= 3 and riktig not in gale, (q, riktig, gale)
    k = re.sub(r'\W+', ' ', q.lower()) + ('' if riktig and not q.startswith(('Hva kom ', 'Hva skjedde', 'Hvilken brøk')) else riktig); assert k not in sett, ('dobbel', q); sett.add(k)
    assert all(0 < len(x) <= 42 for x in [riktig, *gale]), (q, riktig, gale)
    ut.append([c, q, riktig, gale, l, e, g])
c = None
for l in linjer('sporsmal.txt'):
    if l[0] == '@': c = l[1:]; continue
    p = l.split('|'); assert len(p) in (6, 7), l; legg(c, int(p[0]), p[1], p[2], p[3:6], (p + [''])[6], 'ord' + c)
mal = None; nr = 0
for l in linjer('tabell.txt'):
    if l[0] == '@': mal = l[1:].split('|'); nr += 1; continue
    par = [x.strip().split('=') for x in l.split(';')]; svar = [s for _, s in par]
    for i, (n, s) in enumerate(par):
        # de nærmeste i lista står først, så de gale svarene varierer uten å bli tilfeldige
        legg(mal[0], min(3, int(mal[1]) + n.startswith('*')), mal[2].replace('{}', n.lstrip('*')), s, [x for x in svar if x != s][:8], mal[3].replace('{}', n.lstrip('*')), 'tab%d' % nr)
# Av banken til Forge0-100: hvem sang, hvem skrev, hvilket grunnstoff og hvilket land
# Nivået i banken gjelder årstallet. Hvem som står bak, er ofte mye lettere, så det settes her.
LETT = {'Yesterday', 'Hey Jude', 'Imagine', 'Bohemian Rhapsody', 'Dancing Queen', 'We Are the Champions', 'The Winner Takes It All', 'The Final Countdown', 'Like a Prayer', 'All I Want for Christmas Is You', 'Wannabe', 'Barbie Girl', '...Baby One More Time', 'Umbrella', 'Poker Face', 'Rolling in the Deep', 'Gangnam Style', 'The Fox', 'Happy', 'Shape of You', 'Hunting High and Low', 'Abbey Road', 'Let It Be', 'Bad', 'Nevermind', 'Spice', '1989', '21', '25',
    'Pippi Langstrømpe', 'Karius og Baktus', 'Ronja Røverdatter', 'Brødrene Løvehjerte', 'Snømannen', 'Charlie og sjokoladefabrikken', 'Matilda', 'Hobbiten', 'Sofies verden'}
VANSKELIG = {'American Pie', 'Smoke on the Water', 'Tainted Love', 'Forever Young', 'Wuthering Heights', 'Torn', 'What Is Love', 'Bitter Sweet Symphony', 'Good Vibrations', 'Never Mind the Bollocks', 'London Calling', 'Automatic for the People', 'Definitely Maybe', 'Hybrid Theory', 'Elephant', 'Come Away with Me', 'Graceland', 'Ten', 'The Number of the Beast', 'Appetite for Destruction',
    'Moby Dick', 'Ulysses', 'Peter Kanin', 'Alberte og Jakob', 'Den store Gatsby', 'Fluenes herre', 'Drep ikke en sangfugl', 'Rosens navn', 'Skatten på sjørøverøya', 'Forbudt for barn', 'Den lille larven Aldrimett', 'Alkymisten'}
def naer(l, i):  # de åtte andre navnene som ligger nærmest i tid
    n, y = l[i][1], l[i][2]; return [x[1] for x in sorted(l, key=lambda x: abs(x[2] - y)) if x[1] != n and x[1] not in n and n not in x[1]]
for g, re_, sp in (('lat', r'låta «(.+)» med (.+)\?', 'Hvem har låta «{}»?'), ('album', r'albumet «(.+)» av (.+)\?', 'Hvem har laget albumet «{}»?'), ('bok', r'boka «(.+)» av (.+) ut\?', 'Hvem skrev boka «{}»?')):
    l = []
    for b in BANK:
        if b[4] == g: m = re.search(re_, b[1]); assert m, b[1]; l.append((m[1], m[2], int(re.search(r'\d+', b[3])[0]), b))
    for i, (t, n, y, b) in enumerate(l):
        if n in t or any(x[1] == t and x[2] == n for x in ut): continue
        if g == 'bok' and any(f'«{t}»' in u[1] for u in ut): continue
        legg(b[0], 1 if t in LETT else 3 if t in VANSKELIG else 2, sp.replace('{}', t), n, list(dict.fromkeys(naer(l, i)))[:7], f'Fra {y}.', 'hvem' + g)
A = sorted([(re.search(r'atomnummer har (.+)\?', b[1])[1], b[2], b) for b in BANK if b[4] == 'atom'], key=lambda x: x[1])
for n, a, b in A: legg('Naturvitenskap', min(3, b[6] + (a > 2)), f'Hvilket grunnstoff har atomnummer {a}?', n.capitalize(), [x[0].capitalize() for x in sorted(A, key=lambda x: abs(x[1] - a))[1:8]], '', 'atomnavn')
T = [(re.search(r'landkode har (.+) på', b[1])[1], b[2], b) for b in BANK if b[4] == 'landkode']
for n, a, b in T: legg('Allmennkunnskap', b[6], f'Hvilket land har landkode +{a} på telefonen?', n, [x[0] for x in sorted(T, key=lambda x: abs(x[1] - a))[1:8]], '', 'landnavn')
# Bildespørsmål. Koden etter # skiller dem fra hverandre i listen over brukte spørsmål, og vises aldri
for k, n, l, _, w, e in FLAGG: legg('Geografi', l, f'Hvilket land har dette flagget?#{k}', n, w, e, 'flagg')
# Fotografier fra Open Images. «#b» foran koden skiller dem fra flaggene
KILDE = {l.split('\t')[0]: l.split('\t') for l in linjer('bildekilder.tsv') if l[0] != '#'}; brukt = []
for l in linjer('bilder.txt'):
    if l[0] == '@': c = l[1:]; continue
    p = l.split('|'); assert len(p) in (7, 8), l; assert p[0] in KILDE and (ROOT / f'live/bilder/{p[0]}.webp').exists(), ('mangler bilde', l); brukt.append(p[0])
    legg(c, int(p[1]), f'{p[2]}#{p[0]}', p[3], p[4:7], (p + [''])[7], 'bilde' + c)
assert len(set(brukt)) == len(brukt) == len(KILDE), set(KILDE) ^ set(brukt)
(ROOT / 'live/quizbilder.js').write_text('/* Laget av tools/quiz/bygg.py fra tools/quiz/bildekilder.tsv: hvem som har tatt hvert bilde i live/bilder/. Alle kildene står i live/bilder.html. */\n\'use strict\';\nconst FOTO=' + json.dumps({k: v[4] for k, v in KILDE.items()}, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
rad = lambda k, v: f'<li><img src="bilder/{k}.webp" alt="" loading="lazy" width="96" height="72"><div><a href="{html.escape(v[6])}" rel="noopener">{html.escape(v[5]) or "Uten tittel"}</a><br>{html.escape(v[4])}{", utsnitt" if v[2] else ""}{", delvis uskarpt" if v[3] else ""}</div></li>'
(ROOT / 'live/bilder.html').write_text((H / 'bilder.mal.html').read_text(encoding='utf-8').replace('__LISTE__', '\n'.join(rad(k, v) for k, v in sorted(KILDE.items(), key=lambda x: x[1][4].lower()))).replace('__ANTALL__', str(len(KILDE))), encoding='utf-8')
(ROOT / 'live/flagg.js').write_text('/* Laget av tools/quiz/bygg.py fra tools/quiz/flagg.py. FLAGG(kode) gir flagget som svg. */\n\'use strict\';\nconst FLAGG=(F=>k=>F[k]?`<svg class="flagg" viewBox="0 0 60 40" role="img" aria-label="Et flagg">${F[k]}</svg>`:\'\')(' + json.dumps({f[0]: f[3] for f in FLAGG}, separators=(',', ':')) + ');\n', encoding='utf-8')
(ROOT / 'live/quizbank.js').write_text('/* Laget av tools/quiz/bygg.py */\nconst QBANK=' + json.dumps(ut, ensure_ascii=False, separators=(',', ':')) + '.map(([c,q,r,w,l,e,g])=>({c,q,r,w,l,e,g}));\n', encoding='utf-8')
print(len(ut), 'flervalgsspørsmål', Counter(u[0] for u in ut).most_common()); print('nivå', Counter(u[4] for u in ut))
KTR = {tuple(l.split('|')[:2]) for l in linjer('kontrollert.txt')}; print('ikke slått opp i en kilde:', sum((u[1], u[2]) not in KTR for u in ut))
