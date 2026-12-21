// Vérifie que rien ne manque : node outils/verifier.js
const vm = require('vm'), fs = require('fs'), path = require('path'), A = path.join(__dirname, '../app'), c = { console }; vm.createContext(c);
vm.runInContext(['arabe.js', 'contenu.js', 'voix.js', 'scenes.js'].map(f => fs.readFileSync(path.join(A, f), 'utf8')).join('\n') + ';this.r={ETAPES,AIDES,FORMULES,SOURCES,SCENES,VOIX,QUIZ,CORAN,NIVEAUX,COMPTEURS}', c);
const { ETAPES, AIDES, FORMULES, SOURCES, SCENES, VOIX, QUIZ, CORAN, NIVEAUX, COMPTEURS } = c.r, faute = [];
for (const t of require('./textes.js')) if (!VOIX[t] || !fs.existsSync(path.join(A, '../ressources/fichiers/voix', VOIX[t] + '.m4a')) || fs.statSync(path.join(A, '../ressources/fichiers/voix', VOIX[t] + '.m4a')).size < 3000) faute.push('voix : ' + t);
for (const t of Object.keys(VOIX)) for (const k of Object.values(CORAN)) if (t === 'ar:' + k.ar) faute.push('Coran en voix de synthèse : ' + t);
const EXT = JSON.parse(fs.readFileSync(path.join(A, '../ressources/externes.json'), 'utf8'));
for (const k of Object.values(CORAN)) if (!EXT[k.url] || !EXT[k.url][2].endsWith(k.enligne.split('/').pop())) faute.push('récitation : ' + k.url);
for (const [t, [f]] of Object.entries(JSON.parse(fs.readFileSync(path.join(A, 'vrais.js'), 'utf8').replace(/^[^]*?const VRAIS = /, '').replace(/;\s*$/, '')))) if (!EXT[f] || !VOIX[t]) faute.push('vraie voix : ' + t);
let n = 0; for (const p of [...ETAPES.flatMap(e => e.pages), ...AIDES]) { n++;
  if (!p.compteur) for (const s of p.pour ? [p.pour] : ['h', 'f']) { const d = SCENES[p.image]?.(s); if (!d || /undefined|NaN/.test(d)) { faute.push('image : ' + p.image + ' ' + s); continue; }
    const pts = new Set([...d.matchAll(/data-n="(\d)"/g)].map(m => +m[1])), dits = new Set([...p.v, ...(p.apres || [])].map(x => x[0]).filter(Boolean)); for (const x of dits) if (!pts.has(x)) faute.push(`${p.t} (${s}) : le point ${x} n'est pas sur l'image`); if (ETAPES.some(e => e.pages.includes(p))) for (const x of pts) if (!dits.has(x)) faute.push(`${p.t} (${s}) : le point ${x} n'est jamais dit`); }
  for (const k of p.src || []) if (!SOURCES[k]) faute.push('source : ' + k); for (const k of p.dire || []) if (!FORMULES[k]) faute.push('formule : ' + k); if (p.n && !NIVEAUX[p.n]) faute.push('niveau : ' + p.n); }
for (const f of Object.values(FORMULES)) if (f.coran ? !CORAN[f.coran] : f.ar.length !== f.ph.length) faute.push('formule : ' + f.nom);
for (const q of QUIZ) { for (const i of [q.image, q.apres]) if (i && !SCENES[i]) faute.push('révision : image ' + i); for (const v of q.apres ? [] : typeof q.v === 'string' ? [q.v] : [q.v.h, q.v.f]) if (!VOIX[v]) faute.push('révision : voix ' + v); }
console.log(`${n} pages, ${Object.keys(VOIX).length} voix, ${faute.length} problème(s)`); faute.slice(0, 40).forEach(x => console.log(' - ' + x)); process.exitCode = faute.length ? 1 : 0;
