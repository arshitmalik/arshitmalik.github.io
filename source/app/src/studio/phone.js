/* Models on the phone itself. Each one is loaded once from Hugging Face, kept in the browser's box "pocket-phone", & then works without internet & without any limit.
   The page brings the files through its nameless door; the helper program (phone-worker.js) only reads the box. */
import { via, WEB } from '../door.js';
import { env } from '../net.js';
const HF = 'https://huggingface.co/', BOX = 'pocket-phone', NOTE = 'pocketai.phone', PART = 8 << 20;
const LIB = () => new URL('lib/', location.href).href;
export const VOICES = [['F1', 'Asha', 'woman, clear & friendly'], ['F2', 'Meera', 'woman, soft'], ['F3', 'Tara', 'woman, lively'], ['F4', 'Noor', 'woman, calm'], ['F5', 'Lila', 'woman, warm'], ['M1', 'Kabir', 'man, clear'], ['M2', 'Dev', 'man, deep'], ['M3', 'Rohan', 'man, lively'], ['M4', 'Omar', 'man, calm'], ['M5', 'Leo', 'man, warm']];
/* exact versions, so nobody can change a file later. Sizes in bytes */
export const SETS = {
  voice: { n: 'Natural voices', by: 'Supertonic 3', mk: 'Supertone', d: '10 voices, 31 languages', lic: 'OpenRAIL-M', id: 'open-world-group/Supertonic-3-ONNX', rev: '0642207fc25f1a390cde0d7a4536de477d372b4a', dtype: { text_encoder: 'fp32', latent_denoiser: 'q8', voice_decoder: 'fp32' }, f: [['config.json', 248], ['tokenizer.json', 184532], ['tokenizer_config.json', 120], ['onnx/text_encoder.onnx', 40268818], ['onnx/latent_denoiser_quantized.onnx', 65477984], ['onnx/voice_decoder.onnx', 101435767], ...VOICES.map(v => ['voices/' + v[0] + '.bin', 51712])] },
  ears: { n: 'Listening', by: 'Whisper base by OpenAI', mk: 'OpenAI', d: 'Speech becomes text, 99 languages', lic: 'Apache 2.0', id: 'onnx-community/whisper-base', rev: '27a07b4b52b3a4c5886134bb4320e93e1a4bbc7c', dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' }, f: [['config.json', 2243], ['generation_config.json', 3832], ['preprocessor_config.json', 339], ['tokenizer.json', 2480466], ['tokenizer_config.json', 282682], ['onnx/encoder_model_quantized.onnx', 23201314], ['onnx/decoder_model_merged_quantized.onnx', 53693315]] },
  ears2: { n: 'Better listening', by: 'Whisper small by OpenAI', mk: 'OpenAI', d: 'More exact, above all for Hindi. Three times slower', lic: 'Apache 2.0', id: 'onnx-community/whisper-small', rev: '36050c46d777d46dc4b5f43f6d90574fc38f8732', dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' }, f: [['config.json', 2227], ['generation_config.json', 3893], ['preprocessor_config.json', 339], ['tokenizer.json', 2480466], ['tokenizer_config.json', 282683], ['onnx/encoder_model_quantized.onnx', 92326160], ['onnx/decoder_model_merged_quantized.onnx', 156750845]] },
  cut: { n: 'Cutting out', by: 'IS-Net', mk: 'Xuebin Qin & others', d: 'Takes the background away', lic: 'MIT', id: 'xrds/isnet-general-onnx-int8', rev: '71eff2372ec9c8edbc6ca637ded591423d23b65a', f: [['onnx/model_quantized.onnx', 44229662]] },
  depth: { n: 'Seeing depth', by: 'Depth Anything V2 small', mk: 'Lihe Yang & others', d: 'For camera moves in films & living photos', lic: 'Apache 2.0', id: 'onnx-community/depth-anything-v2-small', rev: '4472b7362082ad9968fee890ca0f1e5aca36b93d', f: [['onnx/model_quantized.onnx', 27258801]] },
  ahead: { n: 'Forecasting', by: 'Chronos 2 small by Amazon', mk: 'Amazon', d: 'Continues a row of numbers', lic: 'Apache 2.0', id: 'OpenSTEF/chronos-2-small-onnx', rev: 'a34c91b67e90bdf83b74c7632243ae4c6526042b', f: [['chronos-2-small_int8.onnx', 33239062]] },
  grow: { n: 'Enlarging', by: 'Real-ESRGAN', mk: 'Xintao Wang & others', d: 'Pictures get 4 times larger & stay sharp', lic: 'BSD 3-clause', own: 'grow-x4.onnx', f: [['grow-x4.onnx', 4858596]] }
};
const urlOf = (s, f) => s.own ? LIB() + f : HF + s.id + '/resolve/' + s.rev + '/' + f;
export const size = k => SETS[k].f.reduce((a, x) => a + x[1], 0), mb = n => Math.max(1, Math.round(n / 1e6)) + ' MB';
/* the helper & its engine are loaded with the first model: 15 MB, once */
export const able = () => WEB && typeof caches !== 'undefined' && typeof Worker !== 'undefined' && typeof WebAssembly !== 'undefined' && !/^#?off$/.test(env.nophone || '');
const note = () => { try { return JSON.parse(localStorage.getItem(NOTE) || '{}'); } catch (e) { return {}; } }, write = o => { try { localStorage.setItem(NOTE, JSON.stringify(o)); } catch (e) {} };
const mark = k => SETS[k].rev || SETS[k].own;
export const has = k => able() && note()[k] === mark(k);
/* the browser may have thrown the box away: then the note is wrong & the model is asked for again */
export const sure = async k => { if (!has(k)) return false; const c = await caches.open(BOX), s = SETS[k]; for (const [f] of s.f) if (!await c.match(urlOf(s, f))) { const n = note(); delete n[k]; write(n); return false; } return true; };
export const drop = async k => { stop(); const c = await caches.open(BOX), s = SETS[k], keys = await c.keys(); for (const r of keys) if (s.f.some(([f]) => r.url === urlOf(s, f) || r.url.startsWith(urlOf(s, f) + '?part='))) await c.delete(r); const n = note(); delete n[k]; write(n); };

/* ---------- fetching: in parts of 8 MB, so a broken line costs only one part, & an interrupted download goes on where it stopped ---------- */
const nap = (ms, sig) => new Promise((ok, no) => { const t = setTimeout(ok, ms); if (sig) sig.addEventListener('abort', () => { clearTimeout(t); no(new DOMException('stopped', 'AbortError')); }, { once: true }); });
const from = u => env.test && u.startsWith(HF) ? env.test + '/hf/' + u.slice(HF.length) : u;
const piece = async (u, a, b, n, sig) => { for (let i = 0; ; i++) try { const r = await via(from(u), { signal: sig, referrerPolicy: 'no-referrer', headers: n > PART ? { Range: 'bytes=' + a + '-' + b } : {} }); if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { st: r.status }); const x = new Uint8Array(await r.arrayBuffer()); if (r.status === 200 && n > PART && x.length === n) return { whole: x }; if (x.length !== b - a + 1) throw new Error('short'); return { x }; } catch (e) { if (sig && sig.aborted) throw e; if (i >= 4 || e.st === 404 || e.st === 403) throw e; await nap(e.st === 429 ? 15000 : 1200 * 2 ** i, sig); } };
export const get = async (k, on = () => {}, sig) => {
  const s = SETS[k], total = size(k), c = await caches.open(BOX); let done = 0; const add = n => { done += n; on(Math.min(1, done / total), done, total); }; if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); on(0, 0, total);
  for (const [f, n] of s.f) {
    const u = urlOf(s, f), put = b => c.put(u, new Response(b, { headers: { 'content-type': /json$/.test(f) ? 'application/json' : 'application/octet-stream', 'content-length': String(n) } })); if (await c.match(u)) { add(n); continue; }
    if (n <= PART) { const { x } = await piece(u, 0, n - 1, n, sig); await put(new Blob([x])); add(n); continue; }
    const m = Math.ceil(n / PART), q = Array.from({ length: m }, (_, i) => i); let whole = null; const lane = async () => { while (q.length && !whole) { const i = q.shift(), a = i * PART, b = Math.min(n, a + PART) - 1, pu = u + '?part=' + i; if (await c.match(pu)) { add(b - a + 1); continue; } const r = await piece(u, a, b, n, sig); if (r.whole) { whole = r.whole; break; } await c.put(pu, new Response(new Blob([r.x]))); add(b - a + 1); } };
    await Promise.all([lane(), lane(), lane()]); if (whole) { await put(new Blob([whole])); add(n); continue; }
    const bits = []; for (let i = 0; i < m; i++) bits.push(await (await c.match(u + '?part=' + i)).blob()); await put(new Blob(bits)); for (let i = 0; i < m; i++) await c.delete(u + '?part=' + i);
  }
  const o = note(); o[k] = mark(k); write(o); on(1, total, total);
};
/* after a new version: helpers with an old fingerprint & models of an old revision are thrown away, so that they take no room */
export const tidy = async () => { try {
  const a = await caches.open('pocket-ai'), keep = Object.values(__LIBS__).concat(ORT + '.mjs', ORT + '.wasm'); for (const r of await a.keys()) { const m = /\/lib\/((?:phone|film|show3d|ort)-[^/?]+)$/.exec(r.url); if (m && !keep.includes(m[1])) await a.delete(r); }
  if (!await caches.has(BOX)) return; const c = await caches.open(BOX), good = Object.values(SETS).flatMap(s => s.f.map(([f]) => urlOf(s, f))); for (const r of await c.keys()) if (!good.some(u => r.url === u || r.url.startsWith(u + '?part='))) await c.delete(r);
} catch (e) {} };
/* what lies in the box? */
export const stock = () => Object.keys(SETS).filter(has).map(k => [k, size(k)]);

/* ---------- asking the helper ---------- */
let w = null, count = 0, idle = 0, now = null; const open = new Map(), wait = [];
export const stop = () => { clearTimeout(idle); if (w) { w.terminate(); w = null; } for (const [, j] of open) j.no(new DOMException('stopped', 'AbortError')); open.clear(); };
const helper = () => w || (w = (() => { const x = new Worker(LIB() + __LIBS__.phone, { type: 'module' }); x.onmessage = ({ data: d }) => { const j = open.get(d.n); if (!j) return; if (d.p != null) return j.on && j.on(d.p, d.x); open.delete(d.n); if (d.err) j.no(Object.assign(new Error(d.err), { stack: d.stack })); else j.ok(d.r); }; x.onerror = e => { e.preventDefault && e.preventDefault(); const t = e.message || 'the helper did not start'; for (const [, j] of open) j.no(new Error(t)); open.clear(); w = null; }; return x; })());
/* one job after the other. A job that is only nice to have (low) lets all others go first. After two quiet minutes the helper goes, & its memory is free again */
const next = () => { if (now || !wait.length) return; const i = wait.findIndex(j => !j.low), j = now = wait.splice(i < 0 ? 0 : i, 1)[0]; j.go().finally(() => { now = null; next(); }); };
/* the nice-to-have jobs are given up */
export const enough = () => { for (const j of wait.filter(j => j.low)) { wait.splice(wait.indexOf(j), 1); j.no(new DOMException('stopped', 'AbortError')); } if (now && now.low) stop(); };
export const run = (job, x, { on, signal, move, low } = {}) => { const go = () => new Promise((ok, no) => { if (signal && signal.aborted) return no(new DOMException('stopped', 'AbortError')); clearTimeout(idle); const n = ++count; open.set(n, { ok, no, on }); if (signal) signal.addEventListener('abort', () => { if (open.has(n)) stop(); }, { once: true }); try { helper().postMessage({ n, job, x }, move || []); } catch (e) { open.delete(n); no(e); } }).finally(() => { clearTimeout(idle); idle = setTimeout(() => { if (!open.size) stop(); }, 120000); }); return new Promise((ok, no) => { wait.push({ low, no, go: () => go().then(ok, no) }); next(); }); };

/* ---------- the things it can do ---------- */
/* pixels of a picture in the size that a model wants */
export const pixels = (im, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data; c.width = c.height = 0; return d; };
export const load = b => new Promise((ok, no) => { if (!(b instanceof Blob) && typeof b !== 'string') return ok(b); const u = typeof b === 'string' ? b : URL.createObjectURL(b), im = new Image(); im.onload = () => { ok(im); if (typeof b !== 'string') setTimeout(() => URL.revokeObjectURL(u), 60000); }; im.onerror = () => no(new Error('this picture could not be opened')); im.src = u; });
const wide = im => im.naturalWidth || im.width, high = im => im.naturalHeight || im.height;
export const say = (x, o) => { const s = SETS.voice; return run('say', Object.assign({ id: s.id, rev: s.rev, dtype: s.dtype, voice: 'F1', lang: 'en' }, x), o); };
export const hear = (pcm, x, o) => { const s = SETS[x.big ? 'ears2' : 'ears']; return run('hear', { id: s.id, rev: s.rev, dtype: s.dtype, pcm, lang: x.lang || '', english: !!x.english }, o); };
export const depth = async (im, o) => { const W = wide(im), H = high(im), k = 322 / Math.min(W, H), w = Math.max(14, Math.min(46, Math.round(W * k / 14)) * 14), h = Math.max(14, Math.min(46, Math.round(H * k / 14)) * 14), s = SETS.depth, d = pixels(im, w, h); return run('depth', { url: urlOf(s, s.f[0][0]), rgba: d, w, h }, Object.assign({ move: [d.buffer] }, o)); };
export const ahead = (rows, n, o) => { const s = SETS.ahead; return run('ahead', { url: urlOf(s, s.f[0][0]), rows, n }, o); };
export const mask = async (im, o) => { const s = SETS.cut, N = 1024, d = pixels(im, N, N); return run('cut', { url: urlOf(s, s.f[0][0]), rgba: d, w: N, h: N }, Object.assign({ move: [d.buffer] }, o)); };
/* at most 4,096 pixels on the longer side: phones cannot hold more */
export const grow = async (im, o) => { const W = wide(im), H = high(im), k = Math.min(1, 1024 / Math.max(W, H)), w = Math.round(W * k), h = Math.round(H * k), s = SETS.grow, d = pixels(im, w, h), r = await run('grow', { url: urlOf(s, s.f[0][0]), rgba: d, w, h }, Object.assign({ move: [d.buffer] }, o)); const c = document.createElement('canvas'); c.width = r.w; c.height = r.h; c.getContext('2d').putImageData(new ImageData(r.rgba, r.w, r.h), 0, 0); return c; };
/* the cut-out picture: a soft mask, & the colour of the old background is taken out of the hair & the edges */
export const cutOut = async (im, o) => {
  const m = await mask(im, o), k = Math.min(1, 2048 / Math.max(wide(im), high(im))), W = Math.round(wide(im) * k), H = Math.round(high(im) * k), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high';
  const q = document.createElement('canvas'); q.width = m.w; q.height = m.h; const md = new ImageData(m.w, m.h); for (let i = 0; i < m.m.length; i++) { const v = Math.max(0, Math.min(255, (m.m[i] - 10) * 1.09)); md.data[i * 4 + 3] = v; } q.getContext('2d').putImageData(md, 0, 0); g.drawImage(q, 0, 0, W, H); const A = g.getImageData(0, 0, W, H).data; g.clearRect(0, 0, W, H); g.drawImage(im, 0, 0, W, H); const d = g.getImageData(0, 0, W, H), p = d.data; clean(p, A, W, H, Math.max(3, Math.round(Math.max(W, H) / 160))); g.putImageData(d, 0, 0); return c;
};
const blur = (a, w, h, r) => { const t = new Float32Array(a.length), n = 2 * r + 1; for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -r; x <= r; x++) s += a[o + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { t[o + x] = s / n; s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; } } for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += t[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { a[y * w + x] = s / n; s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } } return a; };
const clean = (p, A, w, h, r) => { const n = w * h, al = new Float32Array(n); for (let i = 0; i < n; i++) al[i] = A[i * 4 + 3] / 255; const fa = blur(al.slice(), w, h, r); for (let c = 0; c < 3; c++) { const f = new Float32Array(n), b = new Float32Array(n); for (let i = 0; i < n; i++) { f[i] = p[i * 4 + c] * al[i]; b[i] = p[i * 4 + c] * (1 - al[i]); } blur(f, w, h, r); blur(b, w, h, r); for (let i = 0; i < n; i++) { const a = al[i]; if (a > 0.004 && a < 0.996) { const F = f[i] / (fa[i] + 1e-4), B = b[i] / (1 - fa[i] + 1e-4); p[i * 4 + c] = Math.max(0, Math.min(255, F + a * (p[i * 4 + c] - a * F - (1 - a) * B))); } } } for (let i = 0; i < n; i++) p[i * 4 + 3] = Math.round(al[i] * 255); };

/* the sound of any audio or video file, 16,000 values a second, one channel */
export const sound = async (file, rate = 16000) => {
  if (file.size > 3e8) throw new Error('This file is larger than 300 MB. Cut it first'); const b = await file.arrayBuffer(); let a = null; const C = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  /* some browsers never answer for a form that they do not know: then the second way is tried */ const late = __TEST__ && window.__small ? 2500 : 20000 + file.size / 1500; try { a = await Promise.race([new C(1, rate, rate).decodeAudioData(b.slice(0)), new Promise((_, no) => setTimeout(() => no(new Error('silent')), late))]); } catch (e) { try { const F = await import(/* @vite-ignore */ LIB() + __LIBS__.film); a = await F.audioOf(file); } catch (x) { throw new Error('No sound could be read from this file'); } }
  const n = a.numberOfChannels, x = new Float32Array(a.length); for (let c = 0; c < n; c++) { const d = a.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] += d[i] / n; } if (Math.abs(a.sampleRate - rate) < 1) return x; const k = a.sampleRate / rate, y = new Float32Array(Math.floor(x.length / k)); for (let i = 0; i < y.length; i++) { const p = i * k, j = Math.floor(p); y[i] = x[j] + (x[Math.min(x.length - 1, j + 1)] - x[j]) * (p - j); } return y;
};
/* PCM -> a WAV file that every player opens */
export const wav = (pcm, rate) => { const b = new DataView(new ArrayBuffer(44 + pcm.length * 2)), s = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0))); s(0, 'RIFF'); b.setUint32(4, 36 + pcm.length * 2, true); s(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, rate, true); b.setUint32(28, rate * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); s(36, 'data'); b.setUint32(40, pcm.length * 2, true); for (let i = 0; i < pcm.length; i++) b.setInt16(44 + i * 2, Math.max(-1, Math.min(1, pcm[i])) * 32767, true); return new Blob([b.buffer], { type: 'audio/wav' }); };
