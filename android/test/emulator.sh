#!/bin/bash
# Prøver appen i en Android-emulator: åpner uten adresselinje, åpner uten nett, og den ekte siden svarer med innlogging.
# Kjøres av .github/workflows/android.yml, som bygger /tmp/lokal.apk (mot localhost:8123) og /tmp/ekte.apk.
# Emulatoren bruker en testsignatur, så sjekken av assetlinks.json er slått av her. tools/test kan ikke se den heller: se README, «Telefonappen».
cd "$(dirname "$0")/../.."; P=no.forge.games; UT=android/test/ut; mkdir -p $UT; F=0
adb root; sleep 3; adb wait-for-device
# Chrome tar bare én adresse i dette flagget
flagg() { echo "_ --disable-fre --no-default-browser-check --no-first-run --disable-digital-asset-link-verification-for-url=\"$1\"" > /tmp/flagg; adb push /tmp/flagg /data/local/tmp/chrome-command-line; adb shell chmod 644 /data/local/tmp/chrome-command-line; }
adb shell settings put global hide_error_dialogs 1; adb shell am set-debug-app --persistent com.android.chrome; flagg http://localhost:8123
adb shell dumpsys package com.android.chrome | grep -m1 versionName
adb forward tcp:9222 localabstract:chrome_devtools_remote
start() { adb shell am force-stop com.android.chrome; adb shell am force-stop $P; adb shell monkey -p $P -c android.intent.category.LAUNCHER 1 > /dev/null 2>&1; sleep $1; }
prov() { timeout 75 node android/test/sjekk.js "$@" || F=1; timeout 20 adb exec-out screencap -p > "$UT/$1.png"; }
python3 -m http.server 8123 --bind 127.0.0.1 > /dev/null 2>&1 & S=$!; adb reverse tcp:8123 tcp:8123
adb install -r /tmp/lokal.apk || exit 1
start 20; prov lokal http://localhost:8123/ hub
kill $S; adb reverse --remove-all; start 10; prov uten-nett http://localhost:8123/ hub
adb install -r /tmp/ekte.apk || exit 1; flagg https://games.forgeas.no
start 20; prov ekte https://games.forgeas.no/ laast
# QR-koden på TV-en: appen åpner lenken, både når den er åpen fra før og når den ikke er det
L=https://games.forgeas.no/live/stue.html#; lenke() { adb shell am start -W -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d "'$L$1'" $P; sleep $2; }
lenke ABCD 4; timeout 20 adb exec-out screencap -p > $UT/lenke-4s.png; adb shell dumpsys activity activities | grep -E 'Hist|topResumed' | head; prov lenke-aapen ${L}ABCD lenke
adb shell am force-stop com.android.chrome; adb shell am force-stop $P; lenke EFGH 15; prov lenke-lukket ${L}EFGH lenke
adb shell dumpsys package $P | grep -A6 'Domain verification'
adb logcat -d | grep -i 'twa\|trusted\|OriginVerif\|asset' | tail -25; adb logcat -d -s TWALauncherActivity TwaLauncher AndroidRuntime | tail -40
exit $F
