#!/bin/bash
# Publie tout : ressources (si changées), puis application, puis APK, puis vérifie. Usage : outils/publier.sh "ce qui change"
# À lancer seulement avec l'accord de l'utilisateur. Changer d'abord le nom dans android/version.txt.
set -euo pipefail
cd "$(dirname "$0")/.."; GH="$(command -v gh || echo "$HOME/.local/bin/gh")"; COMPTE=saidshort68-cpu; SLUG=guide-omra; NOTES="${1:?Indiquez ce qui change}"
stop() { echo "❌ $1"; exit 1; }
"$GH" auth status >/dev/null 2>&1 || stop "GitHub n'est pas connecté : $GH auth login --web"
[ "$(git branch --show-current)" = main ] || stop "La production se publie depuis main."
# Garde-fou, dans le dossier courant : noms de fichiers interdits, adresses, chemins, clés, mots privés.
controler() {
  local noms ajouts; noms="$(git diff --cached --name-only --diff-filter=d)"; ajouts="$(git diff --cached | grep -aE '^\+' || true)"
  if grep -E "signature/|\.jks|\.keystore|mot-de-passe|\.apk$|(^|/)CLAUDE\.md|(^|/)\.env" <<<"$noms"; then git reset -q; stop "Fichier interdit."; fi
  if grep -aiE "@(gmail|hotmail|outlook|yahoo|icloud|live)\.|/Users/[a-z]|gh[pousr]_[A-Za-z0-9]{20}|github_pat_[A-Za-z0-9]|BEGIN [A-Z ]*PRIVATE KEY" <<<"$ajouts"; then git reset -q; stop "Information personnelle ou clé."; fi
  if [ -s "$1" ] && grep -aiqFf <(grep -v '^ *$' "$1") <<<"$ajouts"; then git reset -q; stop "Un mot privé de outils/mots-interdits.txt est présent."; fi
}
attendre() { for _ in $(seq 48); do curl -s -m 8 "$1?t=$RANDOM" | grep -qE "$2" && return; sleep 5; done; stop "$1 n'est pas encore à jour."; }
MOTS="$PWD/outils/mots-interdits.txt"; SITE="https://$COMPTE.github.io/$SLUG"
# 1. Les ressources d'abord : l'application en a besoin.
python3 outils/ressources.py; V="$(python3 -c 'import json;print(json.load(open("ressources/site/ressources.json"))["version"])')"
(cd ressources; git add -A; controler "$MOTS"; git diff --cached --quiet || git commit -q -m "Ressources version $V"; git push -q origin main); attendre "$SITE-ressources/ressources.json" "\"version\": ?$V,"
# 2. L'application.
android/build-apk.sh; CODE="$(cat android/version-code.txt)"; NAME="$(cat android/version.txt)"
git add -A; controler "$MOTS"; git commit -q -m "Version $NAME (n° $CODE) : $NOTES"; git push -q origin main; attendre "$SITE/version.json" "\"build\": $CODE,"
# 3. L'APK : le nom du fichier ne change jamais, pour garder le même lien.
"$GH" release create "v$CODE" android/apk/Guide-Omra.apk --repo "$COMPTE/$SLUG" --target "$(git rev-parse HEAD)" --title "Ma Omra $NAME (n° $CODE)" --notes "$NOTES" --latest
T="$(mktemp -d)"; curl -sL -o "$T/v.apk" "$(cat android/apk-url.txt)"; cmp "$T/v.apk" android/apk/Guide-Omra.apk || stop "L'APK en ligne est différent."
echo "✅ $NAME (n° $CODE) publiée et vérifiée. Dans l'application : Espace parent → Vérifier les mises à jour."
