/* Sound as rows of numbers (-1 to 1, one Float32Array for each channel): another number of values in a second, loudness as people hear it, a soft limit, silence at both ends, lossless FLAC.
   Pure arithmetic: nothing here touches the page, so all of it is tested in Node against ffmpeg & Python */
const gcd = (a, b) => b ? gcd(b, a % b) : a;
export const dB = x => x > 1e-5 ? 20 * Math.log10(x) : -100, ofDB = d => Math.pow(10, d / 20);

/* ---------- another sample rate ---------- */
/* Every new value is a weighted sum of 64 (or more) old ones around it: a sinc curve under a Kaiser window. Tones up to 20 kHz stay as they are, all that does not fit into the lower rate is taken out.
   Gives { push(rows) → rows, end() → the last rows }. The new sound starts at the same moment as the old one */
export const resampler = (from, to, ch) => {
  if (from === to) return { push: P => P, end: () => null };
  const g = gcd(from, to), L = to / g, M = from / g, low = Math.min(1, to / from), H = Math.ceil(16 / low) * 2, T = 2 * H, beta = 9, i0 = x => { let s = 1, t = 1; for (let k = 1; k < 40; k++) { t *= x / 2 / k; s += t * t; } return s; }, w0 = i0(beta), rows = new Map(), fine = Math.min(L, 4000);
  /* the weights for a new value that lies ph / fine behind an old one */
  const row = ph => { let r = rows.get(ph); if (r) return r; r = new Float32Array(T); let s = 0; for (let k = 0; k < T; k++) { const x = k - H + 1 - ph / fine, y = x * low, u = x / H; r[k] = Math.abs(u) >= 1 ? 0 : (Math.abs(y) < 1e-9 ? 1 : Math.sin(Math.PI * y) / (Math.PI * y)) * i0(beta * Math.sqrt(1 - u * u)) / w0; s += r[k]; } for (let k = 0; k < T; k++) r[k] /= s; rows.set(ph, r); return r; };
  let B = Array.from({ length: ch }, () => new Float32Array(H - 1)), pos = 0, ph = 0, seen = 0, made = 0;
  const run = most => { const N = B[0].length, n = Math.max(0, Math.min(most, Math.floor(((N - T - pos) * L - ph) / M) + 1)), O = B.map(() => new Float32Array(n)); for (let i = 0; i < n; i++) { const r = row(L === fine ? ph : Math.round(ph * fine / L)); for (let c = 0; c < ch; c++) { const b = B[c]; let s = 0; for (let k = 0, q = pos; k < T; k += 4, q += 4) s += b[q] * r[k] + b[q + 1] * r[k + 1] + b[q + 2] * r[k + 2] + b[q + 3] * r[k + 3]; O[c][i] = s; } ph += M; pos += Math.floor(ph / L); ph %= L; } made += n; B = B.map(b => b.slice(Math.min(pos, b.length))); pos = Math.max(0, pos - N); return O; };
  const join = P => { B = B.map((b, c) => { const o = new Float32Array(b.length + P[c].length); o.set(b); o.set(P[c], b.length); return o; }); };
  return { push: P => { seen += P[0].length; join(P); return run(Infinity); }, end: () => { join(B.map(() => new Float32Array(T + M))); return run(Math.max(0, Math.round(seen * L / M) - made)); } };
};

/* ---------- channels ---------- */
/* 1 or 2 channels from any number. Films have 6: the voices lie in the middle channel, so it must not get lost (left, right, middle, deep, back left, back right) */
export const mixTo = (P, ch) => {
  const n = P[0].length; let A = P; if (P.length > 2) { const q = Math.SQRT1_2, mid = P.length === 4 ? null : P[2], a = P.length === 4 ? P[2] : P.length > 4 ? P[P.length - 2] : null, b = P.length === 4 ? P[3] : P.length > 4 ? P[P.length - 1] : null; A = [new Float32Array(n), new Float32Array(n)]; for (let i = 0; i < n; i++) { const m = mid ? mid[i] * q : 0; A[0][i] = P[0][i] + m + (a ? a[i] * q : 0); A[1][i] = P[1][i] + m + (b ? b[i] * q : 0); } }
  if (A.length === ch) return A; if (ch === 2) return [A[0], A[0]]; const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = (A[0][i] + A[1][i]) / 2; return [o];
};

/* ---------- loudness as people hear it: ITU-R BS.1770, in LUFS ---------- */
/* Collects the strength of every tenth of a second, after a filter that hears like an ear. One channel counts as two equal ones, because it is played on both sides */
export const meter = (rate, ch) => {
  const tan = f => Math.tan(Math.PI * f / rate), k1 = tan(1681.974450955533), Q1 = 0.7071752369554196, V = Math.pow(10, 3.999843853973347 / 20), W = Math.pow(V, 0.4996667741545416), a0 = 1 + k1 / Q1 + k1 * k1, k2 = tan(38.13547087602444), Q2 = 0.5003270373238773, c0 = 1 + k2 / Q2 + k2 * k2;
  const p = [(V + W * k1 / Q1 + k1 * k1) / a0, 2 * (k1 * k1 - V) / a0, (V - W * k1 / Q1 + k1 * k1) / a0, 2 * (k1 * k1 - 1) / a0, (1 - k1 / Q1 + k1 * k1) / a0, 2 * (k2 * k2 - 1) / c0, (1 - k2 / Q2 + k2 * k2) / c0], hop = Math.round(rate / 10), S = Array.from({ length: ch }, () => new Float64Array(4)), E = []; let sum = 0, n = 0, peak = 0;
  return { E, get peak() { return peak; }, add: P => { const N = P[0].length; for (let i = 0; i < N; i++) { for (let c = 0; c < ch; c++) { const s = S[c], x = P[c][i], ax = x < 0 ? -x : x; if (ax > peak) peak = ax; const u = x - p[3] * s[0] - p[4] * s[1], y = p[0] * u + p[1] * s[0] + p[2] * s[1]; s[1] = s[0]; s[0] = u; const v = y - p[5] * s[2] - p[6] * s[3], z = v - 2 * s[2] + s[3]; s[3] = s[2]; s[2] = v; sum += z * z; } if (++n === hop) { E.push(sum / hop * (ch === 1 ? 2 : 1)); sum = 0; n = 0; } } } };
};
/* the loudness of a part of such a list: pieces of 0.4 s, silence does not count, & quiet pauses do not count. Shorter than 0.4 s: the plain mean. -Infinity = silence */
export const lufs = (E, a = 0, b = E.length) => { const B = []; for (let i = a; i + 4 <= b; i++) B.push((E[i] + E[i + 1] + E[i + 2] + E[i + 3]) / 4); if (!B.length) for (let i = a; i < b; i++) B.push(E[i]); const L = x => -0.691 + 10 * Math.log10(x), mean = A => A.reduce((s, x) => s + x, 0) / A.length, G = B.filter(x => x > 0 && L(x) >= -70); if (!G.length) return -Infinity; const r = L(mean(G)) - 10, F = G.filter(x => L(x) >= r); return L(mean(F.length ? F : G)); };
/* How much louder (as a factor) to reach a goal. A quiet file is raised by at most 24 dB, & peaks may be pressed down by at most 9 dB, so that nothing sounds squeezed */
export const lift = (loud, peak, goal = -16) => !isFinite(loud) ? 1 : ofDB(Math.min(goal - loud, 24, peak > 0 ? -1 - dB(peak) + 9 : 24));

/* ---------- a soft limit: no value gets louder than top, & the way down & up again is smooth ---------- */
/* It looks 5 ms ahead. push(rows) gives rows that are a little shorter at the start, end() gives the rest: together exactly as many values as went in */
export const limiter = (rate, ch, top = 0.891) => {
  const W = Math.max(8, Math.round(rate * 0.005)), up = 1 - Math.exp(-1 / (rate * 0.12)); let B = Array.from({ length: ch }, () => new Float32Array(0)), need = new Float32Array(0), r = 1, sum = W, done = 0, t = 0; const Q = [], ring = new Float64Array(W).fill(1);
  const run = (P, last) => { const old = need.length, add = P ? P[0].length : 0, pad = last ? W : 0, N = old + add + pad, nn = new Float32Array(N).fill(1); nn.set(need); B = B.map((b, c) => { const o = new Float32Array(b.length + add); o.set(b); if (P) o.set(P[c], b.length); return o; }); for (let i = 0; i < add; i++) { let m = 0; for (let c = 0; c < ch; c++) { const x = Math.abs(P[c][i]); if (x > m) m = x; } nn[old + i] = m > top ? top / m : 1; }
    const n = Math.max(0, Math.min(B[0].length, N - W + 1)), O = B.map(b => new Float32Array(n)); /* Q holds the places of the smallest values that are still ahead, r moves back up slowly, the ring makes it smooth */
    for (let i = old; i < N; i++) { while (Q.length && nn[Q[Q.length - 1] - done] >= nn[i]) Q.pop(); Q.push(i + done); const j = i - W + 1; if (j < 0 || j >= n) continue; while (Q[0] < j + done) Q.shift(); const m = nn[Q[0] - done]; r = Math.min(m, r + (1 - r) * up); sum += r - ring[t]; ring[t] = r; t = (t + 1) % W; const g = Math.min(sum / W, nn[j]); for (let c = 0; c < ch; c++) O[c][j] = B[c][j] * g; }
    B = B.map(b => b.slice(n)); need = nn.slice(n, last ? undefined : N); done += n; return O; };
  return { push: P => run(P, false), end: () => run(null, true) };
};

/* ---------- silence at both ends ---------- */
/* L = the strength in dB of every 1/50 second. Gives [start, end] in seconds of the part in which something happens, with a little air around it, or null when all of it is alike */
export const edges = (L, per = 50) => {
  const n = L.length; if (n < per) return null; const S = Float32Array.from(L).sort(), floor = Math.max(-90, S[Math.floor(n * 0.05)]), top = S[Math.floor(n * 0.95)]; if (top - floor < 14 || top < -62) return null; const line = Math.max(floor + 7, Math.min(floor + (top - floor) * 0.4, top - 12)), loud = i => { let k = 0; for (let j = i; j < Math.min(n, i + 6); j++) if (L[j] > line) k++; return k > 3; };
  let a = 0, b = n; while (a < n && !loud(a)) a++; if (a >= n) return null; while (b > a && !loud(Math.max(0, b - 6))) b--; const A = Math.max(0, a / per - 0.2), Z = Math.min(n / per, b / per + 0.3); return Z - A < 0.3 ? null : [A, Z];
};

/* ---------- FLAC: smaller than WAV & exact to the last bit ---------- */
const C8 = (() => { const t = new Uint8Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 128 ? c << 1 ^ 7 : c << 1; t[i] = c; } return t; })(), C16 = (() => { const t = new Uint16Array(256); for (let i = 0; i < 256; i++) { let c = i << 8; for (let k = 0; k < 8; k++) c = c & 32768 ? c << 1 ^ 0x8005 : c << 1; t[i] = c; } return t; })();
const bits = size => { let u = new Uint8Array(size), p = 0, acc = 0, n = 0; const put = (v, k) => { while (k > 0) { const m = Math.min(k, 8 - n); acc = acc << m | v >>> k - m & (1 << m) - 1; n += m; k -= m; if (n === 8) { if (p === u.length) { const w = new Uint8Array(u.length * 2); w.set(u); u = w; } u[p++] = acc; acc = 0; n = 0; } } }; return { put, zeros: k => { while (k > 24) { put(0, 24); k -= 24; } put(0, k); }, get at() { return p; }, even: () => { if (n) put(0, 8 - n); }, get u() { return u; } }; };
/* the cheapest way to write the rest r[from..n): how many parts, & the number of low bits in each part */
const rice = (r, from, n) => {
  let most = 0; while (most < 6 && n % (2 << most) === 0 && n >> most + 1 > from) most++; const U = new Float64Array(1 << most), len = n >> most; for (let i = from; i < n; i++) U[Math.floor(i / len)] += r[i] < 0 ? -2 * r[i] - 1 : 2 * r[i]; let S = U, best = null;
  for (let o = most; o >= 0; o--) { const K = [], l = n >> o; let c = 6; for (let j = 0; j < 1 << o; j++) { const cnt = l - (j ? 0 : from); let k = 0, b = Infinity; for (let q = 0; q < 30; q++) { const x = cnt * (q + 1) + S[j] / Math.pow(2, q); if (x < b) { b = x; k = q; } else break; } K.push(k); c += b + 5; } if (!best || c < best.c) best = { c, o, K }; const h = new Float64Array(S.length / 2); for (let j = 0; j < h.length; j++) h[j] = S[2 * j] + S[2 * j + 1]; S = h; } return best;
};
const FIX = [[], [1], [2, -1], [3, -3, 1], [4, -6, 4, -1]];
/* one channel of one block: a guess from the values before (plain, or fitted to the sound), & only what the guess misses is written */
const plan = (x, n, bps) => {
  let same = true; for (let i = 1; i < n; i++) if (x[i] !== x[0]) { same = false; break; } if (same) return { c: bps + 8, kind: 'same' }; let best = { c: n * bps + 8, kind: 'raw' };
  const test = (co, sh, prec) => { const o = co.length; if (n <= o + 1) return; const r = new Int32Array(n), d = Math.pow(2, sh); for (let i = o; i < n; i++) { let s = 0; for (let k = 0; k < o; k++) s += co[k] * x[i - 1 - k]; const e = x[i] - (sh ? Math.floor(s / d) : s); if (e > 1073741823 || e < -1073741823) return; r[i] = e; } const q = rice(r, o, n), c = 8 + o * bps + (prec ? 9 + o * prec : 0) + q.c; if (c < best.c) best = { c, kind: prec ? 'fit' : 'fix', co, sh, prec, r, q }; };
  let fo = 0, fs = Infinity; { let a = [0, 0, 0, 0, 0], p = [0, 0, 0, 0, 0]; for (let i = 0; i < n; i++) { let v = x[i]; for (let o = 0; o < 5; o++) { const w = v; if (i > 4) a[o] += Math.abs(v); v = v - p[o]; p[o] = w; } } for (let o = 0; o < 5; o++) if (a[o] < fs) { fs = a[o]; fo = o; } } if (n > 5) test(FIX[fo], 0, 0);
  if (n >= 64) { /* the fitted guess: how alike the sound is to itself a few values later (autocorrelation), solved step by step (Levinson & Durbin) */ const P = 10, R = new Float64Array(P + 1), w = new Float64Array(n), e = n * 0.25; for (let i = 0; i < n; i++) { const d = Math.min(i, n - 1 - i); w[i] = x[i] * (d < e ? 0.5 - 0.5 * Math.cos(Math.PI * d / e) : 1); } for (let k = 0; k <= P; k++) { let s = 0; for (let i = k; i < n; i++) s += w[i] * w[i - k]; R[k] = s; }
    if (R[0] > 0) { let a = [], err = R[0], pick = null, low = Infinity; for (let o = 1; o <= P; o++) { let k = R[o]; for (let j = 0; j < o - 1; j++) k -= a[j] * R[o - 1 - j]; k /= err; const b = a.slice(); for (let j = 0; j < o - 1; j++) b[j] = a[j] - k * a[o - 2 - j]; b[o - 1] = k; a = b; err *= 1 - k * k; if (!(err > 0)) break; const c = Math.max(0, 0.5 * Math.log2(err * 0.24 / n)) * (n - o) + o * (bps + 14); if (c < low) { low = c; pick = a.slice(); } }
      if (pick) { const prec = 14, big = Math.max(...pick.map(Math.abs)); if (big > 0) { let sh = Math.max(0, Math.min(14, prec - 2 - Math.floor(Math.log2(big)))), rest = 0; const q = pick.map(c => { const v = c * Math.pow(2, sh) + rest, y = Math.max(-8192, Math.min(8191, Math.round(v))); rest = v - y; return y; }); test(q, sh, prec); } } } }
  return best;
};
const RATE = { 88200: 1, 176400: 2, 192000: 3, 8000: 4, 16000: 5, 22050: 6, 24000: 7, 32000: 8, 44100: 9, 48000: 10, 96000: 11 };
/* one block (up to 4096 values of each channel, whole numbers) as a finished piece of a FLAC file. no = its number, counted from 0 */
export const flacBlock = (X, n, rate, bps, no) => {
  let mode = X.length - 1, use = X; if (X.length === 2) { /* left & right are often alike: then their middle & their difference need less room. A quick look (how far is each value from the line through the two before?) chooses the pair */ const m = new Int32Array(n), s = new Int32Array(n), [l, r] = X; for (let i = 0; i < n; i++) { m[i] = l[i] + r[i] >> 1; s[i] = l[i] - r[i]; } const far = x => { let q = 1; for (let i = 2; i < n; i++) q += Math.abs(x[i] - 2 * x[i - 1] + x[i - 2]); return Math.log2(q); }, a = far(l), b = far(r), c = far(m), d = far(s); let low = a + b; for (const [k, v, U] of [[8, a + d, [l, s]], [9, d + b, [s, r]], [10, c + d, [m, s]]]) if (v < low - 0.01) { low = v; mode = k; use = U; } }
  const A = use.map((x, h) => plan(x, n, bps + (mode === 9 ? h === 0 : mode > 7 && h === 1)));
  const B = bits(n * X.length * 3 + 64), sc = RATE[rate] || (rate < 65536 ? 13 : 0); B.put(0xfff8, 16); B.put(n === 4096 ? 12 : 7, 4); B.put(sc, 4); B.put(mode, 4); B.put(bps === 24 ? 6 : 4, 3); B.put(0, 1);
  if (no < 128) B.put(no, 8); else { let k = no < 2048 ? 1 : no < 65536 ? 2 : no < 2097152 ? 3 : no < 67108864 ? 4 : 5; B.put(256 - (1 << 7 - k - 0) + (no >>> 6 * k) & 255, 8); while (k--) B.put(128 | no >>> 6 * k & 63, 8); }
  if (n !== 4096) B.put(n - 1, 16); if (sc === 13) B.put(rate, 16); let c = 0; for (let i = 0; i < B.at; i++) c = C8[c ^ B.u[i]]; B.put(c, 8);
  A.forEach((a, h) => { const x = use[h], w = bps + (mode === 9 ? h === 0 : mode > 7 && h === 1), num = (v, k) => B.put(v < 0 ? v + Math.pow(2, k) : v, k); if (a.kind === 'same') { B.put(0, 8); num(x[0], w); return; } if (a.kind === 'raw') { B.put(2, 8); for (let i = 0; i < n; i++) num(x[i], w); return; } const o = a.co.length; B.put(a.kind === 'fix' ? 16 + 2 * o : 64 + 2 * (o - 1), 8); for (let i = 0; i < o; i++) num(x[i], w); if (a.kind === 'fit') { B.put(a.prec - 1, 4); B.put(a.sh, 5); for (const q of a.co) num(q, a.prec); }
    B.put(1, 2); B.put(a.q.o, 4); const len = n >> a.q.o; for (let j = 0, i = o; j < a.q.K.length; j++) { const k = a.q.K[j], d = Math.pow(2, k), end = (j + 1) * len; B.put(k, 5); for (; i < end; i++) { const r = a.r[i], u = r < 0 ? -2 * r - 1 : 2 * r, hi = Math.floor(u / d); if (hi + k < 24) B.put(d + u % d, hi + 1 + k); else { B.zeros(hi); B.put(1, 1); if (k) B.put(u % d, k); } } } });
  B.even(); let s = 0; for (let i = 0; i < B.at; i++) s = (s << 8 ^ C16[s >> 8 ^ B.u[i]]) & 65535; B.put(s, 16); return B.u.slice(0, B.at);
};
/* the head of a FLAC file: values in a second, channels, bits */
export const flacHead = (rate, ch, bps) => { const B = bits(42); for (const x of [0x66, 0x4c, 0x61, 0x43, 0x80, 0, 0, 34]) B.put(x, 8); B.put(4096, 16); B.put(4096, 16); B.put(0, 24); B.put(0, 24); B.put(rate, 20); B.put(ch - 1, 3); B.put(bps - 1, 5); B.zeros(36 + 128); return B.u.slice(0, 42); };
/* teaches the media library M to write FLAC */
export const addFlac = M => {
  if (addFlac.done) return; addFlac.done = true;
  M.registerEncoder(class extends M.CustomAudioEncoder {
    static supports(codec, c) { return codec === 'flac' && c.numberOfChannels <= 2 && c.sampleRate <= 192000; }
    init() { this.X = null; this.n = 0; this.no = 0; this.t = null; }
    out() { const c = this.config, r = c.sampleRate, p = flacBlock(this.X.map(x => x.subarray(0, this.n)), this.n, r, this.bps, this.no); this.onPacket(new M.EncodedPacket(p, 'key', this.t + this.no * 4096 / r, this.n / r), this.no ? undefined : { decoderConfig: { codec: 'flac', numberOfChannels: c.numberOfChannels, sampleRate: r, description: flacHead(r, c.numberOfChannels, this.bps) } }); this.no++; this.n = 0; }
    /* values of 16 bits come as s16, finer ones as numbers with a point & become 24 bits */
    encode(s) { const ch = s.numberOfChannels, N = s.numberOfFrames; if (this.t == null) { this.t = s.timestamp; this.bps = /^s16|^u8/.test(s.format) ? 16 : 24; this.X = Array.from({ length: ch }, () => new Int32Array(4096)); } const k = this.bps === 16 ? 32768 : 8388608, f = Array.from({ length: ch }, (_, c) => { const a = new Float32Array(N); s.copyTo(a, { planeIndex: c, format: 'f32-planar' }); return a; }); for (let i = 0; i < N;) { const m = Math.min(N - i, 4096 - this.n); for (let c = 0; c < ch; c++) { const a = f[c], x = this.X[c]; for (let j = 0; j < m; j++) x[this.n + j] = Math.max(-k, Math.min(k - 1, Math.round(a[i + j] * k))); } this.n += m; i += m; if (this.n === 4096) this.out(); } }
    flush() { if (this.n) this.out(); }
    close() { this.X = null; }
  });
};
