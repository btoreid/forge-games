"""Finner bilde og lisens for personene i kjentfor.txt: python3 tools/forge100/finnpersoner.py <mappe>
Slår opp navnet i Wikidata (bare mennesker), tar hovedbildet (P18) og leser lisens og fotograf fra Wikimedia Commons.
Valgene i personvalg.json ({navn: {"q": "Q…", "bilde": "filnavn på Commons"}}) går foran, og de med "utelat" lastes ikke ned.
Wikimedia krever at den som henter mye, oppgir en adresse de kan skrive til: sett KONTAKT i miljøet. Uten den blir nedlastingen avvist.
Skriver <mappe>/funn.json og originalene i <mappe>, og fortsetter der den slapp. Alt må kontrolleres for hånd før det legges i personbilder.txt."""
import hashlib, html, json, os, pathlib, re, sys, time, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
H = pathlib.Path(__file__).parent; UT = pathlib.Path(sys.argv[1]); UT.mkdir(parents=True, exist_ok=True)
les = lambda n: json.loads((UT / n).read_text()) if (UT / n).exists() else {}
sok, valg = les('sok.json'), json.loads((H / 'personvalg.json').read_text())
FRI = re.compile(r'^(public domain|pd\b|no restrictions|copyrighted free use|cc0|cc by(-sa)? \d|ogl 3|godl-india)', re.I)  # alle tillater salg. Aldri NC eller ND
def hent(u, n=40):
    for i in range(n):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': f"QuizImageFetcher/1.0 ({os.environ['KONTAKT']})"}), timeout=60).read()
        except urllib.error.HTTPError as e:
            print(time.strftime('%X'), e.code, e.headers.get('Retry-After'), u[-60:], re.findall(rb'Error: [^<]{0,90}', e.read())[:1], flush=True)
            if e.code in (429, 503): time.sleep(max(int(e.headers.get('Retry-After') or 0), 5) + 1)  # Wikimedia sier selv hvor lenge vi skal vente
            if e.code not in (429, 503) or i == n - 1: raise
def api(vert, **p):
    u = f'https://{vert}/w/api.php?' + urllib.parse.urlencode({**p, 'format': 'json'}); c = UT / 'svar' / (hashlib.sha1(u.encode()).hexdigest() + '.json'); c.parent.mkdir(exist_ok=True)
    if not c.exists(): c.write_bytes(hent(u))
    return json.loads(c.read_bytes())
ren = lambda t: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', t))).strip()
def verdi(e, p): return [s['mainsnak']['datavalue']['value'] for s in e.get('claims', {}).get(p, []) if 'datavalue' in s['mainsnak'] and s['rank'] != 'deprecated']
def bolker(l, n=50): return [l[i:i + n] for i in range(0, len(l), n)]
navn = {l.split('|')[0].split(';')[0]: l.split('|')[1] for l in (H / 'kjentfor.txt').read_text(encoding='utf-8').splitlines() if l and l[0] != '#'}
# Femti navn om gangen mot norsk Wikipedia, for Wikimedia begrenser antall oppslag. Søket i Wikidata tas bare for dem som ikke har egen side der
mangler = [n for n in navn if n not in sok and 'q' not in valg.get(n, {})]
for b in bolker(mangler):
    d = api('no.wikipedia.org', action='query', titles='|'.join(b), prop='pageprops', ppprop='wikibase_item|disambiguation', redirects=1)['query']
    vei = {x['from']: x['to'] for k in ('normalized', 'redirects') for x in d.get(k, [])}
    side = {x['title']: x.get('pageprops', {}) for x in d['pages'].values()}
    for n in b:
        t = vei.get(n, n); pp = side.get(vei.get(t, t), {})
        if 'wikibase_item' in pp and 'disambiguation' not in pp: sok[n] = [pp['wikibase_item']]
    (UT / 'sok.json').write_text(json.dumps(sok))
for n in [n for n in mangler if n not in sok]:
    sok[n] = [t['id'] for t in api('www.wikidata.org', action='wbsearchentities', search=n, language='nb', uselang='nb', limit=5)['search']]
    (UT / 'sok.json').write_text(json.dumps(sok))
print('søk ferdig', flush=True)
kand = {n: [valg[n]['q']] if 'q' in valg.get(n, {}) else sok[n] for n in navn}; ent = {}
for b in bolker(sorted({q for l in kand.values() for q in l})):
    ent |= api('www.wikidata.org', action='wbgetentities', ids='|'.join(b), props='claims|descriptions|labels', languages='nb|en')['entities']
funn = {}
for n, k in navn.items():
    f = funn[n] = {'kjent': k}
    for q in kand[n]:
        e = ent[q]
        if 'Q5' not in [v['id'] for v in verdi(e, 'P31')]: continue
        b = lambda d: next((d[s]['value'] for s in ('nb', 'en') if s in d), '')
        f.update(q=q, tittel=b(e['labels']), om=b(e['descriptions']), fodt=[v['time'] for v in verdi(e, 'P569')][:1], bilder=verdi(e, 'P18')); break
    if valg.get(n, {}).get('bilde'): f['bilder'] = [valg[n]['bilde']]
info = {}
for b in bolker([f['bilder'][0] for f in funn.values() if f.get('bilder')]):
    for s in api('commons.wikimedia.org', action='query', titles='|'.join('File:' + x for x in b), prop='imageinfo', iiprop='url|size|extmetadata')['query']['pages'].values():
        if 'imageinfo' in s: info[s['title'][5:].replace('_', ' ')] = s['imageinfo'][0]
for n, f in funn.items():
    s = info.get(f['bilder'][0].replace('_', ' ')) if f.get('bilder') else None
    if not s: continue
    m = {k: ren(str(v['value'])) for k, v in s['extmetadata'].items()}
    f.update(lisens=m.get('LicenseShortName', ''), fotograf=m.get('Artist', ''), kreditt=m.get('Attribution', ''), restriksjon=m.get('Restrictions', ''), kategorier=m.get('Categories', ''), vilkar=m.get('UsageTerms', ''), dato=m.get('DateTimeOriginal', ''), side=s['descriptionurl'], url=s['url'], bredde=s['width'])
    f['fri'] = bool(FRI.match(f['lisens']))
    if f['fri']: f['fil'] = f['q'] + '-' + re.sub(r'\W+', '', f['bilder'][0])[:40] + '.bilde'
(UT / 'funn.json').write_text(json.dumps(funn, ensure_ascii=False, indent=1))
def last(f):
    if (UT / f['fil']).exists(): return
    u = f['url'].split('?')[0]  # standardstørrelser, for Wikimedia stopper den som henter mange originaler
    b = next((x for x in (960, 500) if f['bredde'] > x), None)
    if b:
        d = u.replace('/commons/', '/commons/thumb/') + f'/{b}px-' + u.rsplit('/', 1)[1]
        d += '.jpg' if u.lower().endswith(('.tif', '.tiff')) else '.png' if u.lower().endswith('.svg') else ''
        if u.lower().endswith(('.tif', '.tiff')): d = d.replace(f'/{b}px-', f'/lossy-page1-{b}px-')
        u = d
    try: (UT / f['fil']).write_bytes(hent(u, 1))  # avvises bildet, prøves det igjen neste gang skriptet kjøres
    finally: time.sleep(10)
with ThreadPoolExecutor(1) as p:
    for f, r in [(f, p.submit(last, f)) for n, f in sorted(funn.items(), key=lambda x: x[1].get('bredde', 0) <= 500) if f.get('fri') and 'utelat' not in valg.get(n, {})]:  # originalene sist, for de gir lengst pause
        try: r.result()
        except Exception as e: print('FEIL', f['tittel'], e, flush=True)
print(len(funn), 'personer,', sum(bool(f.get('fri')) for f in funn.values()), 'med fritt bilde. Mangler:', ', '.join(f"{n} ({f.get('lisens')})" for n, f in funn.items() if not f.get('fri')))
