/* Guide de la Omra. État gardé sur le téléphone seulement : homme ou femme, page en cours, tours et trajets. */
const CLE = 'guide-omra', $ = q => document.querySelector(q), app = $('#app');
const S = Object.assign({ sexe: null, e: 0, p: 0, loin: 0, tours: 0, trajets: 0, muet: false, appris: [] }, (() => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; } })());
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch {} };
const mien = t => typeof t === 'string' ? t : t[S.sexe || 'h'];
const pages = e => ETAPES[e].pages.filter(p => !p.pour || p.pour === S.sexe);
const aides = () => AIDES.filter(a => !a.pour || a.pour === S.sexe);

/* ---------- Voix ---------- */
const voix = new Audio(), recit = new Audio(); let jeton = 0;
function taire() { jeton++; voix.pause(); recit.pause(); document.querySelectorAll('.actif').forEach(x => x.classList.remove('actif')); document.body.classList.remove('parle', 'pointe'); }
const jouer = (a, url) => new Promise(fin => {
  a.onended = () => fin(true); a.onerror = () => fin(false); a.onpause = () => { if (!a.ended) fin(false); };
  a.src = url; a.play().catch(() => fin(false));
});
/* Une phrase : d'abord la vraie voix (passage d'un enregistrement pris chez son auteur), sinon la voix de l'application.
   Les fichiers viennent de Ressources : téléchargés une fois, gardés dans l'appareil. */
async function dire(t) {
  const j = jeton, v = VRAIS[t];
  if (v) { try { const u = await Ressources.obtenir(v[0]); if (j !== jeton) return false; recit.volume = .75; const ok = await extrait(u, v[1], v[2]); recit.volume = 1; if (ok === true || j !== jeton) return ok === true; } catch {} if (j !== jeton) return false; }
  const n = VOIX[t]; if (!n) { console.error('Voix manquante : ' + t); return false; }
  let u; try { u = await Ressources.obtenir(`voix/${n}.m4a`); } catch { return false; } return j === jeton && jouer(voix, u);
}
// Un verset : toujours la récitation d'Al-Husary, seulement l'extrait utile. Fichier gardé dans l'application ; s'il manque, on le lit par Internet.
async function reciter(cle) { const j = jeton, c = CORAN[cle]; let ok = false; try { const u = await Ressources.obtenir(c.url); if (j !== jeton) return false; ok = await extrait(u, c.de, c.a); } catch {} return ok || (j === jeton && await extrait(c.enligne, c.de, c.a)); }
function extrait(url, de, a) {
  return new Promise(fin => {
    let garde = 0, fini = false; const stop = ok => { if (fini) return; fini = true; clearInterval(garde); clearTimeout(lent); recit.onplaying = recit.onerror = recit.onpause = recit.onended = recit.onloadedmetadata = null; recit.pause(); fin(ok); }, lent = setTimeout(() => stop(false), 9000);
    recit.onerror = () => stop(false); recit.onended = () => stop(true);
    recit.onplaying = () => { clearTimeout(lent); recit.onpause = () => { if (!recit.ended) stop('coupe'); }; clearInterval(garde); garde = setInterval(() => { if (recit.currentTime * 1000 >= a) stop(true); }, 40); };
    // On se place au début du passage avant de jouer (marche aussi pour un fichier gardé dans l'appareil).
    const go = () => recit.play().catch(() => stop(false)); recit.src = url;
    if (de) recit.onloadedmetadata = () => { recit.onloadedmetadata = null; recit.currentTime = de / 1000; go(); }; else go();
  });
}
const allumer = (...l) => { document.querySelectorAll('.actif').forEach(x => x.classList.remove('actif')); l = l.flat().filter(Boolean); l.forEach(x => x.classList.add('actif')); document.body.classList.toggle('pointe', l.some(x => x.matches('.pt'))); };
const montrer = el => $('.compte') ? 0 : el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
// Joue une suite d'actions ; s'arrête dès qu'une autre voix est demandée.
async function suite(l) { taire(); const j = jeton; document.body.classList.add('parle'); for (const f of l) { if (j !== jeton) return false; await f(); } if (j !== jeton) return false; allumer(); document.body.classList.remove('parle'); return true; }
/* Image d'une page : la vraie photo et le dessin, l'un sur l'autre. Le petit rond en bas montre l'autre vue. */
const vue = nom => { const ph = PHOTOS[nom]; if (!ph) return `<div class="image">${image(nom, S.sexe)}</div>`;
  return `<div class="image duo${srcPhoto(ph.f) ? ' a-photo' : ''}" data-nom="${nom}">${image(nom, S.sexe)}${photo(ph.f, ph.pts)}<button class="bascule" data-a="bascule" aria-label="Voir le dessin"><img data-photo="${ph.f}" ${srcPhoto(ph.f) ? `src="${srcPhoto(ph.f)}"` : ''} alt="">${image(nom, S.sexe, 'preserveAspectRatio="xMidYMid slice"')}</button></div>`; };
function voir(n) { const im = $('.image.duo'); if (!im || im.dataset.main || !n) return; const a = !!PHOTOS[im.dataset.nom].pts?.[n]; im.classList.toggle('a-photo', a); im.querySelector('.bascule').setAttribute('aria-label', a ? 'Voir le dessin' : 'Voir la photo'); }
const phrase = (t, el, n) => () => { voir(n); allumer(el, n ? [...document.querySelectorAll(`.image .pt[data-n="${n}"]`)] : []); montrer(el); return dire(t); };
function formule(cle, sens = true) {
  const f = FORMULES[cle], c = () => document.querySelector(`.formule[data-f="${cle}"]`), l = [];
  if (f.coran) l.push(async () => { allumer(c(), c()?.querySelector('.ar')); montrer(c()); const j = jeton, ok = await reciter(f.coran); if (!ok && j === jeton) await dire(PHRASES.internet); });
  else f.ar.forEach((a, i) => l.push(() => { allumer(c(), c()?.querySelectorAll('.ar span')[i], c()?.querySelectorAll('.ph span')[i]); if (!i) montrer(c()); return dire('ar:' + a); }));
  if (sens) l.push(() => { allumer(c(), c()?.querySelector('.fr')); return dire(PHRASES.veutdire + ' ' + f.fr); });
  return l;
}

/* Le voyage va de l'aube à la nuit : à chaque étape ses deux couleurs. */
const TEINTES = [['#C2533F', '#F0A070'], ['#1F7F9E', '#62BFD0'], ['#3A6CB8', '#86B4E8'], ['#1E6AA8', '#5BA8DD'], ['#B8402F', '#E98766'], ['#0B7259', '#45B08A'], ['#85550A', '#E6AE35'], ['#A55A17', '#EDAA4E'], ['#0A7480', '#4DBDBF'], ['#2C7440', '#80BD62'], ['#74407D', '#CF7F9C'], ['#28336E', '#6A76C4']];
const teinte = i => `--c1:${TEINTES[i][0]};--c2:${TEINTES[i][1]}`;

/* ---------- Dessins des boutons ---------- */
const ic = (d, e = '') => `<svg viewBox="0 0 48 48" aria-hidden="true" ${e}><g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>`;
const I = {
  suite: ic('<path d="M10 24H38M26 11L39 24L26 37"/>'), avant: ic('<path d="M38 24H10M22 11L9 24L22 37"/>'), maison: ic('<path d="M7 23L24 8L41 23M12 21V40H36V21"/>'),
  encore: ic('<path d="M8 18h8l11 -9v30l-11 -9h-8z" fill="currentColor"/><path d="M34 17q6 7 0 14M39 11q11 13 0 26"/>'), muet: ic('<path d="M8 18h8l11 -9v30l-11 -9h-8z" fill="currentColor"/><path d="M34 19l9 10M43 19l-9 10"/>'), stop: ic('<rect x="13" y="13" width="22" height="22" rx="3" fill="currentColor"/>'),
  aide: ic('<circle cx="24" cy="24" r="18"/><path d="M18 19q1 -6 7 -6 6 1 6 6 0 4 -7 7v3M24 36v.1"/>'), parole: ic('<path d="M7 10H41V32H24L14 41V32H7Z"/><path d="M15 18H33M15 24H27"/>'), reglage: ic('<path d="M8 14H40M8 24H40M8 34H40"/><circle cx="18" cy="14" r="4" fill="#fff"/><circle cx="31" cy="24" r="4" fill="#fff"/><circle cx="16" cy="34" r="4" fill="#fff"/>'),
  chemin: ic('<path d="M14 41C2 31 38 27 25 18"/><circle cx="25" cy="11" r="5"/>'), cerveau: ic('<rect x="7" y="9" width="23" height="27" rx="5"/><path d="M36 15l5 1 -4 25 -19 -2M13 23l5 5 8 -10"/>'), ecoute: ic('<path d="M12 9L39 24L12 39Z" fill="currentColor"/>'),
  plus: ic('<path d="M24 9V39M9 24H39"/>'), moins: ic('<path d="M11 24H37"/>'), oui: ic('<path d="M9 25L20 36L40 13"/>'), non: ic('<path d="M12 12L36 36M36 12L12 36"/>'), refaire: ic('<path d="M39 24a15 15 0 1 1 -5 -11M35 5v9h-9"/>'),
  fort: ic('<path d="M24 9V27M24 38v.1"/>'), bien: ic('<path d="M24 7l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1z" fill="currentColor"/>'), info: ic('<path d="M24 22V38M24 11v.1"/>'),
};
const bouton = (cl, act, icone, texte, dedans = '') => `<button class="${cl}" data-a="${act}" aria-label="${texte}">${icone}${dedans}</button>`;
const son_ = () => bouton('rond', 'muet', S.muet ? I.muet : I.encore, S.muet ? 'Remettre la voix' : 'Couper la voix');
const haut = centre => `<header>${bouton('rond', 'maison', I.maison, 'Accueil')}<div class="centre">${centre}</div>${son_()}</header>`;
const ONGLETS = [['', 'chemin', 'Chemin'], ['reviser', 'cerveau', 'Réviser'], ['paroles', 'parole', 'Paroles'], ['aide', 'aide', 'Aide'], ['reglages', 'reglage', 'Réglages']];
const onglets = ici => `<nav class="onglets">${ONGLETS.map(([h, i, n]) => `<button data-a="aller:${h}" ${h === ici ? 'aria-current="page"' : ''}><span>${I[i]}</span>${n}</button>`).join('')}</nav>`;
const anneau = (n, total = 7) => { const L = 2 * Math.PI * 88, part = L / total; return `<svg class="anneau" viewBox="0 0 200 200" aria-hidden="true"><g transform="rotate(-90 100 100)" fill="none" stroke-width="15" stroke-linecap="round">${Array.from({ length: total }, (_, i) => `<circle class="${i < n ? 'plein' : ''}" cx="100" cy="100" r="88" stroke-dasharray="${part - 24} ${L}" stroke-dashoffset="${-(i * part + 12)}"/>`).join('')}</g></svg>`; };
const badge = n => `<span class="badge ${n}">${I[n]}${NIVEAUX[n]}</span>`;
const liste = (v, de = 0) => `<ol class="dit">${v.map((x, i) => `<li data-i="${de + i}">${x[0] ? `<b>${x[0]}</b>` : ''}<span>${mien(x[1])}</span></li>`).join('')}</ol>`;
const carte = cle => { const f = FORMULES[cle], ar = f.coran ? CORAN[f.coran].ar : null;
  return `<section class="formule${f.coran ? ' coran' : ''}" data-f="${cle}">${bouton('ecouter', 'formule:' + cle, I.encore, 'Écouter : ' + f.nom)}<div class="ar" lang="ar" dir="rtl">${ar ? `<span>${ar}</span>` : f.ar.map(a => `<span>${a}</span>`).join(' ')}</div><div class="ph">${f.ph.map(a => `<span>${a}</span>`).join(' ')}</div><div class="fr">${f.fr}</div>${f.coran ? `<small>${f.src} · récité par Al-Husary</small>` : ''}</section>`; };
const details = p => !p.plus && !p.src ? '' : `<details><summary>En savoir plus</summary>${(p.plus || []).map(x => `<p>${x}</p>`).join('')}${p.src ? `<p class="src">Sources : ${p.src.map(k => `<a href="${SOURCES[k][1]}" target="_blank" rel="noopener">${SOURCES[k][0]}</a>`).join(' · ')}</p>` : ''}</details>`;

/* ---------- Écrans ---------- */
function ecranChoix() {
  app.innerHTML = `<div class="ecran choix">${AUBE_PHOTO()}<div class="invite"><h1>Ma Omra<em>pas à pas</em></h1><div class="question-voix">${bouton('rond', 'dire:choix', I.encore, 'Écouter la question')}<p>Vous êtes…</p></div><div class="deux">
  <button data-a="sexe:h"><svg viewBox="8 20 124 164">${homme(70, 176, 1.25)}</svg><b>Un homme</b></button><button data-a="sexe:f"><svg viewBox="8 20 124 164">${femme(70, 176, 1.25)}</svg><b>Une femme</b></button></div></div></div>`;
}
const PAS = 152, abs = i => i % 2 ? 72 : 28;   // le chemin : une étape tous les PAS pixels, à gauche puis à droite
const trace = n => { let d = `M${abs(0)} ${PAS / 2}`; for (let i = 1; i < n; i++) { const y = PAS * (i + .5); d += `C${abs(i - 1)} ${y - PAS * .45} ${abs(i)} ${y - PAS * .55} ${abs(i)} ${y}`; } return d; };
function ecranAccueil() {
  const debut = !S.e && !S.p, N = ETAPES.length, fini = S.loin >= N, h = PAS * N;
  app.innerHTML = `<div class="ecran accueil"><main>
  <section class="heros">${AUBE_PHOTO()}<div class="heros-haut"><h1>Ma Omra<em>pas à pas</em></h1>${son_()}</div></section>
  <button class="partir" data-a="continuer" aria-label="${debut ? 'Commencer' : 'Continuer'}"><span class="fl">${I.suite}</span><span><b>${debut ? 'Commencer' : 'Continuer'}</b><small>${debut ? '12 étapes, expliquées par la voix' : `Étape ${S.e + 1} : ${ETAPES[S.e].nom}`}</small></span></button><div class="charge" hidden><span>${I.encore}</span><i><b></b></i><small></small></div>
  <section class="voyage" style="height:${h + 174}px"><svg class="route" viewBox="0 0 100 ${h}" style="height:${h}px" preserveAspectRatio="none" aria-hidden="true"><path class="fond" d="${trace(N)}"/><path class="traits" d="${trace(N)}"/>${S.loin ? `<path class="fait" d="${trace(Math.min(S.loin + 1, N))}"/>` : ''}</svg>
  <svg class="etoiles" viewBox="0 0 360 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${[[30, 210], [84, 160], [150, 250], [210, 130], [300, 190], [334, 280], [58, 330], [256, 320], [180, 390], [320, 400], [24, 430], [120, 60], [270, 50]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1.4 + i % 3 * .7}" style="animation-delay:${-i * .6}s"/>`).join('')}<path fill="#FFE9B0" d="M318 452a19 19 0 1 0 14 32a23 23 0 0 1 -14 -32Z"/></svg>
  ${ETAPES.map((e, i) => `<button data-a="etape:${i}" class="station ${i % 2 ? 'd' : 'g'} ${i === S.e && !fini ? 'ici' : ''} ${i < S.loin ? 'fait' : ''}" style="top:${PAS * i + 14}px;${teinte(i)}"><span class="rond-image">${image(pages(i)[0].image, S.sexe, 'preserveAspectRatio="xMidYMid slice"')}<i>${i < S.loin ? I.oui : i + 1}</i></span><b>${e.nom}</b></button>`).join('')}
  </section></main>${onglets('')}</div>`;
}
let passer = false, bloque = 0, dernier = 0;
function ecranPage() {
  const l = pages(S.e); S.p = Math.min(S.p, l.length - 1); const p = l[S.p]; const neuf = S.e > S.loin; S.loin = Math.max(S.loin, S.e); garder(); passer = false; const rang = S.e * 100 + S.p, sens = rang < dernier ? 'recule' : 'avance'; dernier = rang;
  const c = p.compteur;
  app.innerHTML = `<div class="ecran page ${c ? 'compte' : ''} ${sens}" style="${teinte(S.e)}">${haut(`<div class="barre" role="img" aria-label="Page ${S.p + 1} sur ${l.length}">${l.map((_, i) => `<i class="${i <= S.p ? 'fait' : ''}"></i>`).join('')}</div><span><small>${S.e + 1}/${ETAPES.length}</small>${ETAPES[S.e].nom}</span>`)}
  <main>${c ? `<div class="image"><svg class="scene" viewBox="0 0 360 280" aria-hidden="true">${COMPTEURS[c](S[c])}</svg></div>` : vue(p.image)}
  <div class="texte"><div class="titre">${badge(p.n)}<h2>${p.t}</h2></div>
  ${c ? zoneCompteur(c) : ''}${liste(p.v)}${(p.dire || []).map(carte).join('')}${p.apres ? liste(p.apres, p.v.length) : ''}${details(p)}</div></main>
  <footer>${bouton('nav', 'avant', I.avant, 'Page d’avant')}${bouton('nav repete', 'encore', I.encore + I.stop, 'Réécouter')}${bouton('nav suivant', 'suite', I.suite, 'Page suivante')}</footer></div>`;
  if (c && S[c] >= 7) $('.suivant').classList.add('appelle');
  if (neuf && S.e) { const f = document.createElement('div'); f.className = 'bravo'; f.setAttribute('role', 'status'); f.innerHTML = `${I.oui}<b>${ETAPES[S.e - 1].nom}</b>`; $('.ecran').append(f); setTimeout(() => f.remove(), 2600); }
  if (!S.muet) lirePage();
  eveil(!!c);
}
const zoneCompteur = c => `<div class="taper">${bouton('petit', 'moins', I.moins, 'Enlever un')}<button class="un" data-a="plus" aria-label="${S[c]} sur 7. ${c === 'tours' ? 'Un tour de plus' : 'Un trajet de plus'}" ${S[c] >= 7 ? 'disabled' : ''}>${anneau(S[c])}<span class="coeur"><strong>${S[c]}</strong><span>${S[c] >= 7 ? I.oui : I.plus}${c === 'tours' ? 'tour' : 'trajet'}</span></span></button><span class="petit vide"></span></div>
  <div class="rappel">${(c === 'tours' ? ['takbir', 'rabbana'] : ['safa']).map(k => `<button data-a="rappel:${k}"><span>${I.encore}</span><b>${FORMULES[k].nom}</b></button>`).join('')}</div>`;
/* Images qui bougent avec la voix. Sa'i : chaque phrase fait avancer la boule, une ligne = un trajet. */
const GESTES = {
  plansai(i) {
    const sc = $('.image svg.scene:not(.photo)'), b = sc?.querySelector('.sai-boule'); if (!b) return;
    const voies = [...sc.querySelectorAll('.sai-voie')], pos = (x, y) => `translate(${x}px,${y}px)`, debut = k => k % 2 ? SAI.x0 : SAI.x1, fin = k => k % 2 ? SAI.x1 : SAI.x0;
    b.getAnimations().forEach(a => a.cancel());
    if (i <= 1) { voies.forEach(v => v.classList.remove('fait')); b.style.transform = pos(SAI.x0, SAI.y(1)); return; }
    const [de, a, part] = { 2: [1, 1, .55], 3: [2, 2, .55], 4: [3, 7, .85] }[i] || []; if (!de) return;
    for (let k = 1; k < de; k++) voies[k - 1].classList.add('fait');
    for (let k = de; k <= a; k++) voies[k - 1].classList.remove('fait');
    const pts = [[fin(de - 1) ?? SAI.x0, SAI.y(de - 1)]], fins = [];   // la boule part de la fin de la ligne d'avant
    if (de === 1) pts[0] = [SAI.x0, SAI.y(1)];
    for (let k = de; k <= a; k++) { if (k > 1) pts.push([debut(k), SAI.y(k)]); pts.push([fin(k), SAI.y(k)]); fins.push(pts.length - 1); }
    const long = [0]; for (let n = 1; n < pts.length; n++) long.push(long[n - 1] + Math.hypot(pts[n][0] - pts[n - 1][0], pts[n][1] - pts[n - 1][1]));
    const j = jeton, go = () => {
      if (j !== jeton) return; const d = (isFinite(voix.duration) ? voix.duration : 3) / (voix.playbackRate || 1) * 1000 * part;
      b.animate(pts.map((p, n) => ({ transform: pos(...p), offset: long[n] / long.at(-1) })), { duration: d, easing: 'linear', fill: 'forwards' });
      fins.forEach((n, m) => setTimeout(() => { if (j === jeton) voies[de + m - 1].classList.add('fait'); }, d * long[n] / long.at(-1)));
    };
    voix.addEventListener('playing', go, { once: true });
  } };
function lirePage() {
  const p = pages(S.e)[S.p], li = i => document.querySelector(`.dit li[data-i="${i}"]`), l = [];
  p.v.forEach((x, i) => { const f = phrase(mien(x[1]), li(i), x[0]); l.push(GESTES[p.image] ? () => { GESTES[p.image](i); return f(); } : f); });
  (p.dire || []).forEach(k => l.push(...formule(k)));
  (p.apres || []).forEach((x, i) => l.push(phrase(mien(x[1]), li(p.v.length + i), x[0])));
  suite(l).then(ok => { if (ok && (!p.compteur || S[p.compteur] >= 7)) $('.suivant')?.classList.add('appelle'); });
}
function compter(pas) {
  const c = pages(S.e)[S.p].compteur, avant = S[c]; if (pas > 0 && Date.now() < bloque) return;   // un double appui ne compte qu'une fois
  S[c] = Math.max(0, Math.min(7, avant + pas)); if (S[c] === avant) return; bloque = Date.now() + 1200; garder(); navigator.vibrate?.(S[c] === 7 ? [120, 80, 120, 80, 250] : 120);
  const r = $('.coureur'); r.style.transform = c === 'tours' ? `rotate(${-360 * S[c]}deg)` : `translateX(${S[c] % 2 ? 142 : 0}px)`;
  const z = document.createElement('div'); z.innerHTML = zoneCompteur(c); $('.taper').replaceWith(z.querySelector('.taper'));
  $('.suivant').classList.toggle('appelle', S[c] >= 7); suite([() => dire((c === 'tours' ? TOURS : TRAJETS)[S[c]])]);
}
const VUE = { niyya: 'intention', condition: 'malade', talbiya: 'talbiya', entree: 'entrer', takbir: 'pierre', rabbana: 'coins', maqam: 'maqam', versetsafa: 'versSafa', commence: 'versSafa', safa: 'surSafa', sortie: 'sortir' };
const titreEcran = (t, sous) => `<div class="entete"><div><h1>${t}</h1>${sous ? `<p>${sous}</p>` : ''}</div>${son_()}</div>`;
function ecranParoles() {
  app.innerHTML = `<div class="ecran"><main>${titreEcran('Les paroles', 'Touchez pour écouter')}<div class="paroles">${Object.keys(FORMULES).map(k => `<article><h2>${image(VUE[k], S.sexe, 'preserveAspectRatio="xMidYMid slice"')}<span>${FORMULES[k].nom}</span></h2>${carte(k)}</article>`).join('')}</div></main>${onglets('paroles')}</div>`;
  if (!S.muet) suite([() => dire(PHRASES.paroles)]);
}
function ecranAides() {
  app.innerHTML = `<div class="ecran"><main>${titreEcran('Un problème ?', 'Touchez l’image qui ressemble')}<div class="tuiles">${aides().map((a, i) => `<button data-a="aller:aide/${i}">${image(a.image, S.sexe)}<b>${a.t}</b></button>`).join('')}</div></main>${onglets('aide')}</div>`;
  if (!S.muet) suite([() => dire(PHRASES.aide)]);
}
function ecranAide(i) {
  const a = aides()[i]; if (!a) return aller('aide');
  app.innerHTML = `<div class="ecran page avance" style="${teinte(3)}">${haut('<span>Un problème ?</span>')}<main>${vue(a.image)}<div class="texte"><div class="titre"><h2>${a.t}</h2></div>${liste(a.v)}${details(a)}</div></main>
  <footer>${bouton('nav', 'aller:aide', I.avant, 'Retour')}${bouton('nav repete', 'aideencore:' + i, I.encore + I.stop, 'Réécouter')}${bouton('nav suivant', 'continuer', I.suite, 'Reprendre ma Omra')}</footer></div>`;
  if (!S.muet) lireAide(a);
}

/* ---------- Réviser : on écoute, on touche la bonne image ---------- */
const melanger = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const SEMBLABLES = [['ablutions', 'douche'], ['plan', 'erreurstawaf', 'pierre'], ['interdits', 'permis', 'erreurstawaf']];   // jamais ensemble
const questions = () => QUIZ.filter(q => !q.pour || q.pour === S.sexe), cleQ = q => q.image + (q.apres || '');
let Q = null;
function nouvelleSerie() { const l = questions(), neuves = melanger(l.filter(q => !S.appris.includes(cleQ(q)))), vues = melanger(l.filter(q => S.appris.includes(cleQ(q)))); Q = { l: melanger([...neuves, ...vues].slice(0, 7)), i: 0, juste: 0, rate: false }; }
function choix(q) {
  const loin = q.apres ? ['douche', 'miqat', 'intention', 'permis'] : questions().filter(x => !x.apres).map(x => x.image).filter(i => i !== q.image && !SEMBLABLES.some(g => g.includes(i) && g.includes(q.image)));
  const deux = []; for (const i of melanger(loin)) if (deux.length < 3 && !SEMBLABLES.some(g => g.includes(i) && deux.some(d => g.includes(d)))) deux.push(i);
  return melanger([q.image, ...deux]);
}
const consigne = q => q.apres ? [() => dire(PHRASES.apres)] : [() => dire(PHRASES.quiz), () => dire(mien(q.v))];
const progres = () => { const l = questions(), n = l.filter(q => S.appris.includes(cleQ(q))).length; return [n, l.length]; };
function ecranReviser() {
  Q = null; const [n, t] = progres();
  app.innerHTML = `<div class="ecran"><main>${titreEcran('Réviser', 'Écoutez, puis touchez la bonne image')}<div class="revision"><button class="un" data-a="serie" aria-label="Commencer une série de sept questions">${anneau(Math.round(7 * n / t))}<span class="coeur">${I.ecoute}</span></button>
  <p><b>${n}</b> image${n > 1 ? 's' : ''} sur ${t} trouvée${n > 1 ? 's' : ''}</p><div class="album">${questions().map(q => `<span class="${S.appris.includes(cleQ(q)) ? 'su' : ''}">${image(q.image, S.sexe, 'preserveAspectRatio="xMidYMid slice"')}</span>`).join('')}</div></div></main>${onglets('reviser')}</div>`;
}
function ecranQuestion() {
  const q = Q.l[Q.i]; Q.rate = false; Q.fait = false;
  app.innerHTML = `<div class="ecran page quiz avance" style="${teinte(11)}"><header>${bouton('rond', 'aller:reviser', I.non, 'Arrêter')}<div class="centre"><div class="barre" role="img" aria-label="Question ${Q.i + 1} sur ${Q.l.length}">${Q.l.map((_, i) => `<i class="${i < Q.i ? 'fait' : ''}"></i>`).join('')}</div></div>${bouton('rond', 'muet', S.muet ? I.muet : I.encore, 'Voix')}</header>
  <main>${q.apres ? `<div class="avant-image">${image(q.apres, S.sexe)}<span>${I.suite}</span></div>` : ''}<button class="ecoute-encore" data-a="reecoute" aria-label="Réécouter">${I.encore}<span>${q.apres ? PHRASES.apres : mien(q.v)}</span></button>
  <div class="reponses">${choix(q).map(i => `<button data-a="reponse:${i}">${image(i, S.sexe)}</button>`).join('')}</div></main></div>`;
  suite(consigne(q));
}
function repondre(nom, b) {
  const q = Q.l[Q.i]; if (Q.fait || b.classList.contains('non')) return;
  if (nom !== q.image) { Q.rate = true; b.classList.add('non'); navigator.vibrate?.(60); suite([() => dire(PHRASES.encore), ...(q.apres ? [] : [() => dire(mien(q.v))])]); return; }
  Q.fait = true; b.classList.add('oui'); b.insertAdjacentHTML('beforeend', I.oui); $('.reponses').classList.add('trouve'); navigator.vibrate?.([60, 50, 120]);
  if (!Q.rate) { Q.juste++; if (!S.appris.includes(cleQ(q))) S.appris.push(cleQ(q)); garder(); }
  $('.quiz .barre').children[Q.i].classList.add('fait'); const s = Q, i = Q.i; suite([() => dire(Q.i % 2 ? PHRASES.oui : PHRASES.juste), () => new Promise(r => setTimeout(r, 450))]).then(() => { if (Q !== s || Q.i !== i || location.hash !== '#serie') return; Q.i++; Q.i < Q.l.length ? ecranQuestion() : finSerie(); });
}
function finSerie() {
  app.innerHTML = `<div class="ecran quiz-fin">${AUBE_PHOTO()}<div class="invite"><div class="un">${anneau(Q.juste)}<span class="coeur"><strong>${Q.juste}</strong><span>sur 7</span></span></div><h1>Bravo</h1><div class="deux-boutons">${bouton('large vert', 'serie', I.refaire, 'Encore', '<b>Encore</b>')}${bouton('large', 'maison', I.chemin, 'Le chemin', '<b>Chemin</b>')}</div></div></div>`;
  suite([() => dire(PHRASES.quizfini)]);
}
const lireAide = a => suite(a.v.map((x, i) => phrase(mien(x[1]), document.querySelector(`.dit li[data-i="${i}"]`), x[0])));
// iPhone ou iPad dans Safari, pas encore installé sur l'écran d'accueil.
const SUR_IPHONE = /iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches;
function ecranReglages() {
  app.innerHTML = `<div class="ecran"><main>${titreEcran('Réglages')}<div class="reglages"><div class="deux petits">${[['h', homme, 'Un homme'], ['f', femme, 'Une femme']].map(([s, f, n]) => `<button data-a="sexe:${s}" class="${S.sexe === s ? 'ici' : ''}"><svg viewBox="0 0 140 170">${f(70, 158, 1.15)}</svg><b>${n}</b></button>`).join('')}</div>
  ${bouton('large', 'refaire', I.refaire, 'Tout recommencer', '<b>Tout recommencer</b>')}
  ${SUR_IPHONE ? `<section class="maj"><h2>Installer sur l’iPhone</h2><p>Dans Safari, touchez <b>Partager</b> (le carré avec une flèche vers le haut), puis <b>« Sur l’écran d’accueil »</b>, puis <b>Ajouter</b>. Ouvrez ensuite « Ma Omra » depuis son icône, une première fois avec Internet. Après, elle marchera même sans Internet.</p></section>` : ''}
  <section class="maj"><h2>Mise à jour</h2><p id="telech"></p><p id="majTexte" aria-live="polite"></p><div id="majBoutons"></div></section>
  <section class="lire"><h2>À savoir</h2><p><b>Version d’essai, pas encore relue.</b> Faites relire ce guide par un imam ou un enseignant qualifié avant de vous en servir ou de le partager. En cas de doute sur place, demandez à un savant.</p><p>Ce guide suit les quatre écoles sunnites. Quand elles diffèrent, c’est écrit dans « En savoir plus ».</p>
  <p>Les explications sont dites par une voix fabriquée sur ordinateur (VoxCPM2, licence libre Apache 2.0). Les versets du Coran sont récités par Mahmoud Khalil Al-Husary (EveryAyah). Plusieurs invocations sont dites par un vrai récitateur (hisnmuslim.com, usage familial seulement).</p><p>Photos : Wikimedia Commons, licences libres. ${CREDITS_PHOTOS.map(([a, l, u]) => `<a target="_blank" rel="noopener" href="${u}">${a}</a> (${l})`).join(', ')}. Tout s’écoute sans Internet.</p><p>Votre progression reste sur votre téléphone. Rien n’est envoyé.</p>
  <h2>Sources</h2><ul><li>Versets : <a href="https://quran.com" target="_blank" rel="noopener">Quran.com</a>, traduction de Muhammad Hamidullah, récitation <a href="https://everyayah.com" target="_blank" rel="noopener">EveryAyah</a></li>${Object.values(SOURCES).map(s => `<li><a href="${s[1]}" target="_blank" rel="noopener">${s[0]}</a></li>`).join('')}<li>Écritures : <a href="https://www.lexend.com" target="_blank" rel="noopener">Lexend</a> et <a href="https://github.com/aliftype/amiri" target="_blank" rel="noopener">Amiri Quran</a> (licence libre OFL)</li></ul></section></div></main>${onglets('reglages')}</div>`;
  MiseAJour.installer($('#majTexte'), $('#majBoutons'));
}
function demander() {
  const d = document.createElement('div'); d.className = 'question'; d.innerHTML = `<div role="alertdialog" aria-label="Tout recommencer ?"><h2>Tout recommencer ?</h2><div>${bouton('non', 'fermer', I.non, 'Non')}${bouton('oui', 'zero', I.oui, 'Oui')}</div></div>`; app.append(d); suite([() => dire(PHRASES.recommencer)]);
}

/* ---------- Navigation : l'adresse (#…) permet au bouton « retour » du téléphone de marcher ---------- */
const aller = h => { if (location.hash.slice(1) === h) dessiner(); else location.hash = h; };
function dessiner() {
  taire(); eveil(false); document.body.classList.remove('pointe'); if (!S.sexe) return ecranChoix(); const [a, b, c] = location.hash.slice(1).split('/');
  if (a === 'etape' && ETAPES[b]) { S.e = +b; S.p = Math.max(0, +c || 0); ecranPage(); } else if (a === 'aide') b === undefined ? ecranAides() : ecranAide(+b); else if (a === 'paroles') ecranParoles(); else if (a === 'reglages') ecranReglages(); else if (a === 'reviser') ecranReviser(); else if (a === 'serie') { nouvelleSerie(); ecranQuestion(); } else ecranAccueil();
  window.scrollTo(0, 0);
}
const versPage = (e, p) => aller(`etape/${e}/${p}`);
const actions = {
  maison: () => aller(''), aller: x => aller(x), etape: i => versPage(+i, 0), continuer: () => versPage(S.e, S.p), dire: k => suite([() => dire(PHRASES[k])]),
  sexe: s => { const premier = !S.sexe; S.sexe = s; garder(); if (premier) { dessiner(); if (!S.muet) suite([() => dire(PHRASES.accueil)]); } else dessiner(); },
  muet: () => { S.muet = !S.muet; garder(); if (S.muet) taire(); const b = $('[data-a=muet]'); b.innerHTML = S.muet ? I.muet : I.encore; b.setAttribute('aria-label', S.muet ? 'Remettre la voix' : 'Couper la voix'); },
  encore: () => document.body.classList.contains('parle') ? taire() : lirePage(), aideencore: i => document.body.classList.contains('parle') ? taire() : lireAide(aides()[i]),
  bascule: () => { const im = $('.image.duo'), a = !im.classList.contains('a-photo'); im.dataset.main = 1; im.classList.toggle('a-photo', a); im.querySelector('.bascule').setAttribute('aria-label', a ? 'Voir le dessin' : 'Voir la photo'); },
  formule: k => suite(formule(k)), rappel: k => suite(formule(k, false)), plus: () => compter(1), moins: () => compter(-1),
  avant: () => S.p > 0 ? versPage(S.e, S.p - 1) : S.e > 0 ? versPage(S.e - 1, pages(S.e - 1).length - 1) : aller(''),
  suite: () => {
    const l = pages(S.e), c = l[S.p].compteur; if (c && S[c] < 7 && !passer) { passer = true; suite([() => dire(PHRASES.pasfini)]); return; }
    if (S.p < l.length - 1) versPage(S.e, S.p + 1); else if (S.e < ETAPES.length - 1) versPage(S.e + 1, 0); else { S.loin = ETAPES.length; S.e = S.p = 0; garder(); aller(''); }
  },
  serie: () => aller('serie'), reecoute: () => suite(consigne(Q.l[Q.i]).slice(-1)), reponse: (n, b) => repondre(n, b),
  refaire: demander, fermer: () => { taire(); $('.question').remove(); }, zero: () => { Object.assign(S, { e: 0, p: 0, loin: 0, tours: 0, trajets: 0 }); garder(); aller(''); },
};
document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (!b) return; const [a, ...r] = b.dataset.a.split(':'); actions[a](r.join(':'), b); });
addEventListener('hashchange', dessiner);
/* Pendant qu'on compte, l'écran reste allumé. */
let verrou = null, veut = false; async function eveil(oui) { veut = oui; try { if (oui && !verrou) { verrou = await navigator.wakeLock.request('screen'); verrou.addEventListener('release', () => verrou = null); } else if (!oui && verrou) { verrou.release(); verrou = null; } } catch {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && veut) eveil(true); });
/* Sons et photos : téléchargés au premier lancement, gardés dans l'appareil. Mise à jour seulement quand on la demande (Réglages). */
Ressources.suivre(b => {
  const c = $('.charge'); if (c) { c.hidden = b.etat === 'ok'; c.querySelector('b').style.width = b.part + '%'; c.querySelector('small').textContent = { marche: `Les voix arrivent : ${b.part} %`, attente: 'En attente d’Internet…', place: 'Plus de place dans le téléphone', incomplet: 'Certains sons manquent' }[b.etat] || ''; }
  const t = $('#telech'); if (t) t.textContent = { ok: '✅ Voix et photos sont dans l’appareil : tout marche sans Internet.', marche: `📥 Voix et photos : ${b.part} %`, attente: '📶 En attente d’Internet. Le téléchargement reprendra au même endroit.', place: '💾 Il n’y a plus de place dans l’appareil.', incomplet: '❌ Certains fichiers sont introuvables.' }[b.etat];
});
Ressources.demarrer();
try { history.replaceState(null, '', location.pathname + location.search); } catch {} dessiner();   // ouvrir par double-clic marche aussi
