# Regler for Forge Games

Bjørn 01.01.2027: en forbedring i ett spill skal også komme i de andre, så alle spillene blir bedre. Det gjelder deg som endrer noe her.

## Før du endrer et spill

1. Se på `live/deler.html`. Den viser de felles delene, tegnet av den samme koden som spillene bruker. Finnes delen der, bruk den.
2. Mangler delen, eller skal den bli bedre: endre den i `live/meny.js` og `live/meny.css`, ikke i ett spill. Legg nye deler inn på `live/deler.html`.
3. En tilbakemelding på ett spill vurderes for alle de andre: knapper, menyer, tekst, lyd, musikk, plass til mange spillere og oppførsel når nettet faller ut. Rett alle der den gjelder, i samme versjon.
4. Skriv i svaret til Bjørn hvilke spill som fikk endringen, og hvilke som ikke gjorde det, med grunnen.

Spillene er: TV-spillene i `SPILL` i `live/bytt.js` (TV-side og mobilside), solosidene `quiz-solo.html`, `junior.html` og `rumble-tv.html?alene`, og enspillerspillene i `index.html`.

## Faste regler for utseendet

- **Handlinger** (avslutt, bytt spill, hopp over, ny runde) er store knapper med ikon og synes uten å rulle. Aldri en lenke eller tekst nederst i noe som ruller. `MENY.handlinger`, `MENY.bunn`, `MENY.pause`.
- **Avslutt** er mørk rød, heter det samme overalt og spør først med `MENY.avslutt`. Ikke lag «Trykk igjen».
- **Regler som gjelder**, der ingen kan trykke, er en liste med navn og verdi: `MENY.regler`. Aldri bokser.
- **Valg** er rader. Gult betyr «på» eller «start».
- **Ferdig** står alene i sin egen bunnlinje.

## Tekst til spilleren

Bjørn 02.01.2027, om «Den som blir med først, styrer til … er med (samme Google-konto)»: «denne type tekst skal ikke være med på apper som dette, det er en instruks jeg har gitt deg, ikke noe du skal si videre».

- Det Bjørn ber om, og hvordan løsningen virker bak, står i koden og i `README.md`, aldri på skjermen. Det gjelder TV, mobil og forside.
- Skriv bare det spilleren trenger for å spille nå: hva de skal gjøre, hvem som styrer, og hva som gikk galt. Testen er: ville spilleren gjort noe annet uten setningen? Hvis nei, ta den bort.
- Personverntekst som loven krever, og advarsler om data som kan gå tapt, skal stå.

## Hvem som styrer TV-spillene

Bjørn 02.01.2027: «den som har startet økten med sin konto, skal være admin, så fremst den selv ikke gir den fra seg». Regelen ligger i `sjefen` i `live/felles.js` og gjelder alle TV-spillene. Ikke lag egne regler i ett spill.

## Tekst om personvern og lagring

Bjørn 01.01.2027: «vi bør dele minst mulig på personvernsiden, og vi bør si minst mulig om hvordan Google lagrer ting». Det gjelder alle steder brukeren leser: personvernsiden, «Dette lagres», «Be om tilgang», innloggingen, feedback og butikktekstene.

- Ta bare med det loven krever, og det brukeren må vite for ikke å miste data. Ingen tekniske detaljer om Google, database eller plassering.
- Teksten skal være sann. Lagres noe nytt om folk, må `personvern.html` dekke det på begge språk.
- Forge AS, org.nr. 837 386 292, post@forgeas.no er ansvarlig. Aldri en privatperson.
- Nye eller endrede personverntekster legges ikke ut før Bjørn har godkjent dem.

## Før du legger ut

`python3 tools/pwa.py --sw` kopierer knappene fra `live/meny.css` til `index.html`, for enspillerspillene skal virke uten nett. Endre dem bare i `live/meny.css`. Testene `deler`, `handling`, `ferdig` og `hjem` stopper en versjon som bryter reglene. Rett spillet, ikke testen.

Resten står i `README.md`.
