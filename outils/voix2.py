"""Nouvelle voix du guide : VoxCPM2 (Apache-2.0), version Mac mlx-community/VoxCPM2-8bit. Ne sert JAMAIS pour le Coran.
  outils/.venv-voix/bin/python outils/voix2.py essais          → quelques voix à écouter (outils/essais/)
  outils/.venv-voix/bin/python outils/voix2.py tout <part> <parts>   → toutes les phrases, avec la voix choisie (outils/voix-ref.wav + voix-ref.txt)
La voix choisie est gardée comme modèle, pour que toutes les phrases aient la même voix."""
import sys, os, re, json, subprocess, hashlib, numpy as np
import mlx.core as mx
from mlx_audio.tts.utils import load_model
ICI = os.path.dirname(os.path.abspath(__file__)); APP = os.path.join(ICI, '..', 'app')
M = os.path.expanduser('~/.cache/guide-omra/VoxCPM2-8bit')
nom = lambda t: hashlib.sha1(t.encode()).hexdigest()[:12]
def oral(t):   # seulement pour la voix, jamais à l'écran
    for a, b in [('’', "'"), ('‘', "'"), ('«', ''), ('»', ''), ('...', ',')]: t = t.replace(a, b)
    # Mots arabes écrits comme ils se disent, pour que la voix française les prononce bien (à l'écran rien ne change).
    for a, b in [(r'\bOmra\b', 'Oumra'), (r'\bMarwa\b', 'Maroua'), (r'\bihram\b', 'i-hrâm'), (r'\bNusuk\b', 'Nousouk')]: t = re.sub(a, b, t)
    t = re.sub(r'\s+', ' ', t).strip(); return t if t[-1] in '.!?' else t.rstrip(',:') + '.'
m = load_model(M)
def dire(texte, **k):
    a = [np.array(r.audio) for r in m.generate(texte, **k)]; return np.concatenate(a).astype(np.float32), m.sample_rate
def ecrire(x, sr, f):
    x = x / max(1e-6, np.abs(x).max()) * .89; t = f + '.tmp.wav'
    import wave
    with wave.open(t, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((x * 32767).astype('<i2').tobytes())
    if f.endswith('.wav'): os.replace(t, f); return
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', t, '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,adelay=60,apad=pad_dur=0.3,loudnorm=I=-17:TP=-1.5', '-ar', '44100', '-ac', '1', '-c:a', 'aac', '-b:a', '64k', f]); os.remove(t)
if sys.argv[1] == 'essais':
    E = os.path.join(ICI, 'essais'); os.makedirs(E, exist_ok=True)
    texte = "Bienvenue. Maintenant, dites la talbiya à voix haute : Labbayka Allâhoumma labbayk. Puis on fait le tawaf autour de la Kaaba, et le sa'i entre Safa et Marwa."
    VOIX = json.loads(os.environ.get('VOIX_ESSAIS') or json.dumps({
        'A': 'A warm, gentle French woman in her thirties, calm and clear, speaking slowly like a kind teacher',
        'B': 'A calm, warm French man in his forties with a soft, reassuring voice, speaking slowly and clearly',
        'C': 'A friendly young French woman with a bright, soft voice, natural and smiling',
        'D': 'A serene older French man with a deep, kind and patient voice, speaking slowly'}))
    for k, d in VOIX.items():
        x, sr = dire(texte, instruct=d, cfg_value=2.0, inference_timesteps=10); ecrire(x, sr, f'{E}/voix-{k}.wav'); print(k, round(len(x) / sr, 1), 's', flush=True)
else:
    part, parts = int(sys.argv[2]), int(sys.argv[3]); ref = os.path.join(ICI, 'voix-ref.wav'); rt = open(os.path.join(ICI, 'voix-ref.txt'), encoding='utf8').read().strip()
    textes = json.loads(subprocess.check_output(['node', os.path.join(ICI, 'textes.js')])); D = os.environ.get('SORTIE') or os.path.join(ICI, 'voix-nouvelle'); os.makedirs(D, exist_ok=True)
    if os.environ.get('SEULES'): textes = [t for t in textes if t in set(json.load(open(os.environ['SEULES'], encoding='utf8')))]
    if os.environ.get('GRAINE'): mx.random.seed(int(os.environ['GRAINE']))
    REFAIRE = os.environ.get('REFAIRE') == '1'
    for t in textes[part::parts]:
        f = os.path.join(D, nom(t) + '.m4a')
        if os.path.exists(f) and not REFAIRE: continue
        # Arabe : on s'arrête sur la dernière lettre de chaque groupe (pause), comme à l'oral : « Allâhou akbar », pas « akbarou ». Le texte affiché ne change pas.
        dit = re.sub(r'[\u064b-\u0650\u0652]+(?=\s*(?:[،,.]|$))', '', t[3:]) if t.startswith('ar:') else oral(t)
        x, sr = dire(dit, prompt_audio=ref, prompt_text=rt, ref_audio=ref, cfg_value=2.0, inference_timesteps=10); ecrire(x, sr, f)
        print(json.dumps({'t': t, 'd': round(len(x) / sr, 1)}, ensure_ascii=False), flush=True)
    print('FINI', part, flush=True)
