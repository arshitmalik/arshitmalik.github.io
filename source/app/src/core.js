/* Small helpers, saved chats, & merging of copies. */
export const $ = (s, r = document) => r.querySelector(s);
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const now = () => Date.now();
export const clamp = (s, n) => (s = String(s || ''), s.length > n ? s.slice(0, n) + '\u2026' : s);
/* in the one-after-the-other mode of the API page (window.PAI_SYNC) no clock may be needed */
export const sleep = (ms, sig) => globalThis.PAI_SYNC ? Promise.resolve() : new Promise((ok, no) => { const t = setTimeout(ok, ms); if (sig) sig.addEventListener('abort', () => { clearTimeout(t); no(new DOMException('stopped', 'AbortError')); }, { once: true }); });
export const debounce = (f, ms) => { let t = 0; const g = (...a) => { clearTimeout(t); t = setTimeout(() => { t = 0; f(...a); }, ms); }; g.flush = () => { if (t) { clearTimeout(t); t = 0; f(); } }; return g; };

/* element builder: h('button.big#x', {onclick, 'aria-label': 'Close'}, 'text', node) */
export const h = (tag, at, ...kids) => {
  const m = /^([a-z0-9]+)?((?:[.#][\w-]+)*)$/i.exec(tag) || [0, 'div', '']; const e = document.createElement(m[1] || 'div');
  (m[2].match(/[.#][\w-]+/g) || []).forEach(x => { if (x[0] === '.') e.classList.add(x.slice(1)); else e.id = x.slice(1); });
  if (at && (typeof at !== 'object' || at instanceof Node || Array.isArray(at))) { kids.unshift(at); at = null; }
  for (const k in at || {}) { const v = at[k]; if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'html') e.innerHTML = v; else if (k === 'style' && typeof v === 'object') for (const p in v) { if (p[0] === '-') e.style.setProperty(p, v[p]); else e.style[p] = v[p]; } else if (k in e && !/^(list|form|type|role|width|height)$/.test(k) && typeof v !== 'string') e[k] = v; else e.setAttribute(k, v === true ? '' : v); }
  for (const c of kids.flat(3)) if (c != null && c !== false) e.append(c instanceof Node ? c : String(c)); return e;
};

/* models write JSON with small faults: curly quotes, a comma too many, names without quotes */
export const lenient = s => { try { return JSON.parse(s); } catch (e) {} try { return JSON.parse(s.replace(/[\u201c\u201d]/g, '"').replace(/,\s*([}\]])/g, '$1').replace(/([{,]\s*)([A-Za-z_]\w*)\s*:/g, '$1"$2":').replace(/:\s*'([^']*)'/g, ':"$1"')); } catch (e) { return null; } };

/* ---------- text <-> base64, with compression ---------- */
export const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s); };
export const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').replace(/\s/g, '')), c => c.charCodeAt(0));
export const b64url = u8 => b64(u8).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const utf = s => new TextEncoder().encode(s), unutf = u => new TextDecoder().decode(u);
const pipe = async (u8, st) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(st)).arrayBuffer());
export const pack = async o => 'z' + b64url(await pipe(utf(JSON.stringify(o)), new CompressionStream('deflate-raw')));
export const unpack = async s => { s = String(s || '').trim(); if (!s) return null; if (s[0] === '{') return JSON.parse(s); return s[0] === 'z' ? JSON.parse(unutf(await pipe(unb64(s.slice(1)), new DecompressionStream('deflate-raw')))) : null; };

/* ---------- the state ---------- */
export const VERSION = '1.9.10';
export const DEF = () => ({ v: 1, chats: [], facts: [], gone: {}, as: [], set: { name: '', about: '', how: '', theme: 'auto', size: 17, model: 'auto', search: 1, voice: '', rate: 1, autoread: 0, mem: 1, showthink: 0, upd: 0, find: 1, trial: 0, nat: 0, next: 1, ping: 0, tint: '', face: '', strong: 0, st: {} }, own: [], cool: {}, use: {}, ok: {}, list: null, seen: {}, saved: 0, draft: {}, pr: [], apps: [], fset: {}, t: 0 });

/* What comes from a file, a link, another tab, another device or another version can hold values of the wrong kind. One of them would stop the list, the saving or the start for good.
   So every copy from outside is put right here: wrong things are left out, the rest stays as it is */
const isO = v => !!v && typeof v === 'object' && !Array.isArray(v), tx = v => typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '', objs = v => (Array.isArray(v) ? v : []).filter(isO), pic1 = d => typeof d === 'string' && /^data:image\//.test(d);
const msg1 = m => {
  if (!isO(m) || m.r !== 'u' && m.r !== 'a') return null; m.x = tx(m.x); if (typeof m.id !== 'string' || !m.id) m.id = uid(); for (const k of ['q', 'th', 'ctx', 'err']) if (m[k] != null && typeof m[k] !== 'string') m[k] = tx(m[k]);
  for (const k of ['img', 'file', 'src', 'alt', 'team', 'tried']) if (m[k] != null) m[k] = objs(m[k]); if (m.img) m.img = m.img.map(p => pic1(p.d) ? p : { n: tx(p.n) || 'photo' }); if (m.src) m.src = m.src.filter(s => typeof s.u === 'string' && /^https?:\/\//i.test(s.u)); for (const k of ['team', 'alt']) for (const t of m[k] || []) t.x = tx(t.x);
  for (const k of ['img', 'file', 'src', 'alt', 'team', 'tried']) if (m[k] && !m[k].length) delete m[k]; for (const k of ['pic', 'made', 'dec', 'fc', 'card', 'opt', 'last']) if (m[k] != null && !isO(m[k])) delete m[k];
  /* b was the address of the picture in the memory of a page that is closed now */
  if (m.pic) { const p = m.pic; delete p.b; if (!pic1(p.d)) delete p.d; if (typeof p.u !== 'string' || !/^https:\/\//.test(p.u)) p.u = ''; p.p = tx(p.p); if (!/^(square|portrait|tall|landscape|wide)$/.test(p.shape)) p.shape = 'square'; if (!p.d && !p.u) delete m.pic; }
  if (m.card && !(m.card.k === 'fx' ? ['n', 'v', 'one', 'back'].every(k => typeof m.card[k] === 'number') && typeof m.card.a === 'string' && typeof m.card.b === 'string' : typeof m.card.c === 'number' && Array.isArray(m.card.d) && m.card.d.every(Array.isArray))) delete m.card; return m;
};
const chat1 = c => {
  if (!isO(c) || !c.id || !Array.isArray(c.m)) return null; c.id = String(c.id); c.t = tx(c.t); for (const k of ['c', 'u', 'e']) if (c[k] != null && typeof c[k] !== 'number') c[k] = +c[k] || 0; for (const k of ['fo', 'as']) if (c[k] != null && (typeof c[k] !== 'string' || !c[k])) delete c[k]; if (c.rm != null) { c.rm = (Array.isArray(c.rm) ? c.rm : []).filter(x => typeof x === 'string').slice(-60); if (!c.rm.length) delete c.rm; } c.m = c.m.map(msg1).filter(Boolean);
  if (c.br != null) { if (!isO(c.br)) delete c.br; else for (const k in c.br) { const b = c.br[k]; if (!isO(b) || !Array.isArray(b.t) || !b.t.length || !b.t.every(Array.isArray)) { delete c.br[k]; continue; } b.t = b.t.map(t => t.map(msg1).filter(Boolean)); b.c = Math.max(0, Math.min(b.t.length - 1, b.c | 0)); } } return c;
};
export const sound = o => {
  if (!isO(o)) return null; const str = (x, ...K) => !!x.id && K.every(k => typeof x[k] === 'string'); o.chats = (Array.isArray(o.chats) ? o.chats : []).map(chat1).filter(Boolean); o.facts = objs(o.facts).filter(f => typeof f.x === 'string' && f.x);
  o.as = objs(o.as).filter(x => str(x, 'n', 'p')); for (const x of o.as) { x.d = tx(x.d); if (!Array.isArray(x.a)) x.a = []; if (typeof x.e !== 'string') delete x.e; } o.own = objs(o.own).filter(x => str(x, 'u', 'm')); for (const x of o.own) x.n = tx(x.n);
  o.pr = objs(o.pr).filter(x => str(x, 'n', 'x')); /* a ready-made small app has a key (k) instead of its own page (x) */ o.apps = objs(o.apps).filter(x => str(x, 'n') && (typeof x.x === 'string' || typeof x.k === 'string')); for (const x of o.apps) if (!isO(x.d)) x.d = {}; for (const k of ['set', 'gone', 'seen', 'draft', 'use', 'ok', 'cool']) if (k in o && !isO(o[k])) o[k] = {}; if (o.set && o.set.st != null && !isO(o.set.st)) delete o.set.st; return o;
};

/* one chat in two copies. x comes from the state that was saved earlier. The talk comes from the copy with the later answer; name, folder & pin come from the copy that was changed later.
   A message that only the other copy has was said on another device or in another tab: it is put in at its time, unless it was deleted (rm) or replaced by an edit (br) */
const same1 = (x, y) => {
  const last = (y.u || 0) - (x.u || 0) || (y.e || 0) - (x.e || 0) || y.m.length - x.m.length, M = last >= 0 ? y : x, O = M === y ? x : y, F = (y.e || 0) - (x.e || 0) > 0 ? y : (y.e || 0) - (x.e || 0) < 0 ? x : M, c = Object.assign({}, M);
  if (F !== M) for (const k of ['t', 'fo', 'pin', 'e']) if (k in F) c[k] = F[k]; else delete c[k];
  const rm = [...new Set([...(O.rm || []), ...(M.rm || [])])].slice(-60), out = new Set(rm), have = new Set(M.m.map(m => m.id)); if (rm.length) { c.rm = rm; if (M.m.some(m => out.has(m.id))) c.m = M.m.filter(m => !out.has(m.id)); }
  for (const b of Object.values(M.br || {})) for (const t of b.t || []) for (const m of t) have.add(m.id); const more = O.m.filter(m => !have.has(m.id) && !out.has(m.id)); if (!more.length) return c;
  const L = c.m.slice(); for (let i = 0; i < more.length;) { let j = i + 1; while (j < more.length && more[j].r === 'a') j++; const w = more[i].t || 0; let k = L.findIndex(m => m.r === 'u' && (m.t || 0) > w); if (k < 0) k = L.length; L.splice(k, 0, ...more.slice(i, j)); i = j; } c.m = L; return c;
};

/* joins two copies of the state: nothing that was said gets lost, & deleted chats stay deleted. b is the copy from outside */
export const merge = (a, b) => {
  b = sound(b); if (!b || !b.v) return a; if (!a || !a.v) return Object.assign(DEF(), b, { set: Object.assign(DEF().set, b.set) });
  const newer = (b.t || 0) > (a.t || 0) ? b : a, older = newer === b ? a : b, r = Object.assign(DEF(), older, newer); { /* the settings that were changed last win, not the settings of the copy that was saved last */ const s1 = older.set || {}, s2 = newer.set || {}; r.set = (s1.at || 0) > (s2.at || 0) ? Object.assign(DEF().set, s2, s1) : Object.assign(DEF().set, s1, s2); } r.gone = Object.assign({}, a.gone); for (const k in b.gone || {}) r.gone[k] = Math.max(r.gone[k] || 0, b.gone[k]); for (const k in r.gone) if (now() - r.gone[k] > 120 * 864e5 && !/^fv\d/.test(k)) delete r.gone[k];
  /* u = the last talk, e = the last change of the name, the pin or the folder */
  const at = c => Math.max(c.u || 0, c.e || 0), by = new Map(); for (const c of [...(older.chats || []), ...(newer.chats || [])]) { const o = by.get(c.id); by.set(c.id, o ? same1(o, c) : c); }
  r.chats = [...by.values()].filter(c => !(r.gone[c.id] >= at(c))).sort((x, y) => (y.u || 0) - (x.u || 0));
  const fs = new Map(); for (const f of [...(older.facts || []), ...(newer.facts || [])]) if (f && f.x && !(r.gone['f' + f.id] >= (f.t || 0))) fs.set(f.id || f.x, f); r.facts = [...fs.values()];
  const as = new Map(); for (const x of [...(older.as || []), ...(newer.as || [])]) if (!(r.gone['a' + x.id] >= (x.t || 0))) as.set(x.id, x); r.as = [...as.values()];
  const own = new Map(); for (const x of [...(older.own || []), ...(newer.own || [])]) if (!(r.gone['o' + x.id] >= 1)) own.set(x.id, Object.assign({}, own.get(x.id), x, { k: x.k || (own.get(x.id) || {}).k })); r.own = [...own.values()];
  /* own prompts & kept small apps: joined like the facts */
  for (const [k, z] of [['pr', 'p'], ['apps', 'w']]) { const M = new Map(); for (const x of [...(older[k] || []), ...(newer[k] || [])]) if (x && x.id && !(r.gone[z + x.id] >= (x.t || 0)) && !((M.get(x.id) || {}).t > (x.t || 0))) M.set(x.id, x); r[k] = [...M.values()]; }
  /* what is said about a folder: the later word counts */
  r.fset = Object.assign({}, older.fset); for (const [k, x] of Object.entries(newer.fset || {})) if (!r.fset[k] || (x && x.t || 0) >= (r.fset[k].t || 0)) r.fset[k] = x;
  r.t = Math.max(a.t || 0, b.t || 0); r.saved = Math.max(a.saved || 0, b.saved || 0); return r;
};

/* pictures are heavy, so old ones shrink to a note when the saved copy gets too large */
export const slim = (S, keepPics = 14) => {
  const o = JSON.parse(JSON.stringify(S, (k, v) => k[0] === '_' || k === 'full' || k === 'big' ? undefined : v)); o.cool = {}; let n = 0;
  for (const c of o.chats) for (let i = c.m.length - 1; i >= 0; i--) { const m = c.m[i]; if (m.img) m.img = m.img.map(p => n++ < keepPics || !p.d ? p : { n: p.n || 'photo' }); if (m.pic) delete m.pic.b; if (m.pic && m.pic.d && n++ >= keepPics) delete m.pic.d; if (m.made && (m.made.d || m.made.was) && n++ >= keepPics + 10) { delete m.made.d; delete m.made.was; } }
  o.chats = o.chats.filter(c => !c.tmp); return o;
};

/* one text with everything, not longer than the limit: first old pictures go, then drafts & thinking, then the oldest chats */
export const packTo = async (S, limit, strip) => {
  let o; for (const [n, lean] of [[14, 0], [5, 0], [1, 0], [0, 1]]) { o = slim(S, n); if (strip) strip(o); if (lean) for (const c of o.chats) { delete c.br; for (const m of c.m) { delete m.th; delete m.team; delete m.alt; delete m.last; m.ai = null; delete m.tried; if (m.ctx) m.ctx = clamp(m.ctx, 4000); } } const p = await pack(o); if (p.length <= limit) { packTo.lost = 0; return p; } }
  const all = o.chats.length; o.chats.sort((x, y) => (y.pin ? 1 : 0) - (x.pin ? 1 : 0) || (y.u || 0) - (x.u || 0)); /* lost = how many of the oldest chats did not fit. The app must say so */ for (;;) { const p = await pack(o); if (p.length <= limit || o.chats.length < 2) { packTo.lost = all - o.chats.length; return p; } o.chats.length = Math.floor(o.chats.length * 0.8); }
};

const BOX = 'pocketai.v1';
export const Store = {
  mode: 'tab', packed: '', err: '',
  /* view = the window inside Shortcuts. Its browser storage counts only when it still holds the mark of an earlier start */
  async load(inj, view, site) {
    this.view = !!view; this.site = !!site;   // the hosted page never puts chats into its address
    const found = []; const add = async (s, from) => { try { const o = await unpack(s); if (o && o.v) found.push([o, from]); } catch (e) { this.err += from + ' '; } };
    try { const t = localStorage.getItem(BOX), old = localStorage.getItem(BOX + '.t'); localStorage.setItem(BOX + '.t', '1'); this.mode = 'local'; if (t) await add(t, 'local'); this.mine = t; if (view) { const was = sessionStorage.getItem(BOX + '.s') || (old ? 'local' : 'tab'); sessionStorage.setItem(BOX + '.s', was); if (was !== 'local') { this.mode = 'tab'; this.loose = true; } } } catch (e) { this.mode = 'tab'; }
    if (inj) await add(inj, 'shortcut'); const m = /#c=([\w-]+)/.exec(location.hash); if (m) await add(m[1], 'tab address');
    try { if (history.state && history.state.pai) await add(history.state.pai, 'tab'); } catch (e) {}
    let S = null; for (const [o] of found) S = merge(S, o); this.from = found.map(x => x[1]); return S || DEF();
  },
  /* called after every change: keeps the chats in this tab (or in the browser storage, when the page has one) */
  async save(S) {
    const p = await packTo(S, 1.5e6); this.packed = p; this.big = p.length; this.lost = packTo.lost || 0;
    /* full = the browser refused once. Every save tries again, because the person may have made room */ if (this.mode === 'local' || this.full) { try { localStorage.setItem(BOX, p); /* some browsers take a text & forget it at once: read back one time */ if (!this.sure) { this.sure = 1; if (localStorage.getItem(BOX) !== p) throw new Error('not kept'); } this.mine = p; this.mode = 'local'; this.full = false; return true; } catch (e) { this.err = 'full'; this.mode = 'tab'; this.full = true; } }
    if (this.loose) try { localStorage.setItem(BOX, p); this.mine = p; } catch (e) {}
    try { history.replaceState({ pai: p }, ''); return true; } catch (e) { if (this.view) return true; this.err = String(e.message || e); return false; }
  },
  /* on a Mac several tabs share one storage: what did another tab write since my last save? */
  async others() { if (this.mode !== 'local') return null; try { const t = localStorage.getItem(BOX); if (!t || t === this.mine) return null; this.mine = t; return await unpack(t); } catch (e) { return null; } },
  /* the address of the tab also carries the chats: it survives when the phone closes the tab's memory */
  park() { if (this.site || this.view || this.mode === 'local' || !this.packed || this.packed.length > 9e5 || this.parked === this.packed) return; const p = this.packed; try { history.replaceState({ pai: p }, '', '#c=' + p); this.parked = p; } catch (e) { try { location.replace('#c=' + p); this.parked = p; } catch (x) {} } }
};

/* ---------- words ---------- */
export const day = t => { const d = new Date(t), n = new Date(), k = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(), g = Math.round((k(n) - k(d)) / 864e5); return g <= 0 ? 'Today' : g === 1 ? 'Yesterday' : g < 7 ? 'Previous 7 days' : g < 30 ? 'Previous 30 days' : d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }); };
export const clock = t => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
export const titleOf = t => { t = String(t || '').replace(/```[\s\S]*?```/g, ' code ').replace(/https?:\/\/(www\.)?([^\s/]+)\S*/g, '$2').replace(/[#*_`>]/g, '').replace(/\s+/g, ' ').trim(); { const short = t.replace(/^(hey|hi|hello|please|pls|can you|could you|i want you to|tell me)\b[\s,]*/i, ''); if (short.length > 9) t = short; } t = t.charAt(0).toUpperCase() + t.slice(1); if (t.length <= 42) return t || 'New chat'; const c = t.slice(0, 42), i = c.lastIndexOf(' '); return (i > 22 ? c.slice(0, i) : c) + '\u2026'; };
/* people read English everywhere, but numbers look different: 1,00,000 in India, 100,000 elsewhere */
export const india = () => { try { return /Kolkata|Calcutta/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || ''); } catch (e) { return false; } };
export const EN = india() ? 'en-IN' : /^en-[A-Z]{2}$/.test((globalThis.navigator || {}).language || '') ? navigator.language : 'en-GB';
/* Arabic, Hebrew, Persian & Urdu run from right to left. What counts is the larger part of the letters, so a sentence that begins with an English name still runs the right way. Gives 'rtl', 'ltr' or '' (no letters at all) */
const RIGHT = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/g;
export const way = t => { t = String(t || ''); const a = (t.match(RIGHT) || []).length; if (!a) return /\p{L}/u.test(t) ? 'ltr' : ''; return a > (t.match(/[A-Za-z\u00c0-\u024f]/g) || []).length * 0.6 ? 'rtl' : 'ltr'; };
