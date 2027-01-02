"""Bygger Forge0-1000: spørsmålene (live/tusenbank.js) og de to sidene (live/tusen-tv.html og live/tusen.html).
Sidene lages av live/tv.html og live/index.html, så motoren er den samme som i Forge0-100. Endre aldri de ferdige filene.
Kjøres av ../forge100/bygg.py, eller alene: python3 tools/forge1000/bygg.py"""
import datetime as D, json, re, pathlib, sys, zlib
H = pathlib.Path(__file__).parent; ROOT = H.parent.parent; sys.path.insert(0, str(H.parent / 'forge100'))
from forklar import LAND, KODE, STED, luft, pkt, romer, tusen
les = lambda f: [l for l in (H / f).read_text(encoding='utf-8').split('\n') if l.strip() and l[0] != '#']
rows = []  # kategori, spørsmål, svar, merknad, gruppe, årstall (1 når svaret er et årstall med fire siffer), nivå, forklaring, figur, kjent for, bilde
def add(c, g, q, a, e, l, v='', y=0, k='', p=''):
    a, l = int(a), int(l); assert (1000 <= a <= D.date.today().year if y else 0 <= a <= 1000) and l in (1, 2, 3) and e, (q, a); assert not re.search(r'[|`\\]|\$\{', q + e), q
    rows.append([c, q, a, f'{a}.' if y else '', g, y, l, e, v, k, p])
for l in les('sporsmal.txt'):
    if l[0] == '@': c, g = l[1:].split('|'); continue
    q, a, e, n = l.split('|'); add(c, g, q, a, e, n)
KJENTE = {'Sverige', 'Finland', 'Tyskland', 'Frankrike', 'Spania', 'Italia', 'Storbritannia', 'Polen', 'Island', 'Japan'}
for l in les('lag.txt'):
    if l[0] == '@': del_ = l[1:]; continue
    a, b = l.split('|')
    if del_ == 'areal':
        b = int(b); x = b / 324; s = f'{x:.1f}'.replace('.', ',')
        add('Geografi', 'areal', f'Omtrent hvor mange tusen kvadratkilometer er {a}?', b, 'Fastlands-Norge er 324 tusen, ' + ('så det er omtrent like stort.' if .95 < x < 1.05 else f'så {a} er {s} ganger så stort.' if x > 1 else f'så {a} er {round(x * 100)} prosent av det.'), 2 if a in KJENTE else 3, 'V' + KODE[a] if KODE[a] in LAND else '')
    elif del_ == 'kode': add('Allmennkunnskap', 'landkode', f'Hvilken landkode har {a} på telefonen?', b, f'Man ringer +{b} fra andre land. Norge har +47.', 2 if a in ('Finland', 'Island') else 3, 'V' + KODE[a] if KODE[a] in LAND else '')
    else:
        km = round(luft(a, b)); add('Geografi', 'avstand', f'Omtrent hvor mange kilometer er det i luftlinje mellom {a} og {b}?', km, f'Et rutefly bruker rundt {max(10, round(km / 800 * 60 / 5) * 5 + 20)} minutter, med start og landing.', 1 if 'Oslo' in (a, b) and b in ('Bergen', 'Trondheim', 'Stockholm', 'København') else 2, f'K{pkt(a)}~{pkt(b)}')
R = lambda q, a, e, l: add('Tall og regning', 'tall', q, a, e, l)
for n, l in ((99, 1), (149, 2), (250, 1), (444, 3), (490, 2), (505, 1), (666, 2), (750, 2), (900, 1), (944, 3), (999, 3), (1000, 1)):
    t, m = "", n
    for v, z in ((1000, 'M'), (900, 'CM'), (500, 'D'), (400, 'CD'), (100, 'C'), (90, 'XC'), (50, 'L'), (40, 'XL'), (10, 'X'), (9, 'IX'), (5, 'V'), (4, 'IV'), (1, 'I')):
        while m >= v: t += z; m -= v
    R(f'Hvilket tall er {t} med romertall?', n, 'M er 1000, D er 500, C er 100, L er 50, X er 10 og V er 5. En mindre bokstav foran en større trekkes fra.', l)
for x, y, l in ((12, 12, 1), (15, 15, 2), (25, 25, 2), (31, 31, 3), (17, 19, 3), (24, 36, 3), (45, 11, 2), (99, 9, 1), (125, 8, 2), (37, 27, 3), (18, 50, 2), (64, 8, 2), (13, 13, 2), (75, 12, 3), (29, 29, 3)):
    e = f'{x} · {y} = {x} · {y // 10 * 10} + {x} · {y % 10} = {x * (y // 10 * 10)} + {x * (y % 10)} = {x * y}.' if y > 10 and y % 10 else f'{x} · {y} = {x // 10 * 10} · {y} + {x % 10} · {y} = {x // 10 * 10 * y} + {x % 10 * y} = {x * y}.' if x % 10 else f'{x} · {y} = {x * y}.'
    R(f'Hvor mye er {x} ganger {y}?', x * y, e, l)
for x, k, l in ((5, 3, 1), (6, 3, 2), (7, 3, 3), (8, 3, 3), (9, 3, 3), (10, 3, 1), (2, 7, 2), (2, 9, 2), (3, 5, 2), (3, 6, 3), (4, 4, 2), (5, 4, 3)):
    R(f'Hvor mye er {x} opphøyd i {k}?', x ** k, ' · '.join([str(x)] * k) + f' = {x ** k}.', l)
for p, h, l in ((15, 1000, 1), (35, 900, 2), (12, 2500, 2), (45, 2000, 1), (7, 6000, 2), (65, 800, 2), (3, 24000, 3), (88, 1000, 1)):
    assert h * p % 100 == 0; R(f'Hvor mye er {p} prosent av {tusen(h)}?', p * h // 100, f'1 prosent er {h // 100}. {p} · {h // 100} = {p * h // 100}.', l)
for n, l in ((20, 1), (30, 2), (40, 3), (44, 3)): R(f'Hvor mye er summen av alle hele tall fra 1 til {n}?', n * (n + 1) // 2, f'Antall tall · (første + siste) / 2: {n} · {n + 1} / 2 = {n * (n + 1) // 2}.', l)
R('Hvor mye er 6 fakultet, 6 · 5 · 4 · 3 · 2 · 1?', 720, 'Så mange rekkefølger kan seks personer stå i kø.', 2)
R('Hva er det største primtallet under 1000?', 997, '999 kan deles på 3, og 998 på 2. 997 kan bare deles på 1 og seg selv.', 2)
R('Hvor mange primtall er det under 1000?', 168, 'Under 100 er det 25. De blir sjeldnere jo høyere man kommer.', 3)
R('Hvor mange ganger bruker du sifferet 7 når du skriver alle tallene fra 1 til 1000?', 300, '100 ganger på enerplassen, 100 på tierplassen og 100 på hundrerplassen.', 3)
# Årstall med fire siffer: hendelsene i aarstall.txt, og når personene med bilde er født eller døde. Nye bilder i Forge0-100 gir nye spørsmål av seg selv
les100 = lambda f: [l for l in (H.parent / 'forge100' / f).read_text(encoding='utf-8').split('\n') if l.strip() and l[0] != '#']
KJENT = {n: (l.split('|')[0].split(';')[0], l.split('|')[1]) for l in les100('kjentfor.txt') for n in l.split('|')[0].split(';')}
BILDE = {(x := l.split('|'))[0]: x[1:] for l in les100('personbilder.txt')}
def hvem(t):
    l = [n for n in KJENT if re.search(r'(?<!\w)' + re.escape(n) + r'(?!\w)', t, re.I)]; assert l, ('mangler i kjentfor.txt', t); return KJENT[max(l, key=len)]
for l in les('aarstall.txt'):
    if l[0] == '@': c, g = l[1:].split('|'); continue
    q, a, e, n, *p = l.split('|'); p = hvem(p[0]) if p else ('', ''); add(c, g, q, a, e, n, '', 1, p[1], BILDE.get(p[0], [''])[0])
MND = 'januar februar mars april mai juni juli august september oktober november desember'.split()
dato = lambda s: (lambda d, m, y: f'{int(d)}. {MND[int(m) - 1]} {int(y)}')(*s.split('.')) if '.' in s else 'i ' + s
# Året er usikkert eller avhenger av kalenderen: aldri spurt om (UTEN), eller bare om det sikre av de to
UTEN = {'Isaac Newton'}; DOD = {'Josef Stalin', 'Rembrandt', 'Osama bin Laden', 'Saddam Hussein', 'Louis Armstrong', 'George Washington'}; FODT = {'Roald Amundsen', 'Amelia Earhart'}
TIDLIG = 1900  # før dette er årene vanskelige
for l in [*les100('personer.txt'), *les('personaar.txt')]:
    n, f, d = l.split('|'); navn, k = hvem(n); m = re.match(r'(.*?) \((.*)\)$', n); vis = (m[1] if m[2].startswith('regnet') else f'{m[1]}, {m[2]},') if m else n; vis = re.sub('^(Dronning|Kronprinsesse|Prins|Prinsesse|Pave) ', lambda x: x[0].lower(), vis)
    if navn not in BILDE or navn in UTEN or int(f[-4:]) < 1000: continue
    dode = d and navn not in FODT and (navn in DOD or zlib.crc32(navn.encode()) % 2); a = int((d if dode else f)[-4:])
    add('Kjente personer', 'dode' if dode else 'fodt', f'I hvilket år døde {vis}?'.replace(',?', '?') if dode else f'I hvilket år ble {vis} født?', a, (f'Født {dato(f)}' + (f', {"forsvant i " + d[-4:] if navn in FODT else "død " + dato(d)}' if d and navn not in DOD else '') if navn not in DOD else f'Død {dato(d)}') + '.', 3 if a < TIDLIG else 2 if d else 1, '', 1, k, BILDE[navn][0])
seen = set()
for r in rows:
    k = re.sub(r'\W+', ' ', r[1].lower()); assert k not in seen, ('dobbel', r[1]); seen.add(k)
rows.sort(key=lambda r: r[0])
(ROOT / 'live/tusenbank.js').write_text('/* Laget av tools/forge1000/bygg.py */\nconst BANK=' + json.dumps([r if r[10] else r[:10] if r[9] else r[:9] for r in rows], ensure_ascii=False, separators=(',', ':')) + '.map(([c,q,a,n,g,y,l,e,v,k,p])=>({c,q,a,n,g,y,l,e,v,...(k?{k}:{}),...(p?{p}:{})}));\nconst PFOTO=' + json.dumps({b[0]: f'{b[1]}, {b[2]}' for b in BILDE.values() if any(r[10] == b[0] for r in rows)}, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
def side(fra, til, bytt):
    h = (ROOT / 'live' / fra).read_text(encoding='utf-8')
    for a, b in bytt: assert h.count(a) == 1, (fra, a, h.count(a)); h = h.replace(a, b)
    (ROOT / 'live' / til).write_text(h.replace('<meta charset="utf-8">', '<meta charset="utf-8"><!-- Laget av tools/forge1000/bygg.py fra ' + fra + '. Endre den, ikke denne -->', 1), encoding='utf-8')
MERKE = '<script src="config.js"></script>', '<script>window.TUSEN = true; document.body.classList.add(\'tusen\')</script><script src="config.js"></script>'
side('tv.html', 'tusen-tv.html', [('<title>Forge0-100 på TV', '<title>Forge0-1000 på TV'), ('<h1>Forge0-100</h1>', '<h1>Forge0-1000</h1>'), ('<script src="bank.js">', '<script src="tusenbank.js">'), MERKE])
side('index.html', 'tusen.html', [('<title>Forge0-100:', '<title>Forge0-1000:'), ('<b>Forge0-100</b>', '<b>Forge0-1000</b>'), MERKE])
from collections import Counter
print('Forge0-1000:', len(rows), 'spørsmål,', sum(r[5] for r in rows), 'årstall,', sum(bool(r[10]) for r in rows), 'med bilde', dict(Counter(r[0] for r in rows)), 'nivå', dict(Counter(r[6] for r in rows)))
