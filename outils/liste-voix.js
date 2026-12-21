// Écrit app/voix.js : la liste des phrases enregistrées. node outils/liste-voix.js
const fs = require('fs'), path = require('path'), cr = require('crypto'), A = path.join(__dirname, '../app'), v = {}, manque = [];
for (const t of require('./textes.js')) { const n = cr.createHash('sha1').update(t).digest('hex').slice(0, 12); fs.existsSync(path.join(A, '../ressources/fichiers/voix', n + '.m4a')) ? v[t] = n : manque.push(t); }   // les vraies voix (app/vrais.js) passent avant, celle-ci sert si elles manquent
fs.writeFileSync(path.join(A, 'voix.js'), '/* Fichier fabriqué par outils/liste-voix.js : phrase → enregistrement dans voix/ */\nconst VOIX = ' + JSON.stringify(v, null, 1) + ';\n');
console.log(Object.keys(v).length + ' voix, ' + manque.length + ' manquantes'); if (manque.length < 12) console.log(manque.join('\n'));
