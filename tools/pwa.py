"""Turn the single-file game (as published in the Claude artifact) into the PWA.
Usage: python3 tools/pwa.py path/to/artifact-index.html
       python3 tools/pwa.py --sw     (index.html in this repo was edited directly: only rebuild sw.js)
- downloads the Google Fonts the page uses (latin + latin-ext) into fonts/ and writes fonts.css
- adds manifest, icons and service worker registration to index.html
- writes sw.js with the full offline file list and a content-derived cache version"""
import hashlib, pathlib, re, shutil, sys, urllib.request
root = pathlib.Path(__file__).resolve().parent.parent
sw_only = sys.argv[1] == '--sw'
html = (root / 'index.html' if sw_only else pathlib.Path(sys.argv[1])).read_text(encoding='utf-8')
UA = 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36'

def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=30).read()

if not sw_only:
    # Fonts
    m = re.search(r'<link href="(https://fonts\.googleapis\.com/css2\?[^"]*)" rel="stylesheet">', html)
    assert m, 'Google Fonts link not found'
    css = get(m.group(1).replace('&amp;', '&')).decode()
    fonts = root / 'fonts'
    shutil.rmtree(fonts, ignore_errors=True); fonts.mkdir()
    out, names = [], {}
    for sub, block in re.findall(r'/\* ([a-z-]+) \*/\s*(@font-face \{.*?\})', css, re.S):
        if sub not in ('latin', 'latin-ext'):
            continue
        url = re.search(r'url\((https://[^)]+)\)', block).group(1)
        if url not in names:
            fam = re.search(r"font-family: '([^']+)'", block).group(1).replace(' ', '')
            names[url] = f'{fam}-{sub}-{hashlib.md5(url.encode()).hexdigest()[:6]}.woff2'
            (fonts / names[url]).write_bytes(get(url))
        out.append(block.replace(url, 'fonts/' + names[url]))
    (root / 'fonts.css').write_text('\n'.join(out) + '\n', encoding='utf-8')
    html = re.sub(r'\s*<link rel="preconnect"[^>]*>', '', html)
    html = html.replace(m.group(0), '<link rel="stylesheet" href="fonts.css">')

    # Head + service worker registration
    html = html.replace('</head>', '''<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" href="icons/forge-games-64.png">
<link rel="apple-touch-icon" href="icons/forge-games-apple-180.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Forge Games">
<meta name="application-name" content="Forge Games">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
</head>''', 1)
    html = html.replace('</body>', '''<script>
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
</script>
</body>''', 1)
    leftover = re.findall(r'(?:src|href)="(https?://[^"]+)"', html)
    assert not leftover, f'external resources would break offline: {leftover}'
    (root / 'index.html').write_text(html, encoding='utf-8')

# Handlingsknappene er de samme i alle spill. Kilden er live/meny.css, og enspillerspillene får en kopi, for de skal virke uten nett
FELLES = re.compile(r'/\* FELLES START.*?/\* FELLES SLUTT \*/', re.S)
felles = FELLES.search((root / 'live/meny.css').read_text(encoding='utf-8'))[0].split('\n', 2)[2]
assert len(FELLES.findall(html)) == 1, 'index.html mangler merkene FELLES START og FELLES SLUTT'
html = FELLES.sub(lambda m: '/* FELLES START: kopi fra live/meny.css, laget av tools/pwa.py. Endre den der. */\n' + felles, html)

# Bildene av TV-spillene i spillista (live/bytt.js). Kilden er rutene på forsiden, så bildet er det samme overalt
for g in re.findall(r"(\w+): \['Forge", (root / 'live/bytt.js').read_text(encoding='utf-8')):
    b = re.search(rf'data-go="{g}".*?<span class="pic[^"]*">(.*?)</span>\n', html, re.S)
    assert b, f'{g} mangler rute med bilde i index.html'
    if b[1].startswith('<svg'): (root / f'icons/spill-{g}.svg').write_text(b[1].replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ', 1) + '\n', encoding='utf-8')

# Versjonsnummer under hvert spill
import spillversjon
html = spillversjon.oppdater(html)
(root / 'index.html').write_text(html, encoding='utf-8')

# Versjonen og «Nytt»-lista øverst på alle sidene
import json
versjon = re.search(r'Versjon ([\d.]+) ·', html)[1]
nytt = {}
for l in (root / 'tools/nytt.txt').read_text(encoding='utf-8').splitlines():
    if l.strip() and l[0] != '#':
        v, t = l.split('|', 1); nytt.setdefault(v.strip(), []).append(t.strip().replace('&', '&amp;').replace('<', '&lt;'))
assert versjon in nytt, f'Skriv hva som er nytt i {versjon} øverst i tools/nytt.txt, for eksempel: {versjon}|ForgeQuiz: nye spørsmål om dyr.'
nytt = sorted(nytt.items(), key=lambda x: [int(n) for n in x[0].split('.')], reverse=True)
assert nytt[0][0] == versjon, f'tools/nytt.txt har {nytt[0][0]}, men index.html sier {versjon}. Øk «Versjon» i index.html.'
(root / 'live/nytt.js').write_text((root / 'tools/nytt.mal.js').read_text(encoding='utf-8').replace('__VERSJON__', versjon).replace('__NYTT__', json.dumps(nytt[:6], ensure_ascii=False)), encoding='utf-8')

# Versjonen av TV-spillene: følger innholdet i live/, så TV-en og mobilene ser når det ligger en ny ute (live/oppdater.js)
lv = hashlib.sha256()
for p in sorted((root / 'live').iterdir()):
    if p.suffix in ('.html', '.js', '.css') and p.name != 'versjon.js':
        lv.update(p.name.encode()); lv.update(p.read_bytes())
(root / 'live' / 'versjon.js').write_text(f"/* Laget av tools/pwa.py --sw */\nconst VERSJON = '{lv.hexdigest()[:10]}';\n", encoding='utf-8')

# Service worker
files = ['./', 'index.html', 'fonts.css', 'velger.css', 'velger.js', 'manifest.webmanifest'] + \
        sorted(str(p.relative_to(root)) for d in ('icons', 'fonts') for p in (root / d).iterdir())
# Solospillene i live/ skal virke uten nett. Resten av live/ trenger nett uansett.
SOLO = ['live/' + f for f in ('flytt.js', 'quiz-solo.html', 'config.js', 'versjon.js', 'oppdater.js', 'felles.js', 'nytt.js', 'feedback.js', 'meny.js', 'meny.css', 'logg.js', 'bytt.js', 'brukt.js', 'smie.js', 'lyd.js', 'laater.js', 'quizbank.js', 'flagg.js', 'quizbilder.js', 'quizvalg.js', 'quizfelles.js', 'junior.html', 'juniorbank.js', 'juniorvalg.js', 'junior.webp',
                              'rumble-tv.html', 'rumble.js', 'rumble3d.js', 'rumble-alene.js', 'rumble-lyd.js', 'qr.js')]
files += SOLO
h = hashlib.sha256(html.encode())
for f in files[2:]:
    h.update(f.encode()); h.update((root / f).read_bytes())
ver = h.hexdigest()[:10]
tpl = (root / 'tools' / 'sw.template.js').read_text()
(root / 'sw.js').write_text(tpl.replace('__VERSION__', ver).replace('__SOLO__', ', '.join(f"'{f}'" for f in SOLO)).replace('__FILES__', ',\n  '.join(f"'{f}'" for f in files)), encoding='utf-8')
print('built; cache version', ver)
