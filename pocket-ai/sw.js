/* Keeps a copy of the app on the device: it starts without internet, & with internet it always takes the newest version first. */
const BOX = 'pocket-ai', CORE = ['lib/app-15a974eeee.js', './', 'still-bot.webp', 'check.html', 'api.html', 'list.json', 'icon-180.png', 'icon-192.png'];
const HERE = new URL('./', location.href).pathname, page = new URL('./', location.href).href;
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(BOX).then(c => Promise.all(CORE.map(async u => { try { const r = await fetch(u, { cache: 'no-cache' }); if (r.ok) await c.put(new URL(u, location.href).href, r); } catch (x) {} })))); });
addEventListener('activate', e => e.waitUntil(clients.claim()));
/* another app shares a text, a link or files with this one: they stay on the device, & the page fetches them from the box */
const take = async r => { try { const f = await r.formData(), files = f.getAll('files').filter(x => x && x.size).slice(0, 8); await caches.delete('pocket-share'); const c = await caches.open('pocket-share'); await c.put('meta', new Response(JSON.stringify({ title: f.get('title') || '', text: f.get('text') || '', url: f.get('url') || '', files: files.map(x => ({ n: x.name, t: x.type })) }))); for (let i = 0; i < files.length; i++) await c.put('file-' + i, new Response(files[i])); } catch (x) {} return Response.redirect(new URL('./?go=share', location.href).href, 303); };
addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => { const c = L.find(x => new URL(x.url).pathname.startsWith(HERE)); return c ? c.focus() : clients.openWindow(page); })); });
/* files under lib/ carry a fingerprint in their name: of every kind only the newest one is of use */
const KIND = /\/lib\/([a-z0-9]+(?:-[a-z0-9]+)??)-[0-9a-f]{10}\.js$/, tidy = async (c, key) => { const n = KIND.exec(key); if (n) for (const k of await c.keys()) { const o = KIND.exec(k.url); if (o && o[1] === n[1] && k.url !== key) await c.delete(k); } };
/* the page names its program. That file must lie in the box before the page does: else a start without internet would find a page without a program */
const keepPage = async (c, x) => { const m = /lib\/app-[0-9a-f]{10}\.js/.exec(await x.clone().text()), a = m && new URL(m[0], page).href; if (a && !await c.match(a)) { const r = await fetch(a); if (!r.ok) return; await c.put(a, r); } await c.put(page, x); if (a) await tidy(c, a); };
addEventListener('fetch', e => {
  if (e.request.method === 'POST' && new URL(e.request.url).pathname === HERE + 'share') { e.respondWith(take(e.request)); return; }
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(HERE) || /\/(version\.json|sw\.js|box\.html)$/.test(u.pathname)) return;
  /* own = pages that are kept under their own address: the daily check, the guide & every tool that somebody opened once */
  const nav = r.mode === 'navigate', own = /^(check\.html|api\.html|tools\/([a-z0-9-]+\.html)?)$/.test(u.pathname.slice(HERE.length)); if (nav && !own && u.pathname !== HERE && !u.pathname.endsWith('/index.html')) return; const key = nav && !own ? page : u.origin + u.pathname, fixed = /\/lib\//.test(u.pathname);
  e.respondWith((async () => {
    let c = null, old = null; try { c = await caches.open(BOX); old = await c.match(key); } catch (x) {} if (old && fixed) return old;
    const net = fetch(key, { cache: fixed ? 'default' : 'no-cache', credentials: 'omit' }).then(async x => { if (c && x.ok && x.type === 'basic' && !x.redirected) try { if (key === page) e.waitUntil(keepPage(c, x.clone()).catch(() => {})); else { await c.put(key, x.clone()); if (fixed && !/\/lib\/app-/.test(key)) await tidy(c, key); } } catch (y) {} return x; }); if (!old) return net;
    e.waitUntil(net.catch(() => {})); return Promise.race([net.then(x => x.ok ? x : old, () => old), new Promise(ok => setTimeout(() => ok(old), 2500))]);
  })());
});
