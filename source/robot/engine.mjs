/* The robot uses the same program as the app: the same requests, the same limits, the same way to read an answer.
   It behaves like a web page without an address: a service that does not let web pages read its answers counts as closed. */
globalThis.window = globalThis.window || globalThis;
globalThis.location = globalThis.location || { protocol: 'about:', href: 'https://page.invalid/', hostname: '', pathname: '/', hash: '', search: '' };

const { hook } = await import('../app/src/door.js');
const net = await import('../app/src/net.js');
const { HOSTS, MODELS } = await import('../app/src/models.js');
const { DEF } = await import('../app/src/core.js');
export { HOSTS, MODELS, hook };
export const { env, request, label } = net;
env.S = DEF();

/* only normal public addresses. The lists come from strangers, so nothing inside GitHub's own network may be asked */
const publicHost = h => /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z][a-z0-9-]+$/i.test(h) && !/\.(local|localhost|internal|intranet|lan|home|corp|invalid|test|example|onion)$/i.test(h);
export const allowed = u => { try { const x = new URL(u); return x.protocol === 'https:' && !x.port && !x.username && publicHost(x.hostname); } catch (e) { return false; } };

/* plain request with a time limit; text of at most 6 MB */
export const get = async (u, o = {}, ms = 25000) => {
  if (!allowed(u)) throw new TypeError('address not allowed');
  const { signal, ...rest } = o, c = AbortSignal.timeout(ms), s = signal ? AbortSignal.any([signal, c]) : c;
  const r = await fetch(u, { ...rest, signal: s, redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_4 like Mac OS X) AppleWebKit/605.1.15', ...(o.headers || {}) } });
  const x = (await r.text()).slice(0, 6e6); return { status: r.status, headers: r.headers, url: r.url || u, text: async () => x, json: async () => JSON.parse(x) };
};

/* the same as a web page in a phone would do it */
export const mayRead = r => ['*', 'null'].includes(r.headers.get('access-control-allow-origin'));
export const pageGet = async (u, o = {}, ms = 25000) => { const r = await get(u, { ...o, headers: { ...(o.headers || {}), Origin: 'null' } }, ms); if (!mayRead(r)) throw new TypeError('closed for web pages'); return r; };
/* before a page may send a question, the browser asks the service for permission */
export const permission = async u => { try { const r = await fetch(u, { method: 'OPTIONS', signal: AbortSignal.timeout(15000), headers: { Origin: 'null', 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' } }); return r.status < 400 && mayRead(r) && /\*|content-type/i.test(r.headers.get('access-control-allow-headers') || ''); } catch (e) { return false; } };
hook.ask = async (u, o = {}) => {
  if (!allowed(u)) throw new TypeError('address not allowed');
  const { referrerPolicy, credentials, cache, ...rest } = o, r = await fetch(u, { ...rest, headers: { ...(o.headers || {}), Origin: 'null' } });
  if (!mayRead(r)) { r.body && r.body.cancel().catch(() => {}); throw new TypeError('closed for web pages'); } return r;
};
