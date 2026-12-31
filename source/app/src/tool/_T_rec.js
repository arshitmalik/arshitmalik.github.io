/* What the recorders share: every piece of a recording is laid away at once in the memory of the browser (IndexedDB), so an hour does not fill the working memory & a crash loses at most 2 seconds. A clock that knows pauses. The true length in the finished file */
import { ext, clock, rename as named } from './_P_file.js';
import { tell, once, nice } from './_P_ui.js';
import { probe, convert, need, videoOut } from './_P_media.js';
import { maker } from './_T_media.js';
import { undo } from './_T_save.js';
export { why, ask, off, list } from './_F_media.js';

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
/* the first name of a recording: "Recording 31 Dec, 9:45 pm" */
export const called = (what, at, loc) => { try { return what + ' ' + new Date(at).toLocaleString(loc, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); } catch (e) { return what; } };
/* kinds that this browser can record, the best first */
export const kindOf = L => typeof MediaRecorder === 'undefined' ? null : L.find(t => MediaRecorder.isTypeSupported(t)) || (MediaRecorder.isTypeSupported('') ? '' : null);
export const VOICE = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm'];
/* H.264 & AAC in an MP4 file play everywhere. Where the browser has no AAC, the sound is turned into it at the end */
export const FILM = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1.640028,opus', 'video/webm;codecs=h264,opus', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/mp4', 'video/webm'];

/* ---------- the place for recordings ---------- */
/* put(record), bit(id, number, piece), all(tool), whole(id, type) → all pieces as one file, drop(id), bare(id) → only the pieces go. safe = false: the browser has no memory for pages here, so everything lives only as long as the page */
export const store = () => {
  let db = null, tried = false; const mem = new Map(), extra = new Map();
  const open = async () => { if (tried) return db; tried = true; try { db = await new Promise((ok, no) => { const r = indexedDB.open('pai-recordings', 1); r.onupgradeneeded = () => { r.result.createObjectStore('rec', { keyPath: 'id' }); r.result.createObjectStore('bit', { keyPath: ['id', 'n'] }); }; r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => no(r.error); }); db.onversionchange = () => db.close(); } catch (e) { db = null; } return db; };
  const run = (S, mode, f) => new Promise((ok, no) => { let r; const t = db.transaction(S, mode); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error || new Error('full')); r = f(...S.map(s => t.objectStore(s))); }), span = id => IDBKeyRange.bound([id, 0], [id, Infinity]);
  return {
    get safe() { return !!db; }, open,
    put: async r => { mem.set(r.id, r); if (await open()) try { await run(['rec'], 'readwrite', s => s.put(r)); return true; } catch (e) {} return false; },
    bit: async (id, n, b) => { if (await open()) try { await run(['bit'], 'readwrite', s => s.put({ id, n, b })); return true; } catch (e) {} if (!extra.has(id)) extra.set(id, []); extra.get(id).push({ n, b }); return false; },
    all: async tool => { if (!await open()) return []; try { return (await run(['rec'], 'readonly', s => s.getAll())).filter(r => r.tool === tool); } catch (e) { return []; } },
    whole: async (id, type) => { let L = []; if (await open()) try { L = await run(['bit'], 'readonly', s => s.getAll(span(id))); } catch (e) {} L = L.concat(extra.get(id) || []).sort((a, b) => a.n - b.n); return new Blob(L.map(x => x.b), { type }); },
    bare: async id => { extra.delete(id); if (await open()) await run(['bit'], 'readwrite', s => s.delete(span(id))).catch(() => {}); },
    drop: async id => { extra.delete(id); mem.delete(id); if (await open()) await run(['rec', 'bit'], 'readwrite', (r, s) => { s.delete(span(id)); return r.delete(id); }).catch(() => {}); }
  };
};
/* was this record left behind by a page that was closed or broke down? held: does a page still hold its lock (null = this browser has no locks: then the sign of life counts that a recording page gives every 2 seconds) */
export const lost = (r, now, held = null) => !r.done && (held == null ? now - (r.beat || 0) > 15000 : !held);
/* While a page records it holds a lock with the number of the recording. The browser lets go of it when the page is gone, however that happened. lock(id) gives the function that opens it again */
export const lock = id => { let free = null, over = false; if (navigator.locks) navigator.locks.request('pai-rec-' + id, () => over ? null : new Promise(ok => { free = ok; })).catch(() => {}); return () => { over = true; if (free) free(); }; };
export const held = async id => { try { return (await navigator.locks.query()).held.some(l => l.name === 'pai-rec-' + id); } catch (e) { return null; } };

/* ---------- the recorder itself ---------- */
/* o: type, audio & video (bits in a second), every (ms of a piece), full (ms between two full pictures: MP4 pieces come only then), each(piece, number). time = ms that are recorded, without the pauses */
export const taker = (stream, o) => {
  const mr = new MediaRecorder(stream, Object.assign(o.type ? { mimeType: o.type } : {}, o.audio ? { audioBitsPerSecond: o.audio } : {}, o.video ? { videoBitsPerSecond: o.video } : {}, o.full ? { videoKeyFrameIntervalDuration: o.full } : {})); let ms = 0, t0 = 0, n = 0, line = Promise.resolve(), ends = null; const hold = () => { if (t0) { ms += performance.now() - t0; t0 = 0; } }, run = () => { if (!t0) t0 = performance.now(); };
  /* the clock starts with the call: some browsers send the event "start" half a second later */ mr.addEventListener('pause', hold); mr.addEventListener('resume', run); mr.addEventListener('dataavailable', e => { if (e.data && e.data.size) { const k = n++; line = line.then(() => o.each(e.data, k)).catch(() => {}); } }); mr.addEventListener('stop', () => { hold(); if (ends) line.then(ends); else if (o.gone) line.then(o.gone); });
  return { mr, get type() { return mr.mimeType || o.type || ''; }, get time() { return ms + (t0 ? performance.now() - t0 : 0); }, start: () => { mr.start(o.every || 2000); run(); }, pause: () => { if (mr.state === 'recording') { mr.pause(); hold(); } }, go: () => { if (mr.state === 'paused') { mr.resume(); run(); } }, stop: () => new Promise(ok => { if (mr.state === 'inactive') { line.then(ok); return; } ends = ok; mr.stop(); }) };
};
/* The file of a recorder has no length in its head, so players show a wrong time & cannot jump. Its packets are laid, unchanged, into a new file in which everything is in its place. H.264 films get AAC sound, so they play everywhere.
   Gives { blob, dur, kind, w, h }; plain = true when it could not be done & the file is the one of the recorder */
export const mend = async (K, P, blob) => {
  const mp4 = /mp4|aac|m4a/.test(blob.type), f = new File([blob], 'recording.' + (mp4 ? 'mp4' : /ogg/.test(blob.type) ? 'ogg' : 'webm'), { type: blob.type }); let s; try { s = await probe(K, f); } catch (e) { throw tell('The recording is empty. Record at least one second.'); }
  const v = s.v && s.v.codec, a = s.a && s.a.codec, kind = !s.v ? a === 'aac' ? 'm4a' : 'ogg' : v === 'avc' || v === 'hevc' ? 'mp4' : 'webm'; let o = { copy: { mode: 'forced', shiftTolerance: Infinity } };
  if (kind === 'mp4' && s.a && a !== 'aac' && await need(K, s.M, 'aac', { numberOfChannels: Math.min(2, s.a.numberOfChannels), sampleRate: s.a.sampleRate })) o = { copy: { mode: 'preferred', shiftTolerance: Infinity }, audio: { codec: 'aac', bitrate: 160000, numberOfChannels: Math.min(2, s.a.numberOfChannels) } };
  try { const b = await convert(K, P, s, kind, o, p => 'Finishing: ' + Math.round(p * 100) + ' %'); if (!b) return null; const t = await probe(K, new File([b], 'x.' + kind, { type: b.type })); return { blob: b, dur: t.dur, kind, w: t.w, h: t.h }; } catch (e) { console.warn(e); return { blob, dur: s.dur, kind: ext(f.name), w: s.w, h: s.h, plain: true }; }
};
/* asks before the page is left. busy() says whether something would be lost */
export const guard = (K, busy) => { const f = e => { if (busy()) { e.preventDefault(); e.returnValue = ''; } }; addEventListener('beforeunload', f); K.stop(() => removeEventListener('beforeunload', f)); };
/* writes the running time into the title of the page, so it can be seen in the row of tabs. title(null) brings the old one back */
export const titled = () => { const old = document.title; return t => { const n = t == null ? old : t + ' \u00b7 ' + old; if (document.title !== n) document.title = n; }; };
export const live = stream => !!stream && stream.getTracks().some(t => t.readyState === 'live');

/* ---------- films: camera & screen ---------- */
/* bits in a second for a film of this size: sharp, but not wasteful */
export const bitsFor = (w, h, fps = 30) => Math.round(Math.max(2e6, Math.min(24e6, w * h * fps * 0.16)));
/* starts to record a stream & lays its pieces away. o: tool, what (first word of the name), audio & video (bits in a second), gone (the stream has ended by itself). Gives { r: the record, tk: the recorder, free: opens the lock } */
export const begin = async (K, db, stream, o) => {
  const type = kindOf(FILM); if (type == null) throw tell('This browser cannot record. A current Chrome, Edge, Firefox or Safari can.'); const at = Date.now(), r = { id: uid(), tool: o.tool, name: called(o.what, at, K.locale), at, done: 0, beat: at, type, saved: 0 }, free = lock(r.id); await db.put(r);
  const tk = taker(stream, { type, audio: 160000, video: o.video, every: 1000, full: 2000, each: async (b, n) => { await db.bit(r.id, n, b); r.beat = Date.now(); if (!r.done) await db.put(r); }, gone: o.gone }); tk.start(); r.type = tk.type; return { r, tk, free };
};
/* The list of finished films. Films that are not saved yet stay in the memory of the browser, so a closed page loses nothing; a saved film leaves it. o: tool, empty (text), lead(kind, w, h) → words */
export const films = (K, o) => {
  const h = K.h, db = store(), L = [], box = h('div.tr-l'), none = h('p.k-note', o.empty || 'Your films appear here.'), P = maker(K, true), el = h('div.tr-a', P, box, none);
  const card = (r, blob, ok, fresh) => {
    const p = { r, fresh }, u = URL.createObjectURL(blob), Q = maker(K, true), info = h('small'), name = h('input', { type: 'text', value: r.name, maxlength: 80, 'aria-label': 'Name of the film', onchange: () => { r.name = name.value.trim() || r.name; name.value = r.name; if (ok && !r.saved && !r.demo) db.put(r); } }), v = h('video', { controls: true, playsInline: true, preload: 'metadata', src: u, 'aria-label': r.name });
    const facts = () => info.replaceChildren(clock(r.dur, r.dur < 10 ? 1 : 0) + ', ' + (r.w ? r.w + ' \u00d7 ' + r.h + ', ' : '') + r.kind.toUpperCase() + ', ' + K.size(blob.size), r.saved ? '. Saved' : h('em', '. Not saved yet')), saved = async (b, k) => { if (!await K.give(b, named(r.name.replace(/\.(?=\S{1,5}$)/, ' '), k))) return; r.saved = 1; facts(); if (ok) db.drop(r.id); };
    const mp4 = r.kind === 'webm' ? K.button('Save as MP4', once(K, Q, async () => { Q.start('Starting'); K.awake(true); try { const s = await probe(K, new File([blob], 'x.webm', { type: blob.type })), vo = await videoOut(s.M, s.w, s.h); if (!vo || vo.kind !== 'mp4') throw tell('This browser cannot write MP4. The WebM file plays in Chrome, Edge, Firefox & VLC.'); const c = s.a ? Math.min(2, s.a.numberOfChannels) : 2, aac = s.a && await need(K, s.M, 'aac', { numberOfChannels: c, sampleRate: s.a.sampleRate }), b = await convert(K, Q, s, 'mp4', { copy: false, video: { codec: vo.codec, bitrate: Math.round(Math.max(1.5e6, s.w * s.h * 3.2)), forceTranscode: true }, audio: s.a ? { codec: aac ? 'aac' : 'opus', bitrate: 160000, numberOfChannels: c, forceTranscode: true } : { discard: true } }, x => 'Coding once more: ' + Math.round(x * 100) + ' %'); if (!b) return; Q.done(); await saved(b, 'mp4'); } finally { K.awake(false); } }), { small: 1 }) : null;
    p.el = h('div.tr-c', v, h('div', h('span.tr-n', name), info, h('div.k-row', K.button('Save', () => saved(blob, r.kind), { small: 1, main: 1, icon: 'down', name: 'Save ' + r.name }), mp4, h('button.tm-x', { type: 'button', 'aria-label': 'Delete ' + r.name, html: K.sign('trash', 19), onclick: () => { const nx = document.querySelector('.k-next button'); if (nx) nx.click(); v.pause(); const i = L.indexOf(p); L.splice(i, 1); p.el.remove(); none.hidden = !!L.length; const t = setTimeout(() => { db.drop(r.id); URL.revokeObjectURL(u); }, 9000); undo(K, 'Deleted: ' + r.name.slice(0, 40), () => { clearTimeout(t); L.splice(i, 0, p); box.insertBefore(p.el, box.children[i] || null); none.hidden = true; }); } })), Q), ok ? null : h('p.k-note', 'This browser could not lay the film into its memory. Save it as a file before you close the page.'));
    p.loose = !ok; L.unshift(p); box.prepend(p.el); none.hidden = true; facts(); return p;
  };
  /* from the pieces to a finished film in the list */
  const keep = async (r, fresh) => { P.start('Finishing', true); try { const raw = await db.whole(r.id, r.type || 'video/webm'), m = await mend(K, P, raw); Object.assign(r, { done: 1, file: m.blob, dur: m.dur, kind: m.kind, w: m.w, h: m.h }); const ok = await db.put(r); if (ok) await db.bare(r.id); return card(r, m.blob, ok, fresh); } catch (e) { db.drop(r.id); throw e; } finally { P.done(); } };
  (async () => { for (const r of (await db.all(o.tool)).sort((a, b) => a.at - b.at)) try { if (r.done && r.file) card(r, r.file, true, false); else if (lost(r, Date.now(), await held(r.id)) || await K.wait(2500) || lost(r, Date.now(), await held(r.id))) { await keep(r, false); K.toast('A film that was cut off is back in the list', 5000); } } catch (e) { db.drop(r.id); } })();
  /* the example: a short drawn film. A browser that cannot write films says so in the list */
  const example = async make => { none.hidden = false; none.textContent = 'Making a short example film.'; try { const f = await make(), s = await probe(K, f); card({ id: uid(), tool: 'x', name: 'Example film', at: Date.now(), saved: 0, demo: 1, dur: s.dur, w: s.w, h: s.h, kind: /webm/.test(f.type) ? 'webm' : 'mp4' }, f, true, false); } catch (e) { none.textContent = nice(e, 'This browser cannot make the example film. A current Chrome, Edge, Firefox or Safari can.'); } };
  return { el, db, keep, card, example, get open() { return L.some(p => p.fresh && !p.r.saved || p.loose); }, pause: () => box.querySelectorAll('video').forEach(v => v.pause()), nice };
};

/* Reads the pictures of a track one by one, also while the page lies in the background. pic = the newest one */
const reader = (track, on) => { const R = new MediaStreamTrackProcessor({ track, maxBufferSize: 2 }).readable.getReader(); let last = null, end = false; (async () => { for (;;) { let q; try { q = await R.read(); } catch (e) { break; } if (q.done) break; if (end) { q.value.close(); break; } if (last) last.close(); last = q.value; on(); } })(); return { get pic() { return last; }, stop: () => { end = true; R.cancel().catch(() => {}); if (last) last.close(); last = null; } }; };
const player1 = track => { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = new MediaStream([track]); v.play().catch(() => {}); return { get pic() { return v.videoWidth ? v : null; }, stop: () => { v.srcObject = null; } }; };
export const direct = () => typeof MediaStreamTrackProcessor !== 'undefined' && typeof MediaStreamTrackGenerator !== 'undefined' && typeof OffscreenCanvas !== 'undefined';
/* a clock that is not slowed down in the background: it ticks in a helper beside the page */
const metronome = (ms, f) => { let w = null, t = 0; try { const u = URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),' + ms + ')'], { type: 'text/javascript' })); w = new Worker(u); URL.revokeObjectURL(u); w.onmessage = f; } catch (e) { t = setInterval(f, ms); } return () => { if (w) w.terminate(); clearInterval(t); }; };
/* Lays the pictures of one or two tracks on one drawing of fixed size (W x H) & gives a new film track. paint(g, main, second, W, H) does the drawing. plain() = true: the main picture goes through untouched when it has the right size.
   When nothing changes the last picture is sent again, so the film gets its true length. second can be changed with put(track or null) */
export const composer = (K, main, W, H, fps, paint, plain) => {
  let second = null, end = false; const gap = 1000 / fps - 4;
  if (direct()) {
    const c = new OffscreenCanvas(W, H), g = c.getContext('2d'), gen = new MediaStreamTrackGenerator({ kind: 'video' }), w = gen.writable.getWriter(); let at = 0, busy = false; const size = p => [p.displayWidth || p.videoWidth, p.displayHeight || p.videoHeight];
    const step = force => { const now = performance.now(), p = A.pic; if (end || !p || busy || now - at < (force ? 400 : gap)) return; at = now; const stamp = Math.round(now * 1000); let f; try { const [a, b] = size(p); if (plain && plain() && !second && a === W && b === H) f = new VideoFrame(p, { timestamp: stamp }); else { paint(g, p, second && second.pic, W, H, size); f = new VideoFrame(c, { timestamp: stamp }); } } catch (e) { return; } busy = true; w.write(f).then(() => { busy = false; }, () => { end = true; }); };
    const A = reader(main, () => step()), t = setInterval(() => step(true), 250); return { track: gen, put: x => { if (second) second.stop(); second = x ? reader(x, () => step()) : null; }, stop: () => { end = true; clearInterval(t); A.stop(); if (second) second.stop(); w.close().catch(() => {}); gen.stop(); } };
  }
  const c = K.canvas(W, H), g = c.getContext('2d'), A = player1(main), size = p => [p.videoWidth, p.videoHeight], off1 = metronome(Math.round(1000 / fps), () => { if (!end && A.pic) paint(g, A.pic, second && second.pic, W, H, size); }), s = c.captureStream(fps), track = s.getVideoTracks()[0]; return { track, put: x => { if (second) second.stop(); second = x ? player1(x) : null; }, stop: () => { end = true; off1(); A.stop(); if (second) second.stop(); track.stop(); } };
};
/* several sounds as one track. level() = the strength of the microphone now (0 to 1) */
export const mixer = (list1, mic) => { const A = window.AudioContext || window.webkitAudioContext, c = new A(), to = c.createMediaStreamDestination(), an = c.createAnalyser(), b = new Float32Array(1024); an.fftSize = 1024; c.resume().catch(() => {}); for (const s of list1) if (s && s.getAudioTracks().length) { const n = c.createMediaStreamSource(new MediaStream(s.getAudioTracks())); n.connect(to); if (s === mic) n.connect(an); } return { track: to.stream.getAudioTracks()[0], level: () => { an.getFloatTimeDomainData(b); let p = 0; for (const x of b) { const y = x < 0 ? -x : x; if (y > p) p = y; } return p; }, stop: () => { c.close().catch(() => {}); } }; };
/* 3, 2, 1 over a picture. Gives true, or false when stop() was true meanwhile */
export const three = async (K, box, stop) => { const n = K.h('div.tr-3', { role: 'status' }); box.append(n); try { for (const x of [3, 2, 1]) { if (stop()) return false; n.replaceChildren(K.h('b', String(x))); K.beep(x === 1 ? 880 : 660, 120, 0.12); await K.wait(1000); } return !stop(); } finally { n.remove(); } };
export const TR = '.tr-a,.tr-l{display:grid;gap:12px;min-width:0}.tr-l:empty{display:none}.tr-c{display:grid;gap:12px 16px;padding:12px;border-radius:22px;background:var(--wash);box-shadow:inset 0 0 0 1.500px var(--line);min-width:0}.tr-c video{display:block;width:100%;max-height:52vh;border-radius:15px;background:#000}.tr-c>div{display:grid;gap:7px;align-content:center;min-width:0}.tr-c>p{grid-column:1/-1}@media(min-width:640px){.tr-c{grid-template-columns:minmax(200px,300px) minmax(0,1fr)}}.tr-n input{width:100%;min-width:0;border:0;background:none;font-weight:680;font-size:17px;min-height:40px;padding:0 8px;margin-left:-8px;border-radius:10px;text-overflow:ellipsis}.tr-n input:focus{background:var(--card)}.tr-c small{color:var(--soft);font-size:14.500px;line-height:1.4}.tr-c small em{font-style:normal;font-weight:650;color:var(--warn)}'
  + '.tr-3{position:absolute;inset:0;z-index:4;display:grid;place-items:center;pointer-events:none}.tr-3 b{display:grid;place-items:center;width:132px;height:132px;border-radius:50%;font:850 74px/1 var(--round);color:#fff;text-shadow:0 3px 14px rgba(20,0,70,.6);background:radial-gradient(circle at 32% 22%,rgba(255,255,255,.85) 0 7%,transparent 36%),radial-gradient(circle at 72% 84%,hsl(188 95% 65%/.8),transparent 50%),linear-gradient(150deg,hsl(325 85% 60%/.88),hsl(262 80% 50%/.88));box-shadow:inset 0 0 0 2px rgba(255,255,255,.55),0 16px 40px -10px rgba(10,0,50,.7)}@media(prefers-reduced-motion:no-preference){.tr-3 b{animation:tr-p .95s var(--spring)}}@keyframes tr-p{from{transform:scale(.5);opacity:0}40%{opacity:1}}'
  /* the glass tube that shows how strong the microphone is */
  + '.tr-v{position:relative;width:100%;height:14px;border-radius:8px;overflow:hidden;background:var(--wash2);box-shadow:inset 0 1px 3px rgba(20,26,60,.28)}.tr-v i{position:absolute;inset:0;border-radius:8px;transform:scaleX(0);transform-origin:0 50%;transition:transform .1s linear;background:linear-gradient(rgba(255,255,255,.5),transparent 45%),linear-gradient(90deg,#12b886,#7bd34a 55%,#ffd23f 78%,#ff5d6c)}'
  + '.tr-d{display:inline-flex;align-items:center;gap:8px;min-height:32px;padding:0 13px;border-radius:17px;font:700 15px/1 var(--round);color:#fff;font-variant-numeric:tabular-nums;background:rgba(14,10,40,.62);box-shadow:inset 0 0 0 1px rgba(255,255,255,.28)}.tr-d::before{content:"";width:10px;height:10px;border-radius:50%;background:#35d07f}.tr-d.rec::before{background:#ff4d5e;box-shadow:0 0 0 4px rgba(255,77,94,.3)}.tr-d.pause::before{background:#ffd23f}';
