#!/bin/bash
# Lager live/three.js: three.js som ett skript uten moduler. Trengs bare når three-inn.js eller versjonen endres.
set -e; cd "$(dirname "$0")"; U="$PWD/../../live/three.js"; T=$(mktemp -d); cp three-inn.js "$T/"; cd "$T"; npm init -y >/dev/null; npm i three@0.180.0 esbuild@0.25.0 >/dev/null
npx esbuild three-inn.js --bundle --minify --format=iife --global-name=THREE --banner:js="/* three.js r180, MIT-lisens, copyright 2010-2025 three.js authors. Laget med tools/escape/bygg.sh */" --outfile="$U"; rm -rf "$T"; ls -la "$U"
