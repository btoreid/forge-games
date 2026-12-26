"""Bygger flervalgsspørsmålene til ForgeQuiz: python3 tools/quiz/bygg.py
Leser sporsmal.txt og tabell.txt, lager «hvem/hvilket»-spørsmål av banken til Forge0-100 (live/bank.js), og skriver live/quizbank.js.
Kjør den på nytt når bygg.py i tools/forge100 er kjørt. Tallspørsmålene gjøres om til fire valg av live/quizvalg.js mens spillet går."""
import json, pathlib, re
from collections import Counter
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
def naer(l, i):  # de åtte andre navnene som ligger nærmest i tid
    n, y = l[i][1], l[i][2]; return [x[1] for x in sorted(l, key=lambda x: abs(x[2] - y)) if x[1] != n and x[1] not in n and n not in x[1]]
for g, re_, sp in (('lat', r'låta «(.+)» med (.+)\?', 'Hvem har låta «{}»?'), ('album', r'albumet «(.+)» av (.+)\?', 'Hvem har laget albumet «{}»?'), ('bok', r'boka «(.+)» av (.+) ut\?', 'Hvem skrev boka «{}»?')):
    l = []
    for b in BANK:
        if b[4] == g: m = re.search(re_, b[1]); assert m, b[1]; l.append((m[1], m[2], int(re.search(r'\d+', b[3])[0]), b))
    for i, (t, n, y, b) in enumerate(l):
        if n in t or any(x[1] == t and x[2] == n for x in ut): continue
        if g == 'bok' and any(f'«{t}»' in u[1] for u in ut): continue
        legg(b[0], b[6], sp.replace('{}', t), n, list(dict.fromkeys(naer(l, i)))[:7], f'Fra {y}.', 'hvem' + g)
A = sorted([(re.search(r'atomnummer har (.+)\?', b[1])[1], b[2], b) for b in BANK if b[4] == 'atom'], key=lambda x: x[1])
for n, a, b in A: legg('Naturvitenskap', min(3, b[6] + (a > 2)), f'Hvilket grunnstoff har atomnummer {a}?', n.capitalize(), [x[0].capitalize() for x in sorted(A, key=lambda x: abs(x[1] - a))[1:8]], '', 'atomnavn')
T = [(re.search(r'landkode har (.+) på', b[1])[1], b[2], b) for b in BANK if b[4] == 'landkode']
for n, a, b in T: legg('Verden', b[6], f'Hvilket land har landkode +{a} på telefonen?', n, [x[0] for x in sorted(T, key=lambda x: abs(x[1] - a))[1:8]], '', 'landnavn')
(ROOT / 'live/quizbank.js').write_text('/* Laget av tools/quiz/bygg.py */\nconst QBANK=' + json.dumps(ut, ensure_ascii=False, separators=(',', ':')) + '.map(([c,q,r,w,l,e,g])=>({c,q,r,w,l,e,g}));\n', encoding='utf-8')
print(len(ut), 'flervalgsspørsmål', Counter(u[0] for u in ut).most_common()); print('nivå', Counter(u[4] for u in ut))
