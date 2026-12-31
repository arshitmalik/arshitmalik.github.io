/* Talks to the free services: live typing, thinking, time limits, & an automatic change to the next model. */
import { HOSTS, MODELS, HORDE_NO, HORDE_OK, HORDE_NAME, TRIAL, TRY } from './models.js';
import { sleep } from './core.js';
import { via } from './door.js';
import { nano, askNano } from './nano.js';

export const env = { S: null, test: '', extra: [], named: [], trials: false };                       // S = the app's state; test = address of a fake service while testing
const hostUrl = (h, p = '') => env.test ? env.test + '/' + h + p : HOSTS[h] ? HOSTS[h].u + p : '';
const T = () => Date.now();
const err = (code, msg, more) => Object.assign(new Error(msg || code), { code }, more);

/* ---------- all models: built in + own + live ---------- */
/* trials = the app shows the models that are only for trying out. The API uses one only when somebody names it */
const NANO = { id: 'nano', n: 'Gemini Nano', by: 'Google, in Chrome', h: 'nano', m: 'gemini-nano', size: '', g: 'own', d: 'Chrome\u2019s own small model. Works without internet, & nothing leaves this computer. Good for simple texts' };
export const all = () => [...MODELS.filter(m => HOSTS[m.h]), ...(nano.state === 'here' ? [NANO] : []), ...(env.trials ? TRIAL.filter(t => HOSTS[t.h] && !MODELS.includes(t) && !env.named.includes(t)) : []), ...env.named, ...env.extra, ...((env.S && env.S.own) || []).map(o => ({ id: 'own:' + o.id, n: o.n || o.m, by: 'your own service', h: 'own:' + o.id, m: o.m, size: '', tk: o.tk || 0, see: o.see || 0, g: 'own', d: o.u.replace(/^https?:\/\//, '').split('/')[0] }))];
export const byId = id => all().find(m => m.id === id);
export const label = m => m.n + (m.size ? ' ' + m.size : '');
const hostOf = m => m.h === 'nano' ? { n: 'This computer', log: 'Nothing leaves this computer', max: 9000, slow: 1 } : m.h.startsWith('own:') ? (() => { const o = env.S.own.find(x => 'own:' + x.id === m.h); return { n: o.n || 'Own service', u: o.u, h: o.k ? { Authorization: 'Bearer ' + o.k } : {}, tk: 'or', own: 1 }; })() : HOSTS[m.h];
export const host = hostOf;

/* ---------- limits & rests ---------- */
const used = h => { const S = env.S, H = HOSTS[h]; if (!H || !H.lim) return 0; const w = H.lim[1]; /* a stamp from the future (the clock of the phone was wrong for a while) does not count */ const a = (S.use[h] = (S.use[h] || []).filter(t => T() - t < w && t < T() + 5000)); return a.length; };
export const resting = m => { const S = env.S, c = Math.max(S.cool[m.id] || 0, S.cool['@' + m.h] || 0); if (c > T()) return c - T(); const H = HOSTS[m.h]; if (H && H.lim && used(m.h) >= H.lim[0]) return Math.max(1000, H.lim[1] - (T() - S.use[m.h][0])); return 0; };
const note = (m, ok, why, ms) => { env.S.ok[m.id] = { t: T(), r: ok ? 1 : 0, w: why || '', ms: ms || 0 }; if (ok) { delete env.S.cool[m.id]; delete env.S.cool['@' + m.h]; } };

/* ---------- fitting the talk into a model ---------- */
const textOf = c => typeof c === 'string' ? c : c.filter(x => x.type === 'text').map(x => x.text).join('\n');
const size = m => textOf(m.content).length;
export const fit = (ms, max) => {
  const sys = ms[0] && ms[0].role === 'system' ? [ms[0]] : [], b = ms.slice(sys.length); let n = sys.reduce((a, m) => a + size(m), 0); const o = [];
  for (let i = b.length - 1; i >= 0; i--) { const s = size(b[i]); if (o.length && n + s > max) break; n += s; o.unshift(b[i]); }
  while (o.length > 1 && o[0].role !== 'user') o.shift();
  if (n > max && o.length) { const l = o[o.length - 1], over = n - max + 60, cut = s => s.length > over + 400 ? s.slice(0, Math.ceil((s.length - over) * 0.75)) + '\n[\u2026 part left out, because this model reads less text \u2026]\n' + s.slice(-Math.floor((s.length - over) * 0.25)) : s; o[o.length - 1] = Object.assign({}, l, { content: typeof l.content === 'string' ? cut(l.content) : l.content.map(x => x.type === 'text' ? { type: 'text', text: cut(x.text) } : x) }); }
  return sys.concat(o);
};
const noPics = ms => ms.map(m => typeof m.content === 'string' ? m : { role: m.role, content: textOf(m.content) + (m.content.some(x => x.type === 'image_url') ? '\n[photo]' : '') });
const lastPics = (ms, n) => { let left = n; const o = ms.slice(); for (let i = o.length - 1; i >= 0; i--) if (typeof o[i].content !== 'string') { const c = o[i].content.filter(x => x.type !== 'image_url' || left-- > 0); o[i] = { role: o[i].role, content: c.some(x => x.type === 'image_url') ? c : textOf(c) }; } return o; };

/* ---------- reading an answer while it arrives ---------- */
async function* lines(body) { const r = body.getReader(), d = new TextDecoder(); let b = ''; try { for (;;) { const { done, value } = await r.read(); if (done) break; b += d.decode(value, { stream: true }); let i; while ((i = b.indexOf('\n')) >= 0) { yield b.slice(0, i).replace(/\r$/, ''); b = b.slice(i + 1); } } b += d.decode(); if (b) yield b; } finally { r.releaseLock && r.releaseLock(); } }
/* some models write their thinking between <think> tags */
export const cutThink = s => { let t = '', x = s; const m = /^\s*<(think|thinking|reasoning)>/i.exec(s); if (m) { const e = s.search(new RegExp('</' + m[1] + '>', 'i')); if (e < 0) return { think: s.slice(m[0].length), text: '' }; t = s.slice(m[0].length, e); x = s.slice(e).replace(/^<\/[a-z]+>\s*/i, ''); } else { const e = /<\/(think|thinking)>/i.exec(s); if (e && !/<think(ing)?>/i.test(s.slice(0, e.index))) { t = s.slice(0, e.index); x = s.slice(e.index + e[0].length).replace(/^\s+/, ''); } } return { think: t.trim(), text: x }; };
const limitText = s => s.length < 300 && /\b(you|you've|we|your (account|key|ip|plan))\b[^.]{0,60}\b(reached|exceeded|hit|used up|ran out|run out)\b[^.]{0,40}\b(limit|quota|allowance|credits?)\b|\b(limit|quota) (was |is |has been )?(reached|exceeded)\b|rate.?limit(ed)? (exceeded|reached|error)|^\W*(error\W*)?(429\W*)?too many requests|insufficient_quota|temporarily busy across/i.test(s);

/* some services pack a used-up limit into another error: Kilo sent 422 with "Key limit exceeded (daily limit) ... resets 2026-12-29T00:00:00.000Z" */
const usedUp = s => /limit exceeded|exceeded (your|the) [a-z ]{0,20}(limit|quota)|quota exceeded|daily limit|rate.?limit(ed)?\b|too many requests/i.test(s);
const fail = async (r, m) => {
  const t = (await r.text().catch(() => '')).slice(0, 700), S = env.S, ra = +(r.headers.get('retry-after') || 0), low = t.toLowerCase(); let w = 6e4, whole = false; const full = r.status === 429 || r.status === 402, hid = !full && r.status !== 401 && r.status !== 404 && usedUp(low);
  if (hid) { const d = /resets?\D{0,12}(20\d\d-\d\d-\d\dt[\d:.]+z)/i.exec(t), left = d ? Date.parse(d[1]) - T() : 0; w = left > 0 ? left + 6e4 : /daily|per day|a day/i.test(low) ? 36e5 : 18e4; }
  else if (full) { const s = /retry (?:after|in) (\d+) ?s/i.exec(t); w = ra ? ra * 1e3 : s ? +s[1] * 1e3 : /per day|daily|a day|per year/i.test(low) ? 36e5 : 6e4; whole = !/upstream|provider returned|capacity|for this model|this model/i.test(low); }
  else if (r.status === 404 || r.status === 400 || r.status === 422) { w = 9e5; if (m.g === 'new' && r.status === 404) { m.off = true; (S.gone404 = S.gone404 || {})[m.id] = T(); } } else if (r.status === 401 || r.status === 403) { w = 36e5; whole = !/model/i.test(low); } else w = 45e3;
  w = Math.min(w, 432e5); S.cool[whole ? '@' + m.h : m.id] = T() + w; note(m, 0, full || hid ? 'limit' : r.status === 404 ? 'gone' : 'error ' + r.status); if (whole) S.cool['@' + m.h] = T() + w;
  throw err(full || hid ? 'limit' : 'http', 'HTTP ' + r.status, { status: r.status, body: t, wait: ra * 1e3 || w });
};

/* one request to one model */
export const request = async (m, msgs, o) => {
  const H = hostOf(m), t0 = T(), S = env.S; if (!H) throw err('gone'); const hasPic = msgs.some(x => typeof x.content !== 'string' && x.content.some(y => y.type === 'image_url'));
  let ms = hasPic && m.see ? lastPics(msgs, m.h === 'ovh' ? 1 : 4) : noPics(msgs); if (H.max) ms = fit(ms, H.max);
  if (H.chars) { ms = o.mini ? [{ role: 'system', content: o.mini }].concat(ms.slice(ms[0].role === 'system' ? 1 : 0)) : ms; if (ms.reduce((a, x) => a + size(x), 0) > H.chars) { ms = [ms[0], ms[ms.length - 1]]; if (o.whole !== false && msgs.length > 3 || ms.reduce((a, x) => a + size(x), 0) > H.chars) throw err('long', 'too long for this service'); } }
  if (m.h === 'nano') { const x = await askNano(o.mini ? [{ role: 'system', content: o.mini.replace(/ For fresh facts[^:]*: SEARCH: 2-6 English words/, '') }].concat(ms.slice(ms[0].role === 'system' ? 1 : 0)) : ms, o); return done(m, x, '', 'gemini-nano', 'stop', t0); }
  if (HOSTS[m.h] && HOSTS[m.h].lim) (S.use[m.h] = S.use[m.h] || []).push(T()); else delete S.use[m.h]; const on = o.on || {}; on.start && on.start(m);
  if (H.g) return gradio(m, H, ms, o, t0);
  const body = { model: m.m, messages: ms, max_tokens: Math.min(o.max || 6000, H.out || 1e6), temperature: o.temp == null ? 0.6 : o.temp, stream: !globalThis.PAI_SYNC };
  if (H.tk === 'or' && m.tk === 1) { if (!o.think) body.reasoning = { enabled: false }; else if (H.own) body.reasoning = { enabled: true }; } if (H.tk === 'effort') body.reasoning_effort = o.think && m.tk ? 'medium' : 'none'; if (H.own && m.tk !== 1) delete body.reasoning;
  if (H.bare) { delete body.temperature; delete body.stream; }
  /* more settings from a request of the API; a service that refuses them is asked again without them */
  const more = o.params && !H.bare ? o.params(m, H) : null; if (more) Object.assign(body, more);
  const post = () => via(H.own ? H.u.replace(/\/+$/, '').replace(/(\/chat\/completions)?$/, '/chat/completions') : hostUrl(m.h), { method: 'POST', signal: o.signal, referrerPolicy: 'no-referrer', headers: Object.assign({ 'Content-Type': 'application/json' }, H.h || {}), body: JSON.stringify(body) });
  let r = await post(); if (more && (r.status === 400 || r.status === 422) && Object.keys(more).length) { o.dropped && o.dropped(m, Object.keys(more)); for (const k in more) delete body[k]; r = await post(); }
  if (!r.ok) return fail(r, m);
  let used = null, raw = '', th = '', id = '', fin = '', ended = false; const push = () => { const c = cutThink(raw), k = th || c.think; if (k && on.think) on.think(k); if (c.text && on.text) on.text(c.text); };
  const take = j => {
    if (j.error) throw err('http', String(j.error.message || j.error).slice(0, 200)); id = j.model || id; if (j.usage) used = j.usage; const q = j.choices && j.choices[0]; if (!q) return; const d = q.delta || q.message || {}; const c = Array.isArray(d.content) ? d.content.map(x => x.text || '').join('') : d.content || '';
    const g = d.reasoning_content || d.reasoning || (d.reasoning_details || []).map(x => x.text || x.summary || '').join(''); if (typeof g === 'string' && g) th += g; if (c) raw += c; if (q.finish_reason) fin = q.finish_reason; if (g || c) push();
  };
  if (/event-stream/.test(r.headers.get('content-type') || '') && r.body) { for await (const l of lines(r.body)) { if (l.slice(0, 5) !== 'data:') { if (l[0] === '{') { let j; try { j = JSON.parse(l); } catch (e) { continue; } if (j.error) take(j); } continue; } const d = l.slice(5).trim(); if (d === '[DONE]') ended = true; if (!d || d === '[DONE]') continue; let j; try { j = JSON.parse(d); } catch (e) { continue; } take(j); } }
  else { take(await r.json()); ended = true; }
  if (!fin && !ended) fin = 'cut';   // every service marks the end of an answer, so here the line broke
  const res = done(m, raw, th, id, fin, t0); if (used) res.usage = used; return res;
};
const done = (m, raw, th, id, fin, t0) => {
  const c = cutThink(raw), text = c.text.replace(/\s+$/, ''), think = (th || c.think).trim();
  if (!text.trim()) { note(m, 0, 'empty'); throw err('empty', 'no answer', { think, fin }); } if (limitText(text)) { env.S.cool[m.id] = T() + 18e5; note(m, 0, 'limit'); throw err('limit', 'limit text'); }
  note(m, 1, '', T() - t0); return { text, think, id: id || m.m, fin, m, sec: (T() - t0) / 1000 };
};

/* public demos on Hugging Face speak another language ("Gradio") */
const pairs = ms => { const b = ms.filter(x => x.role !== 'system'), o = []; for (let i = 0; i < b.length - 1; i++) if (b[i].role === 'user' && b[i + 1].role === 'assistant') { o.push([textOf(b[i].content), textOf(b[i + 1].content)]); i++; } return o; };
const gradio = async (m, H, ms, o, t0) => {
  const base = env.test ? env.test + '/' + m.h : H.u, on = o.on || {}, sys = ms[0].role === 'system' ? textOf(ms[0].content) : '', last = ms[ms.length - 1], q = (sys ? 'INSTRUCTIONS\n' + sys + '\n\nMESSAGE\n' : '') + textOf(last.content); let api, data;
  if (H.g === 'step') { api = 'chat_with_step'; data = [JSON.stringify(ms.map(x => ({ role: x.role, content: textOf(x.content) }))), o.think ? 'high' : 'low', Math.min(o.max || 4096, 8192), 0.6]; }
  else if (H.g === 'mini5') { api = 'predict'; data = [q, pairs(ms), !!o.think, 0.7, 0.95]; }
  else {
    const files = []; if (typeof last.content !== 'string') for (const x of last.content.filter(y => y.type === 'image_url').slice(0, 3)) { const u8 = Uint8Array.from(atob(x.image_url.url.split(',')[1]), c => c.charCodeAt(0)), f = new FormData(); f.append('files', new Blob([u8], { type: 'image/jpeg' }), 'photo.jpg'); const r = await via(base + '/gradio_api/upload', { method: 'POST', body: f, signal: o.signal, referrerPolicy: 'no-referrer' }); if (!r.ok) return fail(r, m); const p = (await r.json())[0]; files.push({ path: p, url: base + '/gradio_api/file=' + p, orig_name: 'photo.jpg', mime_type: 'image/jpeg', meta: { _type: 'gradio.FileData' } }); }
    api = 'predict'; data = [q, pairs(ms), files.length ? files : null, !!o.think, 2048, 0.7, 0.8, 100, 64, 'Sampling', true, 2, '4x', null, null, 'auto', null, null];
  }
  let r = await via(base + '/gradio_api/call/' + api, { method: 'POST', signal: o.signal, referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data }) }); if (!r.ok) return fail(r, m); const ev = (await r.json()).event_id;
  r = await via(base + '/gradio_api/call/' + api + '/' + ev, { signal: o.signal, referrerPolicy: 'no-referrer' }); if (!r.ok) return fail(r, m);
  let kind = '', text = '', th = '', fin = 'stop';
  for await (const l of lines(r.body)) {
    if (l.startsWith('event:')) { kind = l.slice(6).trim(); continue; } if (!l.startsWith('data:')) continue; if (kind === 'error') { note(m, 0, 'error'); env.S.cool[m.id] = T() + 3e5; throw err('http', 'demo error'); } if (kind === 'heartbeat') continue;
    let j; try { j = JSON.parse(l.slice(5))[0]; } catch (e) { continue; } if (typeof j === 'string' && j[0] === '{' && H.g === 'step') { try { j = JSON.parse(j); } catch (e) {} }
    if (typeof j === 'string') text = j; else if (j) { if (j.status && j.status !== 'success') throw err('http', 'demo error'); text = j.content || ''; th = j.reasoning || j.reasoning_content || ''; fin = j.finish_reason || fin; } const c = cutThink(text); if ((th || c.think) && on.think) on.think(th || c.think); if (c.text && on.text) on.text(c.text); if (kind === 'complete') break;
  }
  return done(m, text, th, '', fin, t0);
};

/* ---------- several models: start with the first, add the next when it is silent or fails. The first one that writes, wins ---------- */
export const run = (cands, msgs, o) => new Promise((ok, no) => {
  const list = []; for (const c of cands) { const m = c.m || c; if (m && !list.some(x => x.m.id === m.id && x.think === !!c.think)) list.push({ m, think: c.m ? !!c.think : !!o.think }); }
  /* OVHcloud reads only one photo in a question. With more photos it comes last */
  const l = msgs[msgs.length - 1], many = l && typeof l.content !== 'string' && l.content.filter(x => x.type === 'image_url').length > 1; if (many) list.sort((a, b) => (a.m.h === 'ovh') - (b.m.h === 'ovh'));
  const free = list.filter(c => !resting(c.m)), rest = list.filter(c => resting(c.m)).sort((a, b) => resting(a.m) - resting(b.m)), q = free.concat(rest), tried = [], live = new Map(); let i = 0, lead = null, over = false; const on = o.on || {}, hedge = o.hedge || 7000;
  const end = (f, v) => { if (over) return; over = true; clearInterval(tick); for (const [c, x] of live) if (x !== lead || f === no) c.abort(); f(v); };
  const next = () => {
    if (over || lead) return; if (i >= q.length) { if (!live.size) { const e = err(tried.length && tried.every(x => x.why === 'net') ? 'net' : 'all', 'no service answered', { tried }); end(no, e); } return; }
    const c = q[i++], a = new AbortController(), x = { c, a, ink: T(), t: T(), text: '', think: '' }; live.set(a, x); on.try && on.try(c.m, tried);
    const kill = setTimeout(() => { if (lead !== x) a.abort('time'); }, o.ms || 60000);
    request(c.m, msgs, Object.assign({}, o, { think: c.think, signal: a.signal, on: {
      think: s => { x.ink = T(); x.think = s; if (!over && (!lead || lead === x) && on.think) on.think(s, c.m); },
      text: s => { x.ink = T(); x.text = s; if (over) return; if (!lead) { if (o.min && s.trim().length < o.min) return; lead = x; for (const [b, y] of live) if (y !== x) b.abort('won'); on.lead && on.lead(c.m); } if (lead === x && on.text) on.text(s, c.m); }
    } })).then(r => { clearTimeout(kill); live.delete(a); if (over) return; if (!lead) { lead = x; on.lead && on.lead(c.m); on.text && on.text(r.text, c.m); } if (lead === x) { r.tried = tried; r.think = r.think || ''; end(ok, r); } }, e => {
      clearTimeout(kill); live.delete(a); if (over) return; const why = a.signal.aborted ? (a.signal.reason === 'won' ? 'won' : 'time') : e instanceof TypeError ? 'net' : e.code || 'error'; if (why === 'won') return;
      if (o.signal && o.signal.aborted) return; tried.push({ m: c.m.id, why, st: e.status || 0 }); if (why === 'net') { env.S.cool[c.m.id] = T() + 2e4; note(c.m, 0, 'no connection'); } if (why === 'time') { env.S.cool[c.m.id] = T() + 9e4; note(c.m, 0, 'slow'); }
      if (lead === x) { if (x.text.trim().length > 60) return end(ok, { text: x.text, think: x.think, id: c.m.m, fin: 'cut', m: c.m, sec: (T() - x.t) / 1000, tried }); lead = null; } next();
    });
  };
  const tick = setInterval(() => { /* the writer fell silent in the middle: end it, the rest of the code keeps what it wrote or asks the next model */ if (!over && lead && T() - lead.ink > (o.stall || 45000) * (hostOf(lead.c.m).slow ? 3 : 1)) lead.a.abort('time'); if (over || lead) return; const pace = Math.max(0.3, Math.pow(0.75, live.size - 1)), quiet = [...live.values()].every(x => T() - x.ink > hedge * pace * (hostOf(x.c.m).slow ? 3 : 1)); if (quiet && i < q.length) next(); }, 250);
  if (o.signal) { if (o.signal.aborted) return end(no, err('stop')); o.signal.addEventListener('abort', () => { const x = lead || [...live.values()].find(y => y.text); if (x && x.text.trim()) { lead = x; for (const [b] of live) b.abort('won'); end(ok, { text: x.text, think: x.think, id: x.c.m.m, fin: 'stop', stopped: 1, m: x.c.m, sec: (T() - x.t) / 1000, tried }); } else end(no, err('stop')); }, { once: true }); }
  next();
});

/* services whose models are all switched off by the list */
export const lost = () => [...new Set(MODELS.map(m => m.h))].filter(h => MODELS.every(m => m.h !== h || m.out));

/* ---------- live lists ---------- */
export const getJson = async (u, ms = 9000, opt = {}) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await via(env.test && !opt.raw ? env.test + '/get?u=' + encodeURIComponent(u) : u, Object.assign({ signal: c.signal, referrerPolicy: 'no-referrer', headers: opt.headers || {} }, opt.fresh ? { cache: 'no-cache' } : {})); if (!r.ok) throw err('http', 'HTTP ' + r.status, { status: r.status }); return opt.text ? await r.text() : await r.json(); } finally { clearTimeout(t); } };
export const live = async () => {
  const add = [], S = env.S;
  await Promise.allSettled([(async () => {
    const j = await getJson(HOSTS.kilo.list, 12000), ids = new Set(); for (const x of j.data || []) { ids.add(x.id); if (!x.isFree) continue; const k = MODELS.concat(env.named, TRIAL).find(m => m.h === 'kilo' && m.m === x.id), only = TRY.test(x.description || ''); if (k) { k.train = !!x.mayTrainOnYourPrompts; /* its owner allows it only for trials now: it gets the tag & leaves Auto */ if (only && !k.trial) { if (env.trials) k.trial = 1; else k.out = true; } continue; } if (only && !env.trials) continue; if (/toolcall|guard|embed|~/i.test(x.id) || (S.gone404 && T() - (S.gone404['k:' + x.id] || 0) < 864e5)) continue; const im = ((x.architecture || {}).input_modalities || []).includes('image'); add.push({ id: 'k:' + x.id, n: String(x.name || x.id).replace(/^[^:]+:\s*/, '').replace(/\s*\(free\)/i, ''), by: String(x.name || '').includes(':') ? x.name.split(':')[0] : x.id.split('/')[0], h: 'kilo', m: x.id, size: '', see: im ? 1 : 0, tk: 2, g: 'new', d: 'New on Kilo\u2019s free list', train: !!x.mayTrainOnYourPrompts, trial: only ? 1 : undefined }); }
    /* an empty or broken list (an error text with the mark 200) says nothing about the models */ if (ids.size > 3) for (const m of MODELS.concat(TRIAL.filter(t => !MODELS.includes(t)))) if (m.h === 'kilo' && !/^kilo-auto|^openrouter/.test(m.m)) m.off = !!m.out || !ids.has(m.m);
  })(), (async () => {
    const j = await getJson(HOSTS.horde.list, 12000); const seen = new Set();
    for (const x of j.sort((a, b) => (b.performance || 0) * (b.count || 1) - (a.performance || 0) * (a.count || 1))) { if (HORDE_NO.test(x.name) || !HORDE_OK.test(x.name) || !x.count) continue; const n = HORDE_NAME(x.name); if (seen.has(n)) continue; seen.add(n); add.push({ id: 'hd:' + x.name, n, by: 'volunteers', h: 'horde', m: x.name, size: '', tk: 0, g: 'horde', eta: x.eta || 0, d: x.count + (x.count > 1 ? ' volunteer computers' : ' volunteer computer') + (x.eta > 60 ? ', long queue now' : '') }); }
  })(), (async () => {
    if (!HOSTS.poll || !HOSTS.poll.list) return; const j = await getJson(HOSTS.poll.list, 12000); for (const x of Array.isArray(j) ? j : []) { if (x.tier !== 'anonymous' || !(x.output_modalities || ['text']).includes('text') || x.audio) continue; const names = [x.name].concat(x.aliases || []); if (MODELS.some(m => m.h === 'poll' && names.includes(m.m))) continue; add.push({ id: 'p:' + x.name, n: String(x.description || x.name).split(/[,(]/)[0].trim().slice(0, 40), by: 'Pollinations', h: 'poll', m: x.name, size: '', see: x.vision ? 1 : 0, tk: 0, g: 'new', d: 'New at Pollinations. One question every 45 seconds' }); }
  })()]);
  env.extra = add; return add;
};
/* asks one model a tiny question: is it answering right now? */
export const ping = async (m, sig) => { const t = T(), c = new AbortController(), k = setTimeout(() => c.abort(), hostOf(m).slow ? 60000 : 30000); if (sig) sig.addEventListener('abort', () => c.abort(), { once: true }); try { const r = await request(m, [{ role: 'user', content: 'What is 17 + 25? Reply with the number only.' }], { max: 900, temp: 0, think: false, signal: c.signal }); return { ok: /42/.test(r.text), ms: T() - t }; } catch (e) { if (e.name === 'AbortError' || c.signal.aborted) note(m, 0, 'slow'); else if (e instanceof TypeError) note(m, 0, 'no connection'); return { ok: false, why: (env.S.ok[m.id] || {}).w || e.message }; } finally { clearTimeout(k); } };
export { sleep };
