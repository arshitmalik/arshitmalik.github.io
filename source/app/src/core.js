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

/* ---------- text <-> base64, with compression ---------- */
export const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s); };
export const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').replace(/\s/g, '')), c => c.charCodeAt(0));
export const b64url = u8 => b64(u8).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const utf = s => new TextEncoder().encode(s), unutf = u => new TextDecoder().decode(u);
const pipe = async (u8, st) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(st)).arrayBuffer());
export const pack = async o => 'z' + b64url(await pipe(utf(JSON.stringify(o)), new CompressionStream('deflate-raw')));
export const unpack = async s => { s = String(s || '').trim(); if (!s) return null; if (s[0] === '{') return JSON.parse(s); return s[0] === 'z' ? JSON.parse(unutf(await pipe(unb64(s.slice(1)), new DecompressionStream('deflate-raw')))) : null; };

/* ---------- the state ---------- */
export const VERSION = '1.7.1';
export const DEF = () => ({ v: 1, chats: [], facts: [], gone: {}, as: [], set: { name: '', about: '', how: '', theme: 'auto', size: 17, model: 'auto', search: 1, voice: '', rate: 1, autoread: 0, mem: 1, showthink: 0, upd: 0, find: 1, trial: 0, nat: 0, st: {} }, own: [], cool: {}, use: {}, ok: {}, list: null, seen: {}, saved: 0, draft: {}, t: 0 });

/* joins two copies of the state: the newer copy of every chat wins, & deleted chats stay deleted */
export const merge = (a, b) => {
  if (!b || !b.v) return a; if (!a || !a.v) return Object.assign(DEF(), b, { set: Object.assign(DEF().set, b.set) });
  const newer = (b.t || 0) > (a.t || 0) ? b : a, older = newer === b ? a : b, r = Object.assign(DEF(), older, newer); r.set = Object.assign(DEF().set, older.set, newer.set); r.gone = Object.assign({}, a.gone, b.gone); for (const k in r.gone) if (now() - r.gone[k] > 120 * 864e5 && !/^fv\d/.test(k)) delete r.gone[k];
  const by = new Map(); for (const c of [...(older.chats || []), ...(newer.chats || [])]) { const o = by.get(c.id); if (!o || (c.u || 0) > (o.u || 0) || ((c.u || 0) === (o.u || 0) && c.m.length > o.m.length)) by.set(c.id, c); }
  r.chats = [...by.values()].filter(c => !(r.gone[c.id] >= (c.u || 0))).sort((x, y) => (y.u || 0) - (x.u || 0));
  const fs = new Map(); for (const f of [...(older.facts || []), ...(newer.facts || [])]) if (f && f.x && !(r.gone['f' + f.id] >= (f.t || 0))) fs.set(f.id || f.x, f); r.facts = [...fs.values()];
  const as = new Map(); for (const x of [...(older.as || []), ...(newer.as || [])]) if (!(r.gone['a' + x.id] >= (x.t || 0))) as.set(x.id, x); r.as = [...as.values()];
  const own = new Map(); for (const x of [...(older.own || []), ...(newer.own || [])]) if (!(r.gone['o' + x.id] >= 1)) own.set(x.id, Object.assign({}, own.get(x.id), x, { k: x.k || (own.get(x.id) || {}).k })); r.own = [...own.values()];
  r.t = Math.max(a.t || 0, b.t || 0); r.saved = Math.max(a.saved || 0, b.saved || 0); return r;
};

/* pictures are heavy, so old ones shrink to a note when the saved copy gets too large */
export const slim = (S, keepPics = 14) => {
  const o = JSON.parse(JSON.stringify(S, (k, v) => k[0] === '_' || k === 'full' || k === 'big' ? undefined : v)); o.cool = {}; let n = 0;
  for (const c of o.chats) for (let i = c.m.length - 1; i >= 0; i--) { const m = c.m[i]; if (m.img) m.img = m.img.map(p => n++ < keepPics || !p.d ? p : { n: p.n || 'photo' }); if (m.pic && m.pic.d && n++ >= keepPics) delete m.pic.d; if (m.made && (m.made.d || m.made.was) && n++ >= keepPics + 10) { delete m.made.d; delete m.made.was; } }
  o.chats = o.chats.filter(c => !c.tmp); return o;
};

/* one text with everything, not longer than the limit: first old pictures go, then drafts & thinking, then the oldest chats */
export const packTo = async (S, limit, strip) => {
  let o; for (const [n, lean] of [[14, 0], [5, 0], [1, 0], [0, 1]]) { o = slim(S, n); if (strip) strip(o); if (lean) for (const c of o.chats) { delete c.br; for (const m of c.m) { delete m.th; delete m.team; delete m.alt; delete m.last; m.ai = null; delete m.tried; if (m.ctx) m.ctx = clamp(m.ctx, 4000); } } const p = await pack(o); if (p.length <= limit) return p; }
  o.chats.sort((x, y) => (y.pin ? 1 : 0) - (x.pin ? 1 : 0) || (y.u || 0) - (x.u || 0)); for (;;) { const p = await pack(o); if (p.length <= limit || o.chats.length < 2) return p; o.chats.length = Math.floor(o.chats.length * 0.8); }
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
    const p = await packTo(S, 1.5e6); this.packed = p; this.big = p.length;
    if (this.mode === 'local') { try { localStorage.setItem(BOX, p); this.mine = p; return true; } catch (e) { this.err = 'full'; this.mode = 'tab'; } }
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
export const titleOf = t => { t = String(t || '').replace(/```[\s\S]*?```/g, ' code ').replace(/https?:\/\/(www\.)?([^\s/]+)\S*/g, '$2').replace(/[#*_`>]/g, '').replace(/\s+/g, ' ').trim(); t = t.replace(/^(hey|hi|hello|please|pls|can you|could you|i want you to|tell me)\b[\s,]*/i, '') || t; t = t.charAt(0).toUpperCase() + t.slice(1); if (t.length <= 42) return t || 'New chat'; const c = t.slice(0, 42), i = c.lastIndexOf(' '); return (i > 22 ? c.slice(0, i) : c) + '\u2026'; };
/* people read English everywhere, but numbers look different: 1,00,000 in India, 100,000 elsewhere */
export const india = () => { try { return /Kolkata|Calcutta/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || ''); } catch (e) { return false; } };
export const EN = india() ? 'en-IN' : /^en-[A-Z]{2}$/.test((globalThis.navigator || {}).language || '') ? navigator.language : 'en-GB';
