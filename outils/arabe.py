"""Écrit app/arabe.js : python3 outils/arabe.py
Les textes arabes sont DÉCOUPÉS dans les réponses gardées dans outils/sources/ (Hisn al-Muslim et Quran.com), jamais tapés à la main.
Si un morceau n'est pas retrouvé mot pour mot dans sa source, le script s'arrête."""
import json, os, subprocess, unicodedata
N = lambda t: unicodedata.normalize('NFC', t)   # même texte, signes rangés dans le même ordre
I = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(I, 'sources')
def hisn(n): return N(list(json.loads(open(f'{S}/hisn-{n}.json', encoding='utf-8-sig').read()).values())[0][0]['ARABIC_TEXT'])
def coupe(t, debut, fin):
    debut, fin = N(debut), N(fin); i = t.index(debut); j = t.index(fin, i) + len(fin); return t[i:j].replace('((', '').replace('))', '').replace('[', '').replace(']', '').strip(' ،')
def verset(cle, k, a, b):
    v = json.load(open(f'{S}/quran-{k}.json', encoding='utf8'))['verse']; m = v['text_uthmani'].replace('۞ ', '').split(' ')
    mots = [x for x in m if x not in ('ۖ', 'ۚ')]; seg = {s[0] + 1: s for s in v['audio']['segments']}
    avant = seg[a - 1][3] if a - 1 in seg else 0; de, fin = max(avant, seg[a][2] - 120), seg[b][3] + 60   # jamais un bout du mot d'avant
    # L'appareil télécharge le verset entier chez EveryAyah (externe « coran/… », voir outils/humain.py) et ne joue que de … à … ; rien n'est modifié.
    url = 'coran/' + v['audio']['url'].split('/')[-1]
    return {'ar': ' '.join(mots[a - 1:b]), 'url': url, 'enligne': 'https:' + v['audio']['url'], 'de': de, 'a': fin}
e, s, t, d = hisn(13), hisn(14), hisn(115), hisn(118)
A = {
 'entree': [coupe(e, 'بِسْمِ اللَّهِ', 'رَسُولِ اللَّهِ'), coupe(e, 'اللَّهُمَّ افْتَحْ', 'رَحْمَتِكَ')],
 'refuge': [coupe(e, 'أَعُوذُ', 'الْقَدِيمِ'), coupe(e, 'مِنَ الشَّيْطَانِ', 'الرَّجِيمِ')],
 'talbiya': [coupe(t, 'لَبَّيْكَ اللَّهُمَّ', 'لَبَّيْكَ،'), coupe(t, 'لَبَّيْكَ لاَ', 'لَكَ لَبَّيْكَ'), coupe(t, 'إِنَّ الْحَمْدَ', 'وَالْمُلْكَ'), coupe(t[t.index(N('وَالْمُلْكَ')):], 'لاَ شَرِيكَ', 'لَكَ')],
 'commence': [coupe(d, 'أَبْدَأُ', 'اللَّهُ بِهِ')],
 'safa': [coupe(d, 'لاَ إِلَهَ', 'شَرِيكَ لَهُ'), coupe(d, 'لَهُ الْمُلْكُ', 'قَدِيرٌ'), coupe(d[d.index(N('قَدِيرٌ')):], 'لاَ إِلَهَ', 'وَحْدَهُ'), coupe(d, 'أَنْجَزَ', 'الْأَحْزَابَ وَحْدَهُ')],
 'sortie': [coupe(s, 'بِسْمِ اللَّهِ', 'رَسُولِ اللَّهِ'), coupe(s, 'اللَّهُمَّ إِنِّي', 'فَضْلِك')],
}
C = {'rabbana': verset('rabbana', '2-201', 4, 14), 'maqam': verset('maqam', '2-125', 7, 11), 'versetsafa': verset('versetsafa', '2-158', 1, 6)}
open(os.path.join(I, '..', 'app', 'arabe.js'), 'w', encoding='utf8').write('/* Fichier fabriqué par outils/arabe.py : NE JAMAIS MODIFIER À LA MAIN.\n   ARABE : invocations (Hisn al-Muslim). CORAN : extraits de versets (Quran.com), avec la récitation d\'Al-Husary, de … à … en millisecondes. */\nconst ARABE = ' + json.dumps(A, ensure_ascii=False, indent=1) + ';\nconst CORAN = ' + json.dumps(C, ensure_ascii=False, indent=1) + ';\n')
print(open(os.path.join(I, '..', 'app', 'arabe.js'), encoding='utf8').read())
