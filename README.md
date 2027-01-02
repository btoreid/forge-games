# Forge Games

Forge Games: Forgeduko (finn de skjulte amboltene) og Forge Blast (blokkpuslespill).

Spill: https://games.forgeas.no/ (installerbar web-app, virker offline).

Forge AS, org.nr. 837 386 292, står bak spillene, eier rettighetene til det som er laget her, og er kontakten utad: post@forgeas.no. Bruk aldri en privatperson som ansvarlig, utgiver eller kontakt (Bjørn 01.01.2027). Bilder og kode fra andre har egne lisenser, som står der de er brukt.

## Oppdatere spillet

Spillene utvikles som én HTML-fil (spill/games/index.html i prosjektet).

```
python3 tools/pwa.py sti/til/index.html
git commit -am "Oppdater spillet" && git push
```

Er `index.html` endret direkte her i repoet, holder det med `python3 tools/pwa.py --sw`. Forge0-100 (0 til 100) ble lagt til slik 25.12.2026, så neste spill/games/index.html må bygge på `index.html` herfra (merket `Forge0-100`), ellers forsvinner spillet.

Skriptet bytter Google Fonts mot fontene i `fonts/`, legger til manifest og service worker, og setter ny cache-versjon i `sw.js` så installerte telefoner henter oppdateringen.

Tallet under hvert spill på forsiden er versjonen der spillet sist ble endret. `pwa.py` setter det selv (`tools/spillversjon.py`), så «Versjon» øverst på forsiden (`#verBtn` i `index.html`) må økes før `pwa.py` kjøres. Et nytt spill må legges inn i `SPILL`.

**Hver versjon trenger en linje øverst i `tools/nytt.txt`**: `1.177|Det spilleren merker, i én kort setning.` `pwa.py` stopper hvis den mangler. Den lager `live/nytt.js` (`UTGAVE` og `NYTT`), som viser versjonen under spillnavnet på alle sidene i `live/`, og «Nytt»-lista når noen trykker på den. Tallet er versjonen siden kjører, ikke den nyeste som ligger ute. En ny side i `live/` laster `nytt.js` rett etter `felles.js` og har navnet sitt i `header` som `h1` eller `b`. Test: `versjon`.

Ved konflikt når `main` flettes inn: behold begge linjene i `tools/nytt.txt`, øk til neste ledige versjon, og kjør `python3 tools/pwa.py --sw`. Den lager `live/nytt.js`, `sw.js` og `spillversjon.json` på nytt.

## Nytt enspillerspill: det som er felles

- **Flisa** på forsiden: `data-go="id"`, `data-kat="hjerne|kort|action"` (en eller flere), `data-barn` for barnespill. Uten dette havner spillet bare under Alle. Spilleren kan skru av kategorier på forsiden (`forgegames.skjulkat`). Et spill vises så lenge minst én av kategoriene er på.
- **Lyd:** `forgeSound.play('legg')`. Lydene ligger i `forgeSound.kinds`. Bryteren kommer av seg selv på innstillingskort (`id` slutter på `SetOv`) med vibrasjonsbryter.
- **Slik spiller du:** `forgeHelp.add('id',['lagringsnøkkel'],'Innledning.',['Punkt'])` før spillet lagrer noe, og `data-hjelp="id"` på innstillingskortet. Klokka skal stå når `forgeHelp.isOpen()`.
- **Lagring:** nøkler som begynner med `forge` (uten punktum rett etter) blir med på Google-kontoen. Lagre aldri HTML.
- **Sluttkort:** `class="ov"`, knappen `<button type="button" data-home aria-label="Meny"></button>` først i raden (bare et hus, aldri tekst), og `forgeRandom('id', nivå)` for neste nivå.

Tester: `hjem`, `enspiller`, `dag` og `forside`.

## Menyer

Valg står som rader: navn til venstre, valg til høyre, tynn strek under. `live/meny.js` (`MENY.seg`, `bryter`, `lenke`, `kategorier`, `lyd`) og `live/meny.css` brukes av alle sidene i `live/`. Forge0-100 på én mobil har samme utseende i `index.html` (`#nh .mrad`), fordi den må virke uten nett. Gult betyr «på» eller «start». Lange lister (kategorier) er slått sammen til én rad. Historikk, hjelp, tilbakemeldinger og avslutning er ikke valg, og skal aldri ha samme form som valgene.

**Handlinger** (avslutt, bytt spill, hopp over, gi styringen, ny runde) er store knapper med ikon, og synes uten å rulle. Mobil: `MENY.handlinger` øverst i menyen og `MENY.bunn` nederst, med Avslutt ved siden av den gule. TV: `MENY.pause` midt på skjermen og `MENY.handlinger` øverst i `#inn`. Enspillerspill: skriv knappene i en vanlig `<div class="row">` på innstillingskortet, så flytter `index.html` dem øverst, gir dem ikon og legger til «Avslutt spillet». De som ikke styrer, har «Forlat» øverst til høyre under spillet. **Regler** som bare skal leses, er en liste (`MENY.regler`), aldri bokser. Alt vises på `live/deler.html`. Tester: `handling` og `deler`.

**Ferdig** lukker innstillingene og er ikke et menyvalg. Knappen er gul, i full bredde, i en egen bunnlinje som blir stående mens resten ruller, og ingen andre knapper står i den linja. TV: `${MENY.ferdig}` sist i `#inn`. Mobil: `<div class="nede ferdig">`. Enspillerspill: `<div class="row ferdig">` sist i `.card`. Test: `ferdig`.

`live/logg.js` er «Tidligere spill», likt i Forge0-100, ForgeQuiz, ForgeJunior, ForgeIQ, ForgeRumble og ForgeEscape. Bare de som er logget inn med Google, kommer i loggen: mobilen kaller `meldInn` når den blir med, og TV-en setter `p.g` med `innlogga`. Gjester blir bare telt. Et nytt TV-spill lager `LG = Logg('forge.<spill>.logg', …)` og `LV = LoggTv(LG)`, kaller `LV.for(…)` når resultatet vises, og sender `lg` og kommandoen `logg`, så mobilen som styrer, åpner loggen på TV-en. TV-loggen har navn på flere, så nøklene begynner med `forge.` og blir aldri med på Google-kontoen. Loggen for den som spiller alene (`forgequiz.logg`, `forgerumble.logg`), følger kontoen. Forge0-100 på én mobil har sin egen eldre logg (`forge100.log` i `index.html`): der velger den innloggede navnet sitt én gang (`forge100.meg`), og spill fra før 26.12.2026 beholder navnene. Test: `logg` og `quiz-logg`.

**Angre et svar:** mobilen sender `a: null` og kommandoen `angre` med spørsmålets nøkkel, og TV-en tar svaret bort og venter på et nytt. Knappen vises bare når TV-en sender `an`, og mens klokka går. Når alle har svart, venter TV-en to sekunder før den viser svaret, så den siste også rekker å angre. **La en annen styre** (`MENY.styr`, kommandoen `gi`) står i lobbyen, i menyen, på sluttskjermen og i innstillingene på TV-en. Test: `angre`.

## Gi feedback

`live/feedback.js` er knappen, skjemaet og sendingen i alle spillene (Bjørn 1.1.2027). Knappen er en stille lenke, aldri en handlingsknapp, og merker feedbacken med spillet.

- **Enspillerspill i `index.html`:** kommer av seg selv nederst på innstillingskortet når det har `data-hjelp` (eller står i `KORT` eller `SPILL`). Forsiden har den generelle.
- **Mobilsidene til TV-spillene:** fila setter knappen inn selv i `#m`, ved siden av «Forlat spillet» (`data-x="ut"` eller `"hjem"` rett under `.nede`) og nederst i menyen, over bunnlinja fra `MENY.bunn`. Endres de, må `legg` i fila følge med. Starter et spørsmål mens noen skriver, lukkes skjemaet og teksten blir tatt vare på.
- **Andre sider i `live/`:** last `feedback.js` etter `nytt.js`, og sett inn `${Feedback.lenke}`.

Den lagres i `feedback/<id>` og kan bare leses av eieren, på `/#feedback` eller fra kontokortet. «Håndtert» setter `h` (tidspunktet) og flytter meldingen til en egen liste uten å slette den. `tools/live/varsel.gs` sender e-post og sletter det som er eldre enn ett år. Det som ikke går å sende, ligger i `forge.fb.ko` på enheten og prøves igjen neste gang. Knappen vises ikke i den installerte appen, som ikke har nett. Tester: `feedback` og `feedback-tv`. Kjør `feedback-tv` når mobilsidene eller `live/meny.js` endres.

## Ett riktig svar

Gjelder alle spillene med spørsmål: Forge0-100, Forge0-1000, ForgeQuiz, ForgeJunior og ForgeIQ (Bjørns regel 01.01.2027: «vi må ikke ha spørsmål som er tvetydig, der det kan være mange riktige svar»).

- Spørsmålet skal ha ett riktig svar. Finnes det flere typer, størrelser eller merker, skal spørsmålet si hvilken (smørpakke, brusboks, seng). «Vanlig» er ikke nok når butikken har flere.
- Varierer svaret mye i virkeligheten, som vekt, levealder, puls eller fart hos dyr, skal spørsmålet bort. «Omtrent» er bare for tall som kildene er enige om.
- Kan svaret endre seg, skal årstallet stå i spørsmålet.
- I quizene skal ingen av de gale svarene kunne forsvares. Skal noe «skille seg ut», må bare ett av valgene gjøre det, uansett hva man ser etter.
- Slå opp svaret før det legges ut.

## Spørsmålene i Forge0-100

Spørsmålene ligger i `tools/forge100/*.txt`. `python3 tools/forge100/bygg.py` kontrollerer dem (heltall 0–100, ingen like) og skriver dem inn i `index.html`. Kjør `python3 tools/pwa.py --sw` etterpå.

Skal bare ordlyden på et spørsmål endres, legges linja `gammel tekst|ny tekst` i `omskrevet.txt`. Kildefilene beholder den gamle teksten. Den er nøkkelen i lista over brukte spørsmål (`OMSKREVET` i `live/bank.js`, brukt av `live/brukt.js`), så et spørsmål som er brukt, ikke kommer på nytt med nye ord. Spillerne ser bare selve spørsmålet, uten bilde: skriv inn det de trenger for å forstå hva som telles.

Kategorien Verden ble 26.12.2026 delt i Geografi og Allmennkunnskap (Bjørns ønske). Allmennkunnskap er samfunn, organisasjoner, tro, skikker og uttrykk. Kategoriene i menyene kommer fra spørsmålene og trenger ingen egen liste.

Årstall regnes i ring, så 97 mot 1 er 4 feil. Innstillingen «Årstall teller hele veien» (`hel`, av fra start) gir 96. Den finnes på TV-en, mobilen og på én telefon.

Vanskelighet (1 lett, 2 middels, 3 vanskelig) settes av reglene i `bygg.py`, og `niva.txt` overstyrer enkeltspørsmål. Trekningen i `index.html` (`draw1`) gir hvert spørsmål en vekt = nivå × tommel opp/ned × variasjon.

### Personene: kjent for og bilde

På spørsmål om hvor gammel noen ble eller var, og når noen ble født eller døde, står det sammen med svaret hva personen er kjent for (Bjørns ønske 01.01.2027). Tekstene ligger i `kjentfor.txt`, og byggingen stopper hvis en person i kategorien Kjente personer mangler. TV-en kan også vise et bilde av personen sammen med spørsmålet: legg bildet i `live/personer/<fil>.webp` og linja `navn|fil|fotograf|lisens|adresse` i `personbilder.txt`. Bare bilder som kan brukes i noe som selges, og fotografen vises sammen med svaret. Uten bilde vises spørsmålet som før. Bildene finnes slik: `KONTAKT=<adresse> python3 tools/forge100/finnpersoner.py <mappe>` slår opp personene i Wikidata og henter bilde, lisens og fotograf fra Wikimedia Commons, `lagpersoner.py <mappe>` lager de ferdige bildene og `personbilder.txt`, og så kjøres `bygg.py`. Wikimedia stopper den som henter mange bilder. Da hentes bildet rett fra arkivet: sett `kilde` (sida hos Flickr, Library of Congress eller Nationaal Archief) i `personvalg.json` og kjør `finnkilder.py <mappe>` før `lagpersoner.py`. Den leser lisensen hos kilden og avviser NC og ND, for den kan være strengere der enn på Wikimedia. Et bilde som er lastet ned for hånd, legges i mappa med navnet som står under `fil` i `funn.json`. Det som er bestemt for hånd (riktig person, annet bilde, utsnitt, fotograf), står i `personvalg.json`. Se over hvert bilde: riktig person, ingen årstall eller tekst i bildet, og en lisens som tillater salg. Alle kildene står i `live/personbilder.html`. Er det tvil om rettighetene, får personen ikke bilde (Bjørn 01.01.2027): bruk bilder der fotografen selv eller et arkiv har gitt fri lisens, offisielle bilder fra amerikanske myndigheter, eller bilder der vernetiden er over. Merkene «no notice», «not renewed» og lignende er ikke nok. Test: `personbilder`.

### Begrunnelsen bak «i»-knappen

Hvert spørsmål har en kort begrunnelse, og mange har en figur. `tools/forge100/forklar.py` lager dem når `bygg.py` kjøres: utregning, naboland, landkoder, breddegrader, atomnumre, alder og prosenter regnes ut. Resten står i `forklaring.txt` (`spørsmål|begrunnelse`), og byggingen stopper hvis et spørsmål mangler begrunnelse eller en begrunnelse ikke har noe spørsmål. Nye byer og steder på kartene legges i `steder.txt`. Kartgrensene (`kart.json`) er laget av `kart.js` fra Natural Earth, som er fritt å bruke.

## Forge0-100 på TV

`live/tv.html` er skjermen (TV, Chromecast eller PC) og styrer spillet. `live/index.html` er mobilen (navn, tall, plassering). `live/felles.js` er nettdelen: Firebase Realtime Database over REST og EventSource, uten SDK. `live/bank.js` lages av `bygg.py`. Sidene ligger utenfor service workeren og trenger nett.

Oppsett: eget Firebase-prosjekt med anonym innlogging og Realtime Database, reglene fra `tools/live/regler.json`, og `apiKey` og `databaseURL` i `live/config.js`. Uten dem sier sidene at spillet ikke er satt opp, og knappen i Forge0-100 er skjult. `castAppId` slår på Cast-knappen; mottakeradressen er `live/tv.html`.

Svarene ligger i `rooms/<kode>/p/<uid>` og kan bare leses av TV-en og den som svarte. TV-en skriver alt andre ser i `rooms/<kode>/s`, og fasiten først når runden er over.

Lokal test: `node tools/live/emulator.js <mappe med firebase-database-emulator-*.jar>`, og åpne `http://localhost:8123/live/tv.html`.

**Skanne TV-koden:** `live/skann.js` åpner kameraet, fra kodesiden og fra forsiden. Leseren i nettleseren brukes der den finnes, og ZXing (`live/qrleser.js` og `.wasm`, hentes når kameraet åpnes) leser ved siden av den. Zoomen slår seg på etter 2,5 sekunder der mobilen har den. QR-koden på TV-en skal ha feilretting `L` og hvit marg (`margin: 5`): færre og større ruter leses på lengre avstand. Gjør den ikke mindre enn 19rem. Test: `skann`.

## Forge0-1000 på TV

Eget spill i menyen, samme motor som Forge0-100 (`s.spill = 'tusen'`). `live/tusen-tv.html` og `live/tusen.html` lages av `live/tv.html` og `live/index.html` med `window.TUSEN`: endre aldri de ferdige filene, men kjør `python3 tools/forge100/bygg.py` når TV- eller mobilsiden til Forge0-100 er endret. `TI` og `MAKSTALL` i `live/felles.js` skalerer skiven, poengene, bonusen og tempoet. Mobilen sender svaret delt på ti, så regelen i databasen (0 til 100) er den samme. Spørsmålene ligger i `tools/forge1000/sporsmal.txt`, og `lag.txt` gir areal, landkoder og avstander som regnes ut. Ingen spørsmål skal trenge «delt på ti» eller lignende for å passe. Test: `tusen`.

**Årstall med fire siffer** (`y = 1` i `tusenbank.js`): spillerne skriver hele året, hvert år feil gir 10 poeng, og ingen får mer enn 1000 for feil svar. Mobilen sender året delt på 100 (`DELT`), og tar bare imot fire siffer. Skiven viser 200 år rundt svaret. Høyst hvert tredje spørsmål i en runde er et årstall. Hendelsene ligger i `tools/forge1000/aarstall.txt`. Spørsmål om når en person er født eller døde, lages av seg selv for alle som har bilde i `tools/forge100/personbilder.txt`, med datoene fra `personer.txt` og `tools/forge1000/personaar.txt`. Er året usikkert, settes navnet i `UTEN`, `DOD` eller `FODT` i `tools/forge1000/bygg.py`.

## ForgeQuiz på TV

`live/quiz-tv.html` er skjermen og `live/quiz.html` er mobilen: fire svar, med A, B, C og D, farge og smieikon. Rommene, reglene i databasen og `felles.js` er de samme som i Forge0-100, og mobilen svarer med 0 til 3 i `a.v`. Rommet har `s.spill = 'quiz'`. `live/index.html` sender koden videre til `live/<spill>.html`, så én kodeside virker for alle spillene.

«Vis svaret» og «Hopp over» i ForgeQuiz, ForgeJunior og Forge0-100 spør først (`MENY.sikker` i `live/meny.js`), både på mobilen og på TV-en, fordi «Neste spørsmål» nettopp sto på samme sted. Den som ikke rakk å svare før svaret ble vist, beholder rekken sin (`kort`). Test: `sikker`.

Ordspørsmålene ligger i `tools/quiz/sporsmal.txt` og `tabell.txt`. `python3 tools/quiz/bygg.py` kontrollerer dem, lager flere av banken til Forge0-100 og skriver `live/quizbank.js`. Tallspørsmålene fra Forge0-100 får fire valg mens spillet går (`live/quizvalg.js`), og er høyst hvert tredje spørsmål.

Innhentingsbonusen (`innhenting` i `quizfelles.js`, bryteren `opt.hent`, på fra start, også i ForgeJunior på TV) gir den som ligger i nederste halvdel 50, 100 eller 150 ekstra for to, tre eller flere rette på rad. Den er aldri mer enn halve avstanden til den som leder, så den gir aldri ledelsen alene. `regn()` regner den ut fra stillingen før hvert spørsmål, så en retting flytter den riktig. Hvor fort hver spiller svarte (`p.od`), gir både tidsbonusen, kolonnen «Svarte» på TV-en og forklaringen på mobilen (`forklar`). Endrer noen svaret, teller det siste. Test: `quiz-hent`.

`live/quiz-solo.html` er ForgeQuiz for én spiller på én mobil, uten TV og uten nett. Hvert tredje ordspørsmål (`forSolo` i `quizfelles.js`) er satt av til solospillet og vises aldri på TV, og solospillet skriver aldri til den felles listen over brukte spørsmål. Rekorder, valg og en påbegynt runde ligger i `forgequiz.v1` på mobilen. En flis på forsiden får knappen «Alene på mobilen» med `data-solo="adresse"`, og filene som skal virke uten nett, står i `SOLO` i `tools/pwa.py`.

Flaggene ligger i `tools/quiz/flagg.py`, som `bygg.py` gjør om til `live/flagg.js`. Koden etter `#` i spørsmålet skiller dem fra hverandre i listen over brukte spørsmål og vises aldri. Spørsmål om rekorder, konger og mestere blir gale med tida: søk opp det nyeste før du legger til flere, og gå over dem en gang i året. `tools/quiz/kontrollert.txt` viser hvilke spørsmål som er slått opp, og hvor.

Svarboksene ligger likt på TV-en og mobilen i alle TV-spillene (Bjørn 26.12.2026): tekstsvar i en liste med A øverst, og bilder eller figurer som svar i to ganger to med A og B øverst. Det gjelder også når svaret vises, og når spørsmålet har bilde. Tester for ForgeQuiz og ForgeJunior: `quiz-likt`.

Omtrent 30 prosent av spørsmålene i en runde har et bilde eller et flagg (`BILDEANDEL` og `vilBilde` i `quizfelles.js`), så lenge kategoriene som er valgt, har bilder. Spørsmålene står i `tools/quiz/bilder.txt`, og fotograf, kilde, lisens og utsnitt i `tools/quiz/bildekilder.tsv`. Nytt bilde: legg en linje i begge filene, kjør `python3 tools/quiz/hentbilder.py` (lager `live/bilder/<kode>.webp`) og så `bygg.py`. Et bilde som endres, må få ny kode, for mobilene lagrer dem. Bruk bare bilder som kan selges videre (CC BY, CC0), uten ansikter som kan kjennes igjen og uten vannmerker. På TV-en ligger bildet ved siden av svarene, så klokka og navnene står på samme sted som ellers (test: `quiz-sprett`). Fotografen vises sammen med svaret, og alle står i `live/bilder.html`, som `bygg.py` lager. Runden trekkes på nytt uten bildene som ikke lot seg hente (`medBilder`), så solospillet virker uten nett. Test: `quiz-bilder`.

Kategoriene har «Velg alle» og «Velg bort alle» også her og i solospillet. Uten kategorier kan ingen starte (`tomt`), og en runde som er i gang, går videre som den er. Test: `quiz-kat`.

Reglene vises foran det første spørsmålet i et rom (`G.intro`). Siste spørsmål teller dobbelt, og spillet kan gå videre av seg selv (`dobbel` og `auto` i valgene). Klokka står når TV-en er uten nett, og mobilen sender et svar på nytt til det kommer fram.

`live/smie.js` har svarikonene og lasteikonet med hammer og ambolt. `live/lyd.js` lager musikk og lyder med Web Audio, uten lydfiler. Begge kan brukes av alle spillene i `live/`. Musikk som går mens en klokke teller ned, får en funksjon som gir sekundene som er igjen (`musikk(navn, f, rest)`), og tikkene settes med `nedtell`. Da faller slagene på sekundene; `lyd-klokke` måler det.

Låtene er skrevet som noter i `live/laater.js`, som må lastes før `lyd.js` på sider med musikk. Hvert spill trekker fra sin egen liste (`SPILLELISTE`), og alle låtene i lista spilles før noen kommer igjen. Et nytt TV-spill skal ha sin egen lobby og egne spørsmålslåter i `SPILLELISTE`, og navnet på lista som andre felt i `Lyd(…)`, ellers høres det ut som ForgeQuiz. Endringer i miksen gjøres i `live/lyd.js`, så de gjelder alle spillene. Fjerde felt i `musikk` er spørsmålet eller runden: nytt nummer gir ny låt, samme nummer etter en pause fortsetter. Lobbyen bytter låt etter et snaut minutt. Rommene i ForgeEscape spiller `rom:<id>`: et nytt rom får en post i `LAATER` med samme id, ellers brukes `rommet`. `node tools/musikk/lag.js <mappe>` lager lydprøver, og med `--styrke` jevnes styrken ut; kjør det etter en ny låt. Test: `laater`.

`tv()` i `lyd.js` kalles på hver TV-side: den vekker lyden når den har stanset, og viser en melding når nettleseren krever et trykk eller lyden er slått av. Test: `lyd-tv`.

## ForgeJunior (barnequiz)

Quiz for barn på tre nivåer: 5–6, 7–8 og 9–10 år. `live/junior.html` er for ett barn på mobilen, uten klokke, uten nett, med stjerner og klistremerker. På TV brukes ForgeQuiz-sidene: `live/quiz-tv.html?junior` skrur på barnemodusen (`JR`), og rommet har `s.spill = 'quiz'` og `s.jr`, så `live/quiz.html` følger med av seg selv. Barnespørsmålene skrives aldri til den felles listen over brukte spørsmål.

Spørsmålene ligger i `tools/junior/sporsmal.txt` og bildene i `tools/junior/bilder.txt`. `python3 tools/junior/bygg.py` kontrollerer dem og skriver `live/juniorbank.js`; med mappen til Fluent-bildene som argument lages også `live/junior.webp`. Den må lages på nytt når `bilder.txt` endres. Omtrent fire av ti spørsmål lages underveis i `LAG` i `live/juniorvalg.js` (tell, finn, regn, klokka, flagg). Bildene er Fluent Emoji fra Microsoft (MIT, `tools/junior/LISENS.txt`).

Opplesingen bruker stemmen i telefonen eller nettleseren (`speechSynthesis`), og mangler der det ikke finnes en norsk stemme. Knappen skjules da. Tester: `junior` og `junior-tv`.

## ForgeIQ på TV

`live/iqtest-tv.html` er skjermen og `live/iqtest.html` er mobilen (`s.spill = 'iqtest'`). Alle starter på IQ 100, og det skal også være et vanlig resultat. `KLARER` i `iqlag.js` sier hvor ofte en vanlig spiller klarer en oppgave på hvert nivå, og `IQ.steg` setter verdiene slik at snittet blir 100 og spredningen rundt 15. Derfor gir lette oppgaver lite og koster mye å bomme på. Raskt og riktig gir opptil 20 prosent mer (`IQ.endring`). Blir resultatene for høye eller lave, er det tallene i `KLARER` som skal endres, og `iq-poeng` viser utslaget. Det er en lek og ingen ekte IQ-test, og det står på sluttskjermen.

- `live/iqlag.js` lager oppgavene mens spillet går (`TYPER`, én funksjon per slag og nivå) og tegner figurene. Figurene sendes som små data, ikke som SVG, og mobilen tegner bare de slagene `svarfigur` kjenner.
- `live/iqbank.js` har logikkoppgavene og lurespørsmålene: `d` del, `l` nivå 1–3, `q`, `r` rett, `w` tre gale, `e` forklaring. Brukte spørsmål føres i den felles lista (`live/brukt.js`).
- `live/iqfelles.js` har valgene. Svarene går i tallet `a.v` også for rutenett og tall (`IQ.pakk` og `IQ.pakkUt`), så databasereglene er de samme som i de andre spillene.
- Kortet før hver del viser bare et merke og en strek som tømmes, aldri noe som kan ligne en oppgave. Folk begynner å løse det.
- Den som styrer, kan rette svar underveis og fra resultatlista (`rett` i `iqtest-tv.html`). Da regnes IQ, rekkefølge, kurve og logg ut på nytt.
- Svarboksene ligger likt på TV-en og mobilen: samme regel som i ForgeQuiz, med ett unntak: Ligger tekstsvarene under en bred figur på TV-en, er de to og to begge steder (`to2`). `iq-spill` sjekker det for hvert slag.
- Et lurespørsmål skal ikke røpes på forhånd (Bjørn 26.12.2026). Det heter Logikk og ligger blandet med logikkoppgavene til svaret vises (`IQ.vist`).
- Alt som skal huskes, får kortet `klar` først: «Gjør dere klare» og 3-2-1. Pauser noen mens det vises, begynner det på nytt. Oppgaver der svaret trykkes inn (`rute`, `tast`), får minst 15 sekunder.
- Når svaret vises, er alle deltakernes svar grønne der de er rett og røde der de er feil, med hake og kryss (`IQ.farget`). Tall teller ett og ett, på sin plass.
- Bildene på hukommelsesbrettet er de samme som i ForgeJunior.

Tester: `iq-oppgaver` (lager tusenvis og sjekker at nøyaktig ett svar er riktig), `iq-poeng` (vanlige, gode og svake spillere simulert), `iq-spill` (en hel runde, og retting fra resultatlista) og `iq-plass` (alt får plass, også med 24 spillere).

## ForgeRumble på TV

`live/rumble-tv.html` er skjermen og `live/rumble.html` er mobilen. `live/rumble.js` har platene, fysikken, datasmedene og tegningen, og `live/rumble-lyd.js` har støtlydene. Alle sikter i hemmelighet på mobilen, og TV-en regner ut støtet for alle samtidig. Siktet pakkes i tallet `a.v` (`pakk` og `pakkUt`), så databasereglene er de samme som i de andre spillene. Rommet har `s.spill = 'rumble'`. En ny plate legges i `PLATER`: en kant rundt (0,0), og eventuelt hull, nagler, glatthet, magnet eller virvel. `VRIER` er vriene som gjelder én runde (fra runde 2): vind, dusør på lederen, kjempe, gullrush, lynrunde og storhammer. `spor` regner ut veien pila viser når den ikke er rett, og `trygt` er barnehjelpen: støtet kortes ned til det stopper på trygg plate. På mobilen kan alle øve på forsiden, og det sendes ikke noe sted. `reprise` viser kampens støt før seierspallen: samme sikt gir samme støt, så bare utgangspunktet lagres. Hammeren: høyst én per støt (`G.ham`, førstemann som plasserer den, avgjøres i `taHammer`), ett slag per spiller som er ute per runde (`G.hb`), og den treffer `HT` sekunder ut i støtet, mens alle glir. Styrken 1-5 (`styrke`, `KRAFT`) følger plassen på lista: lederen slår svakest. Å sikte med fingeren (`Trekk`) er felles for mobilen, øvingsplata og alene: pila strekkes lenger enn fingeren går, og neste drag justerer den.

`live/rumble3d.js` tegner smedene, platene og smelta i 3D med WebGL2, uten biblioteker og bildefiler. `Rumble3D` er tegneren og formene, og `RumbleFilm` gjør fysikken om til bevegelser. Mangler WebGL2, eller er maskinen for treg, går spillet trinnvis ned til den flate tegningen (`enklere`). `localStorage['forge.rumble.flat'] = '1'` tvinger den fram.

`live/rumble-tv.html?alene` er spillet for én person mot datasmeder på egen mobil (`live/rumble-alene.js`). Det bruker de samme reglene og sender ikke noe til databasen. Et spill i `live/` som kan spilles alene, får `data-solo` på flisa og filene sine i `SOLO` i `tools/pwa.py`, så det virker uten nett.

## ForgeEscape på TV

Escape room der alle er på samme lag. `live/escape-tv.html` er rommet på TV-en, og `live/escape.html` er mobilen med sporene og håndtakene som bare den spilleren har. Rommet har `s.spill = 'escape'`.

`live/escape.js` har alle reglene uten skjerm: `ROM` (tretten rom med tre gåter og en dør, og historien: `tekst` før start, `steg` etter hver gåte, `seier` og `klar` når de greier det, `tom` og `tapt` når tiden går ut. Historien skal bare nevne det som skjer i gåtene) og `GATER`. En gåte har `lag`, `hender` (det spillerne kan gjøre), `spor` (det bare én får lese), `tlf` (det mobilen får se), `gjor`, `tikk` og `hint`. `fordel` deler ut håndtak og spor, og deler på nytt når noen kommer, går eller legger bort mobilen. Alle gåter lages tilfeldig, og `node tools/test/escape-regler.js` løser alle typene. Kortene blir hos eieren (`ESC.hold`) og lånes bare bort mens eieren er borte. Det første hintet er gratis og forklarer hvordan man skal tenke. Notatene deles av alle mobilene.

`live/escape-gater.js` har gåtene til rom 4 til 13. **Ingen gåte skal kunne løses på måfå:** `node tools/test/escape-flaks.js` lar en robot trykke tilfeldig og krever at den nesten aldri klarer det. Vanlig grep: flere valg som må stemme samtidig, en spak som sjekker alt på en gang, og seks sekunders sperre etter feil svar. `T=navn GANG=300` prøver bare én gåte. TV-en eier tilstanden; svaret sendes aldri til mobilene.

`live/escape-nye.js` har 14 gåter til, og `live/escape3d-nye.js` tegner dem. **En gåtetype brukes i bare ett rom**, så et nytt rom trenger tre nye typer. **Alle skal ha noe eget:** `lag({ n })` får antall spillere, og `fyll` legger til flere sanne spor, så opptil ti spillere får hvert sitt. `ESC.sporhold` deler dem ut, først til dem som ikke har et eget håndtak. `escape-regler` sjekker begge reglene, og `escape-mange` spiller med ti mobiler (`ROM=navn` velger rom).

`live/escape3d.js` tegner rommene med three.js (`live/three.js`, lages med `tools/escape/bygg.sh`, MIT). En ny gåte får en post i `ST` der, og et nytt rom en egen byggefunksjon. De nyere rommene ligger i `live/escape3d-rom.js` (rom 4 til 6) og `live/escape3d-rom2.js` (rom 7 til 13). `lagRom` gir skallet, tre plasser på veggene og døra. Lobbyen på TV-en viser alle rommene som bilder under koden, og `MENY.bilder` tegner dem også på mobilen. Bildene ligger i `live/rom/<rom>.webp` (640 × 360, utsnitt av rommet selv, uten noe som røper svar), og et nytt rom må ha ett. `live/escape-lyd.js` har lydene. Er maskinen treg, går oppløsningen ned trinnvis. `Jevn` og `skala` i `live/felles.js` styrer det, også i ForgeRumble: aldri mer enn full HD, og ett trinn ned når bildet hakker i fem sekunder, også når det er castingen som er treg. Test: `jevn`. Når TV-siden lastes på nytt midt i et rom, settes `G` først når klokka er stilt og alt er klart, for resten av siden går i gang så snart `G` finnes. Test: `omlasting`.

Mobilen sender de siste kommandoene samlet i `c.v` med løpenummer, så raske trykk ikke forsvinner. Peking (stjerner, kulebrett) og holding ved døra går i `a`. Databasereglene er uendret. Tester: `escape-regler`, `escape-flaks`, `escape-spill`, `escape-gruva`, `escape-tarnet`, `escape-kjeller`, `escape-skuta`, `escape-hvelvet`, `escape-ubaten`, `escape-nattoget`, `escape-museet`, `escape-romstasjon`, `escape-pyramiden`, `escape-urmaker`, `escape-hotellet`, `escape-mange`, `escape-regi`, `escape-vekk`, `escape-oppdater` og `escape-ut`.

## ForgeFrost

Tårnforsvar i `index.html`: regler, brett og bølger ligger i `FFC` (kan kjøres i node), 3D-tegningen er `FZG` (egen WebGL2-tegner, figurene i `MK`), knapper og hendelser ligger under «the view». Isbossen stopper `SIEGE` foran smia og slår til den smelter eller ilden er ute, og et tap går tilbake til starten på strekket på tre bølger (`from`). Et nytt brett er en linje i `MAPS`: veien som punkter, siste punkt er smia. Plassene til våpnene regnes ut fra veien. `KM` sier hvor seig isen er på hvert brett.

## Google-konto

På nettet er alt låst til Google-kontoen er godkjent: `<head>` setter klassen `laast`, og da vises bare innloggingssiden `#port`. `forge.konto.g` er svaret sist (1 eller 0), så den som er inne, kan spille uten nett. Sider der man spiller alene under `live/`, kaller `krevInn()` fra `felles.js`. Låsen ligger i nettleseren: filene på tjeneren er åpne, og det er bare databasen som er beskyttet av regler. På localhost er låsen av, unntatt når `forge.test.laast` er satt. GitHub Pages og firebaseapp.com sender videre til den riktige adressen.

Innloggingen tar også vare på framgangen. `forgeSky` i `<head>` slår sammen og legger inn, kortet og nettdelen står nederst i `index.html`. Kopien ligger i `lagring/<uid>` i databasen, og bare eieren kommer til den.

Oppsett: slå på Google under Authentication i Firebase, legg `https://forge-games-live.web.app/` til som omdirigeringsadresse på nettklienten i Google Cloud, legg ut `tools/live/regler.json` i databasen, og sett `KLIENT` i `index.html`. Gjort 26.12.2026. Knappen vises bare på adressene i `ADRESSER`. Kontaktadressen er post@forgeas.no.

Et nytt spill er med av seg selv: den nyeste verdien vinner når to telefoner har endret det samme. Rekorder, antall og samlinger må ha en linje i `REGEL`, ellers kan den ene telefonens framgang gå tapt. Telefonens egne valg står i `IKKE`. Test: `konto`.

Profilbildet fra Google ligger som adresse i `forge.konto` (`b`). Det vises øverst til høyre på forsiden. På TV-en vises det i `.bo` ved navnet: mobilen skriver adressen i `rooms/<kode>/p/<uid>/f`, som bare TV-en kan lese, og den skal ikke videre til `s`. Et nytt TV-spill bruker `Inngang.bilde` på mobilen, og `bildeOk` og `bildeAv` på TV-en. Spilleren kan skru det av (`forge.live.bilde`). Test: `tv-bilde`.

## Telefonappen
`android/` er en app uten egen kode: Chrome viser `https://games.forgeas.no/` uten adresselinje (Trusted Web Activity). Innlogging, synk, nye versjoner og spill uten nett er derfor de samme som på nettet, og appen deler lagring med Chrome på telefonen. Den må åpnes én gang med nett før den virker uten.

- Id-en er `no.forge.games`, og signaturen er opplastingsnøkkelen for Google Play. Begge må stå i `.well-known/assetlinks.json`, ellers viser Chrome en adresselinje. Nøkkelen ligger aldri i repoet, og skal aldri lages på nytt.
- `.github/workflows/android.yml` bygger usignert APK (til telefonen) og AAB (til Google Play), og prøver appen i en emulator når `android/` endres. Signer utenfor GitHub: APK-en med `zipalign` og `apksigner`, AAB-en med `jarsigner`. Øk `versionCode` først. Appen trenger ny APK bare når noe i `android/` endres.
- Lenker til `games.forgeas.no`, også QR-koden på TV-en, åpnes i appen (fra 2.1). `Bytt.lenke` gir alltid den nye adressen. Er en godkjent konto inne, går mobilen rett inn i rommet uten skjema (`Inngang.start`). Gjester får skjemaet.
- Test: `app` (samme konto i app og på nett, spill uten nett og synk etterpå).

## Adresser på forgeas.no

Alt ligger på én adresse, `https://games.forgeas.no/` (Firebase Hosting, samme nettsted som `forge-games-live.web.app`). Framgang og innlogging er knyttet til adressen, så spillene kan ikke ligge på hver sin. `<navn>.forgeas.no` er derfor en omdirigering i Cloudflare til `https://games.forgeas.no/?spill=<navn>.forgeas.no`, og `forgeSpill` i `index.html` åpner spillet, også etter innlogging. Navnet er spillnavnet uten «Forge», med små bokstaver. Et nytt spill trenger en linje i `ADRNAVN`, en DNS-post og navnet sitt i Cloudflare-regelen. Firebase tillater høyst 20 underdomener per domene, så bare `games` er koblet til der.

De gamle adressene (`forge-games-live.web.app`, `.firebaseapp.com` og GitHub Pages) sender videre med `live/flytt.js`, som lastes først på hver side. Resten av lenken, framgangen, innloggingen og rommet følger med etter `#`, og `index.html` legger det inn. Uten nett, eller når den nye adressen ikke svarer, blir man på den gamle. Et TV-spill som er i gang der, spilles ferdig der. Nye spillsider i `live/` må laste `flytt.js`.

Test: `adresser`.

## Bare for inviterte

`stengt: true` i databasen gjør at bare godkjente slipper inn på siden, kan lagre på Google-konto og lage TV-rom. Reglene håndhever lagring og rom. Er den av, holder det å logge inn. Gjester med romkode trenger ingen godkjenning. Et rom som er i gang, virker videre.

- `eier` = uid-en til den som godkjenner. Settes for hånd i Firebase-konsollen.
- `soknad/<uid>` = venter på svar, `medlem/<uid>` = godkjent (`av: true` = fjernet). Kontoer som lagret før det ble stengt, melder seg inn selv.
- Er en godkjent Google-konto logget inn i samme nettleser, går den god for TV-en uten søknad (`gaaGod` i `felles.js`).
- `invitasjon/<kode>` = `{t: utløp}`. Eieren lager den fra kontokortet («Inviter med QR-kode»), og den gjelder i et døgn. Den som åpner `/#inviter=<kode>` og logger inn, skriver seg selv inn i `medlem` med koden i `i`, og reglene sjekker at den finnes og ikke er utløpt. «Trekk tilbake» sletter den.
- `forhand/<e-post>` = `{t: servertid}`: godkjent av Admin på forgeas.no før første innlogging her. Nøkkelen er adressen fra Google med små bokstaver og komma i stedet for punktum. Bare eieren leser og skriver. Ved innlogging skriver kontoen seg inn i `medlem` og ut av `forhand` i samme skriving. Databasen er vår egen: ForgeApps har ingen tilgang ut over det eier-kontoen har.
- Koder med `f: true` er laget av Admin på forgeas.no. QR-kortet viser og sletter dem ikke. `n` er hvor mange som kan bruke koden: appen teller ned i samme skriving som `medlem`, og reglene krever det. Slettes koden, slipper ingen nye inn.
- Eieren svarer på `/#tilgang`, som også har bryteren for å stenge og åpne.
- `tools/live/varsel.gs` er et Google Apps Script på eierens konto som sender e-post når noen spør, og når noen sender feedback. Oppsettet står øverst i filen.

**Databasereglene** (`tools/live/regler.json`) legges ut av seg selv fra hovedgrenen, rett før nettsiden. Endre dem aldri i Firebase-konsollen.

- Først kjører `regler`-testen (`tools/test/regler.js`), også på PR-er som endrer reglene. Den prøver hvem som får lese og skrive hver gren. En ny gren må inn i testen, ellers stopper utleggingen.
- Så sammenligner `tools/live/regler.js` med det som er live. Har det som er live aldri stått i historikken, er det endret for hånd. Da stopper alt, og ingenting skrus tilbake: legg endringen inn i `regler.json` først.
- Stopper noe av dette, legges heller ikke nettsiden ut, så spill og regler alltid passer sammen.
- Tilgangen er kontoen `github-regler`, satt opp med `tools/live/regler-tilgang.sh`. Den kan lese og endre databasen, og bare hovedgrenen i dette repoet kan bruke den.

Test av sidene rundt: `tilgang`.

## Tester

`bash tools/test/kjor.sh` kjører alle nettlesertestene samtidig (under ett minutt), `bash tools/test/kjor.sh tv-spill tv-pc` bare noen. Databaseemulatoren hentes første gang. Logger og skjermbilder legges i `tools/test/ut/`: les loggene og se på bildene, for skriptene stopper på det som henger, men vurderer ikke utseendet.

## Når en spiller går ut av et TV-spill

Bjørn 26.12.2026: de som går ut av appen, skal bort fra lista, men må kunne komme inn i spillet igjen. Ingen som tas ut, skal sperres. Reglene er like i alle TV-spillene og ligger i `Vekk` i `live/felles.js`:

- Ett minutt uten livstegn tar spilleren av lista. «Forlat spillet» gjør det med en gang. En låst skjerm eller et raskt blikk på en annen app endrer ingenting, og spillet venter uansett bare på mobiler som er i bruk.
- Spilleren blir liggende i `G.pl` med `vk`, så navn, farge og poeng står. Spørsmål de ikke er med på, regnes som ubesvart. Når mobilen melder seg, er de med igjen av seg selv. Starter et nytt spill imens, blir de med der som andre som kommer sent.
- Går den som styrer, overtar neste. Den første får styringen tilbake.
- Kontoen som startet økten på TV-en, er admin hele veien, til den selv gir styringen fra seg (Bjørn 2.1.2027). Ingen andre overtar fordi de kom først eller fordi mobilen til admin er borte: da styres spillet fra skjermen. TV-en kjenner igjen admin når mobilen og nettleseren med TV-siden er logget inn med samme Google-konto (`kontoMerke` og `admin()` i `felles.js`). Faller den som har fått styringen, ut, går den tilbake til admin. Er skjermen ikke logget inn, eller kan den ikke styres med mus (TV-nettleser, Chromecast), styrer den som kom først til admin er med.
- Lista på sluttskjermen røres ikke. Har TV-en sovet eller vært uten nett, får mobilene tid til å melde seg først.
- «Ta ut en spiller» (`taUt`) er noe annet: da er poengene borte, men de kan bli med på nytt.

Et nytt TV-spill må ha: `spillere()` uten dem som har `vk`, `Vekk.nett(ok)` i tilstanden fra `N.lytt`, `Vekk.rydd()` i `innkomst` og i den faste runden, `Vekk.fersk(x)` før en ny spiller lages, `Vekk.glem()` når et spill starter, `...Vekk.liste()` i det som sendes til mobilene, og linja med `s.vk` i `inn` på mobilsiden. `styrer()` bruker `sjefen(l)`, `gi` i `kommando` kaller `gitt(v)`, `innkomst` kaller `innlogga(p, x)`, og forsiden på TV-en bruker `styrtekst(m)`. Testene er `vekk`, `tatt-ut` og `admin`.

## Bytte navn på mobilen

Bjørn 01.01.2027: det var tungvint for gjestene å endre navn. Bjørn 02.01.2027: ikke en egen knapp med tekst, bare ikonet til høyre for navnet. I lobbyen står blyanten i «Du er med, …» (`Inngang.navn(p.n)`), og i spillet og på resultatet øverst ved navnet. Er det ikke plass til navnet øverst, står blyanten alene (`toppen` i `live/bytt.js`). Mobilen skriver bare navnet i `rooms/<kode>/p/<uid>/n`. TV-en kjenner spilleren på brukeren, så poeng, farge, plass, svar og styring står. Koden ligger i `live/inngang.js`.

Et nytt TV-spill må ha: `Inngang.navnebytte({ N, NK, naa, beskjed })` én gang, `Inngang.navnet(p.n)` der siden tegnes, `Inngang.byttknapp` i lobbyen, og `#hv` uten navnet. Test: `navnebytte`.

## Navnene på TV-en

Bjørn 01.01.2027: navnene på deltakerne havnet under skjermkanten når mange var med. Alle navnene skal stå på TV-en, også med 24 spillere, som er det meste et rom tar. `live/navn.js` og `live/navn.css` er felles: `Navn.svart(boks, liste)` viser hvem som har svart, og `Navn.lobby` navnene i lobbyen i ForgeRumble og ForgeEscape. De legger navnene i én eller to spalter med så stor skrift som plassen tillater. Poengtavla får klassen `full` med flere enn 18 spillere. Kutt aldri lista med `slice`. Et nytt TV-spill bruker de samme delene og legges inn i testen `navn-plass`, som måler alle fasene med 1 til 24 spillere, også i en vanlig nettleserfane på PC.

## Ny versjon midt i kvelden

Bjørn 26.12.2026: mobilene skal ikke måtte lastes på nytt for hånd. `live/oppdater.js` gjør det, og bare når noen starter et spill, aldri midt i det. Flere versjoner på rad gir da én omlasting. TV-en sjekket først også i ro mellom to spill, men det ga «mye refreshs» da flere versjoner kom tett (Bjørn samme kveld).

- `tools/pwa.py --sw` lager `live/versjon.js` av innholdet i `live/`. Kjør den etter hver endring der. Får fila konflikt i en fletting, kjører man bare skriptet på nytt.
- Når noen starter et spill, ser TV-en etter en ny versjon. Finnes den, lastes siden på nytt, rommet og spillerne er de samme, og spillet starter av seg selv fem sekunder etter. Samme versjon forsøkes aldri to ganger.
- TV-en sender versjonen sin i `s.ver`. En mobil med en annen versjon laster seg på nytt én gang og går rett inn igjen.
- Kan ikke versjonen hentes, starter spillet som vanlig.

Et nytt TV-spill må ha: `versjon.js` og `oppdater.js` før `felles.js`, `ver: VERSJON` i det som sendes til mobilene, `Oppdater.start` rundt start, `Oppdater.fortsett` til slutt i `nyttRom` og `Oppdater.mobil` på mobilsiden. Testen er `oppdater`.

## Forsiden

Bjørn 01.01.2027: kategoriene er ruter man går inn i, med favorittene under. Øverst ligger TV-kortet (`.tvk`), så rutene (`.ruter`, lista `RUTER`), så favorittene tre i bredden.

- Kategorien ligger i adressen (`#kat-quiz`), så tilbakeknappen på mobilen går ut av den, og et spill går tilbake til kategorien det ble åpnet fra. `#kat-alle` er alle spillene.
- Hjerte, dra-håndtak, beskrivelse og rekord vises inne i en kategori. På forsiden holder man inne en favoritt for å flytte den.
- Et nytt spill havner i riktig rute med `data-kat="hjerne quiz kort action"` (ett eller flere) og `data-barn`. Bildene i ruta er de tre første spillene i kategorien.
- Kategorier skrus av med knappen ved «Kategorier» (`forgegames.skjulkat`).

Tester: `forside` og `kategori`.

## Appvelgeren

Knappen med ni prikker ved kontobildet viser de andre Forge-appene. `velger.js` og `velger.css` er kopier fra `btoreid/forgeas` (`felles/web/`, forklart i `felles/VELGER.md`). Endre dem der, aldri her. Navn, adresser og ikoner hentes fra `https://forgeas.no/apper.json`.

Eieren ser alle. Andre ser det som står i feltet `apper` på egen rad i `medlem`, og reglene godtar ikke feltet ennå, så de ser ingen knapp. Valget huskes i `forge.apper`, så knappen er der uten nett. Den gir aldri tilgang til noe. Test: `velger`.

## Koble til TV-en én gang

Bjørn 01.01.2027: folk skal koble seg til TV-en, ikke til hvert spill, og mobilen skal vise at de fortsatt er tilkoblet. Mange skannet på nytt hver gang spillet skiftet.

- Bildene i spillista er `icons/spill-<id>.svg`. `tools/pwa.py --sw` lager dem fra rutene i `index.html`, så et nytt TV-spill får bilde av seg selv. `Bytt.ruter` viser dem store på TV-en, også i «Bytt spill», og `Bytt.liste` viser dem i radene på mobilen.
- Varsel på TV-en når noen blir tilkoblet eller frakoblet (Bjørn 2.1.2027: «da er det lettere å få med seg») ligger i `varsel` i `live/bytt.js` og startes av `Bytt.tv`, så et nytt TV-spill får det av seg selv. Det vises i 4,5 sekunder oppå logoen. En mobil som er lagt bort, må være borte i 20 sekunder, og en som er stille, i 32, før det sies fra. De som følger med fra et annet spill, gir ikke varsel. Testen er `varsel`.
- `live/stue-tv.html` er TV-en før noe spill er valgt, og `live/stue.html` er mobilen (`s.spill = 'stue'`). Den som styrer, velger spill der, og rommet går videre med `Bytt`.
- QR-koden i alle TV-spillene er `Bytt.lenke(kode)`, altså `stue.html#KODE`. Den er helt lik hele kvelden. Siden sender mobilen til spillet TV-en står i, og en mobil som alt er med, kommer rett inn igjen som samme spiller. `live/` uten kode går også dit.
- `Bytt.skann(adresse)` er overskriften ved koden. Etter et bytte står det «Dere er fortsatt tilkoblet».
- `Bytt.folg` viser «● Tilkoblet» ved siden av versjonsnummeret under logoen på mobilen, likt i alle spill og faser, og «Kobler til …» i oransje når nettet er borte (Bjørn 2.1.2027: etikett, ikke bare en prikk). Etter et bytte kommer også en stripe som sier hvilket spill det er, og at ingen skal skanne på nytt.
- Forsiden har ett kort for TV-en (`.tvk`). Et TV-spill som også kan spilles alene, er en vanlig flis med `data-kat`. Et spill som bare finnes på TV, vises bare som bilde i kortet.

Et nytt TV-spill legges i `SPILL` i `bytt.js`, og nøkkelen `forge.<spill>.rom` i `ROM` i `stue.html` og i TV-kortet i `index.html`. Test: `stue`.

## Bytte TV-spill i samme rom

`live/bytt.js`: den som styrer, velger «Bytt spill» på mobilen (lobbyen, menyen, sluttskjermen) eller på PC-en. Rommet, koden, spillerne, fargene og hvem som styrer, blir med. TV-en går til siden for det nye spillet og overtar rommet (`Bytt.arv` i `nyttRom`), og mobilene går etter når `s.spill` skifter (`Bytt.folg` i `inn`). Åpnes et annet TV-spill fra forsiden på samme skjerm mens mobilene er med, overtar det rommet også. En runde som ikke er ferdig, avsluttes uten resultat. Et nytt TV-spill legges i `SPILL` og kaller de fem funksjonene som står øverst i filen. Test: `bytt`.

## Brukte spørsmål i live-spillene

`live/brukt.js` holder en felles liste i databasen (`brukt/<id>`), så et spørsmål som er vist på én TV, ikke kommer igjen på en annen. Id-en er en hash av spørsmålsteksten. `.github/workflows/sporsmal.yml` teller hver dag og oppretter en sak på GitHub når mindre enn 15 prosent av en spørsmålsbank er ubrukt. Da er det på tide å lage nye spørsmål. ForgeQuiz tar ubrukte tallspørsmål fra Forge0-100 når ordspørsmålene er brukt opp, og først når alt er brukt, kommer de eldste igjen.
