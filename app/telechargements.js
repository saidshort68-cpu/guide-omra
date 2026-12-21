/* Les ressources lourdes : téléchargées une fois, gardées dans l'appareil, reprises à l'octet près après une coupure.
   Usage : Ressources.demarrer() ; const src = await Ressources.obtenir('voix/bonjour.m4a') ; Ressources.suivre(b => ...).
   Règles : rien n'est gardé sans empreinte correcte ; un fichier demandé passe devant ; un fichier n'est jamais pris deux fois en même temps ;
   l'ancienne version d'un fichier sert encore tant que la nouvelle n'est pas arrivée. */
const Ressources = (() => {
  const NOM = RESSOURCES.app + '-ressources', EN_COURS = RESSOURCES.app + '-en-cours', CLE = RESSOURCES.app + '-liste', MUET = 12000;
  const bonne = l => l && l.app === RESSOURCES.app && l.version > 0 && l.files && Object.entries(l.files).every(([n, f]) => /^[\w-]+(\/[\w-]+)*\.[a-z0-9]+$/.test(n) && /^[0-9a-f]{64}$/.test(f[0]) && f[1] > 0 && (f[2] === undefined || /^https:\/\/[\w.-]+\/[\w./-]+$/.test(f[2]))) ? l : null;
  let active = RESSOURCES; try { const l = bonne(JSON.parse(localStorage.getItem(CLE))); if (l && l.version > active.version) active = l; } catch {}
  const adresse = (n, l = active) => l.files[n] && (l.files[n][2] || RESSOURCES.base + n.replace(/(\.\w+)$/, '.' + l.files[n][0].slice(0, 8) + '$1')), noms = () => Object.keys(active.files);
  const la = new Set(), anciens = {}, locaux = {}, recus = {}, enVol = new Map(), perdus = {}, abonnes = new Set(); let boite, cours, devant = [], ouvriers = 0, rates = 0, jusqua = 0, pleine = false, minuterie = 0;
  const pause = ms => new Promise(r => setTimeout(r, ms)), manque = () => noms().filter(n => !la.has(adresse(n)));
  function bilan() {
    const r = manque(), t = n => active.files[n][1], total = noms().reduce((a, n) => a + t(n), 0), octets = total - r.reduce((a, n) => a + t(n) - Math.min(t(n), recus[adresse(n)] || 0), 0);
    return { etat:!r.length ? 'ok' : pleine ? 'place' : r.every(n => perdus[n] >= 3) ? 'incomplet' : rates || navigator.onLine === false ? 'attente' : 'marche', manque:r.length, octets, total, part:r.length ? Math.min(99, Math.floor(octets / total * 100)) : 100 };
  }
  const prevenir = () => abonnes.forEach(f => f(bilan())), suivre = f => { abonnes.add(f); f(bilan()); return () => abonnes.delete(f); };
  const empreinte = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await b.arrayBuffer()))].map(x => x.toString(16).padStart(2, '0')).join('');
  const morceau = (u, k) => u + '?morceau=' + k; async function oublier(u) { for (let k = 0; await cours.delete(morceau(u, k)); k++); delete recus[u]; }
  async function recevoir(n) {
    const u = adresse(n), [h, t] = active.files[n], bouts = []; let k = 0, garde = 0, recu = 0, attente = Promise.resolve();
    for (let r; (r = await cours.match(morceau(u, k))); k++) { const b = await r.blob(); bouts.push(b); recu += b.size; } garde = bouts.length;
    if (recu > t) { await oublier(u); throw new Error('recommencer'); }
    const depart = recu, poser = () => { const neuf = bouts.slice(garde); if (!neuf.length) return attente; garde = bouts.length; const i = k++; return attente = attente.then(() => cours.put(morceau(u, i), new Response(new Blob(neuf)))); };
    if (recu < t) {
      const c = new AbortController(); let chien; const vivant = () => { clearTimeout(chien); chien = setTimeout(() => c.abort(), MUET); }; vivant();
      try {
        const r = await fetch(u, { signal:c.signal, cache:'no-store', ...(recu ? { headers:{ Range:`bytes=${recu}-` } } : {}) }); if (!r.ok) throw Object.assign(new Error('site ' + r.status), { code:r.status });
        if (recu && r.status !== 206) { await oublier(u); bouts.length = 0; k = garde = recu = 0; }
        const flux = r.body.getReader(); let depuis = 0; for (;;) { const { done, value } = await flux.read(); if (done) break; vivant(); bouts.push(value); recu += value.length; depuis += value.length; recus[u] = recu; if (depuis >= (t > 2e6 ? 5e5 : 5e4)) { depuis = 0; poser(); prevenir(); } }
        if (recu < t) throw new Error('coupé');
      } catch (e) { await poser(); if (recu > depart) e.avance = true; throw e; } finally { clearTimeout(chien); await attente; }
    }
    const b = new Blob(bouts); if (b.size !== t || await empreinte(b) !== h) { await oublier(u); throw Object.assign(new Error('abîmé'), { abime:true }); }
    await boite.put(u, new Response(b, { headers:{ 'Content-Type':{ m4a:'audio/mp4', mp3:'audio/mpeg', ogg:'audio/ogg', mp4:'video/mp4', jpg:'image/jpeg', png:'image/png', webp:'image/webp', wasm:'application/wasm' }[n.split('.').pop()] || 'application/octet-stream' } }));
    await oublier(u); la.add(u); const v = anciens[n]; if (v) { delete anciens[n]; setTimeout(() => { boite.delete(v); if (locaux[v]) URL.revokeObjectURL(locaux[v]); delete locaux[v]; }, 60000); }
  }
  function un(n) {
    const u = adresse(n); if (enVol.has(u)) return enVol.get(u);
    const p = recevoir(n).then(() => { rates = jusqua = 0; pleine = false; delete perdus[n]; }, e => {
      if (e.name === 'QuotaExceededError') pleine = true; else if ([403, 404, 410].includes(e.code) || e.abime) perdus[n] = (perdus[n] || 0) + 1;
      else if (e.avance) jusqua = Date.now() + 300; else if (jusqua < Date.now()) jusqua = Date.now() + Math.min(60000, 1000 * 2 ** ++rates); throw e; }).finally(() => { enVol.delete(u); prevenir(); });
    enVol.set(u, p); p.catch(() => {}); return p;
  }
  const suivant = () => { if (pleine || jusqua > Date.now()) return; const libre = n => active.files[n] && !la.has(adresse(n)) && !enVol.has(adresse(n)) && !(perdus[n] >= 3); return devant.find(libre) || noms().find(libre); };
  async function ouvrier() { ouvriers++; for (let n; (n = suivant());) await un(n).catch(() => {}); ouvriers--; clearTimeout(minuterie); if (!ouvriers && !pleine && manque().some(n => !(perdus[n] >= 3))) minuterie = setTimeout(travailler, Math.max(300, jusqua - Date.now())); }
  function travailler() { while (ouvriers < 3 && suivant()) { const avant = enVol.size; ouvrier(); if (enVol.size === avant) break; } prevenir(); if (!ouvriers && jusqua > Date.now()) { clearTimeout(minuterie); minuterie = setTimeout(travailler, jusqua - Date.now()); } }
  const relancer = () => { rates = jusqua = 0; pleine = false; Object.keys(perdus).forEach(n => delete perdus[n]); if (boite) travailler(); };
  const ouverture = (async () => {
    [boite, cours] = await Promise.all([caches.open(NOM), caches.open(EN_COURS)]); const voulus = new Map(noms().map(n => [adresse(n), n]));
    const cles = (await boite.keys()).map(r => r.url); cles.forEach(u => voulus.has(u) && la.add(u));
    for (const u of cles) if (!voulus.has(u)) { const n = u.slice(RESSOURCES.base.length).replace(/\.[0-9a-f]{8}(\.\w+)$/, '$1'); if (active.files[n] && !la.has(adresse(n))) anciens[n] = u; else boite.delete(u); }
    navigator.storage?.persist?.().catch(() => {});
  })();
  async function demarrer() { const vide = await ouverture.then(() => !la.size); if (vide) { const r = await chercher(6000); if (r.ok) adopter(r.liste); } travailler(); }
  async function obtenir(n) {
    await ouverture; const u = () => la.has(adresse(n)) ? adresse(n) : anciens[n];
    if (!u()) { devant = [n, ...devant.filter(x => x !== n)]; delete perdus[n]; for (let k = 0; !u(); k++) try { await un(n); } catch (e) { if (k >= 3 || pleine) throw e; await pause(600 * (k + 1)); } }
    const v = u(); return locaux[v] ||= URL.createObjectURL(await (await boite.match(v)).blob());
  }
  // Du nouveau dans le dépôt des ressources ? Appelé seulement quand le parent vérifie, ou au tout premier lancement.
  async function chercher(ms = 10000) {
    const c = new AbortController(), m = setTimeout(() => c.abort(), ms);
    try { const r = await fetch(RESSOURCES.base + 'ressources.json?t=' + Date.now(), { cache:'no-store', signal:c.signal }), l = r.ok && bonne(await r.json()); if (!l) return { ok:false, reseau:false };
      const change = l.version > active.version ? Object.keys(l.files).filter(n => active.files[n]?.[0] !== l.files[n][0]) : []; return { ok:true, liste:l, n:change.length, octets:change.reduce((a, n) => a + l.files[n][1], 0) };
    } catch { return { ok:false }; } finally { clearTimeout(m); }
  }
  function adopter(l) { if (!bonne(l) || l.version <= active.version) return; const avant = Object.fromEntries(noms().map(n => [n, adresse(n)])); active = l; localStorage.setItem(CLE, JSON.stringify(l)); for (const n in avant) if (adresse(n) !== avant[n] && la.has(avant[n])) anciens[n] = avant[n]; relancer(); }
  addEventListener('online', relancer); document.addEventListener('visibilitychange', () => { if (!document.hidden && manque().length) relancer(); });
  return { demarrer, obtenir, suivre, bilan, relancer, chercher, adopter };
})();
