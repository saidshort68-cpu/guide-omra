#!/bin/bash
# Fabrique l'APK de « Ma Omra » à partir du dossier app.
# Chaque fabrication augmente le numéro : la tablette accepte la mise à jour et garde la progression.
set -euo pipefail
cd "$(dirname "$0")"
HERE="$PWD"; WEB="$HERE/../app"
export JAVA_HOME="${JAVA_HOME:-$HOME/Library/Android/jdk/Contents/Home}"
SDK="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
BT="$(ls -d "$SDK"/build-tools/* | sort -V | tail -1)"
JAR="$(ls -d "$SDK"/platforms/android-*/android.jar | sort -V | tail -1)"
export PATH="$JAVA_HOME/bin:$PATH"
KS="$HERE/signature/guide-omra.jks"; PW="$HERE/signature/mot-de-passe.txt"
if [ ! -f "$KS" ]; then
  # Créée une seule fois. Sans elle, on ne peut plus mettre à jour sans perdre la progression.
  mkdir -p "$HERE/signature"; chmod 700 "$HERE/signature"
  head -c 18 /dev/urandom | base64 | tr -d '/+=' > "$PW"; chmod 600 "$PW"
  keytool -genkeypair -keystore "$KS" -alias appli -keyalg RSA -keysize 3072 -validity 36500 \
    -storepass:file "$PW" -keypass:file "$PW" -dname "CN=Ma Omra" >/dev/null 2>&1
fi
# L'application reste légère : voix, modèles et autres gros fichiers vont dans ressources/ (dépôt séparé).
POIDS=$(du -sk "$WEB" | cut -f1); [ "$POIDS" -lt 3000 ] || { echo "❌ Le dossier app pèse $POIDS ko : déplacez les gros fichiers dans ressources/fichiers, puis lancez outils/ressources.py."; exit 1; }
NAME="$(cat version.txt)"; CODE=$(( $(cat version-code.txt 2>/dev/null || echo 0) + 1 ))
# La partie Android a changé ? Alors les tablettes devront installer le nouvel APK (minApk). Sinon, la mise à jour se fait dans l'application.
NATIVE="$(cat AndroidManifest.xml $(find src res -type f | sort) | shasum -a 256 | cut -d' ' -f1)"
if [ "$NATIVE" != "$(cat native-hash.txt 2>/dev/null || true)" ]; then echo "$NATIVE" > native-hash.txt; echo "$CODE" > min-apk.txt; fi
echo "const VERSION_APPLI = '$NAME · n° $CODE';" > "$WEB/version.js"
python3 - "$WEB" "$NAME" "$CODE" "$(cat min-apk.txt)" "$(cat update-url.txt)" "$(cat apk-url.txt)" <<'PY'
import hashlib, json, os, sys
web, name, code, min_apk, update_url, apk_url = sys.argv[1:]
noms = sorted(os.path.relpath(os.path.join(d, f), web) for d, _, l in os.walk(web) for f in l if not f.startswith('.') and os.path.join(d, f) != os.path.join(web, 'version.json'))
lire = lambda f: open(os.path.join(web, f), 'rb').read()
json.dump({'version': name, 'build': int(code), 'minApk': int(min_apk), 'updateUrl': update_url, 'apkUrl': apk_url,
           'files': {f: hashlib.sha256(lire(f)).hexdigest() for f in noms}, 'sizes': {f: len(lire(f)) for f in noms}},
          open(os.path.join(web, 'version.json'), 'w'), indent=1)
PY
B="$HERE/build"; rm -rf "$B"; mkdir -p "$B/classes" "$B/dex" "$B/assets"
cp -R "$WEB" "$B/assets/www"; find "$B/assets" -name '.*' -type f -delete

"$BT/aapt2" compile --dir res -o "$B/res.zip"
"$BT/aapt2" link -o "$B/unsigned.apk" -I "$JAR" --manifest AndroidManifest.xml -R "$B/res.zip" -A "$B/assets" \
  --min-sdk-version 24 --target-sdk-version 34 --version-code "$CODE" --version-name "$NAME"
javac -source 8 -target 8 -classpath "$JAR" -Xlint:-options -d "$B/classes" $(find src -name '*.java')
(cd "$B/classes" && jar cf "$B/classes.jar" .)
"$BT/d8" --release --lib "$JAR" --min-api 24 --output "$B/dex" "$B/classes.jar"
(cd "$B/dex" && zip -q "$B/unsigned.apk" classes.dex)
"$BT/zipalign" -f -p 4 "$B/unsigned.apk" "$B/aligned.apk"
mkdir -p "$HERE/apk"; APK="$HERE/apk/Guide-Omra.apk"
"$BT/apksigner" sign --v4-signing-enabled false --ks "$KS" --ks-key-alias appli --ks-pass "file:$PW" --out "$APK" "$B/aligned.apk"
"$BT/apksigner" verify "$APK"
echo "$CODE" > version-code.txt; rm -rf "$B"
echo "APK prêt : $APK ($NAME, n° $CODE)"
