/* What the recorders share: every piece of a recording is laid away at once in the memory of the browser (IndexedDB), so an hour does not fill the working memory & a crash loses at most 2 seconds. A clock that knows pauses. The true length in the finished file */
import { ext } from './_P_file.js';
import { tell } from './_P_ui.js';
import { probe, convert, need } from './_P_media.js';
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
/* o: type, audio & video (bits in a second), every (ms of a piece), each(piece, number). time = ms that are recorded, without the pauses */
export const taker = (stream, o) => {
  const mr = new MediaRecorder(stream, Object.assign(o.type ? { mimeType: o.type } : {}, o.audio ? { audioBitsPerSecond: o.audio } : {}, o.video ? { videoBitsPerSecond: o.video } : {})); let ms = 0, t0 = 0, n = 0, line = Promise.resolve(), ends = null; const hold = () => { if (t0) { ms += performance.now() - t0; t0 = 0; } }, run = () => { if (!t0) t0 = performance.now(); };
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
