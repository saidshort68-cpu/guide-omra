"""Fabrique les enregistrements du guide : python outils/voix.py <part> <parts>
Modèle XTTS v2 (usage non commercial, https://tts-hub.github.io/cpml/LICENSE.txt). Ne sert JAMAIS pour le Coran.
Chaque phrase est réécoutée par Whisper ; si le texte n'est pas reconnu, elle est refaite."""
import sys, os, re, json, subprocess, hashlib, wave, unicodedata, difflib, time
import numpy as np, torch
from TTS.tts.configs.xtts_config import XttsConfig
from TTS.tts.models.xtts import Xtts
ICI = os.path.dirname(os.path.abspath(__file__)); APP = os.path.join(ICI, '..', 'app'); SORTIE = os.path.join(ICI, '..', 'ressources', 'fichiers', 'voix')
VOIX = os.environ.get('VOIX', 'Alison Dietlinde')
H = os.path.expanduser('~/.cache/huggingface/hub/models--tts-hub--XTTS-v2/snapshots/345b56f6fbe25cca7103f7f34e471b8fe8e4945f')
TON = 2 ** (float(os.environ.get('TON', '0')) / 12)   # pour éclaircir une voix, en demi-tons
os.makedirs(SORTIE, exist_ok=True)
part, parts = int(sys.argv[1]), int(sys.argv[2])
FILTRE = set(json.load(open(os.environ['A_REFAIRE']))) if os.environ.get('A_REFAIRE') else None   # phrases à refaire même si elles existent
textes = json.loads(subprocess.check_output(['node', os.path.join(ICI, 'textes.js')]))
if FILTRE: textes = [t for t in textes if t in FILTRE]
nom = lambda t: hashlib.sha1(t.encode()).hexdigest()[:12]
# Pour que la conteuse prononce bien : seulement dans la voix, jamais à l'écran.
def oral(t):
    for a, b in [('’', "'"), ('‘', ''), ('«', ''), ('»', ''), ("rak'at", 'rakaates'), ("sa'i", 'sahi'), ('miqat', 'mikate'), ('tawaf', 'taouaf'), ('ghusl', 'rhousl'), ('Nusuk', 'Noussouk'), ('niqab', 'nikab'), ('Marwa', 'Maroua'), ('Fatiha', 'Fatihha'), ('sourate Al-Ikhlas', 'sourate al Ikhlass'), ('sourate Al-Kafiroune', 'sourate al Kafiroune'), ('Djeddah', 'Djedda'), ('...', ',')]: t = t.replace(a, b)
    t = re.sub(r'\s+([,.])', r'\1', t); t = re.sub(r',\s*([.!?])', r'\1', t); t = re.sub(r',\s*,', ',', t); t = re.sub(r'\s+', ' ', t).strip()
    return t if t[-1] in '.!?' else t.rstrip(',:') + '.'
plat = lambda t: re.sub(r'[^a-z0-9 ]', '', re.sub(r"['’-]", ' ', unicodedata.normalize('NFD', t.lower()).encode('ascii', 'ignore').decode()))
def plat_ar(t):
    t = re.sub('[\u064b-\u0652\u0640]', '', t)
    for a, b in ('أا', 'إا', 'آا', 'ىي', 'ةه'): t = t.replace(a, b)
    return re.sub('[^\u0621-\u064a]', '', t)
c = XttsConfig(); c.load_json(H + '/config.json'); m = Xtts.init_from_config(c); m.load_checkpoint(c, checkpoint_dir=H, eval=True); torch.set_num_threads(3)
sp = m.speaker_manager.speakers[VOIX]
sys.path.append(os.environ['WHISPER_LIB']) if os.environ.get('WHISPER_LIB') else None
import whisper; W = whisper.load_model(os.environ.get('WHISPER', 'small'))
for t in textes[part::parts]:
    dst = os.path.join(SORTIE, nom(t) + '.m4a')
    if os.path.exists(dst) and not (FILTRE and t in FILTRE): continue
    ar = t.startswith('ar:'); langue = 'ar' if ar else 'fr'; dit = t[3:] if ar else oral(t); mieux = (-1, None, '')
    for graine in map(int, os.environ.get('GRAINES', '21,7,42,99,5,13').split(',')):
        torch.manual_seed(graine)
        x = np.asarray(m.inference(dit, langue, sp['gpt_cond_latent'], sp['speaker_embedding'], temperature=.7 if ar else .75, speed=1.0, repetition_penalty=5.0)['wav'], dtype=np.float32)
        x = x / max(1e-6, np.abs(x).max()) * .89
        y = np.interp(np.arange(0, len(x), 1.5 * TON), np.arange(len(x)), x).astype(np.float32)
        lu = W.transcribe(y, language=langue, fp16=False, temperature=0)['text']
        a, b = (plat_ar(dit), plat_ar(lu)) if ar else (plat(dit), plat(lu)); note = difflib.SequenceMatcher(None, a.replace(' ', ''), b.replace(' ', '')).ratio()
        lent = len(x) / 24000 / TON / max(6, len(a))
        if lent > (.3 if ar else .17): note -= .15           # trop long : la voix a ajouté quelque chose
        note -= .15 * (1 - difflib.SequenceMatcher(None, a.replace(' ', '')[-6:], b.replace(' ', '')[-6:]).ratio())   # fin de phrase : pas de son en trop
        if note > mieux[0]: mieux = (note, x, lu)
        if note > float(os.environ.get('SEUIL', '.93')): break
    f = np.linspace(1, 0, 1200); y = mieux[1].copy(); y[-1200:] *= f; x = np.concatenate([np.zeros(1200), y, np.zeros(6000)]); tmp = f'{dst}.{part}.wav'
    with wave.open(tmp, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(round(24000 * TON)); w.writeframes((x * 32767).astype('<i2').tobytes())
    subprocess.check_call(['afconvert', '-f', 'm4af', '-d', 'aac@24000', '-b', '56000', tmp, dst]); os.remove(tmp)
    print(json.dumps({'n': round(mieux[0], 2), 'd': round(len(x) / 24000 / TON, 1), 't': t, 'lu': mieux[2].strip()}, ensure_ascii=False), flush=True)
print('FINI', part, flush=True)
