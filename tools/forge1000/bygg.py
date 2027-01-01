"""Bygger Forge0-1000: spørsmålene (live/tusenbank.js) og de to sidene (live/tusen-tv.html og live/tusen.html).
Sidene lages av live/tv.html og live/index.html, så motoren er den samme som i Forge0-100. Endre aldri de ferdige filene.
Kjøres av ../forge100/bygg.py, eller alene: python3 tools/forge1000/bygg.py"""
import json, re, pathlib, sys
H = pathlib.Path(__file__).parent; ROOT = H.parent.parent; sys.path.insert(0, str(H.parent / 'forge100'))
from forklar import LAND, KODE, STED, luft, pkt, romer, tusen
les = lambda f: [l for l in (H / f).read_text(encoding='utf-8').split('\n') if l.strip() and l[0] != '#']
rows = []  # kategori, spørsmål, svar, merknad, gruppe, årstall (alltid 0), nivå, forklaring, figur
def add(c, g, q, a, e, l, v=''):
    a, l = int(a), int(l); assert 0 <= a <= 1000 and l in (1, 2, 3) and e, (q, a); assert not re.search(r'[|`\\]|\$\{', q + e), q
    rows.append([c, q, a, '', g, 0, l, e, v])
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
seen = set()
for r in rows:
    k = re.sub(r'\W+', ' ', r[1].lower()); assert k not in seen, ('dobbel', r[1]); seen.add(k)
rows.sort(key=lambda r: r[0])
(ROOT / 'live/tusenbank.js').write_text('/* Laget av tools/forge1000/bygg.py */\nconst BANK=' + json.dumps(rows, ensure_ascii=False, separators=(',', ':')) + '.map(([c,q,a,n,g,y,l,e,v])=>({c,q,a,n,g,y,l,e,v}));\nconst PFOTO={};\n', encoding='utf-8')
def side(fra, til, bytt):
    h = (ROOT / 'live' / fra).read_text(encoding='utf-8')
    for a, b in bytt: assert h.count(a) == 1, (fra, a, h.count(a)); h = h.replace(a, b)
    (ROOT / 'live' / til).write_text(h.replace('<meta charset="utf-8">', '<meta charset="utf-8"><!-- Laget av tools/forge1000/bygg.py fra ' + fra + '. Endre den, ikke denne -->', 1), encoding='utf-8')
MERKE = '<script src="config.js"></script>', '<script>window.TUSEN = true; document.body.classList.add(\'tusen\')</script><script src="config.js"></script>'
side('tv.html', 'tusen-tv.html', [('<title>Forge0-100 på TV', '<title>Forge0-1000 på TV'), ('<h1>Forge0-100</h1>', '<h1>Forge0-1000</h1>'), ('<script src="bank.js">', '<script src="tusenbank.js">'), MERKE])
side('index.html', 'tusen.html', [('<title>Forge0-100:', '<title>Forge0-1000:'), ('<b>Forge0-100</b>', '<b>Forge0-1000</b>'), MERKE])
from collections import Counter
print('Forge0-1000:', len(rows), 'spørsmål', dict(Counter(r[0] for r in rows)), 'nivå', dict(Counter(r[6] for r in rows)))
