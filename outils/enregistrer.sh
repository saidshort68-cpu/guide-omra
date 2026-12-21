#!/bin/zsh
# Enregistre les phrases manquantes, en trois processus. Usage : outils/enregistrer.sh
cd "${0:a:h}/.."; E="$HOME/Desktop/EDITEUR AUTOMATIQUE"
export HF_HUB_OFFLINE=1 PYTHONDONTWRITEBYTECODE=1 NUMBA_CACHE_DIR="${TMPDIR:-/tmp}/numba-omra" WHISPER_LIB="$E/.venv/lib/python3.13/site-packages"
N=${N:-3}; for i in $(seq 0 $((N-1))); do "$E/.venv-tts/bin/python" outils/voix.py $i $N & done; wait; node outils/liste-voix.js
