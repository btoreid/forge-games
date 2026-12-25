# Forge Games

Forge Games: Forgeduko (finn de skjulte amboltene) og Forge Blast (blokkpuslespill).

Spill: https://btoreid.github.io/forge-games/ (installerbar web-app, virker offline).

## Oppdatere spillet

Spillene utvikles som én HTML-fil (spill/games/index.html i prosjektet).

```
python3 tools/pwa.py sti/til/index.html
git commit -am "Oppdater spillet" && git push
```

Er `index.html` endret direkte her i repoet, holder det med `python3 tools/pwa.py --sw`. Forge0-100 (0 til 100) ble lagt til slik 25.12.2026, så neste spill/games/index.html må bygge på `index.html` herfra (merket `Forge0-100`), ellers forsvinner spillet.

Skriptet bytter Google Fonts mot fontene i `fonts/`, legger til manifest og service worker, og setter ny cache-versjon i `sw.js` så installerte telefoner henter oppdateringen.

Tallet under hvert spill på forsiden er versjonen der spillet sist ble endret. `pwa.py` setter det selv (`tools/spillversjon.py`), så «Versjon» nederst på forsiden må økes før `pwa.py` kjøres. Et nytt spill må legges inn i `SPILL`.

## Spørsmålene i Forge0-100

Spørsmålene ligger i `tools/forge100/*.txt`. `python3 tools/forge100/bygg.py` kontrollerer dem (heltall 0–100, ingen like) og skriver dem inn i `index.html`. Kjør `python3 tools/pwa.py --sw` etterpå.

Vanskelighet (1 lett, 2 middels, 3 vanskelig) settes av reglene i `bygg.py`, og `niva.txt` overstyrer enkeltspørsmål. Trekningen i `index.html` (`draw1`) gir hvert spørsmål en vekt = nivå × tommel opp/ned × variasjon.

### Begrunnelsen bak «i»-knappen

Hvert spørsmål har en kort begrunnelse, og mange har en figur. `tools/forge100/forklar.py` lager dem når `bygg.py` kjøres: utregning, naboland, landkoder, breddegrader, atomnumre, alder og prosenter regnes ut. Resten står i `forklaring.txt` (`spørsmål|begrunnelse`), og byggingen stopper hvis et spørsmål mangler begrunnelse eller en begrunnelse ikke har noe spørsmål. Nye byer og steder på kartene legges i `steder.txt`. Kartgrensene (`kart.json`) er laget av `kart.js` fra Natural Earth, som er fritt å bruke.
