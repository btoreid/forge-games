"""Lager live/bilder/*.webp av bildene i bildekilder.tsv: python3 tools/quiz/hentbilder.py [mappe med originaler]
Bildene er fra Open Images (Flickr, CC BY 2.0) og hentes derfra når de ikke ligger i mappen. Bilder som er tatt ut av lista, slettes."""
import io, pathlib, sys, urllib.request
from PIL import Image, ImageFilter
H = pathlib.Path(__file__).parent; UT = H.parent.parent / 'live/bilder'; UT.mkdir(exist_ok=True); STR = 800; har = set()
deler = lambda t, w, h: tuple(round(float(x) * (w, h)[i % 2]) for i, x in enumerate(t.split(',')))
for l in (H / 'bildekilder.tsv').read_text(encoding='utf-8').splitlines():
    if l.startswith('#'): continue
    navn, kilde, utsnitt, uskarp, *_ = l.split('\t'); har.add(navn + '.webp'); mal = UT / (navn + '.webp')
    if mal.exists() and len(sys.argv) < 2: continue
    lokal = pathlib.Path(sys.argv[1]) / (kilde.split('/')[1] + '.jpg') if len(sys.argv) > 1 else None
    data = lokal.read_bytes() if lokal and lokal.exists() else urllib.request.urlopen(f'https://open-images-dataset.s3.amazonaws.com/{kilde}.jpg', timeout=30).read()
    b = Image.open(io.BytesIO(data)).convert('RGB')
    if utsnitt: b = b.crop(deler(utsnitt, *b.size))
    if uskarp:  # ansikter som kan kjennes igjen
        f = deler(uskarp, *b.size); b.paste(b.crop(f).filter(ImageFilter.GaussianBlur(b.width / 90)), f[:2])
    b.thumbnail((STR, STR), Image.LANCZOS); b.save(mal, 'WEBP', quality=74, method=6)
for f in UT.iterdir():
    if f.name not in har: f.unlink()
print(len(har), 'bilder,', round(sum(f.stat().st_size for f in UT.iterdir()) / 1e6, 1), 'MB')
