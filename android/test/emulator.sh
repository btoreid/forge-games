#!/bin/bash
# Prøver appen i en Android-emulator: framgang fra den gamle appen følger med, også om den gamle brukte den andre adressen, og appen åpner uten nett.
# Kjøres av .github/workflows/android.yml. Trenger adb, node og android/app/build/outputs/apk/debug/app-debug.apk bygget med -Padresse=http://localhost:8123
cd "$(dirname "$0")/../.."; P=no.btoreid.forgegames; UT=android/test/ut; mkdir -p $UT; F=0
adb root; sleep 3; adb wait-for-device
echo '_ --disable-fre --no-default-browser-check --no-first-run --disable-digital-asset-link-verification-for-url="http://localhost:8123"' > /tmp/flagg; adb push /tmp/flagg /data/local/tmp/chrome-command-line; adb shell chmod 644 /data/local/tmp/chrome-command-line
adb shell am set-debug-app --persistent com.android.chrome
adb shell dumpsys package com.android.chrome | grep -m1 versionName
adb install -r android/app/build/outputs/apk/debug/app-debug.apk || exit 1
adb forward tcp:9222 localabstract:chrome_devtools_remote
tjener() { python3 -m http.server 8123 --bind 127.0.0.1 > /dev/null 2>&1 & S=$!; adb reverse tcp:8123 tcp:8123; sleep 1; }
start() { adb shell am force-stop com.android.chrome; adb shell am force-stop $P; adb shell am start -n $P/no.forge.app.StartActivity; sleep ${1:-25}; }
for fra in 0 1; do
  tjener; adb shell pm clear $P; adb shell pm clear com.android.chrome; adb logcat -c
  adb shell am start -n $P/no.forge.app.GammelTest --ei fra $fra; sleep 12; adb logcat -d -s ForgeTest | tail -1
  start; node android/test/sjekk.js "fra $fra, første start" || F=1; adb exec-out screencap -p > $UT/start-$fra.png
  kill $S; adb reverse --remove-all; start 15; node android/test/sjekk.js "fra $fra, uten nett" || F=1; adb exec-out screencap -p > $UT/uten-nett-$fra.png
done
adb logcat -d -s Forge TWALauncherActivity TwaLauncher AndroidRuntime | tail -40 > $UT/logg.txt; cat $UT/logg.txt
exit $F
