/* Only for the hosted app: what the address brings along, the Home Screen icon, a start without internet, & new versions by themselves. */
import { WEB } from './door.js';
export { WEB };
export const BUILD = '@@BUILD@@';
export const HOME = WEB && (navigator.standalone === true || matchMedia('(display-mode: standalone)').matches);
/* The part behind # never goes to a server. The shortcut puts there: w window, k secret, z old chats, f facts, in text, img photo, ask question, home guide */
export const got = {}; if (WEB) { for (const x of location.hash.slice(1).split('&')) { const i = x.indexOf('='); if (i > 0) { let v = x.slice(i + 1); try { v = decodeURIComponent(v); } catch (e) {} got[x.slice(0, i)] = v; } } const h = /[?&]h=([0-9a-f]{32})\b/.exec(location.search); if (h) got.h = h[1]; const g = /[?&]go=([a-z0-9]{2,12})\b/.exec(location.search); if (g) got.go = g[1]; if (location.hash || location.search) try { history.replaceState(history.state, '', location.pathname); } catch (e) {} }
if (__TEST__) try { for (const k of ['test', 'key', 'live']) { if (got[k]) sessionStorage.setItem('t.' + k, got[k]); else if (sessionStorage.getItem('t.' + k)) got[k] = sessionStorage.getItem('t.' + k); } } catch (e) {}
const LOCKBOX = 'pocketai.lock'; export const keepLock = k => { try { k ? localStorage.setItem(LOCKBOX, k) : localStorage.removeItem(LOCKBOX); } catch (e) {} }; export const oldLock = () => { try { return localStorage.getItem(LOCKBOX) || ''; } catch (e) { return ''; } };
export const address = (h, k) => { try { history.replaceState(history.state, '', location.pathname + (h ? '?h=' + h : '') + (k ? '#k=' + k : '')); return true; } catch (e) { return false; } };

/* Apple's Safari must not get the manifest: then the icon keeps the address with the code of the chats. All other browsers need it to install the app */
const APPLE = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) && !/Chrome|CriOS|Edg|Firefox|FxiOS/.test(navigator.userAgent);
export const startWeb = () => { if (!WEB) return; if (!APPLE) { const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'app.webmanifest'; document.head.append(l); } if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {}); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
};
/* something that was shared to the app from another app (Android, Chrome): the small helper in the background put it into a box on this device */
export const shared = async () => { try { const c = await caches.open('pocket-share'), r = await c.match('meta'); if (!r) return null; const o = await r.json(), files = []; for (let i = 0; i < (o.files || []).length; i++) { const f = await c.match('file-' + i); if (f) files.push(new File([await f.blob()], o.files[i].n || 'file', { type: o.files[i].t || '' })); } await caches.delete('pocket-share'); return { text: [o.title, o.text, o.url].filter((x, i, a) => x && a.findIndex(y => y && y.includes(x)) === i).join('\n').trim(), files }; } catch (e) { return null; } };
/* is a newer app on the site? */
let last = Date.now(); export const newer = async force => { if (!WEB || !force && Date.now() - last < 36e5) return ''; last = Date.now(); const r = await fetch('version.json?' + last, { cache: 'no-store' }); if (!r.ok) return ''; const v = await r.json(); return v.b && v.b !== BUILD ? v.v || 'new' : ''; };
