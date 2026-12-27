/* The automatic copy (only when the user switches it on): after a change, all chats are locked with a key & stored as one text.
   The store sees only random characters. The key never leaves this app & the user's Shortcuts. */
import { xchacha20poly1305 } from '@noble/ciphers/chacha.js';
import { sha256 } from './list.js';
import { packTo, unpack, b64url, unb64, utf, now, clamp } from './core.js';
import { env } from './net.js';
import { via } from './door.js';

const AT = 'https://textdb.dev/api/data/', url = id => env.test ? env.test + '/db/' + id : AT + id;
const hex = s => Uint8Array.from(s.match(/../g), x => parseInt(x, 16));
export const newKey = () => { const u = new Uint8Array(32); crypto.getRandomValues(u); return b64url(u); };
const idOf = k => 'pai-' + sha256(utf('address of ' + k)).slice(0, 44), keyOf = k => hex(sha256(utf('lock for ' + k)));
export const lock = (k, u8) => { const n = new Uint8Array(24); crypto.getRandomValues(n); const c = xchacha20poly1305(keyOf(k), n).encrypt(u8), o = new Uint8Array(24 + c.length); o.set(n); o.set(c, 24); return 'PocketAI1.' + b64url(o); };
export const unlock = (k, t) => { const u = unb64(t.slice(10)); return xchacha20poly1305(keyOf(k), u.subarray(0, 24)).decrypt(u.subarray(24)); };
const timed = async (u, o, ms) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await via(u, Object.assign({ signal: c.signal, referrerPolicy: 'no-referrer', cache: 'no-store', credentials: 'omit' }, o)); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.text(); } finally { clearTimeout(t); } };

/* the copy that is online now, or null when there is none */
export const pull = async k => { const t = (await timed(url(idOf(k)), {}, 20000)).trim(); if (!t || t === 'off') return null; if (!t.startsWith('PocketAI1.')) throw new Error('unknown text'); return unpack('z' + b64url(unlock(k, t))); };
/* own service keys stay on the device */
const strip = o => { o.own = (o.own || []).map(x => Object.assign({}, x, { k: undefined })); };
export const push = async (k, S) => { const p = await packTo(S, 7e5, strip), t = lock(k, unb64(p.slice(1))); const back = await timed(url(idOf(k)), { method: 'POST', headers: { 'content-type': 'text/plain' }, body: t, keepalive: t.length < 6e4 }, 30000); if (back.length !== t.length) throw new Error('not stored'); return t.length; };
/* the way from Safari to the icon: the code of the chats, locked with a secret that is used only once */
export const give = (h, code) => timed(url(idOf('hand ' + h)), { method: 'POST', headers: { 'content-type': 'text/plain' }, body: lock('hand ' + h, utf(code)) }, 15000);
export const take = async h => { const t = (await timed(url(idOf('hand ' + h)), {}, 15000)).trim(); if (!t.startsWith('PocketAI1.')) return ''; const code = new TextDecoder().decode(unlock('hand ' + h, t)); wipe('hand ' + h).catch(() => {}); return code; };
export const wipe = k => timed(url(idOf(k)), { method: 'POST', headers: { 'content-type': 'text/plain' }, body: 'off' }, 15000);
