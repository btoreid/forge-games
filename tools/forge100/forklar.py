"""Begrunnelsen bak «i»-knappen. forklar(rad) gir (tekst, bilde).
Håndskrevne tekster: forklaring.txt (spørsmål|tekst). Resten regnes ut her.
Bilde er en kode som index.html tegner:
P prosentrute · N<land> naboland · V<land> ett land · B<by;lat;lon> breddegrad · K<by;lat;lon~…> punkter på kart
A periodesystemet · G termometer · Y<navn> tidslinje · L<fra;til;navn> livslinje"""
import re, json, math, pathlib
H = pathlib.Path(__file__).parent
rd = lambda f: [l for l in (H / f).read_text(encoding='utf-8').split('\n') if l.strip() and l[0] != '#']
TXT = dict(l.split('|', 1) for l in rd('forklaring.txt'))
STED = {n: (float(a), float(b)) for n, a, b in (l.split('|') for l in rd('steder.txt'))}
KART = json.loads((H / 'kart.json').read_text()); LAND = KART['land']
NAVN = {**KART['navn'], 'LU': 'Luxembourg', 'BY': 'Hviterussland', 'MM': 'Myanmar', 'CD': 'Kongo-Kinshasa', 'EH': 'Vest-Sahara', 'TL': 'Øst-Timor', 'PS': 'Palestina', 'HK': 'Hongkong', 'MO': 'Macao'}
KODE = {v: k for k, v in NAVN.items()}
SYM = dict(zip('hydrogen helium litium karbon nitrogen oksygen fluor neon natrium magnesium aluminium silisium fosfor svovel klor argon kalium kalsium titan krom mangan jern kobolt nikkel kobber sink arsen brom krypton strontium sølv kadmium tinn jod xenon cesium barium wolfram platina gull kvikksølv bly radon radium thorium uran plutonium'.split(),
               'H He Li C N O F Ne Na Mg Al Si P S Cl Ar K Ca Ti Cr Mn Fe Co Ni Cu Zn As Br Kr Sr Ag Cd Sn I Xe Cs Ba W Pt Au Hg Pb Rn Ra Th U Pu'.split()))
kom = lambda x, d=1: f'{x:.{d}f}'.rstrip('0').rstrip('.').replace('.', ',') if d else str(round(x))
og = lambda l: ', '.join(l[:-1]) + ' og ' + l[-1] if len(l) > 1 else l[0]
def tusen(n): return re.sub(r'\B(?=(\d{3})+$)', ' ', str(n))
def pkt(n): return f'{n};{STED[n][0]};{STED[n][1]}'
def luft(a, b):
    (p, l), (q, m) = STED[a], STED[b]; r = math.radians
    return 12742 * math.asin(math.sqrt(math.sin(r(q - p) / 2) ** 2 + math.cos(r(p)) * math.cos(r(q)) * math.sin(r(m - l) / 2) ** 2))
SONE = {'1': 'Nord-Amerika', '2': 'Afrika', '3': 'Europa', '4': 'Europa', '5': 'Latin-Amerika', '6': 'Sørøst-Asia og Oseania', '8': 'Øst-Asia', '9': 'Vest- og Sør-Asia'}
# steder som er nevnt i spørsmålet, og som er verdt et kart
PAA = [('Flåmsbana', 'Flåm'), ('Geirangerfjorden', 'Geiranger'), ('Lærdalstunnelen', 'Lærdal'), ('Atlanterhavsveien', 'Averøy'), ('Romeriksporten', 'Oslo,Lillestrøm'), ('Blixtunnelen', 'Oslo,Ski'),
       ('Pisa', 'Pisa'), ('Taj Mahal', 'Agra'), ('i Giza', 'Giza'), ('Golden Gate', 'San Francisco'), ('i Panama', 'Panamakanalen'), ('Panamakanalen', 'Panamakanalen'), ('Gibraltarstredet', 'Gibraltarstredet'),
       ('engelske kanal', 'Dover,Calais'), ('Loch Ness', 'Loch Ness'), ('Manhattan', 'Manhattan'), ('Liechtenstein', 'Liechtenstein'), ('Bodensjøen', 'Bodensjøen'), ('Maldivene', 'Maldivene'), ('Hawaiis', 'Hawaii'),
       ('Kanariøyenes', 'Kanariøyene'), ('Færøyene', 'Færøyene'), ('Dodekanesene', 'Dodekanesene'), ('Zanzibar', 'Zanzibar'), ('Falklandskrigen', 'Falklandsøyene'), ('er Vasaloppet', 'Sälen,Mora'),
       ('Birkebeinerrennet', 'Rena,Lillehammer'), ('Kaspihavet', 'Kaspihavet'), ('begynner på Q', 'Qatar'), ('omringet av Sør-Afrika', 'Lesotho'), ('E16', 'Oslo,Bergen'), ('Oslo og Bergen over', 'Oslo,Bergen'), ('mellom Oslo og Kristiansand?', 'Oslo,Kristiansand'), ('Osebergskipet', 'Osebergskipet'), ('livbåter hadde Titanic', 'Titanic')]
VIDT = {'Titanic', 'Maldivene', 'Hawaii', 'Falklandsøyene', 'Panamakanalen'}  # trenger større utsnitt
ROM = [(100, 'C'), (90, 'XC'), (50, 'L'), (40, 'XL'), (10, 'X'), (9, 'IX'), (5, 'V'), (4, 'IV'), (1, 'I')]
def romer(n):
    d, o = n, []
    for v, s in ROM:
        while d >= v: o.append((s, v)); d -= v
    assert ''.join(s for s, v in o); return ' + '.join(f'{s} {v}' for s, v in o) + f' = {n}'
FAST = {'vinkel i en likesidet': 'Vinklene i en trekant er til sammen 180 grader: 180 / 3 = 60.', 'rett vinkel': 'En hel runde er 360 grader, og en rett vinkel er en kvart runde: 360 / 4 = 90.',
  'største primtallet': '100, 99 og 98 kan deles på henholdsvis 2, 3 og 2. 97 kan bare deles på 1 og seg selv.', 'minste primtallet': '81 kan deles på 3 og 82 på 2. 83 kan bare deles på 1 og seg selv.',
  'nummer ti i Fib': 'Hvert tall er summen av de to foran: 1, 1, 2, 3, 5, 8, 13, 21, 34, 55.', 'nummer elleve': 'Hvert tall er summen av de to foran: 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89.',
  'to opphøyd': '2 · 2 · 2 · 2 · 2 · 2 = 64.', 'tre opphøyd': '3 · 3 · 3 · 3 = 81.', 'fakultet': '4 · 3 · 2 · 1 = 24. Så mange rekkefølger kan fire ting stå i.', 'kvadrattall finnes': '1, 4, 9, 16, 25, 36, 49, 64, 81 og 100.',
  'håndtrykk': 'Ti personer hilser på ni andre, og hvert håndtrykk telles to ganger: 10 · 9 / 2 = 45.', 'cupturnering': 'Hver kamp slår ut ett lag, og alle unntatt vinneren må ut: 64 − 1 = 63.',
  '4 ganger 4?': '16 små, 9 på 2 · 2, 4 på 3 · 3 og 1 stort: 16 + 9 + 4 + 1 = 30.', '5 ganger 5?': '25 + 16 + 9 + 4 + 1 = 55, fra de minste til det største.',
  'én sekser på fire': 'Sjansen for ingen seksere er 5/6 · 5/6 · 5/6 · 5/6 = 48 prosent. Resten er 52.', '23 personer': 'Det er 253 par blant 23 personer. Sjansen for at alle har ulik dag, er 49 prosent, så resten er 51.',
  'samme side opp': 'Utfallene er KK, KM, MK og MM. To av fire har samme side: 50 prosent.', 'sum sju': 'Seks av 36 utfall gir sju: 1+6, 2+5, 3+4, 4+3, 5+2 og 6+1. 6 / 36 = 17 prosent.', 'ulike utfall': 'Seks muligheter på hver terning: 6 · 6 = 36.',
  'googol': 'En googol er 1 med 100 nuller, 10¹⁰⁰. Det er mer enn antall atomer vi kan se i universet. Google har navnet sitt derfra.', 'billion på norsk': 'En billion er en million millioner: 6 + 6 = 12 nuller. På engelsk heter det «trillion».',
  'i en milliard': 'En milliard er tusen millioner: 3 + 6 = 9 nuller. På engelsk heter det «billion».', 'sifferet 7': '10 ganger på enerplassen (7, 17, … 97) og 10 på tierplassen (70 til 79): 10 + 10 = 20.',
  'sifferet 1 ': '10 ganger på enerplassen, 10 på tierplassen og én i 100: 10 + 10 + 1 = 21.', 'sifferet 0': 'Én i hvert av 10, 20, … 90 og to i 100: 9 + 2 = 11.', 'oddetall': 'Annethvert tall er oddetall: 100 / 2 = 50.',
  'deles på 3?': '100 / 3 = 33,3, og vi teller bare de hele.', 'deles på 7?': '100 / 7 = 14,3, og vi teller bare de hele.'}
def regn(q, a):
    m = re.search(r'er ([XLCVI]+) med romertall', q)
    if m: return romer(a) + '.'
    m = re.match(r'Hvor mye er (\d+) ganger (\d+)', q)
    if m:
        x, y = int(m[1]), int(m[2]); return f'{x} · {y} = {x} · 10 + {x} · {y - 10} = {x * 10} + {x * (y - 10)} = {a}.' if 10 < y < 20 else f'{x} · {y} = {x} · 30 − {x} = {x * 30} − {x} = {a}.' if y == 29 else f'{x} · {y} = {x} · 10 − {x} · {10 - y} = {x * 10} − {x * (10 - y)} = {a}.'
    m = re.search(r'kvadratroten av (\d+)', q)
    if m: return f'{a} · {a} = {tusen(m[1])}.'
    m = re.match(r'Hvor mye er (\d+) prosent av (\d+)', q)
    if m: return f'1 prosent av {m[2]} er {kom(int(m[2]) / 100, 2)}. {m[1]} · {kom(int(m[2]) / 100, 2)} = {a}.'
    m = re.search(r'er ([01]+) i totalls', q)
    if m: l = m[1]; return 'Plassene er verdt ' + og([str(2 ** (len(l) - 1 - i)) for i in range(len(l))]) + ': ' + ' + '.join(str(2 ** (len(l) - 1 - i)) for i, c in enumerate(l) if c == '1') + f' = {a}.'
    m = re.search(r'er (\w)(\w) i sekst', q)
    if m: x, y = int(m[1], 16), int(m[2], 16); return ('' if y < 10 else f'{m[2]} er {y}. ') + f'Første siffer er verdt 16 og andre 1: {x} · 16 + {y} = {a}.'
    m = re.search(r'diagonaler har en (\w+)', q)
    if m: n = {'tikant': 10, 'sekskant': 6, 'åttekant': 8}[m[1]]; return f'Fra hvert av de {n} hjørnene går det {n - 3} diagonaler, og hver telles to ganger: {n} · {n - 3} / 2 = {a}.'
    m = re.search(r'fra 1 til (\d+)\?$', q)
    if m and 'summen' in q: n = int(m[1]); return f'Antall tall · (første + siste) / 2: {n} · {n + 1} / 2 = {a}.'
    m = re.match(r'Hvor mange (.+?) er (\d+) (.+?)(?:, avrundet)?\?', q)
    if m:
        x = int(m[2]); f = {'engelske mil': (1.609344, 'En engelsk mil er 1,609 kilometer', '1,609'), 'tommer': (2.54, 'En tomme er 2,54 centimeter', '2,54'), 'engelske pund': (.45359, 'Et pund er 0,4536 kilo', '0,4536'),
            'meter i sekundet': (3.6, 'Det er 3 600 sekunder i en time og 1 000 meter i en kilometer', '3,6'), 'unser': (28.3495, 'En unse er 28,35 gram', '28,35')}.get(m[3])
        if f: r = x * f[0]; assert round(r + 1e-9) == a, q; return f'{f[1]}: {x} · {f[2]} = {kom(r)}.'
        if m[3] == 'grader fahrenheit': return f'Trekk fra 32 og del på 1,8: ({x} − 32) / 1,8 = {kom((x - 32) / 1.8)}.'
        if m[3] == 'grader celsius': return f'Gang med 1,8 og legg til 32: {x} · 1,8 + 32 = {a}.'
    m = re.search('ordet «(.*)»', q)
    if m:
        w = m[1]; g = [w[i:i + 10] for i in range(0, len(w), 10)]; assert len(w) == a
        return 'Ti og ti bokstaver: ' + ' · '.join(g) + '. ' + (f'{len(g) - 1} · 10 + {len(g[-1])} = {a}.')
    for k, v in FAST.items():
        if k in q: return v
MND = 'januar februar mars april mai juni juli august september oktober november desember'.split()
def dato(d): a, b, c = d.split('.'); return f'{int(a)}. {MND[int(b) - 1]} {c}'
def forklar(r, liv=None):
    c, q, a, n, g, y = r[:6]; t = TXT.get(q, ''); v = ''
    if y:
        yr = re.search(r'\d{3,4}', n)[0]
        m = {'film': '«(.*?)»', 'tv': '«(.*?)»', 'album': '«(.*?)»', 'lat': '«(.*?)»', 'bok': '«(.*?)»', 'spill': 'spillet (.*?)\\?', 'klubb': 'klubben (.*?) stiftet', 'esc': 'vant (.*?) Eurovision', 'olsommer': 'OL i (.*?)\\?', 'olvinter': 'OL i (.*?)\\?',
             'fotballvm': 'spilt i (.*?)\\?', 'selvst': 'ble (.*?) selvstendig', 'fredspris': 'fikk (.*?) Nobel', 'litpris': 'fikk (.*?) Nobel'}.get(g)
        if g[:3] == 'tek': m = r'Når (?:ble|kom) (.{2,48}?)\?'  # «Facebook lansert», «den første iPaden»
        m = m and re.search(m, q)
        if g[:3] == 'tek' and m: return t, 'Y' + (m[1] if re.match('i[A-Z]|eBay', m[1]) else m[1][:1].upper() + m[1][1:])
        return t, 'Y' + (m[1] if m else '')
    if liv:
        f, d, navn = liv; t = t or (f'Født {dato(f)}, død {dato(d)}. ' if navn == 'død' else f'Født {dato(f)}. Ble {navn} {dato(d)}. ') + (f'Bursdagen var ennå ikke passert det året: {d[-4:]} − {f[-4:]} − 1 = {a}.' if int(d[-4:]) - int(f[-4:]) != a else f'{d[-4:]} − {f[-4:]} = {a}.')
        return t, f'L{f[-4:]};{d[-4:]}'
    if g == 'naboland':
        l = re.search('grenser (.*?) til', q)[1]; k = KODE[l]; nb = sorted((NAVN[x] for x in KART['nabo'][k]))
        if len(nb) == a and not t: t = og(nb) + '.'
        assert t, (q, nb); return t, 'N' + k + ';' + ';'.join(x for x in KART['nabo'][k] if x in LAND)
    if g == 'landkode':
        l = re.search('har (.*?) på', q)[1]; s = SONE.get(str(a)[0]); return f'Første siffer viser sonen, og {str(a)[0]} er {s}. Man ringer +{a} fra andre land.' if s else f'{a} er en egen sone for {l}. Man ringer +{a} fra andre land.', 'V' + KODE[l]
    if g == 'breddegrad':
        b = re.search('ekvator ligger (.*?)\\?', q)[1]; la = STED[b][0]; assert abs(abs(la) - a) < 1, (q, la)
        return f'Fra ekvator til polen er det 90 grader, og hver grad er rundt 111 kilometer: {a} · 111 = {tusen(round(a * 111, -2))} kilometer fra ekvator.', 'B' + pkt(b)
    if g == 'atom':
        s = q[len('Hvilket atomnummer har '):-1]; return f'Atomnummeret er antall protoner i kjernen. {s.capitalize()} har {a} og symbolet {SYM[s]}.', 'A' + SYM[s]
    m = re.match(r'Hvor mange (mil|kilometer) er det omtrent mellom (.*?) og (.*?) med bil', q)
    if m: km = a * 10 if m[1] == 'mil' else a; return f'{km} kilometer langs veien. I luftlinje er det rundt {round(luft(m[2], m[3]) / 5) * 5}.', f'K{pkt(m[2])}~{pkt(m[3])}'
    t = t or regn(q, a) or ''
    if not t:
        m = re.search(r'prosent av (?:et |en |rå )?(.*?) er vann', q); f = re.search(r'prosent (fett|sukker|protein|karbohydrater) er det i (.*?)\?', q); k = re.search(r'kilokalorier er det i 100 gram (.*?)\?', q)
        if m: t = f'100 gram har rundt {a} gram vann. De andre {100 - a} er ' + ('mest proteiner og fett.' if any(x in q for x in ('egg', 'kylling', 'laks', 'torsk')) else 'mest sukker, fett og proteiner.' if 'melk' in q else 'nesten bare sukker.' if any(x in q for x in ('honning', 'rosin')) else 'alkohol og litt sukker.' if ' øl ' in q else 'mest stivelse.' if 'brød' in q else 'mest karbohydrater og fiber.' if 'avokado' not in q else 'mest fett.')
        elif f:
            t = f'100 gram har rundt {a} gram {f[1]}.' + (f' Fett har 9 kilokalorier per gram, så {a} · 9 = {a * 9} av kaloriene kommer derfra.' if f[1] == 'fett' else f' En sukkerbit er 2 gram, så det tilsvarer {kom(a / 2)} biter.' if f[1] == 'sukker' else ' Tørkingen tar bort vannet, så proteinet blir konsentrert.' if 'tørrfisk' in q else ' Når den kokes, tar den opp vann, og andelen synker.' if 'ukokt' in q else '')
        elif k: t = f'Voksne trenger rundt 2 000 til 2 500 kilokalorier om dagen. Med {a} per 100 gram må man spise {kom(2000 / a / 10, 1)} kilo for å få i seg 2 000.'
    if re.search(r'[Hh]vor mange prosent', q) and 'alkohol' not in q and 'ganger' not in q and 'vekten din' not in q and 'øker' not in q and 'sperregrense' not in q and 'momsen' not in q and g != 'regning' or g in ('matvann',): v = 'P'
    elif re.search('grader celsius|pasteuriseres', q) and g != 'landkode': v = 'G' + (str(a) if 'celsius er' not in q or 'fahrenheit er' not in q.replace('celsius er ', '') and 'Hvor mange grader celsius' in q else re.search(r'er (\d+) grader', q)[1])
    if g == 'omregning' and q.startswith('Hvor mange grader fahrenheit'): v = 'G' + re.search(r'er (\d+) grader', q)[1]
    if 'null grader celsius' in q: v = 'G0'
    if not v:
        for k, s in PAA:
            if k in q: v = 'K' + '~'.join(pkt(x) for x in s.split(',')) + ('*50' if s in VIDT else ''); break
    return t, v
