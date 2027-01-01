#!/bin/bash
# Kjører testene i nettleser: bash tools/test/kjor.sh [navn …]   (uten navn: alle)
# Trenger node, java 21 og playwright. Skjermbilder og logger havner i tools/test/ut/.
cd "$(dirname "$0")"; T=$PWD; mkdir -p ut; V=4.11.2; J=ut/firebase-database-emulator-v$V.jar
[ -s $J ] || curl -sfo $J https://storage.googleapis.com/firebase-preview-drop/emulator/firebase-database-emulator-v$V.jar || { rm -f $J; echo "Fikk ikke hentet databaseemulatoren"; exit 1; }
[ $# = 0 ] && set -- $(ls *.js | sed 's/\.js$//')
: > ut/emulator.log; node ../live/emulator.js ut > ut/emulator.log 2>&1 & EP=$!; trap 'kill $EP 2>/dev/null' EXIT
for i in $(seq 120); do grep -q . ut/emulator.log && break; sleep .25; done; grep -q klar ut/emulator.log || { cat ut/emulator.log; exit 1; }
cd ut
# Slutkoden skrives til fil: bash glemmer den for tester som ble ferdige lenge før resten, og da så grønne tester røde ut
for t in "$@"; do while [ $(jobs -rp | wc -l) -gt 6 ]; do sleep .2; done; rm -f "$t.kode"; (timeout 400 node "$T/$t.js" > "$t.log" 2>&1; r=$?; [ $r = 124 ] && echo "STOPP gikk ut på tid (400 s)" >> "$t.log"; echo $r > "$t.kode") & done
F=0; for t in "$@"; do until [ -s "$t.kode" ]; do sleep .2; done; if [ "$(cat "$t.kode")" = 0 ] && ! grep -q "ERR \|STOPP" "$t.log"; then echo "ok    $t"; else echo "FEIL  $t"; tail -8 "$t.log"; F=1; fi; done; exit $F
