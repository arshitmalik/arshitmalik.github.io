/* From the pictures of a film to a GIF: one set of colours for the whole clip, soft dots, only what moves is written again. The packing itself is done by gifenc (MIT).
   The arithmetic touches no page, so it is tested in Node & the files are read back with Python */

/* how long each picture stands, in 1/100 seconds: 15 pictures a second need 6.67, so 7, 7 & 6 take turns & the length of the whole stays right */
export const beat = (n, fps) => Array.from({ length: n }, (_, i) => Math.round((i + 1) * 100 / fps) - Math.round(i * 100 / fps));
/* the moments of the film (seconds) at which pictures are taken */
export const moments = (a, b, speed, fps) => { const n = Math.max(1, Math.round((b - a) / speed * fps)); return Array.from({ length: n }, (_, i) => Math.round((a + i * speed / fps) * 1e6) / 1e6); };
/* the number of pictures in the file. There & back: the first & the last picture are not shown twice */
export const count = (n, back) => back && n > 2 ? 2 * n - 2 : n;
/* width & height of the GIF: never larger than the film, both even. shape: 'all' | 'sq' (square) | 'up' (4 : 5) | 'wide' (16 : 9) */
export const frame = (w, h, want, shape) => { const r = { all: w / h, sq: 1, up: 4 / 5, wide: 16 / 9 }[shape] || w / h, most = Math.min(w, h * r), W = Math.max(16, Math.round(Math.min(want || most, most) / 2) * 2); return [W, Math.max(16, Math.round(W / r / 2) * 2)]; };

/* a pattern of 64 steps from 0 to 1 (Bayer): the dots stand still, so they do not flicker & cost little */
export const DOTS = (() => { let m = [0]; for (let n = 1; n < 8; n *= 2) { const o = []; for (let y = 0; y < 2 * n; y++) for (let x = 0; x < 2 * n; x++) o.push(4 * m[(y % n) * n + x % n] + [0, 2, 3, 1][(y >= n ? 2 : 0) + (x >= n ? 1 : 0)]); m = o; } return Float32Array.from(m, v => (v + 0.5) / 64 - 0.5); })();
/* the place of the nearest colour, by the way eyes weigh red, green & blue. The answer for each of 65,536 colours is remembered */
export const matcher = pal => { const L = new Int16Array(65536).fill(-1), n = pal.length; return (r, g, b) => { r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; b = b < 0 ? 0 : b > 255 ? 255 : b; const k = (r & 248) << 8 | (g & 252) << 3 | b >> 3; let i = L[k]; if (i >= 0) return i; const R = (r & 248) + 4, G = (g & 252) + 2, B = (b & 248) + 4; let best = Infinity; for (let j = 0; j < n; j++) { const p = pal[j], x = R - p[0], y = G - p[1], z = B - p[2], d = 3 * x * x + 6 * y * y + 2 * z * z; if (d < best) { best = d; i = j; } } L[k] = i; return i; }; };
/* how far the colours of a set lie from their neighbours: so strong are the dots */
export const spread = pal => { if (pal.length < 2) return 0; let s = 0; for (const p of pal) { let m = Infinity; for (const q of pal) if (q !== p) { const d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (d > 0 && d < m) m = d; } s += isFinite(m) ? m : 0; } return Math.min(48, s / pal.length); };

/* The maker. G = gifenc, w & h = size, pal = colours (at most 255: one place is kept for "stays as it was"). o: loop, dots, calm (0 to 30: a pixel that changes less than this stays as it was), depth (bits of a colour number), keep (for the way back).
   add(rgba, time) takes one picture (time in 1/100 s), back(times) shows all of them once more from the end to the start, end() gives the pieces of the file */
export const gifMaker = (G, w, h, pal, o = {}) => {
  const N = w * h, enc = G.GIFEncoder({ auto: false, initialCapacity: 1 << 16 }), parts = [], near = matcher(pal), none = pal.length, amp = o.dots ? spread(pal) * 0.95 : 0, shown = new Uint8Array(N), ref = new Uint8ClampedArray(N * 3), maps = [], full = pal.concat([[0, 0, 0]]), calm = o.calm || 0; let first = true, wait = null, pics = 0;
  const flush = () => { if (!wait) return; if (first) { enc.writeHeader(); enc.writeFrame(wait.px, w, h, { first: true, palette: full, repeat: o.loop === false ? -1 : 0, delay: wait.cs * 10, transparent: false, dispose: 1, colorDepth: o.depth || 8 }); first = false; } else enc.writeFrame(wait.px, w, h, { delay: wait.cs * 10, transparent: true, transparentIndex: none, dispose: 1, colorDepth: o.depth || 8 }); parts.push(enc.bytes()); enc.stream.reset(); pics++; wait = null; };
  /* a picture in which nothing has moved only makes the one before stand longer */
  const put = (px, moved, cs) => { if (!moved && wait) { wait.cs += cs; return; } flush(); wait = { px, cs }; };
  return { get pics() { return pics + (wait ? 1 : 0); }, get size() { return parts.reduce((s, p) => s + p.length, 0); },
    add(d, cs) {
      const px = new Uint8Array(N), start = !wait && first; let moved = 0;
      for (let i = 0, p = 0, q = 0; i < N; i++, p += 4, q += 3) { const r = d[p], g = d[p + 1], b = d[p + 2]; if (!start) { const x = r - ref[q], y = g - ref[q + 1], z = b - ref[q + 2]; if (x <= calm && x >= -calm && y <= calm && y >= -calm && z <= calm && z >= -calm) { px[i] = none; continue; } } const t = amp ? DOTS[((i / w | 0) & 7) * 8 + (i % w & 7)] * amp : 0, k = near(r + t, g + t, b + t); ref[q] = r; ref[q + 1] = g; ref[q + 2] = b; if (!start && k === shown[i]) { px[i] = none; continue; } px[i] = shown[i] = k; moved++; }
      if (o.keep) maps.push(shown.slice()); put(px, moved, cs);
    },
    /* i = the picture of the way there that is shown again */
    again(i, cs) { const m = maps[i], px = new Uint8Array(N); let moved = 0; for (let j = 0; j < N; j++) if (m[j] === shown[j]) px[j] = none; else { px[j] = shown[j] = m[j]; moved++; } put(px, moved, cs); },
    end() { flush(); enc.finish(); parts.push(enc.bytes()); return parts; } };
};
/* the colours of a clip from some of its pictures (rows of red, green, blue, see-through): at most n */
export const coloursOf = (G, L, n) => { const all = L.reduce((s, d) => s + d.length / 4, 0), step = Math.max(1, Math.floor(all / 260000)), o = new Uint8Array(Math.ceil(all / step) * 4 + 4); let p = 0, k = 0; for (const d of L) for (let i = 0; i < d.length; i += 4) if (k++ % step === 0 && p + 4 <= o.length) { o[p] = d[i]; o[p + 1] = d[i + 1]; o[p + 2] = d[i + 2]; o[p + 3] = 255; p += 4; } return G.quantize(o.subarray(0, p), n, { format: 'rgb565' }).map(c => c.slice(0, 3)); };

/* ---------- the pictures of a film at certain moments ---------- */
/* gives a drawing (W x H) for each moment of T. The coder of the browser does it; a browser without one is led through the film with a hidden player */
export async function* stills(K, S, T, W, H, ctl) {
  if (typeof VideoDecoder !== 'undefined' && await S.v.canDecode().catch(() => false)) { const t0 = await S.v.getFirstTimestamp().catch(() => 0), k = new S.M.CanvasSink(S.v, { width: W, height: H, fit: 'cover', poolSize: 2 }); let last = null; for await (const x of k.canvasesAtTimestamps(T.map(t => Math.max(t, t0)))) { if (ctl && ctl.off) return; if (x) last = x.canvas; if (last) yield last; } return; }
  const v = document.createElement('video'), u = URL.createObjectURL(S.f), c = K.canvas(W, H), g = c.getContext('2d', { willReadFrequently: true }); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = u;
  try { await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error('no picture')); setTimeout(() => no(new Error('no picture')), 15000); }); for (const t of T) { if (ctl && ctl.off) return; await new Promise(ok => { v.onseeked = ok; setTimeout(ok, 3000); v.currentTime = Math.min(t + 0.001, Math.max(0, v.duration - 0.02)); }); const k = Math.max(W / v.videoWidth, H / v.videoHeight), w = v.videoWidth * k, h = v.videoHeight * k; g.drawImage(v, (W - w) / 2, (H - h) / 2, w, h); yield c; } } finally { v.removeAttribute('src'); v.load(); URL.revokeObjectURL(u); }
}
