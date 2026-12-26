/* Låtene til TV-spillene. Egne komposisjoner, skrevet som noter i tekst; live/lyd.js spiller dem. Ingen lydfiler.
   Tonene er trinn i skalaen: 0 = grunntonen, 4 = kvinten, 7 = oktaven, a = 10, b = 11 … Et punkt er stille, en strek holder tonen. Ett tegn er ett steg, og mellomrom skiller taktene.
   T grunntone (midi), S skala, N steg i takta (16 rett, 12 gyngende), bpm bare for låter uten klokke. Uten bpm varer hver takt nøyaktig to sekunder, så hammeren (hvert sekund) følger klokka på skjermen
   akk grunntrinnet i hver takt. bass, arp og komp er regnet fra akkorden, mel fra grunntonen. tr, sk, ha, ti er tromme, skarp, hatt og stål
   i instrumentene [melodi, melodi andre gang, bass, komp, arp], o oktaver opp for melodien, e ekko (0 til 1), fra hvor mye av tiden som er gått når melodien kommer inn, v styrke (målt, se tools/musikk)
   Rommene i ForgeEscape har stem i stedet: droner, korte motiver som trekkes tilfeldig, og lyder [navn, hvert n-te steg, sjanse, styrke]. De går aldri i en fast runde. */
'use strict';
const LAATER = {
  /* Spørsmål */
  ambolten: { v: 0.94, T: 38, S: 'moll', akk: [0, 0, 5, 6], bass: '0..0..4.0..0.7.4', mel: '4..7..6..4..3.2. ..2..4..7..6..4. 5..7..9..7..6.5. ..3..6..8..7..6.', tr: 'x.......x.......', ha: '..x...x...x...x.', i: ['firkant', 'klimpre', 'sag'], fra: .3 },
  kullkjerra: { v: 0.97, T: 33, S: 'moll', akk: [0, 5, 2, 6], bass: '0.0....7..0..4.7', mel: 'b..9..7...9.a.b. c..9..7...9.a.9. d..b..9...a.b.d. a..8..6...8.a.8.', tr: 'x.......x.......', ha: '..x...x...x...x.', i: ['firkant', 'fele', 'sag'], fra: .3 },
  belgen: { v: 0.77, T: 38, S: 'dor', N: 12, akk: [0, 0, 3, 3, 0, 0, 4, 3], bass: '0..2..4..5..', mel: '7..6.47..... 7..6.49..... 7..5.37..... a..9.75..... 7..6.47..... 9..b.97..... 8..6.48..... 7.5.3.0.....', komp: '..x..x..x..x', tr: 'x.....x.....', sk: '...x.....x..', ha: 'x.xx.xx.xx.x', i: ['orgel', 'messing', 'rund', 'orgel'], fra: 0 },
  rallaren: { v: 0.78, T: 33, S: 'mix', akk: [0, 6, 0, 4, 3, 0, 6, 0], bass: '0...4...0...4...', mel: '7.9.b.9.7.9.b.d. 6.8.a.8.6.8.a.8. 7.9.b.9.7.9.b.e. b.8.b.d.b.a.9.8. a.c.e.c.a.9.a.c. b.9.7.9.b.d.b.9. a.8.6.8.a.8.6.8. 7...b...7.......', tr: 'x.......x.......', sk: '....x.......x..x', i: ['fele', 'klimpre', 'rund'], fra: 0 },
  nagler: { v: 0.62, T: 40, S: 'dor', akk: [0, 0, 3, 6], bass: '0..00..7..0.6.7.', mel: '..7.7..4..6.7... ..7.7..9..7.6.4. ..7.7..5..3.5... ..8.8..6..8.a...', komp: '....x..x....x...', tr: 'x..x......x..x..', sk: '....x.......x...', ha: 'x.x.x.x.x.x.x.xx', i: ['klimpre', 'messing', 'fm', 'klimpre'], fra: .15 },
  gnisten: { v: 0.71, T: 36, S: 'harm', akk: [0, 5, 3, 4], bass: '0.0.0.0.0.0.0.0.', arp: '0.2.4.7.9.7.4.2.', mel: '7-----9---8-7--- 9-----7---5----- 7-----a---9-8--- 6-----8---b-----', tr: 'x...x...x...x...', ha: '..x...x...x...x.', i: ['messing', 'fløyte', 'sag', 'pad', 'firkant'], e: .3, fra: .25 },
  tanga: { v: 0.59, T: 31, S: 'harm', akk: [0, 3, 4, 0, 5, 3, 4, 4], bass: '0.....4.0...7.4.', mel: '..b.9.7...9.b... ..c.a.7...a.c... ..b.8.6...8.b... ..9.7.4...7.9... ..c.9.c...e.c... ..a.7.a...c.a... ..b.d.b...8.6... ..8.b.d...f.....', komp: 'x..x..x.x..x..x.', tr: 'x..x..x.x..x..x.', ti: '..x.x...x..x....', i: ['fele', 'marimba', 'rund', 'klimpre'], fra: .1 },
  kullstov: { v: 0.69, T: 41, S: 'moll', akk: [0, 5, 3, 6], bass: '0.........7.4...', mel: '4---..2.4---..7. 9---..7.5---..4. 7---..5.3---..5. 6---..8.a---....', komp: 'x---------------', tr: 'x.........x.....', sk: '........x......x', ha: 'x.x.x.xxx.x.x.x.', i: ['fløyte', 'bjelle', 'fm', 'pad'], e: .3, fra: .1 },
  slaggvalsen: { v: 0.76, T: 35, S: 'moll', N: 12, akk: [0, 5, 2, 6, 0, 3, 4, 0], bass: '0..4..0..4..', arp: '..2.42..2.42', mel: '7----9b----- c----b9----- b----9d----- a----8d----- b----97----- a----75----- 8----6b----- 7-----------', tr: 'x.....x.....', ha: '...x.....x..', i: ['trekkspill', 'fele', 'rund', '', 'klimpre'], fra: 0 },
  stempelet: { v: 0.73, T: 38, S: 'fry', akk: [0, 1, 0, 6], bass: '0.00.00.0.00.07.', mel: '7..7..8.7..4.... 8..8..a.8..5.... 7..7..9.7..4.... 6..6..8.a..8....', tr: 'x...x...x...x...', sk: '....x.......x...', ti: '..xx..xx..xx..xx', i: ['messing', 'firkant', 'sag'], fra: .25 },
  messingen: { v: 0.79, T: 34, S: 'dur', akk: [0, 4, 5, 3, 0, 4, 3, 0], bass: '0...4...7...4...', mel: '9.9.b...9.7..... 8.8.b...8.6..... 9.9.c...9.7..... a.a.c...a.7..... 9.9.b...d.b..... d.b.8...b.8..... c.a.7...a.c..... b.9.7...........', komp: '..x...x...x...x.', tr: 'x.......x.......', sk: '....x.......x...', i: ['messing', 'orgel', 'rund', 'orgel'], fra: .1 },

  /* Hodebry: ForgeIQ */
  tannhjul: { v: 0.78, T: 40, S: 'moll', akk: [0, 5, 3, 4], bass: '0.......4.......', arp: '7.2.4.0.7.2.4.0.', mel: '..b...9...b----- ..c...9...7----- ..a...c...e----- ..b...a...8-----', ti: 'x...x...x...x...', i: ['bjelle', 'fløyte', 'rund', '', 'marimba'], e: .35, fra: .2 },
  logikk: { v: 0.8, T: 36, S: 'dor', akk: [0, 0, 3, 3, 6, 6, 4, 4], bass: '0...2...4...2...', mel: '7..4..2.4....... 7..9..b.9....... a..7..5.7....... a..c..a.7....... 8..6..3.6....... 8..a..d.a....... b..8..6.8....... b.a.8.6.4.......', komp: '......x.......x.', ha: '....x.......x...', i: ['klimpre', 'marimba', 'rund', 'klimpre'], e: .2, fra: 0 },
  labyrint: { v: 0.75, T: 41, S: 'lyd', akk: [0, 1, 0, 1, 5, 4, 1, 0], bass: '0.....0...4.....', arp: '0.4.2.0.4.2.0.4.', mel: 'b---....9---.... a---....8---.... b---....d---.... c---....a---.... 9---....c---.... b---....8---.... a---....c---.... b-------........', ti: 'x..x..x..x..x...', i: ['fløyte', 'bjelle', 'rund', '', 'marimba'], e: .3, fra: .15 },
  vekta: { v: 0.84, T: 38, S: 'harm', N: 12, akk: [0, 3, 4, 0], bass: '0.....4.....', arp: '0.2.4.7.4.2.', mel: '7...9...b... a...7...5... 6...8...b... 9...7...4...', ha: '...x.....x..', ti: 'x.....x.....', i: ['bjelle', 'klimpre', 'rund', '', 'klimpre'], e: .3, fra: .2 },
  sikringen: { v: 0.69, T: 43, S: 'moll', akk: [0, 2, 5, 4], bass: '0..0..0.....0.4.', arp: '7...4...2...4...', mel: '....7.9.7....... ....9.b.9....... ....9.7.5....... ....8.6.4.......', tr: 'x.......x.......', ha: '..x..x..x..x..x.', i: ['firkant', 'bjelle', 'fm', '', 'orgel'], e: .3, fra: .1 },

  /* Støt og smelte: ForgeRumble */
  stotet: { v: 0.71, T: 40, S: 'fry', akk: [0, 0, 1, 0], bass: '0.0.0..0.0.0.7.4', mel: '7...7.8.7.4..... 7...7.8.9.8..... 8...8.9.8.5..... 7...4...2...0...', tr: 'x.x...x.x.x...x.', sk: '....x.......x...', ha: 'x.x.x.x.x.x.x.x.', i: ['messing', 'sag', 'sag'], fra: .3 },
  smelta: { v: 0.71, T: 36, S: 'moll', akk: [0, 5, 6, 0], bass: '000.000.000.7.4.', arp: '0.4.7.4.0.4.7.4.', mel: 'b-------9---7--- c-------9---7--- a-------8---6--- 7-------4-------', tr: 'x...x...x...x...', sk: '....x.......x..x', i: ['messing', 'fele', 'sag', '', 'firkant'], fra: .3 },
  jernneven: { v: 0.65, T: 38, S: 'dor', N: 12, akk: [0, 0, 6, 3], bass: '0.00.00.04.7', mel: '7..7.97..4.. 7..7.9b..9.. 8..8.a8..6.. a..a.75..3..', tr: 'x..x..x..x..', sk: '...x.....x.x', ha: 'x.xx.xx.xx.x', i: ['messing', 'orgel', 'fm'], fra: .2 },
  dansegulvet: { v: 0.76, T: 33, S: 'moll', akk: [0, 6, 5, 6], bass: '..0...0...0..00.', mel: 'b.b..b..9...7... a.a..a..8...6... 9.9..9..7...5... 8.8..a..8...6...', komp: '..x...x...x...x.', tr: 'x...x...x...x...', sk: '....x.......x...', i: ['firkant', 'messing', 'sag', 'orgel'], fra: .15 },

  /* Siste spørsmål */
  finalen: { v: 0.72, T: 38, S: 'moll', akk: [0, 5, 6, 4], bass: '0.00..0.0.00..74', mel: '4..7..6..4..3.2. 5..7..9..7..5.7. 6..8..a..8..6.8. b..8..6..8..b...', tr: 'x...x...x...x...', ha: '..x...x...x...x.', i: ['firkant', 'messing', 'sag'], fra: .1 },
  hvitglod: { v: 0.71, T: 36, S: 'harm', akk: [0, 3, 4, 0, 5, 3, 4, 4], bass: '0.0.4.0.0.0.4.7.', arp: '0247024702470247', mel: '7---9---b------- a---c---e------- d---b---8------- 9---7---4------- c---9---7------- a---7---5------- 6---8---b------- d-------f-------', tr: 'x...x...x...x...', sk: '....x.......x...', i: ['fele', 'messing', 'sag', '', 'klimpre'], fra: .1 },
  sisteslag: { v: 0.76, T: 40, S: 'moll', N: 12, akk: [0, 6, 5, 4], bass: '0.00.00.00.0', mel: '7..9..b..9.7 6..8..a..8.6 5..7..9..7.5 4..6..8..b..', tr: 'x..x..x..x..', sk: '...x.....x..', ha: 'x.xx.xx.xx.x', i: ['messing', 'fele', 'sag'], fra: .1 },

  /* Rett før spørsmålet */
  vente1: { v: 1.27, T: 38, S: 'moll', bpm: 88, akk: [0, 5], bass: '0.......0.......', arp: '0.2.4.7.9.7.4.2.', sk: '................', i: ['', '', 'rund', '', 'klimpre'], e: .3 },
  vente2: { v: 0.77, T: 41, S: 'dur', bpm: 100, akk: [3, 4], bass: '0...0...0...0...', arp: '0.4.2.4.7.4.2.4.', ha: '..x...x...x...x.', i: ['', '', 'rund', '', 'marimba'], e: .2 },
  vente3: { v: 0.81, T: 33, S: 'dor', bpm: 92, akk: [0, 3], bass: '0.....4.0.......', arp: '7...4.2.7...4.2.', ti: '....x.......x...', i: ['', '', 'rund', '', 'bjelle'], e: .3 },

  /* Lobbyen */
  verkstedet: { v: 0.85, T: 38, S: 'moll', bpm: 88, akk: [0, 2, 5, 6], bass: '0.......0.......', mel: '4.....6.....3... ..2.......6...4. 5.....9.....6.5. ..3.......7.....', ti: '....x.......x...', lyd: ['belg'], i: ['klimpre', 'bjelle', 'rund'], e: .2 },
  kveldstid: { v: 0.57, T: 36, S: 'dur', bpm: 76, akk: [0, 5, 3, 4, 0, 2, 3, 4], bass: '0.....4.0.......', komp: 'x---------------', mel: '..9.b---9.7..... ..9.7---5.7..... ..7.a---c.a..... ..b.8---6.8..... ..b.9---7.9..... ..b.d---b.9..... ..c.a---9.7..... ..8.6---8.......', tr: 'x.......x.......', sk: '....x.......x...', ha: 'x.x.x.x.x.x.x.x.', i: ['bjelle', 'fløyte', 'rund', 'pad'], e: .3 },
  kaffepause: { v: 0.65, T: 33, S: 'dor', bpm: 112, akk: [0, 3, 0, 3, 6, 2, 4, 0], bass: '0.....4.4.....7.', komp: 'x..x..x...x..x..', mel: '7..9..b...9..... a..7..5......... 7..9..b...d..... c..a..c......... a..8..6...8..... b..9..b......... 8..b..8...6..... 7...............', ha: 'x.x.x.x.x.x.x.x.', ti: 'x..x..x...x..x..', i: ['fløyte', 'marimba', 'rund', 'klimpre'], e: .15 },
  regn: { v: 0.65, T: 40, S: 'moll', bpm: 72, akk: [0, 5, 2, 6], bass: '0.........4.0...', arp: '0.2.4.2.7.4.2.4.', mel: 'b-----9---7----- c-----9---7----- d-----b---9----- a-----8---6-----', tr: 'x.........x.....', sk: '....x.......x...', i: ['fløyte', 'bjelle', 'rund', '', 'klimpre'], e: .35 },
  veienhjem: { v: 1.09, T: 38, S: 'dur', N: 12, bpm: 96, akk: [0, 3, 0, 4, 5, 3, 4, 0], bass: '0.....4.....', arp: '..2.4...2.4.', mel: '7..9..b..9.7 a..c..a..7.. b..9..7..9.. 8..b..8..6.. 9..c..b..9.. a..c..e..c.. d..b..8..6.. 7...........', i: ['trekkspill', 'fele', 'rund', '', 'klimpre'], e: .15 },
  messehallen: { v: 0.53, T: 43, S: 'mix', bpm: 104, akk: [0, 6, 3, 0], bass: '0..0..4.0..0.4..', komp: '....x.......x...', mel: '7.9.b...9.7.4... 6.8.a...8.6.8... 7.a.c...a.7.5... 7...9...7.......', tr: 'x.....x.x.......', sk: '....x.......x...', ha: '..x...x...x...x.', i: ['marimba', 'messing', 'rund', 'orgel'], e: .1 },

  /* Etter siste runde */
  mesterstykket: { v: 0.6, T: 38, S: 'dur', bpm: 116, akk: [0, 3, 4, 0, 5, 3, 4, 0], bass: '0...4...0...4...', komp: '..x...x...x...x.', mel: '7.7.9...b...9... a.a.c...a...7... 8.8.b...d...b... 9...b...7....... c.c.b...9...7... a.a.c...e...c... d...b...8...6... 7...9...7.......', tr: 'x.......x.......', sk: '....x.......x...', ti: 'x...............', i: ['messing', 'fele', 'rund', 'klimpre'], e: .1 },
  skaal: { v: 0.66, T: 43, S: 'mix', N: 12, bpm: 120, akk: [0, 0, 6, 3, 0, 4, 3, 0], bass: '0..4..0..4..', komp: '..x..x..x..x', mel: '7..7.9b..9.7 b..b.dc..b.. a..a.86..8.. a..c.ac..... b..b.97..9.. b..d.b8..... a..a.75..3.. 7...........', tr: 'x.....x.....', sk: '...x.....x..', i: ['trekkspill', 'fele', 'rund', 'klimpre'], e: .1 },

  /* For barn */
  lillehammer: { v: 0.51, T: 36, S: 'dur', bpm: 108, akk: [0, 3, 4, 0], bass: '0...4...0...4...', mel: '7.7.b.b.9...7... a.a.c.c.a...7... 8.8.b.b.d...b... 9.b.9.8.7.......', komp: '..x...x...x...x.', ti: 'x.......x.......', i: ['marimba', 'bjelle', 'rund', 'klimpre'] },
  trampoline: { v: 0.52, T: 41, S: 'dur', N: 12, bpm: 126, akk: [0, 5, 3, 4, 0, 5, 4, 0], bass: '0.....4.....', komp: '...x.....x..', mel: '7..b..9..b.. c..9..7..9.. a..c..e..c.. b..8..6..8.. 9..7..b..7.. 9.9c..b..9.. 8..b..d..b.. 7..b..7.....', tr: 'x.....x.....', ha: '..x..x..x..x', i: ['bjelle', 'fløyte', 'rund', 'marimba'] },
  togtur: { v: 0.54, T: 43, S: 'dur', bpm: 100, akk: [0, 0, 3, 0, 4, 3, 4, 0], bass: '0.0.4.4.0.0.4.4.', mel: '7...9...b.b.9... 7...9...b....... a...c...e.e.c... b...9...7....... 8...b...d.d.b... c...a...7....... 8.9.8.6.4...6... 7...............', sk: 'x.xxx.xxx.xxx.xx', i: ['fløyte', 'marimba', 'rund'], e: .1 },

  /* ForgeEscape: lobbyen, rommene og de siste to minuttene */
  gaaten: { v: 0.4, T: 38, S: 'harm', bpm: 66, akk: [0, 5, 3, 4], bass: '0---------------', arp: '0...4...2...7...', mel: '..........b---9- c-------9------- ..........c---a- b-------8-------', i: ['fløyte', 'bjelle', 'rund', '', 'bjelle'], e: .5 },
  smia: { v: 0.59, stem: 1, T: 38, S: 'dor', drone: [0, 4], mot: ['7-----9---8-----4-------', '4---7---6-------', 'b-------9---7---4-------'], i: ['klimpre', 'fløyte'], lyder: [['belg', 32, .7, .05], ['fjern', 16, .3, .1], ['gnitring', 6, .25, .05]] },
  gruva: { v: 0.59, stem: 1, T: 36, S: 'fry', drone: [0, 1], mot: ['7-------8---7---', '4---5---4-------1-------', '9---8---7-------'], i: ['bjelle', 'orgel'], lyder: [['drypp', 5, .28, .16], ['drypp', 7, .2, .1], ['rumling', 64, .7, .22], ['hakke', 24, .25, .07]] },
  tarnet: { v: 0.6, stem: 1, T: 40, S: 'lyd', drone: [0, 4], mot: ['e-b-9-b-8-------', '7---b---a---e-------', '9-d-b-a-8---', 'g---e---b-------'], i: ['bjelle', 'bjelle'], o: 1, lyder: [['vind', 40, .8, .1], ['gong', 96, .6, .09]] },
  kjeller: { v: 0.69, stem: 1, T: 31, S: 'harm', drone: [0, 2], mot: ['7.8.9...6.7.....', 'b..9..7...6.....', '4.6.7.9.8.......'], i: ['klimpre', 'fele'], o: 1, lyder: [['boble', 3, .3, .13], ['boble', 8, .35, .1], ['damp', 48, .5, .05]] },
  skuta: { v: 0.56, stem: 1, T: 33, S: 'dor', N: 12, drone: [0, 4], mot: ['7-----9--b-----9--', '4--7-----6--4-----', 'b--a--9--7--------'], i: ['trekkspill', 'fløyte'], lyder: [['bolge', 24, 1, .13], ['knirk', 18, .45, .1], ['klokke', 72, .5, .06]] },
  hvelvet: { v: 0.68, stem: 1, T: 35, S: 'harm', drone: [0], puls: '0.....0...0.....', mot: ['7.8.7...6.......', '4...7.8.9.8.....', 'b.a.9.8.7.......'], i: ['klimpre', 'messing'], lyder: [['laas', 4, .55, .05], ['laas', 6, .2, .07], ['rumling', 96, .4, .15]] },
  ubaten: { v: 0.49, stem: 1, T: 29, S: 'fry', drone: [0, 4], mot: ['7-------8-------', 'b-----a---9-------', '8---7---4-------'], i: ['fløyte', 'orgel'], o: 1, lyder: [['sonar', 40, 1, .14], ['knirk', 40, .4, .13], ['boble', 9, .2, .09], ['rumling', 64, .6, .2]] },
  nattoget: { v: 0.51, stem: 1, T: 33, S: 'moll', drone: [0, 2], mot: ['b-----9-7-------', '4---6---7-----4-', '9---8---6-------7-------'], i: ['messing', 'fløyte'], tog: 1, lyder: [['ploystre', 128, .6, .07]] },
  museet: { v: 0.65, stem: 1, T: 38, S: 'hel', drone: [0, 2], mot: ['7-8-9-a-b-------', 'c-a-8-7---------', '9---c---a-------'], i: ['klimpre', 'bjelle'], o: 1, lyder: [['steg', 8, .4, .12], ['laas', 32, .3, .05], ['vind', 64, .5, .05]] },
  romstasjon: { v: 0.48, stem: 1, T: 34, S: 'lyd', drone: [0, 4, 8], mot: ['7-------b-------d-------', 'e-----b---a-----', 'b-------8-------'], i: ['fløyte', 'orgel'], o: 1, lyder: [['pip', 22, .5, .05], ['vind', 56, .7, .06], ['pip', 9, .1, .04]] },
  pyramiden: { v: 0.6, stem: 1, T: 38, S: 'fryd', drone: [0, 4], mot: ['7---8-9-8-7-----', '9-a-9-8-7---6-7-------', 'b-----a-9-8-7---', '4---7---8-7-----'], i: ['fløyte', 'fele'], puls: '0.......0..0....', lyder: [['sand', 32, .8, .07], ['tam', 12, .25, .15]] },
  urmaker: { v: 0.63, stem: 1, T: 41, S: 'harm', drone: [0], mot: ['7.9.b.9.8.6.8...', 'b.c.b.9.7.......', '9.8.7.6.4...7...', 'e.b.9.b.7.......'], i: ['bjelle', 'marimba'], o: 1, lyder: [['tikktakk', 4, 1, .07], ['urverk', 7, .3, .04], ['klokke', 128, .7, .08]] },
  hotellet: { v: 0.59, stem: 1, T: 36, S: 'dim', N: 12, drone: [0, 4], mot: ['7-----8--7-----4--', 'b--a--9--8-----7--', '9--------6--------'], i: ['spøk', 'bjelle'], o: 1, lyder: [['knirk', 30, .5, .1], ['vind', 36, .7, .09], ['steg', 6, .2, .1], ['klokke', 96, .5, .07]] },
  rommet: { v: 0.59, stem: 1, T: 38, S: 'harm', drone: [0, 4], mot: ['7-------8---7---', 'b---9---6-------7-------', '4---7---9---8---'], i: ['bjelle', 'fløyte'], lyder: [['vind', 48, .7, .08], ['drypp', 11, .2, .1], ['laas', 16, .2, .05]] },
  jakten: { v: 0.7, T: 38, S: 'harm', akk: [0, 0, 5, 4], bass: '0.0.0.0.0.0.0.0.', arp: '..7...7...8...7.', mel: '7-------8---7--- b-------9---7--- c-------9---7--- b-------8---6---', tr: 'x.x.....x.x.....', ti: '..x...x...x...x.', i: ['fele', 'spøk', 'sag', '', 'klimpre'], e: .3, fra: .1 },
  nedtellingen: { v: 0.73, T: 36, S: 'fry', akk: [0, 1, 0, 6], bass: '0..0..0.0..0..0.', arp: '0.4.7.4.0.4.7.4.', mel: '7---....8-7-.... 8---....a-8-.... 9---....8-7-.... 6---....8-a-....', tr: 'x.x.....x.x.....', i: ['messing', 'fløyte', 'sag', '', 'marimba'], e: .3, fra: .1 },
};
/* Hvilke låter hvert spill trekker fra. Det som ikke står under spillet, hentes fra «felles» */
const SPILLELISTE = {
  felles: { lobby: ['verkstedet', 'kveldstid', 'kaffepause', 'regn', 'veienhjem', 'messehallen'], intro: ['vente1', 'vente2', 'vente3'], spill: ['ambolten', 'kullkjerra', 'belgen', 'rallaren', 'nagler', 'gnisten', 'tanga', 'kullstov', 'slaggvalsen', 'stempelet', 'messingen'], finale: ['finalen', 'hvitglod', 'sisteslag'], slutt: ['mesterstykket', 'skaal'] },
  iq: { spill: ['tannhjul', 'logikk', 'labyrint', 'vekta', 'sikringen', 'kullstov', 'gnisten'] },
  rumble: { spill: ['stotet', 'smelta', 'jernneven', 'dansegulvet', 'stempelet', 'nagler'] },
  junior: { lobby: ['lillehammer', 'trampoline', 'togtur', 'veienhjem'], intro: ['vente2'] },
  escape: { lobby: ['gaaten'], rom: ['rommet'], spill: ['jakten', 'nedtellingen'] },
};
if (typeof module === 'object') module.exports = { LAATER, SPILLELISTE };
