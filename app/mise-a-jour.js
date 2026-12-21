/* Un seul bouton, touché par le parent, vérifie deux endroits : l'application et ses ressources. Rien ne se met à jour tout seul. */
const MiseAJour = (() => {
  const PONT = window.AndroidBridge && window.CLE_PONT ? { b:window.AndroidBridge, k:window.CLE_PONT } : null; let texte, zone, etat = 'repos', appli = {}, res = null, recu = null, part = 0, raison = '';
  const TEXTES = () => ({ repos:'Rien ne change sans votre accord.', cherche:'Je regarde...', ajour:'✅ Tout est à jour.', ressources:`🎵 Nouveaux fichiers : ${res?.n}.`, prises:'✅ Les nouveaux fichiers arrivent.', dispo:`✨ La version ${appli.version} est disponible. Vos données sont gardées.`,
    apk:`✨ La version ${appli.version} est disponible. Téléchargez-la, puis ouvrez le fichier. Vos données sont gardées.`, marche:`Mise à jour en cours : ${part} %.`, prete:'✅ La nouvelle version est prête.', horsligne:'📶 Pas d\'Internet. Rien n\'a changé.', muet:'❌ Le site ne répond pas. Réessayez plus tard.',
    echec:{ place:'💾 Pas assez de place. Rien n\'a changé.', reseau:'📶 Wi-Fi coupé. Rien n\'a changé, la mise à jour reprendra au même endroit.' }[raison] || '❌ La mise à jour n\'a pas pu se faire. Rien n\'a changé.' });
  const BOUTONS = { ressources:['🎵 Télécharger les nouveaux fichiers', () => { Ressources.adopter(res.liste); aller('prises'); }], dispo:['✨ Mettre à jour', () => { if (res?.n) Ressources.adopter(res.liste); part = 0; aller('marche'); PONT.b.installUpdate(PONT.k); }], apk:['📥 Télécharger la nouvelle version', () => PONT.b.openApk(PONT.k)], prete:['🔄 Redémarrer', () => PONT.b.reload(PONT.k)], cherche:null, marche:null };
  function aller(e) { etat = e; if (!texte) return; texte.textContent = (typeof VERSION_APPLI === 'string' ? `Version ${VERSION_APPLI}. ` : '') + TEXTES()[e]; zone.replaceChildren(); const b = e in BOUTONS ? BOUTONS[e] : ['🔍 Vérifier les mises à jour', verifier]; if (b) { const x = document.createElement('button'); x.textContent = b[0]; x.onclick = b[1]; zone.append(x); } }
  async function verifier() {
    aller('cherche'); const a = PONT ? new Promise(ok => { recu = ok; setTimeout(() => ok({ ok:false }), 25000); PONT.b.checkUpdate(PONT.k); }) : { ok:true, nouvelle:false };
    [appli, res] = await Promise.all([a, Ressources.chercher()]);
    aller(appli.ok && appli.nouvelle ? (appli.apk ? 'apk' : 'dispo') : res.ok && res.n ? 'ressources' : appli.ok && res.ok ? 'ajour' : appli.reseau === false || res.reseau === false ? 'muet' : 'horsligne');
  }
  // Appelés par MainActivity.java.
  window.__majVue = r => recu?.(r); window.__majAvance = (k, n) => { part = n ? Math.floor(k / n * 100) : 0; aller('marche'); }; window.__majFinie = (ok, r) => { raison = r || ''; aller(ok ? 'prete' : 'echec'); };
  return { installer(t, z) { texte = t; zone = z; aller('repos'); } };
})();
