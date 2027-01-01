#!/usr/bin/env python3
"""Siste steg i flyttingen til forgeas.no: ny kontaktadresse, nye lenker og flytteknappen. Kjøres når games.forgeas.no svarer og post@forgeas.no tar imot e-post.

    python3 tools/flytting/forgeas.py          viser hva som endres
    python3 tools/flytting/forgeas.py --skriv  endrer filene
    … --epost                                  bare kontaktadressen, ikke lenker

Den leter i hele repoet, så den tar med nye sider også. Etterpå: ny versjon og linje i tools/nytt.txt, python3 tools/pwa.py --sw, og lim inn varsel.gs på nytt i Apps Script.
"""
import re, subprocess, sys
from pathlib import Path
R = Path(__file__).resolve().parents[2]
GML, NY = 'forge-games-live.web.app', 'games.forgeas.no'
E_GML, E_NY = 'forge-games-kontakt@googlegroups.com', 'post@forgeas.no'
ALLE = [(E_GML, E_NY)]
EGNE = {
    'index.html': [('const NY_ADRESSE=false', 'const NY_ADRESSE=true')],
    'tools/live/varsel.gs': [(f"ADR = 'https://{GML}/'", f"ADR = 'https://{NY}/'")],
    'README.md': [('Spill: https://btoreid.github.io/forge-games/', f'Spill: https://{NY}/')],
}
HER = Path(__file__).resolve().relative_to(R).as_posix()
skriv, bare_epost, feil = '--skriv' in sys.argv, '--epost' in sys.argv, 0
for f in subprocess.check_output(['git', 'ls-files'], cwd=R, text=True).split('\n'):
    if not f or f == HER or Path(f).suffix not in {'.html', '.js', '.md', '.gs', '.py', '.txt'}: continue
    t = gml = (R / f).read_text(encoding='utf8')
    for a, b in ALLE: t = t.replace(a, b)
    for a, *b in [] if bare_epost else EGNE.get(f, []):
        if b[0] in t: continue  # er byttet fra før
        if t.count(a) != len(b): print(f'STOPP {f}: ventet {len(b)} av «{a}», fant {t.count(a)}'); feil = 1; continue
        for x in b: t = re.sub(r'(?<!tidligere )(?<!formerly )' + re.escape(a), lambda m: x, t, count=1)
    if t != gml:
        print(f, sum(x != y for x, y in zip(gml.split('\n'), t.split('\n'))), 'linjer')
        if skriv and not feil: (R / f).write_text(t, encoding='utf8')
sys.exit(feil)
