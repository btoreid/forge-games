"""Flagg til bildespørsmålene i ForgeQuiz. Brukes av bygg.py, som skriver live/flagg.js. Alle er tegnet i 60 x 40 med enkle former.
FLAGG = [(kode, land, nivå, svg, tre land som ligner, forklaring)]. Land med like flagg (Monaco og Indonesia, Romania og Tsjad) skal aldri stå i samme spørsmål."""
import math
def r(x, y, w, h, f): return f'<path fill="{f}" d="M{x} {y}h{w}v{h}h-{w}z"/>'
def vann(*f, b=None):
    b = b or [40 / len(f)] * len(f); y = 0; ut = ''
    for c, h in zip(f, b): ut += r(0, round(y, 2), 60, round(h, 2), c); y += h
    return ut
def lodd(*f):
    return ''.join(r(round(60 / len(f) * i, 2), 0, round(60 / len(f), 2), 40, c) for i, c in enumerate(f))
def kors(bunn, kryss, inni=None): # nordisk kors
    s = r(0, 0, 60, 40, bunn) + r(17, 0, 10 if inni else 8, 40, kryss) + r(0, 15 if inni else 16, 60, 10 if inni else 8, kryss)
    return s + (r(19.5, 0, 5, 40, inni) + r(0, 17.5, 60, 5, inni) if inni else '')
def stjerne(cx, cy, R, f, rot=0):
    p = [(cx + (R if i % 2 == 0 else R * .382) * math.sin(math.radians(rot + 36 * i)), cy - (R if i % 2 == 0 else R * .382) * math.cos(math.radians(rot + 36 * i))) for i in range(10)]
    return f'<path fill="{f}" d="M' + 'L'.join(f'{x:.2f} {y:.2f}' for x, y in p) + 'z"/>'
def trekant(f, x=30): return f'<path fill="{f}" d="M0 0L{x} 20L0 40z"/>'
def rund(cx, cy, R, f): return f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="{f}"/>'
UK = r(0, 0, 60, 40, '#012169') + '<path stroke="#fff" stroke-width="8" d="M0 0L60 40M60 0L0 40"/><path stroke="#C8102E" stroke-width="2.6" d="M0 1.5L30 21.5M60 38.5L30 18.5M60 -1.5L30 18.5M0 41.5L30 21.5"/><path stroke="#fff" stroke-width="13" d="M30 0V40M0 20H60"/><path stroke="#C8102E" stroke-width="8" d="M30 0V40M0 20H60"/>'
FLAGG = [
    ('no', 'Norge', 1, kors('#BA0C2F', '#fff', '#00205B'), ['Island', 'Danmark', 'Færøyene'], 'Flagget ble laget i 1821 av Fredrik Meltzer.'),
    ('se', 'Sverige', 1, kors('#006AA7', '#FECC02'), ['Finland', 'Ukraina', 'Danmark'], ''),
    ('dk', 'Danmark', 1, kors('#C8102E', '#fff'), ['Norge', 'Sveits', 'England'], 'Danskene kaller flagget Dannebrog.'),
    ('fi', 'Finland', 1, kors('#fff', '#002F6C'), ['Island', 'Hellas', 'Skottland'], 'Fargene står for snøen og de blå innsjøene.'),
    ('is', 'Island', 1, kors('#02529C', '#fff', '#DC1E35'), ['Norge', 'Færøyene', 'Finland'], ''),
    ('fo', 'Færøyene', 2, kors('#fff', '#005EB8', '#EF3340'), ['Island', 'Norge', 'Finland'], ''),
    ('de', 'Tyskland', 1, vann('#000', '#D00', '#FFCE00'), ['Belgia', 'Nederland', 'Østerrike'], ''),
    ('nl', 'Nederland', 1, vann('#AE1C28', '#fff', '#21468B'), ['Frankrike', 'Russland', 'Tsjekkia'], 'Den øverste stripa var oransje en gang.'),
    ('at', 'Østerrike', 2, vann('#C8102E', '#fff', '#C8102E'), ['Polen', 'Latvia', 'Peru'], ''),
    ('hu', 'Ungarn', 2, vann('#CE2939', '#fff', '#477050'), ['Italia', 'Bulgaria', 'Østerrike'], ''),
    ('bg', 'Bulgaria', 3, vann('#fff', '#00966E', '#D62612'), ['Ungarn', 'Italia', 'Slovenia'], ''),
    ('ee', 'Estland', 2, vann('#0072CE', '#000', '#fff'), ['Latvia', 'Litauen', 'Finland'], ''),
    ('lv', 'Latvia', 2, vann('#9E3039', '#fff', '#9E3039', b=[16, 8, 16]), ['Østerrike', 'Estland', 'Litauen'], ''),
    ('lt', 'Litauen', 2, vann('#FDB913', '#006A44', '#C1272D'), ['Latvia', 'Estland', 'Bolivia'], ''),
    ('ru', 'Russland', 2, vann('#fff', '#0039A6', '#D52B1E'), ['Nederland', 'Serbia', 'Tsjekkia'], ''),
    ('ua', 'Ukraina', 1, vann('#0057B7', '#FFD700'), ['Sverige', 'Kasakhstan', 'Polen'], 'Mange ser det som blå himmel over gule kornåkre.'),
    ('pl', 'Polen', 2, vann('#fff', '#DC143C'), ['Østerrike', 'Danmark', 'Tyrkia'], ''),
    ('co', 'Colombia', 3, vann('#FCD116', '#003893', '#CE1126', b=[20, 10, 10]), ['Spania', 'Argentina', 'Chile'], ''),
    ('th', 'Thailand', 2, vann('#A51931', '#F4F5F8', '#2D2A4A', '#F4F5F8', '#A51931', b=[6.67, 6.67, 13.32, 6.67, 6.67]), ['Vietnam', 'Kambodsja', 'Malaysia'], ''),
    ('fr', 'Frankrike', 1, lodd('#0055A4', '#fff', '#EF4135'), ['Nederland', 'Italia', 'Belgia'], 'Det kalles trikoloren.'),
    ('it', 'Italia', 1, lodd('#009246', '#fff', '#CE2B37'), ['Irland', 'Mexico', 'Frankrike'], ''),
    ('ie', 'Irland', 1, lodd('#169B62', '#fff', '#FF883E'), ['Italia', 'India', 'Skottland'], 'Grønt og oransje står for to folkegrupper, og hvitt for freden mellom dem.'),
    ('be', 'Belgia', 1, lodd('#000', '#FDDA24', '#EF3340'), ['Tyskland', 'Romania', 'Frankrike'], ''),
    ('ng', 'Nigeria', 2, lodd('#008751', '#fff', '#008751'), ['Pakistan', 'Senegal', 'Kenya'], ''),
    ('pe', 'Peru', 3, lodd('#D91023', '#fff', '#D91023'), ['Østerrike', 'Canada', 'Chile'], ''),
    ('jp', 'Japan', 1, r(0, 0, 60, 40, '#fff') + rund(30, 20, 12, '#BC002D'), ['Kina', 'Sør-Korea', 'Vietnam'], 'Den røde sirkelen er sola.'),
    ('ch', 'Sveits', 1, r(0, 0, 60, 40, '#D52B1E') + r(26, 8, 8, 24, '#fff') + r(18, 16, 24, 8, '#fff'), ['Danmark', 'Østerrike', 'England'], 'Det ekte flagget er kvadratisk. Røde Kors har byttet om på fargene.'),
    ('gr', 'Hellas', 1, vann(*['#0D5EAF', '#fff'] * 4, '#0D5EAF') + r(0, 0, 22.2, 22.2, '#0D5EAF') + r(8.9, 0, 4.4, 22.2, '#fff') + r(0, 8.9, 22.2, 4.4, '#fff'), ['Uruguay', 'Finland', 'Kypros'], ''),
    ('cz', 'Tsjekkia', 2, vann('#fff', '#D7141A') + trekant('#11457E'), ['Slovakia', 'Polen', 'Slovenia'], ''),
    ('tr', 'Tyrkia', 1, r(0, 0, 60, 40, '#E30A17') + rund(21, 20, 10, '#fff') + rund(23.5, 20, 8, '#E30A17') + stjerne(34, 20, 5, '#fff', -90), ['Tunisia', 'Marokko', 'Pakistan'], ''),
    ('vn', 'Vietnam', 1, r(0, 0, 60, 40, '#DA251D') + stjerne(30, 20.5, 12, '#FF0'), ['Kina', 'Marokko', 'Thailand'], ''),
    ('cn', 'Kina', 1, r(0, 0, 60, 40, '#EE1C25') + stjerne(10, 10, 6, '#FF0') + stjerne(20, 4, 2, '#FF0', 23) + stjerne(24, 8, 2, '#FF0', 46) + stjerne(24, 14, 2, '#FF0', 70) + stjerne(20, 18, 2, '#FF0', 21), ['Vietnam', 'Japan', 'Mongolia'], ''),
    ('jm', 'Jamaica', 2, r(0, 0, 60, 40, '#009B3A') + '<path fill="#000" d="M0 0L30 20L0 40zM60 0L30 20L60 40z"/><path stroke="#FED100" stroke-width="7" d="M0 0L60 40M60 0L0 40"/>', ['Sør-Afrika', 'Etiopia', 'Brasil'], 'Det eneste flagget til et land uten rødt, hvitt eller blått.'),
    ('gb', 'Storbritannia', 1, UK, ['Australia', 'New Zealand', 'USA'], 'Det er korsene til England, Skottland og Irland lagt oppå hverandre.'),
    ('en', 'England', 2, r(0, 0, 60, 40, '#fff') + r(26, 0, 8, 40, '#CE1124') + r(0, 16, 60, 8, '#CE1124'), ['Danmark', 'Sveits', 'Skottland'], 'Det er korset til Sankt Georg.'),
    ('sc', 'Skottland', 2, r(0, 0, 60, 40, '#005EB8') + '<path stroke="#fff" stroke-width="8" d="M0 0L60 40M60 0L0 40"/>', ['Finland', 'Island', 'Wales'], 'Det er korset til Sankt Andreas.'),
    ('cu', 'Cuba', 3, vann('#002A8F', '#fff', '#002A8F', '#fff', '#002A8F') + trekant('#CF142B', 34) + stjerne(11.5, 20, 6.5, '#fff'), ['Chile', 'Panama', 'USA'], ''),
    ('cl', 'Chile', 3, vann('#fff', '#D52B1E') + r(0, 0, 20, 20, '#0039A6') + stjerne(10, 10, 5.5, '#fff'), ['Tsjekkia', 'Cuba', 'Peru'], ''),
    ('ma', 'Marokko', 3, r(0, 0, 60, 40, '#C1272D') + '<path fill="none" stroke="#006233" stroke-width="1.9" stroke-linejoin="round" d="M30 9.500L36.170 28.500L20 16.750H40L23.830 28.500z"/>', ['Vietnam', 'Tunisia', 'Tyrkia'], ''),
]
