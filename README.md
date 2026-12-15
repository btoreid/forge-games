# Forge Games

Forge Games: Forgeduko (finn de skjulte amboltene) og Forge Blast (blokkpuslespill).

Spill: https://btoreid.github.io/forge-games/ (installerbar web-app, virker offline).

## Oppdatere spillet

Spillene utvikles som én HTML-fil (spill/games/index.html i prosjektet).

```
python3 tools/pwa.py sti/til/index.html
git commit -am "Oppdater spillet" && git push
```

Skriptet bytter Google Fonts mot fontene i `fonts/`, legger til manifest og service worker, og setter ny cache-versjon i `sw.js` så installerte telefoner henter oppdateringen.
