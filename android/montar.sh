#!/bin/bash
# monta baixar/paintball.apk (precisa de: aapt apksigner zipalign dalvik-exchange libandroid-23-java e um JDK)
# a chave fica fora do repositório: CHAVE=/caminho/chave.jks SENHA=...
set -e
cd "$(dirname "$0")/.."
J=/usr/lib/android-sdk/platforms/android-23/android.jar; T=$(mktemp -d); mkdir -p "$T/c" "$T/a"
cp -r index.html game.js manifest.webmanifest assets "$T/a/"
javac -nowarn -source 8 -target 8 -bootclasspath "$J" -d "$T/c" android/src/br/paintball/tatico/Jogo.java
dalvik-exchange --dex --min-sdk-version=24 --output="$T/classes.dex" "$T/c"
aapt package -f -M android/AndroidManifest.xml -S android/res -A "$T/a" -I "$J" -F "$T/u.apk"
(cd "$T" && aapt add u.apk classes.dex >/dev/null)
zipalign -f 4 "$T/u.apk" "$T/z.apk"
mkdir -p baixar
apksigner sign --ks "$CHAVE" --ks-pass env:SENHA --v4-signing-enabled false --out baixar/paintball.apk "$T/z.apk"
rm -rf "$T"
