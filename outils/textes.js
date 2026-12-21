// Toutes les phrases à enregistrer. « ar: » = dit en arabe (invocations seulement). Les versets (coran: …) sont volontairement ABSENTS : jamais de voix de synthèse pour le Coran.
const vm = require('vm'), fs = require('fs'), path = require('path'), A = path.join(__dirname, '../app'), c = {};
vm.createContext(c); vm.runInContext(['arabe.js', 'contenu.js'].map(f => fs.readFileSync(path.join(A, f), 'utf8')).join('\n') + `;
const deux = t => typeof t === 'string' ? [t] : [t.h, t.f], F = Object.values(FORMULES);
this.r = [...Object.values(PHRASES), ...TOURS, ...TRAJETS, ...[...ETAPES.flatMap(e => e.pages), ...AIDES].flatMap(p => [...p.v, ...(p.apres || [])].flatMap(x => deux(x[1]))),
  ...F.flatMap(f => f.coran ? [] : f.ar.map(a => 'ar:' + a)), ...F.map(f => PHRASES.veutdire + ' ' + f.fr)]`, c);
module.exports = [...new Set(c.r)]; if (require.main === module) console.log(JSON.stringify(module.exports));
