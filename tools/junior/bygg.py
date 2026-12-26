"""Bygger ForgeJunior: python3 tools/junior/bygg.py [mappe med Fluent-bildene]
Leser bilder.txt og sporsmal.txt, kontrollerer dem og skriver live/juniorbank.js. Med mappe lages også bildearket live/junior.webp:
  npm pack @lobehub/fluent-emoji-3d && tar xzf *.tgz   (mappen er package/assets)
Rekkefølgen i bilder.txt bestemmer plassen i arket, så arket må lages på nytt når bilder.txt endres."""
import json, pathlib, re, sys
HER = pathlib.Path(__file__).parent; LIVE = HER.parent.parent / 'live'; KOL, PX = 16, 176
linjer = lambda f: [l.split('|') for l in (HER / f).read_text(encoding='utf-8').splitlines() if l.strip() and l[0] != '#']
bilder = linjer('bilder.txt'); navn = [b[0] for b in bilder]; FORM = {'sirkel', 'trekant', 'kvadrat', 'rektangel', 'sekskant', 'oval'}
assert all(len(b) == 5 for b in bilder) and len(set(navn)) == len(navn), 'bilder.txt'
har = lambda t: t in FORM or t in navn
ut, sett = [], set()
for r in linjer('sporsmal.txt'):
    assert len(r) == 6, r
    l, c, q, a, g, e = r; l = int(l); w = [x.strip() for x in g.split(';')]; q, _, b = q.partition('#')
    assert l in (1, 2, 3) and len(w) == 3 and len({a, *w}) == 4 and (q, a) not in sett, r
    assert not b or har(b), f'mangler bilde: {b}'
    alle = all(har(x) for x in [a, *w]); assert l > 1 or alle or all(x.isdigit() for x in [a, *w]), f'nivå 1 uten bilde: {r}'
    assert l != 2 or all(len(o) <= 8 for x in [a, *w] for o in x.split()) and max(map(len, [a, *w])) <= 14, f'for lange ord for 7–8 år: {r}'
    sett.add((q, a)); ut.append([l, c, q, a, w, e, b, int(alle and l < 3)])
(LIVE / 'juniorbank.js').write_text('/* Laget av tools/junior/bygg.py. Bildene er Fluent Emoji fra Microsoft (MIT, se tools/junior/LISENS.txt) */\nconst JBILDER=' + json.dumps([b[:4] for b in bilder], ensure_ascii=False, separators=(',', ':')) +
    ';\nconst JBANK=' + json.dumps(ut, ensure_ascii=False, separators=(',', ':')) + '.map(([l,c,q,r,w,e,b,vb])=>({l,c,q,r,w,e,b,vb}));\n', encoding='utf-8')
print(len(ut), 'spørsmål', len(bilder), 'bilder')
if len(sys.argv) > 1:
    from PIL import Image
    m = pathlib.Path(sys.argv[1]); rader = -(-len(bilder) // KOL); ark = Image.new('RGBA', (KOL * PX, rader * PX))
    for i, b in enumerate(bilder):
        f = m / f'{b[4]}.webp'; f = f if f.exists() else m / f'{b[4]}-fe0f.webp'
        p = Image.open(f).convert('RGBA').resize((PX - 8, PX - 8), Image.LANCZOS); ark.paste(p, (i % KOL * PX + 4, i // KOL * PX + 4))
    ark.save(LIVE / 'junior.webp', quality=82, method=6); print(ark.size, (LIVE / 'junior.webp').stat().st_size)
