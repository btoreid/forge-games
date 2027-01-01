"""Versjonsnummeret under hvert spill på forsiden = versjonen der spillet sist ble endret.
Kjøres av tools/pwa.py. Fingeravtrykk og versjon per spill ligger i tools/spillversjon.json."""
import hashlib, json, pathlib, re
FIL = pathlib.Path(__file__).with_suffix('.json')
# data-go på flisa -> (id på <section>, kjennetegn på skriptene)
SPILL = {'duko': ('', ['const Engine=', '// Muted forge metals of similar lightness, so fields']), 'blast': ('fb', ['// Forge Blast block styles', "KEY='forgeblast.v1'"]),
         'place': ('fp', ['---- Forge Placement:']), 'shapes': ('fs', ['---- Forge Shapes:']), 'yatzy': ('fy', ['---- Forge Yatzy:']),
         'sol': ('so', ['---- Forge Solitaire:']), 'rummy': ('fr', ['---- Forge Rummy:']), 'assembly': ('fa', ['---- Forge Assembly: the things', '---- Forge Assembly: build']),
         'puzzle': ('pz', ['---- Forge Puzzle pictures']), 'art': ('ar', ['---- ForgeArt pictures']), 'search': ('sr', ['---- ForgeSearch things']),
         'willy': ('fw', ['---- ForgeSmith art']), 'slide': ('fsl', ['// ForgeSlide:']), 'hammer': ('hm', ['---- ForgeHammer:']), 'floor': ('ff', ['---- ForgeFloor: the floor']), 'chain': ('fc', ['---- ForgeChain: the chains']), 'pairs': ('pr', ['---- ForgePairs: the pile']), 'march': ('mr', ['---- ForgeMarch:']), 'frost': ('fz', ['---- ForgeFrost:']), 'cargo': ('cg', ['---- ForgeCargo: the yard']), 'code': ('cb', ['---- ForgeCodeBreaker: the rules']), 'scratch': ('sk', ['---- ForgeScratch: the plate']), 'water': ('wt', ['---- ForgeWater:']), 'hundre': ('nh', ['---- Forge100:'])}
# Spill som ligger i egne filer og ikke i index.html
FILER = {'tusen': ['tusen.html', 'tusen-tv.html', 'tusenbank.js'], 'quiz': ['quiz.html', 'quiz-tv.html', 'quiz-solo.html', 'quizbank.js', 'quizvalg.js', 'quizfelles.js', 'quizbilder.js', 'flagg.js', 'logg.js'], 'junior': ['junior.html', 'juniorbank.js', 'juniorvalg.js'], 'iqtest': ['iqtest.html', 'iqtest-tv.html', 'iqbank.js', 'iqlag.js', 'iqfelles.js', 'logg.js'], 'rumble': ['rumble.html', 'rumble-tv.html', 'rumble.js', 'rumble-lyd.js', 'rumble3d.js', 'rumble-alene.js', 'logg.js'], 'escape': ['escape.html', 'escape-tv.html', 'escape.js', 'escape3d.js', 'escape-lyd.js', 'logg.js']}

def deler(html):
    ut, skript = {}, re.findall(r'<script>(.*?)</script>', html, re.S)
    for go, (sec, merker) in SPILL.items():
        d = []
        for m in merker:
            s = [x for x in skript if m in x[:900]]
            assert len(s) == 1, f'{go}: {m} finnes i {len(s)} skript'
            d.append(s[0])
        if sec:
            d.append(re.search(rf'<section id="{sec}".*?</section>', html, re.S)[0])
        ut[go] = d
    for go, f in FILER.items():
        ut[go] = [(FIL.parent.parent / 'live' / x).read_text(encoding='utf-8') for x in f]
    return ut

def oppdater(html):
    ver = re.search(r'Versjon ([\d.]+) ·', html)[1]
    data = json.loads(FIL.read_text()) if FIL.exists() else {}
    for go, d in deler(html).items():
        h = hashlib.sha256('\0'.join(d).encode()).hexdigest()[:12]
        if data.get(go, {}).get('h') != h:
            data[go] = {'h': h, 'v': ver}
        html, n = re.subn(rf'(data-go="{go}")(?: data-v="[^"]*")?', rf'\1 data-v="{data[go]["v"]}"', html, count=1)
        assert n, go
    FIL.write_text(json.dumps(data, indent=1) + '\n')
    return html
