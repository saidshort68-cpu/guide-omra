"""Prépare les vraies photos (Wikimedia Commons, licences libres : voir sources/photos/credits.json).
Chaque photo est recadrée au format des dessins (360 × 280, ici ×3) pour que les points numérotés tombent au bon endroit.
python3 outils/photos.py"""
import json, os, subprocess
ICI = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(ICI, 'sources', 'photos'); D = os.path.join(ICI, '..', 'app', 'photos')
# nom : (photo source, centre x, centre y en fraction de l'image, zoom)
PHOTOS = {
    'kaaba': (6, .5, .55, 1), 'pierre': (88, .5, .5, 1.25), 'maqam': (98, .62, .45, 1), 'hijr': (102, .45, .5, 1),
    'safa-panneau': (28, .45, .45, 1.05), 'safa': (40, .55, .5, 1), 'vert': (38, .5, .45, 1), 'cheveux': (71, .4, .5, 1),
    'prier': (213, .5, .5, 1), 'porte': (244, .5, .5, 1), 'tawaf': (183, .4, .4, 1.22), 'kaaba-haut': (103, .5, .5, 1),
    'masa': (69, .5, .5, 1), 'sortie': (146, .5, .45, 1), 'marwa': (25, .5, .5, 1)}
def taille(f): return [int(x) for x in subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', f]).decode().split(',')[:2]]
for nom, (n, cx, cy, z) in PHOTOS.items():
    f = f'{S}/{n}.jpg'; W, H = taille(f); w = min(W, H * 360 / 280) / z; h = w * 280 / 360
    x = min(max(0, W * cx - w / 2), W - w); y = min(max(0, H * cy - h / 2), H - h)
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', f, '-vf', f'crop={w:.0f}:{h:.0f}:{x:.0f}:{y:.0f},scale=1080:840:flags=lanczos', '-q:v', '5', f'{D}/{nom}.jpg'])
# Grande photo de l'accueil (format haut)
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', f'{S}/6.jpg', '-vf', 'scale=1280:-2', '-q:v', '5', f'{D}/accueil.jpg'])
C = json.load(open(f'{S}/credits.json', encoding='utf8')); u = sorted({str(v[0]) for v in PHOTOS.values()} | {'6'}, key=int)
open(f'{D}/../credits-photos.js', 'w', encoding='utf8').write('/* Fichier fabriqué par outils/photos.py */\nconst CREDITS_PHOTOS = ' + json.dumps([[C[n]['auteur'] or 'auteur inconnu', C[n]['licence'], C[n]['page']] for n in u], ensure_ascii=False, indent=1) + ';\n')
print(len(PHOTOS) + 1, 'photos'); subprocess.call(['du', '-sh', D])
