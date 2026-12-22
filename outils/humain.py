"""Vraies voix arabes (hisnmuslim.com) et récitation d'Al-Husary (EveryAyah) : leurs droits ne sont pas connus, donc elles ne sont
JAMAIS mises sur GitHub. Chaque appareil prend le fichier original chez son auteur (une fois, gardé pour jouer sans Internet)
et ne joue que le passage utile, de … à … en millisecondes.
python3 outils/humain.py   → app/vrais.js et ressources/externes.json, puis python3 outils/ressources.py.
Chaque passage correspond mot pour mot au texte de app/arabe.js. Coupes vérifiées au silence (pas avec Whisper, qui entend mal ce récitateur)."""
import json, os, re, hashlib
ICI = os.path.dirname(os.path.abspath(__file__)); APP = os.path.join(ICI, '..', 'app'); S = os.path.join(ICI, 'sources')
js = open(os.path.join(APP, 'arabe.js'), encoding='utf8').read()
ARABE = json.loads(re.search(r'const ARABE = (\{.*?\n\});', js, re.S).group(1))
COUPES = {  # formule : (fichier, [(début, fin) en secondes])
    'talbiya': ('233', [(9.12, 11.62), (11.97, 14.95), (15.18, 18.95), (19.2, 21.7)]),
    'entree': ('20', [(17.38, 22.5), (23.56, 26.7)]),
    'sortie': ('21', [(5.6, 11.05), (11.95, 14.85)]),
    'commence': ('236', [(16.08, 19.25)]),
    'safa': ('236', [(32.38, 37.02), (37.02, 41.95), (42.3, 45.92), (45.95, 52.65)])}
vrais, ext = {}, {}
def externe(nom, chemin, url):
    o = open(chemin, 'rb').read(); ext[nom] = [hashlib.sha256(o).hexdigest(), len(o), url]
for cle, (f, l) in COUPES.items():
    assert len(l) == len(ARABE[cle]), cle
    externe(f'hisn/{f}.mp3', f'{S}/humain/{f}.mp3', f'https://www.hisnmuslim.com/audio/ar/{f}.mp3')
    for t, (a, b) in zip(ARABE[cle], l): vrais['ar:' + t] = [f'hisn/{f}.mp3', round(a * 1000), round(b * 1000)]
# Phrases seules (texte de app/contenu.js) : « Allâhou akbar » = le 3e takbir de l'invocation du voyage n° 207, qui finit sur une pause.
SEULES = {'اللَّهُ أَكْبَرُ': ('207', 9.10, 10.95)}
for t, (f, a, b) in SEULES.items():
    assert f"'{t}'" in open(os.path.join(APP, 'contenu.js'), encoding='utf8').read(), t
    externe(f'hisn/{f}.mp3', f'{S}/humain/{f}.mp3', f'https://www.hisnmuslim.com/audio/ar/{f}.mp3'); vrais['ar:' + t] = [f'hisn/{f}.mp3', round(a * 1000), round(b * 1000)]
for f in sorted(os.listdir(f'{S}/recitation')):
    if f.endswith('.mp3'): externe(f'coran/{f}', f'{S}/recitation/{f}', f'https://mirrors.quranicaudio.com/everyayah/Husary_64kbps/{f}')
open(os.path.join(APP, 'vrais.js'), 'w', encoding='utf8').write('/* Fichier fabriqué par outils/humain.py : phrase arabe → [enregistrement d\'une vraie personne, de, à (ms)] */\nconst VRAIS = ' + json.dumps(vrais, ensure_ascii=False, indent=1) + ';\n')
json.dump(ext, open(os.path.join(ICI, '..', 'ressources', 'externes.json'), 'w'), indent=1)
print(len(vrais), 'phrases vraies,', len(ext), 'fichiers externes')
