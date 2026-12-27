/* Keeps a copy of the app on the device: it starts without internet, & with internet it always takes the newest version first. */
const BOX = 'pocket-ai', CORE = ['./', 'check.html', 'list.json', 'icon-180.png', 'icon-192.png'];
const HERE = new URL('./', location.href).pathname, page = new URL('./', location.href).href;
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(BOX).then(c => Promise.all(CORE.map(async u => { try { const r = await fetch(u, { cache: 'no-cache' }); if (r.ok) await c.put(new URL(u, location.href).href, r); } catch (x) {} })))); });
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(HERE) || /\/(version\.json|sw\.js|box\.html)$/.test(u.pathname)) return;
  const nav = r.mode === 'navigate', table = u.pathname === HERE + 'check.html'; if (nav && !table && u.pathname !== HERE && !u.pathname.endsWith('/index.html')) return; const key = nav && !table ? page : u.origin + u.pathname, fixed = /\/lib\//.test(u.pathname);
  e.respondWith((async () => {
    let c = null, old = null; try { c = await caches.open(BOX); old = await c.match(key); } catch (x) {} if (old && fixed) return old;
    const net = fetch(key, { cache: fixed ? 'default' : 'no-cache', credentials: 'omit' }).then(async x => { if (c && x.ok && x.type === 'basic' && !x.redirected) try { await c.put(key, x.clone()); } catch (y) {} return x; }); if (!old) return net;
    e.waitUntil(net.catch(() => {})); return Promise.race([net.then(x => x.ok ? x : old, () => old), new Promise(ok => setTimeout(() => ok(old), 2500))]);
  })());
});
