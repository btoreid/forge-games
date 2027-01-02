"""Henter personbilder rett fra arkivet som eier dem, når Wikimedia ikke slipper oss til: python3 tools/forge100/finnkilder.py <mappe>
Tar dem som har "kilde" i personvalg.json. Lisensen leses hos kilden, ikke hos Wikimedia, og bare frie lisenser slipper gjennom.
Skriver <mappe>/kilder.json og bildene, og lagpersoner.py bruker dem foran det finnpersoner.py fant.
Kilder: Flickr, Nationaal Archief, Library of Congress og Metropolitan Museum. Andre: "kilde" med "direkte", "lisens" og "fotograf" fylt inn for hånd."""
import html, json, os, pathlib, re, sys, time, urllib.parse, urllib.request
H = pathlib.Path(__file__).parent; UT = pathlib.Path(sys.argv[1]); UT.mkdir(parents=True, exist_ok=True)
P = UT / 'kilder.json'; funn = json.loads(P.read_text()) if P.exists() else {}
valg = json.loads((H / 'personvalg.json').read_text())
FRI = re.compile(r'^(public domain|no known restrictions|cc0|united states government work|cc by(-sa)? \d)', re.I)  # aldri NC eller ND. Arbeid laget av USAs myndigheter er uten opphavsrett
def hent(u):
    time.sleep(4)
    return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': f"QuizImageFetcher/1.0 ({os.environ['KONTAKT']})"}), timeout=60).read()
def flickr(u):
    j = json.loads(hent('https://www.flickr.com/services/oembed/?format=json&url=' + urllib.parse.quote(u, safe='')))
    return dict(bilde=j['url'], lisens=j.get('license') or '', fotograf=j['author_name'], om=j['title'])
def archief(u):
    t = hent(u).decode(); t = t.replace('\\u0022', '"').replace('\\', ''); felt = lambda k: (re.findall(r'"' + k + r'":\{"label":"[^"]*","text":\["([^"]*)"', t) or [''])[0]
    return dict(bilde=felt('nao_webserviceDefault'), lisens='CC0' if 'CC0' in felt('dcterms_rightsHolder') else felt('dcterms_rightsHolder'), fotograf=felt('dcterms_creator') + ', Nationaal Archief', om=felt('dc_description') + ' ' + felt('dcterms_date'))
def loc(u):  # Van Vechtens bilder ga arvingene fri, så biblioteket regner dem som offentlig eie
    i = json.loads(hent(u.rstrip('/') + '/?fo=json'))['item']; r = str(i.get('rights_advisory') or i.get('rights_information') or '')
    b = [x.split('#')[0] for x in i['image_url'] if re.search(r'(r|v)\.jpg', x)]
    navn = i.get('contributor_names') or i.get('creators') or []; navn = [x if isinstance(x, str) else x.get('title', '') for x in navn]
    return dict(bilde=b[-1], lisens='No known restrictions' if re.search('no known restrictions|van vechten photographs', r, re.I) else r, fotograf='; '.join(navn) + ', Library of Congress', om=i['title'])
def met(u):
    i = json.loads(hent('https://collectionapi.metmuseum.org/public/collection/v1/objects/' + u.rstrip('/').split('/')[-1]))
    return dict(bilde=i['primaryImageSmall'], lisens='Public domain' if i['isPublicDomain'] else '', fotograf=i['artistDisplayName'] + ', The Metropolitan Museum of Art', om=i['title'])
SLAG = {'www.flickr.com': flickr, 'proxy.handle.net': archief, 'www.nationaalarchief.nl': archief, 'www.loc.gov': loc, 'www.metmuseum.org': met}
for n, v in valg.items():
    k = v.get('kilde')
    if not k or (funn.get(n, {}).get('side') == k and (UT / funn[n]['fil']).exists()): continue
    try:
        f = dict(bilde=v['direkte'], lisens=v['lisens'], fotograf=v['fotograf'], om='') if 'direkte' in v else SLAG[urllib.parse.urlparse(k).netloc](k)
        if not FRI.match(f['lisens']): print('IKKE FRI', n, f['lisens'], k, flush=True); continue
        f.update(side=k, fil=re.sub(r'\W+', '', n) + '-kilde.bilde', fotograf=html.unescape(f['fotograf'])); (UT / f['fil']).write_bytes(hent(f['bilde'].replace(' ', '%20')))
        funn[n] = f; print('ok', n, '|', f['lisens'], '|', f['fotograf'], '|', f['om'][:90], flush=True)
    except Exception as e: print('FEIL', n, repr(e)[:150], flush=True)
    P.write_text(json.dumps(funn, ensure_ascii=False, indent=1))
