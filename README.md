# Forgeduko

Logikkspill: finn de skjulte amboltene, én i hver rad, kolonne og farget felt, og de rører aldri hverandre.

Spill: https://btoreid.github.io/forgeduko/ (installerbar web-app, virker offline).

## Oppdatere spillet

Spillet utvikles som én HTML-fil. Ny versjon inn:

```
python3 tools/pwa.py sti/til/index.html
git commit -am "Oppdater spillet" && git push
```

Skriptet bytter Google Fonts mot fontene i `fonts/`, legger til manifest og service worker, og setter ny cache-versjon i `sw.js` så installerte telefoner henter oppdateringen.
