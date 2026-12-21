#!/bin/bash
# Crée les deux dépôts publics et leurs sites. Une seule fois, avec l'accord de l'utilisateur : tout ce qui y est envoyé est public.
set -euo pipefail
cd "$(dirname "$0")/.."; GH="$(command -v gh || echo "$HOME/.local/bin/gh")"; COMPTE=saidshort68-cpu; SLUG=guide-omra
for D in . ressources; do R="$SLUG"; [ $D = ressources ] && R="$SLUG-ressources"
  "$GH" repo create "$COMPTE/$R" --public --description "Ma Omra$([ $D = ressources ] && echo ' : ressources')"
  git -C $D remote add origin "https://github.com/$COMPTE/$R.git"; "$GH" api -X POST "repos/$COMPTE/$R/pages" -f build_type=workflow --jq .html_url
done
