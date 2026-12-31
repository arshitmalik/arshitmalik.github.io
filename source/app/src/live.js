/* How many people are here? The page has no server of its own, so a free public counter (Abacus) adds them up: each device says "one more" once in every
   stretch of 10 minutes & once a day. No name, no number of the device & no word of a chat goes there, & the request leaves through the nameless door,
   so the counter does not learn the address of this page either. Nothing is ever made up: no answer from the counter = no number. */
import { env } from './net.js';
import { via } from './door.js';
const STEP = 6e5, EVERY = 2e5, BOX = 'pocketai.live', BASE = 'https://abacus.jasoncameron.dev', NS = 'pocket-ai.people', nav = globalThis.navigator || {}, L = new Set();
/* from this number on the first screen shows it. A page that says "1 person here" looks empty */
export const MIN = 5;
export const boxOf = t => Math.floor(t / STEP), dayOf = t => new Date(t).toISOString().slice(0, 10);
/* the devices of this stretch, or that part of the last stretch which still lies within 10 minutes: the larger one. Adding both would count a person twice */
export const guess = (cur, prev, t) => Math.max(cur, Math.round(prev * (1 - t % STEP / STEP)));
/* what the notes of this device say about the moment t */
export const read1 = (m, t) => { const b = boxOf(t); return !m || m.b == null ? 0 : m.b === b ? guess(m.c || 0, m.pb === b - 1 ? m.p || 0 : 0, t) : m.b === b - 1 ? guess(0, m.c || 0, t) : 0; };
/* one step = at most one request. call(what, key) gives a whole number or throws */
export const step = async (m, t, call) => {
  const b = boxOf(t), d = dayOf(t);
  if (m.b !== b) { const c = await call('hit', 't-' + b); if (m.b === b - 1) Object.assign(m, { p: m.c, pb: b - 1, half: 1 }); Object.assign(m, { b, c }); }
  else if (m.pb !== b - 1 || m.half) { const p = await call('get', 't-' + (b - 1)); Object.assign(m, { p, pb: b - 1, half: 0 }); }
  else if (m.d !== d) { const n = await call('hit', 'd-' + d); Object.assign(m, { d, dc: n }); }
  else m.c = Math.max(m.c || 0, await call('get', 't-' + b));
  m.t = t; return m;
};
/* everything known for this moment? Then a page that was only loaded again asks nothing */
const full = (m, t) => { const b = boxOf(t); return m.b === b && m.pb === b - 1 && !m.half && m.d === dayOf(t); };
let M = {}, get = () => ({}), timer = 0, bad = 0, busy = false;
const load = () => { try { const o = JSON.parse(localStorage.getItem(BOX)); if (o && typeof o === 'object') M = o; } catch (e) {} return M; }, save = () => { try { localStorage.setItem(BOX, JSON.stringify(M)); } catch (e) {} };
const call = async (what, key) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 8000); try { const r = await via((env.test ? env.test + '/abacus' : BASE) + '/' + what + '/' + NS + '/' + key, { signal: c.signal, cache: 'no-store' }); if (what === 'get' && r.status === 404) return 0; const v = r.ok ? (await r.json()).value : null; if (!Number.isInteger(v) || v < 0 || v > 1e6) throw new Error('counter ' + r.status); return v; } finally { clearTimeout(t); } };
/* programs that read pages are no people. A browser that asks not to be followed is not counted, unless the person switches it on */
const machine = !__TEST__ && (nav.webdriver || /bot|crawl|spider|slurp|lighthouse|headless|prerender/i.test(nav.userAgent || '')), quiet = nav.globalPrivacyControl === true || nav.doNotTrack === '1';
export const on = () => !machine && (get().live === 1 || get().live !== 0 && !quiet);
export const state = () => { const t = Date.now(); return { n: on() ? read1(M, t) : 0, day: on() && M.d === dayOf(t) ? M.dc || 0 : 0, at: M.t || 0, bad }; };
const tell = () => { for (const f of L) f(state()); };
const tick = async all => {
  if (busy || !on() || document.hidden || nav.onLine === false) return; busy = true;
  try { load(); for (let i = 0; i < (all ? 3 : 1); i++) { const t = Date.now(); if (full(M, t) && t - (M.t || 0) < EVERY - 9000) break; if (all && i && full(M, t)) break; await step(M, t, call); save(); } bad = 0; } catch (e) { bad++; }
  busy = false; tell(); if (bad > 3) { clearInterval(timer); timer = 0; }
};
export const watch = f => { L.add(f); return () => L.delete(f); };
export const init = f => { get = f; };
export const start = () => { load(); clearInterval(timer); timer = 0; bad = 0; if (!on()) { tell(); return; } timer = setInterval(tick, EVERY); tick(1); };
export const flip = v => { get().live = v ? 1 : 0; start(); };
/* for the page "People here": today & yesterday, asked only when somebody opens it */
export const days = async () => { const t = Date.now(), d = dayOf(t), y = dayOf(t - 864e5); const r = await Promise.all([M.d === d ? call('get', 'd-' + d) : 0, call('get', 'd-' + y)].map(p => Promise.resolve(p).catch(() => -1))); if (r[0] > 0 && M.d === d) { M.dc = Math.max(M.dc || 0, r[0]); save(); } return { day: M.d === d ? M.dc || 0 : 0, before: r[1] }; };
if (globalThis.document) document.addEventListener('visibilitychange', () => { if (!document.hidden && timer && Date.now() - (M.t || 0) > EVERY) tick(1); });
