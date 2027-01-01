"""Bygger spørsmålsbanken til Forge100. Kjør: python3 tools/forge100/bygg.py
Leser fakta.txt, aar.txt, personer.txt, innsatt.txt og data.txt, skriver BANK-blokka i index.html.
Kjør deretter: python3 tools/pwa.py --sw"""
import json, re, pathlib, datetime as D
H = pathlib.Path(__file__).parent; ROOT = H.parent.parent
import sys; sys.path.insert(0, str(H)); from forklar import forklar, LAND, TXT
LIV = {}  # spørsmål -> (født, dato, hva)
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
    LIV[f'Hvor gammel ble {m.group(1)}, {m.group(2)}?' if m else f'Hvor gammel ble {n}?'] = (a, b, 'død')
    add('Kjente personer', f'Hvor gammel ble {m.group(1)}, {m.group(2)}?' if m else f'Hvor gammel ble {n}?', age(a, b), f'{d(a)[0]} til {d(b)[0]}.', 'alder')
for l in lines('innsatt.txt'):
    n, a, b, t = l.split('|'); f = n.split()[0] in ('Dronning', 'Margaret', 'Angela', 'Gro', 'Erna')
    LIV[f'Hvor gammel var {n} da {"hun" if f else "han"} ble {t}?'] = (a, b, t)
    add('Kjente personer', f'Hvor gammel var {n} da {"hun" if f else "han"} ble {t}?', age(a, b), f'I {d(b)[0]}.', 'innsatt')
for l in lines('grunnbank.txt'):  # de første personspørsmålene har datoene her
    x = {'Mozart': ('27.01.1756', '05.12.1791'), 'Marilyn Monroe': ('01.06.1926', '04.08.1962'), 'Elvis Presley': ('08.01.1935', '16.08.1977'), 'Albert Einstein': ('14.03.1879', '18.04.1955'), 'Leonardo da Vinci': ('15.04.1452', '02.05.1519'),
         'Winston Churchill': ('30.11.1874', '24.01.1965'), 'Charlie Chaplin': ('16.04.1889', '25.12.1977'), 'John F. Kennedy': ('29.05.1917', '22.11.1963')}.get(l.split('?')[0].replace('Hvor gammel ble ', ''))
    if x: assert age(*x) == int(l.split('|')[1]), l; LIV[l.split('|')[0]] = (*x, 'død')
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
        if g[:3] == 'tek' or g in ('verden', 'norge', 'produkt', 'sportaar', 'olsommer', 'olvinter', 'fotballvm'):
            return 1 if yr in KJENT or yr >= 1989 else 2 if yr >= 1930 else 3
        if g in ('film', 'tv', 'album', 'lat', 'bok', 'spill', 'esc'):
            return 1 if yr >= 2008 else 2 if yr >= 1975 else 3
        return 2 if yr >= 1989 else 3
    if g in LETT: return 1
    if g == 'atom': return 1 if a in (1, 2, 6, 7, 8) else 2 if a in (11, 17, 26, 79, 92) else 3
    if g == 'landkode': return 1 if a in (45, 46, 47) else 2 if a in (44, 1, 49, 33, 34) else 3
    return 2
rows = [(*r, niva(r)) for r in rows]
WHY = [forklar(r, LIV.get(r[1])) for r in rows]
uten = [r[1] for r, w in zip(rows, WHY) if not w[0] and not w[1]]; assert not uten, ('mangler begrunnelse', len(uten), uten)
bad = set(TXT) - {r[1] for r in rows}; assert not bad, ('begrunnelse uten spørsmål', bad)
assert not any('|' in x or '`' in x or '${' in x or '\\' in x for w in WHY for x in w)
rows = [(*r, *w) for r, w in zip(rows, WHY)]
# Hva personen er kjent for (kjentfor.txt) og bildet av personen (personbilder.txt: navn|fil|fotograf|lisens|adresse, filen er live/personer/<fil>.webp). Svaret røpes ikke: teksten vises først med fasiten
KJENT_FOR = {n: (l.split('|')[0].split(';')[0], l.split('|')[1]) for l in lines('kjentfor.txt') for n in l.split('|')[0].split(';')}
BILDER = {(x := l.split('|'))[0]: x[1:] for l in lines('personbilder.txt')}; brukt_navn = set()
for n, b in BILDER.items(): assert n in KJENT_FOR and len(b) == 4 and (ROOT / f'live/personer/{b[0]}.webp').exists(), ('personbilde', n)
def person(q):
    if not re.match(r'Hvor gammel (ble|var) |Når (ble .+ (født|henrettet|drept)|døde .+)\?', q): return '', ''
    l = [n for n in KJENT_FOR if re.search(r'(?<!\w)' + re.escape(n) + r'(?!\w)', q, re.I)]
    if not l: return '', ''
    navn, k = KJENT_FOR[max(l, key=len)]; brukt_navn.add(navn); return k, BILDER.get(navn, [''])[0]
rows = [(*r, *person(r[1])) for r in rows]
bad = {v[0] for v in KJENT_FOR.values()} - brukt_navn; assert not bad, ('kjentfor.txt uten spørsmål', bad)
bad = [r[1] for r in rows if r[0] == 'Kjente personer' and not r[9]]; assert not bad, ('mangler i kjentfor.txt', bad)
# Teksten spillerne ser. Alt over bruker den gamle teksten, og den følger med til TV-spillet (OMSKREVET), så brukte spørsmål fortsatt regnes som brukt
OM = dict(l.split('|') for l in lines('omskrevet.txt')); bad = set(OM) - {r[1] for r in rows}; assert not bad, ('omskrevet uten spørsmål', bad)
rows = [(r[0], OM.get(r[1], r[1]), *r[2:]) for r in rows]; assert len({r[1] for r in rows}) == len(rows), 'to spørsmål har fått samme tekst'
rows.sort(key=lambda r: r[0])
bank = '\n'.join('|'.join(map(str, r)) for r in rows)
p = ROOT / 'index.html'; h = p.read_text(encoding='utf-8')
h, n = re.subn(r'const BANK=`.*?`\.trim', lambda m: 'const BANK=`\n' + bank + '\n`.trim', h, flags=re.S); assert n == 1
h, n = re.subn(r'const LAND=.*?;/\*kart\*/', lambda m: 'const LAND=' + json.dumps(LAND, separators=(',', ':')) + ';/*kart*/', h); assert n == 1
p.write_text(h, encoding='utf-8')
# samme bank til TV-spillet: kategori, spørsmål, svar, merknad, gruppe, årstall, nivå, begrunnelse, figurkode
(ROOT / 'live/bank.js').write_text('/* Laget av tools/forge100/bygg.py */\nconst BANK=' + json.dumps([list(r[:11] if r[10] else r[:10] if r[9] else r[:9]) for r in rows], ensure_ascii=False, separators=(',', ':')) + '.map(([c,q,a,n,g,y,l,e,v,k,p])=>({c,q,a,n,g,y,l,e,v,...(k?{k}:{}),...(p?{p}:{})}));\nconst PFOTO=' + json.dumps({b[0]: f'{b[1]}, {b[2]}' for b in BILDER.values()}, ensure_ascii=False, separators=(',', ':')) + ';\nconst OMSKREVET=' + json.dumps({v: k for k, v in OM.items()}, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
# kildene til portrettene: navn, fotograf, lisens og lenke til vilkårene
import html
def vilkar(l):
    m = re.match(r'CC (BY(?:-SA)?) (\d\.\d)(?: (\w\w))?$', l, re.I)
    if m: return f'https://creativecommons.org/licenses/{m[1].lower()}/{m[2]}/' + (f'{m[3]}/' if m[3] else '')
    return {'CC0': 'https://creativecommons.org/publicdomain/zero/1.0/', 'Open Government Licence 3.0': 'https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/', 'GODL-India': 'https://data.gov.in/government-open-data-license-india'}.get(l)
def rad(n, b): u = vilkar(b[2]); return f'<li><img src="personer/{b[0]}.webp" alt="" loading="lazy" width="72" height="90"><div><a href="{html.escape(b[3])}" rel="noopener">{html.escape(n)}</a><br>{html.escape(b[1])}, ' + (f'<a href="{u}" rel="license noopener">{b[2]}</a>' if u else b[2]) + '</div></li>'
(ROOT / 'live/personbilder.html').write_text((H / 'personer.mal.html').read_text(encoding='utf-8').replace('__LISTE__', '\n'.join(rad(n, b) for n, b in sorted(BILDER.items()))).replace('__ANTALL__', str(len(BILDER))), encoding='utf-8')
# figurene bak «i»-knappen (kart, periodesystem, tidslinje) hentes fra index.html, så TV-en tegner dem likt
kode = re.search(r'const NAMN=new Intl.*?\n  return\'\'}\n', h, re.S).group(0)
(ROOT / 'live/figur.js').write_text('/* Laget av tools/forge100/bygg.py fra index.html */\nconst figur=(()=>{let S;const LAND=' + json.dumps(LAND, separators=(',', ':')) + ';\nconst year=q=>{const m=q.y&&q.n.match(/\\d{3,4}/);return m?m[0]:\'\'},byQ=t=>BANK.find(b=>b.q===t);\n' + kode + 'return(q,qs,used)=>{S={qs,used};return figur(q)}})();\n', encoding='utf-8')
css = [l for l in h.split('\n') if re.match(r'#nhWhy (svg|\.(kart|per|kake|ter|liv|tid))\b', l)]; assert len(css) >= 9
(ROOT / 'live/figur.css').write_text('/* Laget av tools/forge100/bygg.py fra index.html */\n' + '\n'.join(css).replace('#nhWhy', '.fig') + '\n', encoding='utf-8')
from collections import Counter
print(len(rows), 'spørsmål,', sum(r[5] for r in rows), 'årstall'); print(Counter(r[0] for r in rows))
print('nivå', Counter(r[6] for r in rows), 'kjent for:', sum(bool(r[9]) for r in rows), 'bilder:', sum(bool(r[10]) for r in rows))
import runpy; runpy.run_path(str(H.parent / 'forge1000/bygg.py'), run_name='__main__')  # sidene til Forge0-1000 lages av TV- og mobilsiden her
