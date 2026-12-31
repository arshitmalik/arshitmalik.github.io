/* Finds faces in a photo, on the device itself. The net is "face detection, full range" of MediaPipe (Apache-2.0); only its weights lie here, packed as whole numbers in face.net.txt.
   The calculator is our own: a few steps on plain numbers, no WebAssembly. The work runs in a helper thread, so the page stays alive.
   It says only where a face is, never whose face it is */
import NET from './face.net.txt';

let G = null;
/* reads the packed net & lays out all fields of numbers once */
export const net = () => {
  if (G) return G; const s = atob(NET.trim()), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i);
  const n = new DataView(u.buffer).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + n))), at = 4 + n, F = (o, k) => new Float32Array(u.buffer, at + o, k), S = [[3, h.n, h.n]], D = [new Float32Array(3 * h.n * h.n)], ops = [];
  for (const o of h.ops) {
    const [k, a, b] = o, [c, H, W] = S[a]; let q = { k, a, b }, z;
    if (k === 'e') z = [c, H + 2, W + 2]; else if (k === 'a') { z = [c, H, W]; q.a2 = o[3]; q.r = o[4]; } else if (k === 'b') z = [c, H * 2, W * 2]; else if (k === 's') z = [c / 4, H * 2, W * 2];
    else { const [, , , side, st, ci, m, wa, ba, , r] = o, sc = F(wa, m); Object.assign(q, { st, m, r, B: F(ba, m) });
      if (k === 'c') { /* most weights are zero: only the others are kept, each with the number of its channel */ z = [m, H, W]; const N = m * ci, bits = at + wa + 4 * m, vals = new Int8Array(u.buffer, bits + ((N + 7) >> 3)), T = new Int32Array(m + 1), X = [], Q = []; let v = 0; for (let i = 0; i < m; i++) { T[i] = X.length; for (let j = 0; j < ci; j++) { const e = i * ci + j; if (u[bits + (e >> 3)] >> (7 - (e & 7)) & 1) { X.push(j); Q.push(vals[v++] * sc[i]); } } } T[m] = X.length; Object.assign(q, { T, X: Int32Array.from(X), Q: Float32Array.from(Q) }); }
      else { const per = k === 'C' ? ci : 1, w = new Float32Array(m * per * side * side), src = new Int8Array(u.buffer, at + wa + 4 * m, w.length); for (let i = 0; i < w.length; i++) w[i] = src[i] * sc[Math.floor(i / (per * side * side))]; q.w = w; z = [m, Math.floor((H - side) / st) + 1, Math.floor((W - side) / st) + 1]; } }
    S[b] = z; D[b] = new Float32Array(z[0] * z[1] * z[2]); ops.push(q);
  }
  /* the edges stay zero for ever, so they are written only once */ return G = { n: h.n, ops, S, D, out: h.out };
};
/* one look: fills D[0] before, gives the two results: places & how sure */
export const look = g => {
  const { ops, S, D } = g;
  for (const q of ops) {
    const A = D[q.a], O = D[q.b], [c, H, W] = S[q.a], [m, h, w] = S[q.b], N = h * w;
    if (q.k === 'e') { for (let k = 0; k < c; k++) for (let y = 0; y < H; y++) { const f = (k * H + y) * W; O.set(A.subarray(f, f + W), (k * h + y + 1) * w + 1); } }
    else if (q.k === 'c') { const { T, X, Q, B } = q; for (let k = 0; k < m; k++) { const o = O.subarray(k * N, k * N + N), e = T[k + 1]; let i = T[k]; o.fill(B[k]);
      for (; i + 3 < e; i += 4) { const a0 = X[i] * N, a1 = X[i + 1] * N, a2 = X[i + 2] * N, a3 = X[i + 3] * N, w0 = Q[i], w1 = Q[i + 1], w2 = Q[i + 2], w3 = Q[i + 3]; for (let p = 0; p < N; p++) o[p] += A[a0 + p] * w0 + A[a1 + p] * w1 + A[a2 + p] * w2 + A[a3 + p] * w3; }
      for (; i < e; i++) { const a0 = X[i] * N, w0 = Q[i]; for (let p = 0; p < N; p++) o[p] += A[a0 + p] * w0; } if (q.r) for (let p = 0; p < N; p++) if (o[p] < 0) o[p] = 0; } }
    else if (q.k === 'd' || q.k === 'C') { const { w: K, B, st } = q, per = q.k === 'C' ? c : 1; for (let k = 0; k < m; k++) { let o = k * N; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++, o++) { let v = B[k]; for (let j = 0; j < per; j++) { const r = ((q.k === 'C' ? j : k) * H + y * st) * W + x * st, r1 = r + W, r2 = r1 + W, t = (k * per + j) * 9; v += A[r] * K[t] + A[r + 1] * K[t + 1] + A[r + 2] * K[t + 2] + A[r1] * K[t + 3] + A[r1 + 1] * K[t + 4] + A[r1 + 2] * K[t + 5] + A[r2] * K[t + 6] + A[r2 + 1] * K[t + 7] + A[r2 + 2] * K[t + 8]; } O[o] = q.r && v < 0 ? 0 : v; } } }
    else if (q.k === 'a') { const A2 = D[q.a2]; if (q.r) for (let p = 0; p < O.length; p++) { const v = A[p] + A2[p]; O[p] = v < 0 ? 0 : v; } else for (let p = 0; p < O.length; p++) O[p] = A[p] + A2[p]; }
    else if (q.k === 'b') { for (let y = 0; y < h; y++) { const fy = y / 2 - 0.25, y0 = Math.max(0, Math.floor(fy)), y1 = Math.min(H - 1, Math.max(0, Math.ceil(fy))), ty = fy - y0; for (let x = 0; x < w; x++) { const fx = x / 2 - 0.25, x0 = Math.max(0, Math.floor(fx)), x1 = Math.min(W - 1, Math.max(0, Math.ceil(fx))), tx = fx - x0; for (let k = 0; k < c; k++) { const f = k * H * W, a = A[f + y0 * W + x0], b = A[f + y0 * W + x1], e = A[f + y1 * W + x0], d = A[f + y1 * W + x1]; O[k * N + y * w + x] = (a * (1 - tx) + b * tx) * (1 - ty) + (e * (1 - tx) + d * tx) * ty; } } } }
    else if (q.k === 's') { for (let k = 0; k < c; k++) { const i = Math.floor(k / m), t = k % m, dy = i >> 1, dx = i & 1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) O[(t * h + y * 2 + dy) * w + x * 2 + dx] = A[(k * H + y) * W + x]; } }
  }
  return [D[g.out[0]], D[g.out[1]]];
};
/* the square field (x, y, s) of a picture goes into the net. turn: quarter turns to the right */
const fill = (g, L, x, y, s, turn) => {
  const n = g.n, I = g.D[0], N = n * n; /* the copy whose dots are nearest to the size needed */ let i = 0; while (i < L.length - 1 && s / L[i + 1].k >= n * 0.9) i++; const { d, w, h, k } = L[i], q = s / n;
  for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) { const a = turn === 1 ? v : turn === 3 ? n - 1 - v : turn === 2 ? n - 1 - u : u, b = turn === 1 ? n - 1 - u : turn === 3 ? u : turn === 2 ? n - 1 - v : v, fx = (x + (a + 0.5) * q) / k - 0.5, fy = (y + (b + 0.5) * q) / k - 0.5, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, o = v * n + u; for (let c = 0; c < 3; c++) { const at = (X, Y) => X < 0 || Y < 0 || X >= w || Y >= h ? 0 : d[(Y * w + X) * 4 + c], z = (at(x0, y0) * (1 - tx) + at(x0 + 1, y0) * tx) * (1 - ty) + (at(x0, y0 + 1) * (1 - tx) + at(x0 + 1, y0 + 1) * tx) * ty; I[c * N + o] = z / 127.5 - 1; } }
};
/* faces of one look, in parts of the field: middle x, y, width, height, how sure, angle of the line between the eyes */
export const read = (g, [R, C], need) => { const L = [], w = Math.round(Math.sqrt(C.length)), N = w * w, f = g.n; for (let p = 0; p < N; p++) { if (C[p] < -Math.log(1 / need - 1)) continue; const cx = (p % w + 0.5) / w, cy = (Math.floor(p / w) + 0.5) / w, r = i => R[i * N + p] / f; L.push([cx + r(0), cy + r(1), r(2), r(3), 1 / (1 + Math.exp(-Math.max(-100, Math.min(100, C[p])))), Math.atan2(r(7) - r(5), r(6) - r(4))]); } return L; };
/* the same face is seen many times: the surest one stays */
export const once = L => { const K = []; for (const b of L.slice().sort((a, b) => b[4] - a[4])) if (!K.some(k => { const ix = Math.max(0, Math.min(b[0] + b[2] / 2, k[0] + k[2] / 2) - Math.max(b[0] - b[2] / 2, k[0] - k[2] / 2)), iy = Math.max(0, Math.min(b[1] + b[3] / 2, k[1] + k[3] / 2) - Math.max(b[1] - b[3] / 2, k[1] - k[3] / 2)), s = ix * iy, a = b[2] * b[3], c = k[2] * k[3]; return s / (a + c - s) > 0.3 || s > 0.6 * Math.min(a, c); })) K.push(b); return K; };
/* the fields that are looked at: the whole picture, then smaller & smaller ones that lie over each other by a third */
export const fields = (W, H, deep) => { const L = [], M = Math.max(W, H); for (const f of deep) { const s = M / f, nx = W > s * 1.02 ? Math.ceil((W - s) / (s * 0.68)) + 1 : 1, ny = H > s * 1.02 ? Math.ceil((H - s) / (s * 0.68)) + 1 : 1; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) L.push([(W - s) * (nx > 1 ? i / (nx - 1) : 0.5), (H - s) * (ny > 1 ? j / (ny - 1) : 0.5), s, 0]); } const m = Math.max(W, H); L.push([(W - m) / 2, (H - m) / 2, m, 1], [(W - m) / 2, (H - m) / 2, m, 3]); return L; };
/* d: bytes (RGBA) of a picture of W x H dots. on(part, faces) after each look; a true from it stops the search */
export const run = async (d, W, H, o = {}, on) => {
  const g = net(), L = [{ d, w: W, h: H, k: 1 }]; while (Math.max(L[L.length - 1].w, L[L.length - 1].h) > g.n * 1.4) { const a = L[L.length - 1], w = a.w >> 1, h = a.h >> 1, e = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = (y * 2 * a.w + x * 2) * 4, q = p + a.w * 4, t = (y * w + x) * 4; for (let c = 0; c < 3; c++) e[t + c] = (a.d[p + c] + a.d[p + 4 + c] + a.d[q + c] + a.d[q + 4 + c] + 2) >> 2; } L.push({ d: e, w, h, k: a.k * 2 }); }
  const F = fields(W, H, o.deep || [1, 2, 4]); let A = []; for (let i = 0; i < F.length; i++) { const [x, y, s, t] = F[i]; fill(g, L, x, y, s, t); for (const b of read(g, look(g), o.need || 0.55)) { let [cx, cy, w, h, p, a] = b; if (t === 1) { [cx, cy] = [cy, 1 - cx]; a -= Math.PI / 2; } else if (t === 3) { [cx, cy] = [1 - cy, cx]; a += Math.PI / 2; } A.push([(x + cx * s) / W, (y + cy * s) / H, w * s / W, h * s / H, p, a]); } A = once(A); if (on && await on((i + 1) / F.length, A, F[i])) break; }
  return A;
};
const HERE = typeof WorkerGlobalScope !== 'undefined' && typeof self !== 'undefined' && self instanceof WorkerGlobalScope;
if (HERE) self.onmessage = async e => { const { d, W, H, o } = e.data; try { const A = await run(d, W, H, o, (p, A, f) => { self.postMessage({ p, A, f }); return false; }); self.postMessage({ end: 1, A }); } catch (x) { self.postMessage({ err: String(x && x.message || x) }); } };
/* im: { data, width, height }. o: deep (how small the fields get), need (how sure), on(part, faces, field), signal. Gives [{ x, y, w, h (parts of the picture, x & y = middle), sure, turn (radians) }] */
export const find = (im, o = {}) => new Promise((ok, no) => {
  const give = A => A.map(([x, y, w, h, sure, turn]) => ({ x, y, w, h, sure, turn })), W = im.width, H = im.height, d = im.data, set = { deep: o.deep, need: o.need }, tellF = f => f && [f[0] / W, f[1] / H, f[2] / W, f[2] / H], here = () => run(d, W, H, set, async (p, A, f) => { if (o.on) o.on(p, give(A), tellF(f)); await new Promise(r => setTimeout(r)); return !!(o.signal && o.signal.aborted); }).then(A => ok(give(A)), no); let w;
  try { w = new Worker(import.meta.url, { type: 'module' }); } catch (e) { return here(); } const stop = () => { w.terminate(); no(new DOMException('stopped', 'AbortError')); }; if (o.signal) { if (o.signal.aborted) return stop(); o.signal.addEventListener('abort', stop, { once: true }); }
  w.onmessage = e => { const m = e.data; if (m.err) { w.terminate(); no(new Error(m.err)); } else if (m.end) { w.terminate(); ok(give(m.A)); } else if (o.on) o.on(m.p, give(m.A), tellF(m.f)); }; w.onerror = () => { w.terminate(); here(); }; w.postMessage({ d, W, H, o: set });
});
