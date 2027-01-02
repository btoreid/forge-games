"""Lager live/personer/*.webp og personbilder.txt av det finnpersoner.py hentet: python3 tools/forge100/lagpersoner.py <mappe>
personvalg.json sier hva som er bestemt for hånd: {navn: {"q", "bilde", "utsnitt": [venstre, topp, høyre, bunn] fra 0 til 1, "fotograf", "utelat": hvorfor}}."""
import json, pathlib, re, sys
from PIL import Image, ImageOps
H = pathlib.Path(__file__).parent; ROOT = H.parent.parent; INN = pathlib.Path(sys.argv[1]); UT = ROOT / 'live/personer'; UT.mkdir(exist_ok=True)
funn = json.loads((INN / 'funn.json').read_text()); valg = json.loads((H / 'personvalg.json').read_text())
K = INN / 'kilder.json'; kilder = json.loads(K.read_text()) if K.exists() else {}  # finnkilder.py: hentet rett fra arkivet
LIS = {'Public domain': 'offentlig eie', 'No restrictions': 'ingen kjente begrensninger', 'No known restrictions': 'ingen kjente begrensninger', 'United States Government Work': 'laget av USAs myndigheter, offentlig eie', 'Copyrighted free use': 'fri bruk', 'OGL 3': 'Open Government Licence 3.0'}
def fotograf(t):
    t = re.sub(r'\b(Unknown author|Unknown photographer|Unidentified photographer|Photographer unidentified|Anonymous|uncredited|Official photographer)\b.*', '', t, flags=re.I)
    t = re.sub(r' from [A-Z][^/;]*$', '', t)  # Flickr: «navn from sted»
    return re.sub(r'\s+([,;:)])', r'\1', re.sub(r'\[ ?\d+ ?\]|https?://(www\.)?|\|', '', t)).strip(' ,.;') or 'ukjent fotograf'
ut = []; har = set()
for n, f in funn.items():
    v = valg.get(n, {})
    if v.get('kilde') and n in kilder: f = {**f, **kilder[n], 'fri': True}; v = {k: x for k, x in v.items() if k != 'utelat'}
    if 'utelat' in v or not f.get('fri') or not (INN / f['fil']).exists(): continue
    fil = f['q'] + ('' if not v.get('ny') else v['ny']); har.add(fil + '.webp')
    b = ImageOps.exif_transpose(Image.open(INN / f['fil'])); b = b.convert('RGBA'); g = Image.new('RGBA', b.size, 'white'); g.alpha_composite(b); b = g.convert('RGB')
    if 'utsnitt' in v: b = b.crop([round(x * b.size[i % 2]) for i, x in enumerate(v['utsnitt'])])
    b.thumbnail((640, 800), Image.LANCZOS); b.save(UT / (fil + '.webp'), 'WEBP', quality=76, method=6)
    ut.append('|'.join([n, fil, v.get('fotograf') or fotograf(f['fotograf']), LIS.get(f['lisens'], f['lisens']), f['side'].replace('|', '%7C')]))
for f in UT.iterdir():
    if f.name not in har: f.unlink()
topp = [l for l in (H / 'personbilder.txt').read_text(encoding='utf-8').splitlines() if l.startswith('#')]
(H / 'personbilder.txt').write_text('\n'.join(topp + ut) + '\n', encoding='utf-8')
print(len(ut), 'bilder,', round(sum(f.stat().st_size for f in UT.iterdir()) / 1e6, 1), 'MB. Uten bilde:', ', '.join(n for n in funn if n not in {l.split('|')[0] for l in ut}))
