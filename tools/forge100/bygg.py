"""Bygger spørsmålsbanken til Forge100. Kjør: python3 tools/forge100/bygg.py
Leser fakta.txt, aar.txt, personer.txt, innsatt.txt og data.txt, skriver BANK-blokka i index.html.
Kjør deretter: python3 tools/pwa.py --sw"""
import re, pathlib, datetime as D
H = pathlib.Path(__file__).parent; ROOT = H.parent.parent
rows = []  # (kategori, spørsmål, svar, forklaring, gruppe, årstall?)
def add(c, q, a, n='', g='', y=0):
    a = int(a); assert 0 <= a <= 100, (q, a)
    assert '|' not in q + n and '`' not in q + n and '${' not in q + n and '\\' not in q + n, q
    rows.append((c, q, a, n, g, y))
def lines(f):
    return [l for l in (H / f).read_text(encoding='utf-8').split('\n') if l.strip() and l[0] != '#']
for f in ('grunnbank.txt', 'fakta.txt', 'data.txt', 'regning.txt'):
    for l in lines(f):
        if l[0] == '@': c, g = l[1:].split('|'); continue
        p = l.split('|') + ['']; add(c, p[0], p[1], p[2], g, int(c == 'Årstall'))
for l in lines('aar.txt'):
    if l[0] == '@': c, g, t = l[1:].split('|', 2); continue
    n, y = l.rsplit('=', 1)
    q = t.replace('«{}»', '«' + n + ('' if '»' in n else '»')) if '«{}»' in t else t.replace('{}', n)
    add(c, q + ' Svar med de to siste sifrene.', int(y) % 100, y + '.', g, 1)
def d(s): x = s.split('.'); return int(x[2]), int(x[1]), int(x[0])
def age(a, b): a, b = d(a), d(b); return b[0] - a[0] - (b[1:] < a[1:])
for l in lines('personer.txt'):
    n, a, b = l.split('|'); m = re.match(r'(.*?) \((.*)\)$', n)
    add('Kjente personer', f'Hvor gammel ble {m.group(1)}, {m.group(2)}?' if m else f'Hvor gammel ble {n}?', age(a, b), f'{d(a)[0]} til {d(b)[0]}.', 'alder')
for l in lines('innsatt.txt'):
    n, a, b, t = l.split('|'); f = n.split()[0] in ('Dronning', 'Margaret', 'Angela', 'Gro', 'Erna')
    add('Kjente personer', f'Hvor gammel var {n} da {"hun" if f else "han"} ble {t}?', age(a, b), f'I {d(b)[0]}.', 'innsatt')
seen = {}
for r in rows:
    k = re.sub(r'\W+', ' ', r[1].lower()); assert k not in seen, ('dobbel', r[1]); seen[k] = 1
# nivå: 1 lett, 2 middels, 3 vanskelig
NIVA = {q: int(n) for n, q in (l.split('|', 1) for l in lines('niva.txt'))}
bad = set(NIVA) - {r[1] for r in rows}; assert not bad, bad
KJENT = {1814, 1905, 1914, 1918, 1939, 1940, 1945, 1969, 1066}
LETT = {'hverdag', 'regning', 'bokstaver'}; TUNG = {'klubb', 'litpris'}
def niva(r):
    c, q, a, n, g, y = r
    if q in NIVA: return NIVA[q]
    if y:
        m = re.search(r'\d{3,4}', n); yr = int(m.group()); assert yr % 100 == a, r
        if g in TUNG: return 3
        if g in ('verden', 'norge', 'produkt', 'sportaar', 'olsommer', 'olvinter', 'fotballvm'):
            return 1 if yr in KJENT or yr >= 1989 else 2 if yr >= 1930 else 3
        if g in ('film', 'tv', 'album', 'lat', 'bok', 'spill', 'esc'):
            return 1 if yr >= 2008 else 2 if yr >= 1975 else 3
        return 2 if yr >= 1989 else 3
    if g in LETT: return 1
    if g == 'atom': return 1 if a in (1, 2, 6, 7, 8) else 2 if a in (11, 17, 26, 79, 92) else 3
    if g == 'landkode': return 1 if a in (45, 46, 47) else 2 if a in (44, 1, 49, 33, 34) else 3
    return 2
rows = [r + (niva(r),) if isinstance(r, tuple) else [*r, niva(r)] for r in rows]
rows.sort(key=lambda r: r[0])
bank = '\n'.join('|'.join(map(str, r)) for r in rows)
p = ROOT / 'index.html'; h = p.read_text(encoding='utf-8')
h, n = re.subn(r'const BANK=`.*?`\.trim', lambda m: 'const BANK=`\n' + bank + '\n`.trim', h, flags=re.S); assert n == 1
p.write_text(h, encoding='utf-8')
from collections import Counter
print(len(rows), 'spørsmål,', sum(r[5] for r in rows), 'årstall'); print(Counter(r[0] for r in rows))
print('nivå', Counter(r[6] for r in rows))
