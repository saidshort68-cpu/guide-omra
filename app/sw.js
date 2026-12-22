/* Garde l'application dans le téléphone (iPhone, ou site ouvert dans un navigateur) pour qu'elle s'ouvre sans Internet.
   Jamais de mise à jour toute seule : les fichiers gardés ne changent que si l'utilisateur touche « Mettre à jour » dans Réglages.
   Chaque version est gardée à part (« guide-omra-appli-<n° de version> ») ; elle ne sert qu'une fois complète et vérifiée (SHA-256).
   Pas utilisé dans l'application Android, qui a son propre système. */
const PREFIXE = 'guide-omra-appli-', PRETE = '__prete__';
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');

async function versionActive() {   // la version complète la plus récente
  let meilleure = null;
  for (const n of await caches.keys()) {
    if (!n.startsWith(PREFIXE)) continue; const c = await caches.open(n);
    if (!(await c.match(PRETE))) continue; const b = +n.slice(PREFIXE.length);
    if (!meilleure || b > meilleure.build) meilleure = { build: b, cache: c, nom: n };
  }
  return meilleure;
}

// Télécharge une version entière, vérifie chaque fichier, puis la marque comme prête. Les fichiers déjà gardés et identiques ne sont pas retéléchargés.
async function garder(avance) {
  const vj = await (await fetch('version.json?verif=' + Date.now(), { cache: 'no-store' })).json();
  const active = await versionActive(); if (active && active.build >= vj.build) return { ok: true, build: active.build, rien: true };
  const ancienne = active && await (await active.cache.match('version.json'))?.json();
  const nom = PREFIXE + vj.build, c = await caches.open(nom), fichiers = Object.keys(vj.files); let fait = 0;
  for (const f of fichiers) {
    let r = ancienne?.files[f] === vj.files[f] ? await active.cache.match(f) : null;
    if (!r) r = await fetch(f + '?v=' + vj.build, { cache: 'no-store' });
    if (!r.ok) throw new Error('fichier ' + f);
    const o = await r.arrayBuffer(); if (hex(await crypto.subtle.digest('SHA-256', o)) !== vj.files[f]) throw new Error('signature ' + f);
    await c.put(f, new Response(o, { headers: { 'Content-Type': r.headers.get('Content-Type') || '' } })); avance?.(++fait, fichiers.length);
  }
  await c.put('version.json', new Response(JSON.stringify(vj), { headers: { 'Content-Type': 'application/json' } }));
  await c.put(PRETE, new Response('1'));
  for (const n of await caches.keys()) if (n.startsWith(PREFIXE) && n !== nom) await caches.delete(n);   // l'ancienne version ne sert plus
  return { ok: true, build: vj.build };
}

// Première installation seulement : on garde la version qu'on est en train de voir. Ensuite, plus rien sans l'accord de l'utilisateur.
self.addEventListener('install', e => e.waitUntil(versionActive().then(a => a || garder().catch(() => {})).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.searchParams.has('verif')) return;   // ressources, vraies voix, vérifications : réseau
  e.respondWith((async () => {
    const a = await versionActive(); if (!a) return fetch(e.request);
    let f = u.pathname.slice(new URL(self.registration.scope).pathname.length); if (e.request.mode === 'navigate' || f === '') f = 'index.html';
    return (await a.cache.match(f)) || fetch(e.request);
  })());
});

// Messages de la page (mise-a-jour.js).
self.addEventListener('message', e => {
  const port = e.ports[0]; if (!port) return;
  if (e.data === 'version') versionActive().then(a => port.postMessage({ build: a?.build || 0 }));
  if (e.data === 'mettre-a-jour') e.waitUntil(garder((k, n) => port.postMessage({ avance: [k, n] })).then(r => port.postMessage(r), err => port.postMessage({ ok: false, erreur: String(err.message || err) })));
});
