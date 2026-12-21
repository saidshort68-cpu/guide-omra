"""Prépare les ressources lourdes (sons, images, vidéos, modèles), publiées à part de l'application : python3 outils/ressources.py
- Source : ressources/fichiers/ (on y ajoute ou remplace un fichier).
- Publié : ressources/site/, où chaque fichier porte son empreinte dans son nom. Une adresse publiée ne change donc jamais de contenu,
  et les anciennes adresses restent valables pour les appareils pas encore à jour.
- La liste est écrite en ligne (site/ressources.json) et dans l'application (app/ressources.js)."""
import hashlib, json, os, re, shutil
ICI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); F = os.path.join(ICI, 'ressources/fichiers'); S = os.path.join(ICI, 'ressources/site')
BASE = 'https://saidshort68-cpu.github.io/guide-omra-ressources/'
os.makedirs(S, exist_ok=True); liste = {}
for d, _, l in os.walk(F):
    for f in l:
        if f.startswith('.'): continue
        p = os.path.join(d, f); n = os.path.relpath(p, F)
        if not re.fullmatch(r'[A-Za-z0-9_-]+(/[A-Za-z0-9_-]+)*\.[a-z0-9]+', n): raise SystemExit('nom refusé : ' + n)
        o = open(p, 'rb').read(); h = hashlib.sha256(o).hexdigest(); liste[n] = [h, len(o)]
        r, e = n.rsplit('.', 1); cible = os.path.join(S, f'{r}.{h[:8]}.{e}')
        if not os.path.exists(cible): os.makedirs(os.path.dirname(cible), exist_ok=True); shutil.copy2(p, cible)
# Fichiers externes : l'appareil les prend chez leur auteur (adresse en 3e valeur). Ils ne sont jamais copiés dans site/.
for n, x in json.load(open(os.path.join(ICI, 'ressources/externes.json'))).items(): liste[n] = x
j = os.path.join(S, 'ressources.json'); avant = json.load(open(j)) if os.path.exists(j) else {'version': 0, 'files': {}}
liste = dict(sorted(liste.items())); change = [n for n in liste if avant['files'].get(n) != liste[n]] + [n for n in avant['files'] if n not in liste]
v = {'app': 'guide-omra', 'version': avant['version'] + bool(change), 'base': BASE, 'files': liste}
if change: json.dump(v, open(j, 'w'), separators=(',', ':'))
open(os.path.join(ICI, 'app/ressources.js'), 'w').write('/* Fichier fabriqué par outils/ressources.py : la liste des ressources téléchargées à part (empreinte, taille). */\nconst RESSOURCES = ' + json.dumps(v, separators=(',', ':')) + ';\n')
print(f"Ressources version {v['version']} : {len(liste)} fichiers, {sum(x[1] for x in liste.values()) / 1e6:.1f} Mo, {len(change)} changement(s).")
