/* The models that run on the phone itself: voices, listening, cutting out, enlarging, depth. This program works beside the page, so the page stays quick.
   It never asks the internet: the page brings every file (phone.js) & puts it into the box "pocket-phone". */
import { env, pipeline, Tensor } from '@huggingface/transformers';
import * as ort from 'onnxruntime-web/webgpu';

const LIB = new URL('./', self.location.href).href, BOX = 'pocket-phone', HF = 'https://huggingface.co/';
/* the library asks for "main" now & then, but the box holds one exact version */
const REV = {}, real = u => { const m = /^https:\/\/huggingface\.co\/([^/]+\/[^/]+)\/resolve\/main\/(.*)$/.exec(u); return m && REV[m[1]] ? HF + m[1] + '/resolve/' + REV[m[1]] + '/' + m[2] : u; };
const box = () => caches.open(BOX), stored = async u => { const r = await (await box()).match(u); if (!r) throw new Error('missing ' + u.split('/').pop()); return r; };
for (const w of [env.backends.onnx.wasm, ort.env.wasm]) { w.wasmPaths = { mjs: LIB + ORT + '.mjs', wasm: LIB + ORT + '.wasm' }; w.numThreads = 1; w.proxy = false; }
env.allowLocalModels = false; env.useBrowserCache = false; env.useWasmCache = false; env.useCustomCache = true; env.customCache = { match: async u => (await box()).match(real(String(u && u.url || u))), put: async () => {} }; env.fetch = async () => new Response('', { status: 404, statusText: 'Not in the box' }); ort.env.logLevel = 'error';

const kept = {}, once = (k, make) => kept[k] = kept[k] || make().catch(e => { delete kept[k]; throw e; });
const plainModel = u => once(u, async () => ort.InferenceSession.create(new Uint8Array(await (await stored(u)).arrayBuffer()), { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }));

/* ---------- a text becomes speech ---------- */
/* long texts go sentence by sentence: the model wants at most 300 letters at a time */
const parts = (t, max = 280) => { const S = String(t).replace(/\s+/g, ' ').trim().match(/[^.!?\u0964\u3002\uff01\uff1f]+(?:[.!?\u0964\u3002\uff01\uff1f]+["\u201d')\]]*|$)\s*/g) || [t], out = []; for (let s of S) { while (s.length > max) { let i = s.lastIndexOf(', ', max); if (i < max / 3) i = s.lastIndexOf(' ', max); if (i < 1) i = max - 1; out.push(s.slice(0, i + 1).trim()); s = s.slice(i + 1); } s = s.trim(); if (!s) continue; const l = out.length - 1; if (l >= 0 && out[l].length + s.length < 120) out[l] += ' ' + s; else out.push(s); } return out; };
const say = async ({ id, rev, dtype, text, lang, voice, speed, steps }, step) => {
  const tts = await once('say', () => pipeline('text-to-speech', id, { device: 'wasm', dtype, revision: rev })), v = await once('voice' + voice, async () => new Float32Array(await (await stored(HF + id + '/resolve/' + rev + '/voices/' + voice + '.bin')).arrayBuffer()));
  const P = parts(text), out = []; let rate = 44100; for (let i = 0; i < P.length; i++) { const r = await tts('<' + lang + '>' + P[i] + '</' + lang + '>', { speaker_embeddings: v, num_inference_steps: steps || 5, speed: speed || 1.05 }); rate = r.sampling_rate; const a = trim(r.audio, rate); out.push(a); step((i + 1) / P.length, { i, n: P.length, pcm: a, rate, text: P[i] }); }
  const gap = Math.round(rate * 0.22), n = out.reduce((s, a) => s + a.length + gap, 0) - gap, all = new Float32Array(Math.max(1, n)), marks = []; let p = 0; out.forEach((a, i) => { all.set(a, p); marks.push({ t: P[i], a: p / rate, b: (p + a.length) / rate }); p += a.length + gap; }); return [{ pcm: all, rate, marks }, [all.buffer]];
};
/* the silence before & after a sentence goes away, & the ends fade, so that nothing clicks */
const trim = (a, rate) => { const lim = 0.006, w = Math.round(rate * 0.01); let i = 0, j = a.length; while (i < j && Math.abs(a[i]) < lim) i++; while (j > i && Math.abs(a[j - 1]) < lim) j--; i = Math.max(0, i - 3 * w); j = Math.min(a.length, j + 6 * w); const b = a.slice(i, j); for (let k = 0; k < w && k < b.length; k++) { b[k] *= k / w; b[b.length - 1 - k] *= k / w; } return b; };

/* ---------- speech becomes text ---------- */
/* cuts a recording at quiet places into pieces of at most 28 seconds */
const cutQuiet = (x, sr = 16000, max = 28, min = 12) => { const f = Math.round(sr * 0.05), E = new Float32Array(Math.ceil(x.length / f)); for (let i = 0; i < E.length; i++) { let s = 0; const a = i * f, b = Math.min(x.length, a + f); for (let k = a; k < b; k++) s += x[k] * x[k]; E[i] = Math.sqrt(s / (b - a)); } const out = []; let p = 0; while (p < E.length) { let e = Math.min(E.length, p + max * 20); if (e < E.length) { let best = e, low = 1e9; for (let k = p + min * 20; k < e; k++) { const v = (E[k - 1] || 0) + E[k] + (E[k + 1] || 0); if (v <= low) { low = v; best = k; } } e = best; } let loud = 0; for (let k = p; k < e; k++) loud = Math.max(loud, E[k]); out.push({ a: p * f, b: Math.min(x.length, e * f), loud }); p = e; } return out; };
const LANGS = 'en zh de es ru ko fr ja pt tr pl ca nl ar sv it id hi fi vi he uk el ms cs ro da hu ta no th ur hr bg lt la mi ml cy sk te fa lv bn sr az sl kn et mk br eu is hy ne mn bs kk sq sw gl mr pa si km sn yo so af oc ka be tg sd gu am yi lo uz fo ht ps tk nn mt sa lb my bo tl mg as tt haw ln ha ba jw su'.split(' ');
const hear = async ({ id, rev, dtype, pcm, lang, english }, step) => {
  const asr = await once('hear' + id, () => pipeline('automatic-speech-recognition', id, { device: 'wasm', dtype, revision: rev })), P = cutQuiet(pcm), rows = []; const loudest = Math.max(...P.map(p => p.loud), 1e-6); let used = lang || '';
  if (!used) used = await guess(asr, pcm.subarray(P[0].a, P[0].b)).catch(() => 'en');
  for (let i = 0; i < P.length; i++) { const p = P[i]; if (p.loud > Math.max(0.0015, loudest * 0.02)) { const r = await asr(pcm.slice(p.a, p.b), { language: used, task: english ? 'translate' : 'transcribe', return_timestamps: true, max_new_tokens: 440 }); for (const c of r.chunks && r.chunks.length ? r.chunks : [{ timestamp: [0, null], text: r.text }]) { const t = String(c.text || '').trim(), a = p.a / 16000 + (c.timestamp[0] || 0), b = c.timestamp[1] == null ? p.b / 16000 : p.a / 16000 + c.timestamp[1]; if (t && !loop(t)) rows.push({ a, b: Math.max(a + 0.4, b), t }); } } step((i + 1) / P.length, { text: rows.map(r => r.t).join(' '), lang: used }); }
  return [{ rows, lang: used, sec: pcm.length / 16000 }, []];
};
/* a listening model can get stuck & repeat a few words again & again. Such a line is thrown away */
const loop = t => { const w = t.toLowerCase().split(/\s+/); if (w.length < 12) return false; const s = new Set(w); return s.size / w.length < 0.16; };
/* which language is spoken? The first word that the model writes is the sign of the language */
const guess = async (asr, x) => { const f = await asr.processor(x.length > 480000 ? x.slice(0, 480000) : x.slice()), T = asr.tokenizer, start = T.convert_tokens_to_ids ? T.convert_tokens_to_ids('<|startoftranscript|>') : T.model.convert_tokens_to_ids(['<|startoftranscript|>'])[0]; const o = await asr.model({ input_features: f.input_features, decoder_input_ids: new Tensor('int64', [BigInt(start)], [1, 1]) }), d = o.logits.data, n = o.logits.dims[2], from = d.length - n; let best = 'en', top = -1e9; LANGS.forEach((l, i) => { const v = d[from + start + 1 + i]; if (v > top) { top = v; best = l; } }); return best; };

/* ---------- pictures ---------- */
const planes = (rgba, w, h, M, S) => { const n = w * h, x = new Float32Array(3 * n); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) x[c * n + i] = (rgba[i * 4 + c] / 255 - M[c]) / S[c]; return x; };
const range = d => { let lo = Infinity, hi = -Infinity; for (let i = 0; i < d.length; i++) { const v = d[i]; if (v < lo) lo = v; if (v > hi) hi = v; } return [lo, hi]; };
const bytes = d => { const [lo, hi] = range(d), k = 255 / Math.max(1e-6, hi - lo), o = new Uint8ClampedArray(d.length); for (let i = 0; i < d.length; i++) o[i] = (d[i] - lo) * k; return o; };
/* cut out: gives a mask, 255 = belongs to the main thing */
const cut = async ({ url, rgba, w, h }) => { const s = await plainModel(url), o = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', planes(rgba, w, h, [0.5, 0.5, 0.5], [1, 1, 1]), [1, 3, h, w]) }), m = bytes(o[s.outputNames[0]].data); return [{ m, w, h }, [m.buffer]]; };
/* ---------- touch to select (SlimSAM): finds the whole thing under a finger. The photo is read once, then every touch takes a moment ---------- */
let seen = null;   /* what the model knows about the last photo. w & h = size of the photo inside its square of 1,024 points */
const look = async ({ enc, key, rgba, w, h }) => {
  if (seen && seen.key === key) return [true, []]; const s = await plainModel(enc), N = 1024, x = new Float32Array(3 * N * N), M = [123.675, 116.28, 103.53], S = [58.395, 57.12, 57.375];
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) for (let c = 0; c < 3; c++) x[(c * N + y) * N + i] = (rgba[(y * w + i) * 4 + c] - M[c]) / S[c]; const o = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', x, [1, 3, N, N]) }); seen = { key, e: o.image_embeddings, p: o.image_positional_embeddings, w, h }; return [true, []];
};
/* P = points in this square: [x, y, 1 = belongs to it | 0 = does not]. Gives three answers (a small part, a part, the whole), each with its own mark & a grid of 256 x 256 */
const ask = async (dec, P) => { const s = await plainModel(dec), n = P.length, q = new Float32Array(2 * n), l = new BigInt64Array(n); P.forEach(([x, y, v], i) => { q[2 * i] = x; q[2 * i + 1] = y; l[i] = v === 0 ? 0n : 1n; }); const o = await s.run({ input_points: new ort.Tensor('float32', q, [1, 1, n, 2]), input_labels: new ort.Tensor('int64', l, [1, 1, n]), image_embeddings: seen.e, image_positional_embeddings: seen.p }), d = o.pred_masks.data, u = o.iou_scores.data; return [0, 1, 2].map(j => ({ s: u[j], d: d.subarray(j * 65536, (j + 1) * 65536) })); };
const soft = v => 255 / (1 + Math.exp(-v)), grid = () => [Math.ceil(seen.w / 4), Math.ceil(seen.h / 4)];
const tap = async ({ dec, key, pts }) => { if (!seen || seen.key !== key) return [{ again: 1 }, []]; const L = await ask(dec, pts), [W, H] = grid(), out = L.map(({ s, d }) => { const m = new Uint8ClampedArray(W * H); let n = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = d[y * 256 + x]; m[y * W + x] = soft(v); if (v > 0) n++; } return { s, n, m }; }); return [{ w: W, h: H, L: out }, out.map(x => x.m.buffer)]; };
/* The first cut can lose an arm. This model is asked about eight places deep inside of what was kept: pieces that belong to the same body & touch it come back.
   Measured with 60 photos of people (106 arms marked by hand): 4 arms were lost without this help, 1 with it */
const whole = async ({ dec, key, m, mw, mh }) => {
  if (!seen || seen.key !== key) return [{ again: 1 }, []]; const [W, H] = grid(), n = W * H, A = new Float32Array(n);
  for (let y = 0; y < H; y++) { const y0 = Math.floor(y * mh / H), y1 = Math.max(y0 + 1, Math.floor((y + 1) * mh / H)); for (let x = 0; x < W; x++) { const x0 = Math.floor(x * mw / W), x1 = Math.max(x0 + 1, Math.floor((x + 1) * mw / W)); let t = 0; for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) t += m[j * mw + i]; A[y * W + x] = t / 255 / ((y1 - y0) * (x1 - x0)); } }
  /* how far is each place from the edge? */ const D = new Float32Array(n); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; D[i] = A[i] <= 0.6 ? 0 : Math.min(x ? D[i - 1] + 1 : 1, y ? D[i - W] + 1 : 1, x && y ? D[i - W - 1] + 1.414 : 1, y && x < W - 1 ? D[i - W + 1] + 1.414 : 1); } for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; if (D[i]) D[i] = Math.min(D[i], x < W - 1 ? D[i + 1] + 1 : 1, y < H - 1 ? D[i + W] + 1 : 1, x < W - 1 && y < H - 1 ? D[i + W + 1] + 1.414 : 1, x && y < H - 1 ? D[i + W - 1] + 1.414 : 1); }
  const P = [], R = (Math.max(W, H) * 0.11) ** 2; for (let k = 0; k < 8; k++) { let b = 0; for (let i = 1; i < n; i++) if (D[i] > D[b]) b = i; if (D[b] < 1.3) break; const X = b % W, Y = (b - X) / W; P.push([X * 4 + 2, Y * 4 + 2, 1]); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if ((x - X) ** 2 + (y - Y) ** 2 < R) D[y * W + x] = 0; } if (!P.length) return [{ w: W, h: H, n: 0 }, []];
  const L = await ask(dec, P); let best = null, top = 0; for (const x of L) { if (x.s < 0.6) continue; let c = 0; for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) if (x.d[y * 256 + i] > 0) c++; if (c > top) { top = c; best = x; } } if (!best) return [{ w: W, h: H, n: 0 }, []];
  let area = 0; const kept = new Uint8Array(n); for (let i = 0; i < n; i++) if (A[i] > 0.5) { area++; kept[i] = 1; } const near = i => { const x = i % W, y = (i - x) / W; for (let j = Math.max(0, y - 2); j <= Math.min(H - 1, y + 2); j++) for (let k = Math.max(0, x - 2); k <= Math.min(W - 1, x + 2); k++) if (kept[j * W + k]) return true; return false; };
  const out = new Uint8ClampedArray(n), was = new Uint8Array(n), is = i => !kept[i] && !was[i] && best.d[((i / W) | 0) * 256 + i % W] > 0; let got = 0; for (let a = 0; a < n; a++) if (is(a)) { const q = [a]; was[a] = 1; let t = false; for (let k = 0; k < q.length; k++) { const i = q[k], x = i % W; if (!t && near(i)) t = true; for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < n && is(j)) { was[j] = 1; q.push(j); } } if (t && q.length > 0.0015 * area && q.length < 0.35 * area) { got += q.length; for (const i of q) { const x = i % W, y = (i - x) / W; for (let j = Math.max(0, y - 1); j <= Math.min(H - 1, y + 1); j++) for (let k = Math.max(0, x - 1); k <= Math.min(W - 1, x + 1); k++) out[j * W + k] = soft(best.d[j * 256 + k]); } } }
  return [{ w: W, h: H, n: got, m: out }, [out.buffer]];
};
/* depth: 255 = near, 0 = far away */
const depth = async ({ url, rgba, w, h }) => { const s = await plainModel(url), o = (await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', planes(rgba, w, h, [0.485, 0.456, 0.406], [0.229, 0.224, 0.225]), [1, 3, h, w]) }))[s.outputNames[0]], m = bytes(o.data), D = o.dims.slice(-2); return [{ m, w: D[1], h: D[0] }, [m.buffer]]; };
/* enlarge four times: tile by tile, with a rim that is thrown away, so no seams appear */
const grow = async ({ url, rgba, w, h }, step) => {
  const s = await plainModel(url), T = 128, R = 12, X = 4, W = w * X, H = h * X, out = new Uint8ClampedArray(W * H * 4), nx = Math.ceil(w / T), ny = Math.ceil(h / T); let n = 0;
  for (let ty = 0; ty < ny; ty++) for (let tx = 0; tx < nx; tx++) {
    const x0 = Math.max(0, tx * T - R), y0 = Math.max(0, ty * T - R), x1 = Math.min(w, (tx + 1) * T + R), y1 = Math.min(h, (ty + 1) * T + R), a = x1 - x0, b = y1 - y0, inp = new Float32Array(3 * a * b);
    for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) { const k = ((y0 + y) * w + x0 + x) * 4, j = y * a + x; inp[j] = rgba[k] / 255; inp[j + a * b] = rgba[k + 1] / 255; inp[j + 2 * a * b] = rgba[k + 2] / 255; }
    const o = (await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', inp, [1, 3, b, a]) }))[s.outputNames[0]].data, A = a * X, N = A * b * X, ax = tx * T * X, ay = ty * T * X, bx = Math.min(W, ax + T * X), by = Math.min(H, ay + T * X);
    for (let y = ay; y < by; y++) for (let x = ax; x < bx; x++) { const j = (y - y0 * X) * A + x - x0 * X, k = (y * W + x) * 4; out[k] = o[j] * 255 + 0.5; out[k + 1] = o[j + N] * 255 + 0.5; out[k + 2] = o[j + 2 * N] * 255 + 0.5; out[k + 3] = 255; } step(++n / (nx * ny));
  } return [{ rgba: out, w: W, h: H }, [out.buffer]];
};

/* ---------- a row of numbers goes on (Chronos 2) ---------- */
/* rows = one or more rows of the same length (null = missing). Several rows are looked at together. Gives 13 lines for each row: from "only 1 of 100 times lower" to "only 1 of 100 times higher".
   Every row is asked twice: as it is, & without its straight trend, which comes back afterwards. In my test with 25 public rows of numbers (1,455 short pieces) the mean of both was 1 to 17 % nearer to the truth than the model alone.
   The model is also too sure of itself with short rows: its "8 of 10" held only 6 of 10 times. With bands 1.6 times as wide it held 79 to 81 % on rows that I had not used to find this number. */
const WIDE = 1.6, slope = r => { let n = 0, a = 0, b = 0, c = 0, d = 0; r.forEach((v, i) => { if (v == null || !isFinite(v)) return; n++; a += i; b += v; c += i * i; d += i * v; }); const z = n * c - a * a, k = z ? (n * d - a * b) / z : 0; return [n ? (b - k * a) / n : 0, k]; };
const ahead = async ({ url, rows, n }) => {
  const s = await plainModel(url), F = Math.ceil(n / 16) * 16, T = (t, d, z) => new ort.Tensor(t, d, z);
  const ask = async list => { const B = list.length, m = Math.max(...list.map(r => r.length)), L = Math.ceil(Math.max(16, m) / 16) * 16, x = new Float32Array(B * L).fill(NaN), k = new Float32Array(B * L); list.forEach((r, b) => r.forEach((v, i) => { if (v == null || !isFinite(v)) return; const j = b * L + L - r.length + i; x[j] = v; k[j] = 1; })); const o = (await s.run({ context: T('float32', x, [B, L]), group_ids: T('int64', new BigInt64Array(B), [B]), attention_mask: T('float32', k, [B, L]), future_covariates: T('float32', new Float32Array(B * F).fill(NaN), [B, F]), future_covariates_mask: T('float32', new Float32Array(B * F), [B, F]) })).quantile_preds, Q = o.dims[1]; return { Q, at: (b, q, i) => o.data[(b * Q + q) * F + i] }; };
  const line = rows.map(slope), a = await ask(rows), c = await ask(rows.map((r, b) => r.map((v, i) => v == null || !isFinite(v) ? null : v - line[b][0] - line[b][1] * i))), Q = a.Q, M = Q >> 1;
  return [{ q: [0.01, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 0.99], rows: rows.map((r, b) => { const up = r.every(v => v == null || v >= 0), both = Array.from({ length: Q }, (_, q) => Array.from({ length: n }, (_, i) => (a.at(b, q, i) + c.at(b, q, i) + line[b][0] + line[b][1] * (r.length + i)) / 2)); return both.map(l => l.map((v, i) => { const w = both[M][i] + (v - both[M][i]) * WIDE; return up ? Math.max(0, w) : w; })); }) }, []];
};

const JOBS = { say, hear, cut, look, tap, whole, depth, grow, ahead };
addEventListener('message', async ({ data: d }) => {
  if (!d || !JOBS[d.job]) return; try { if (d.x && d.x.id && d.x.rev) REV[d.x.id] = d.x.rev; const [r, move] = await JOBS[d.job](d.x, (p, x) => postMessage({ n: d.n, p, x })); postMessage({ n: d.n, r }, move); } catch (e) { postMessage({ n: d.n, err: String(e && e.message || e).slice(0, 400), stack: String(e && e.stack || '').slice(0, 600) }); }
});
postMessage({ ready: 1 });
