// Offline play: after one visit the game loads with no internet (for no-internet LAN play over QR codes), with the legends
// and arenas it has fetched; every one of them only once the player turns on Offline play (ui/offlinePlay.ts, D65).
// Pages: network first, falling back to the cached copy, so an update arrives as soon as there's a connection; the
// network gets NET_WAIT to answer, because a phone with signal and no data doesn't fail, it hangs (the game didn't open).
// Everything else the game fetches from its own origin (scripts, models, art, audio): served from the cache and
// refreshed in the background. The API, the venue server's signaling and tournament, the admin portal and other sites are never cached.
const CACHE = 'akofena-v12'; // (a new name clears the old copies: bump it when shared files the game doesn't ask for fresh change; v12: 2026-10-24, every legend's model with the roll (getting up: D56); v11: 2026-10-24, Ndewura Jakpa's model with his new crouch thrust (jk_cThrust); v10: 2026-10-22, CREDITS.txt (Phosphor's icons) and the manifest's new description; v9: 2026-10-22, the crowd's townsmen with their cutlasses and slashes (Dode Akaabi's Queen's Guard); v4: cc8dc33's rebuilt models and Tohazie's new portrait; v5: Yennenga's model with her new victory clip and high kick; v6: CREDITS.txt with the legend intro's music; v7: 2026-10-21, every legend's rebuilt model (the dash, the toss, the rope falls), the audio manifest and CREDITS.txt; v8: the self-healing worker below, and files changed under their names: the crowd's townsmen (run, punch, kick), Tackie Kome I's turned Roll and Fire, Queen Amina's and Dode Akaabi's models)

const NET_WAIT = 4000, ART_WAIT = 1500;
const inTime = (p, ms = NET_WAIT) => Promise.race([p, new Promise((r) => setTimeout(() => r(null), ms))]);
/** The game's lettering comes from Google: kept like the game's own files, so it reads the same with no connection. */
const FONTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
// (Vary: a kept copy suits any request for that address: an image asked for by the page and by a fetch differ in their headers)
const ANY = { ignoreVary: true };

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    // the newest older copy stays one more version: a page still running the last build (an open tab, a phone woken
    // up after an update) can still load its own scripts and styles, which the server no longer has (2026-10-21: a
    // page came up with no styles on iPhones after updates)
    const old = (await caches.keys()).filter((k) => k !== CACHE);
    for (const k of old.slice(0, -1)) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method === 'GET' && FONTS.includes(url.hostname)) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE), hit = await caches.match(req, ANY);
      const fresh = fetch(req).then((res) => { if (res.ok) void c.put(req, res.clone()); return res; }).catch(() => null);
      if (hit) { e.waitUntil(fresh); return hit; }
      return (await inTime(fresh)) ?? Response.error();
    })());
    return;
  }
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/') || url.pathname.startsWith('/signal/')
    || url.pathname.startsWith('/venue/') || url.pathname.startsWith('/admin')) return; // the admin portal is never cached (nor stored as the game's page); nor a venue's tournament
  if (/\.(mp4|webm)$/.test(url.pathname) || req.headers.has('range')) return; // videos (a tournament's prize video) stream from the server in ranges: Safari won't play one through a worker
  if (req.mode === 'navigate') {
    // the game's page is kept as './'; other pages (the Terms, the Privacy Policy) keep a copy of their own
    const page = url.pathname.slice(new URL(self.registration.scope).pathname.length);
    const key = page === '' || page === 'index.html' ? './' : url.origin + url.pathname;
    e.respondWith(freshOr(req, key, e));
    return;
  }
  // the legends' portraits and key art: asked for fresh, the kept copy only when the answer is slow or doesn't come. They
  // change under the same names (the painted art), and a player who'd seen the old ones saw each once more (2026-10-31)
  if (url.pathname.includes('/assets/portraits/')) { e.respondWith(freshOr(req, req, e, { cache: 'no-cache' }, ART_WAIT)); return; }
  if (req.cache === 'no-cache' || req.cache === 'no-store' || req.cache === 'reload') {
    // asked for fresh (the audio manifest, which lists every recording): network first, the cached copy only offline.
    // Kept under its path without the query, so its ?v= versions share one copy.
    e.respondWith(freshOr(req, url.origin + url.pathname, e));
    return;
  }
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = (await c.match(req, ANY)) ?? (url.pathname.includes('/assets/') ? await caches.match(req, ANY) : undefined); // (a hashed file of the last build: the copy kept one version)
    // a 3D file or arena picture asked for with its build version ("yaa.glb?v=…": src/assets.ts versioned): what that
    // address holds never changes, so a kept copy is used as it is (no asking the server), and a new version, once kept,
    // replaces the old one. Every legend a player has loaded stays here, ready offline, from one release to the next (D65)
    const pinned = url.searchParams.has('v');
    if (hit && pinned) return hit;
    // (anything else: asking the server each time, not the browser's own cache: a file that changed under the same
    // name, served with max-age, would otherwise come back old for hours; unchanged files answer 304 and cost next to nothing)
    const fresh = fetch(req, { cache: pinned ? 'default' : 'no-cache' }).then((res) => {
      if (res.ok && res.type === 'basic') void c.put(req, res.clone()).then(() => (pinned ? dropOlder(c, url) : undefined)).catch(() => {});
      return res;
    }).catch(() => null);
    if (hit) { e.waitUntil(fresh); return hit; }
    // nothing kept: the network, once more on a failure (iOS can fail the first requests of a page woken from the
    // background), and never a made-up error while a real answer can still come
    // (no connection: the same file under another ?v=, from before an update, or a picture the page names without one)
    return (await fresh) ?? (await fetch(req).catch(() => null)) ?? (await caches.match(req, { ...ANY, ignoreSearch: true })) ?? Response.error();
  })());
});

/** The network's answer, kept under `key`; the kept copy if it fails, is an error (the server mid-restart, a 502 from
 *  the proxy) or takes too long. With no copy yet, it waits as long as it takes. */
async function freshOr(req, key, e, init = {}, wait = NET_WAIT) {
  const net = fetch(req, init).then(async (res) => { if (res.ok) { const c = await caches.open(CACHE); await c.put(key, res.clone()); } return res; }).catch(() => null);
  const kept = await caches.match(key, ANY);
  if (!kept) return (await net) ?? Response.error();
  e.waitUntil(net); // (too slow this time: it still refreshes the copy for the next)
  const res = await inTime(net, wait);
  return res?.ok ? res : kept;
}

/** A versioned file just kept: its other versions, and its copy from before files had versions, are let go. */
async function dropOlder(c, url) {
  for (const k of await c.keys()) { const u = new URL(k.url); if (u.pathname === url.pathname && u.search !== url.search) await c.delete(k); }
}
