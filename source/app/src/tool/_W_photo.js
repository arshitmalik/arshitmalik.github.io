/* Shared parts of my photo tools: the main colours of a picture, a photo that moves & zooms in a frame, texts for file names. The arithmetic touches no page */
import { toLab, fromLab, toHex } from './_W_color.js';

/* The main colours of a picture. px = r, g, b, a ... Counted in OKLab, where equal distances look equally different to the eye. In RGB, dark & blue tones would get far too many places.
   Gives [{ hex, share }], the largest first. k = the most colours; colours that look nearly the same are joined, so fewer can come out */
export const mainColours = (px, k = 6, near = 0.06) => {
  const N = new Map(); let all = 0; /* equal & nearly equal points are counted together first: 32 steps for each of the three parts */
  for (let i = 0; i < px.length; i += 4) { if (px[i + 3] < 128) continue; const key = (px[i] >> 3) << 10 | (px[i + 1] >> 3) << 5 | px[i + 2] >> 3; let b = N.get(key); if (!b) N.set(key, b = [0, 0, 0, 0]); b[0] += px[i]; b[1] += px[i + 1]; b[2] += px[i + 2]; b[3]++; all++; }
  if (!all) return []; const B = [...N.values()].map(b => ({ c: toLab([b[0] / b[3], b[1] / b[3], b[2] / b[3]]), n: b[3] })).sort((a, b) => b.n - a.n), far = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  /* the start: the most common tone, then always the one that is far from all others & not too rare */ let C = [B[0].c.slice()]; const D = B.map(b => far(b.c, C[0])); while (C.length < k) { let best = -1, s = 1e-5; B.forEach((b, i) => { const x = Math.sqrt(b.n / all) * D[i]; if (x > s) { s = x; best = i; } }); if (best < 0) break; C.push(B[best].c.slice()); B.forEach((b, i) => { D[i] = Math.min(D[i], far(b.c, C[C.length - 1])); }); }
  let W = []; const share = () => { W = C.map(() => [0, 0, 0, 0]); for (const b of B) { let j = 0, d = 9; C.forEach((c, i) => { const x = far(b.c, c); if (x < d) { d = x; j = i; } }); const w = W[j]; for (let t = 0; t < 3; t++) w[t] += b.c[t] * b.n; w[3] += b.n; } };
  for (let r = 0; r < 14; r++) { share(); let move = 0; C = C.map((c, i) => { const w = W[i]; if (!w[3]) return c; const x = [w[0] / w[3], w[1] / w[3], w[2] / w[3]]; move = Math.max(move, far(c, x)); return x; }); if (move < 1e-9) break; } share();
  /* what looks nearly the same becomes one */ let L = C.map((c, i) => ({ c, n: W[i][3] })).filter(x => x.n); for (;;) { let p = null, d = near * near; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const x = far(L[i].c, L[j].c); if (x < d) { d = x; p = [i, j]; } } if (!p) break; const [a, b] = [L[p[0]], L[p[1]]], n = a.n + b.n; L[p[0]] = { c: a.c.map((v, t) => (v * a.n + b.c[t] * b.n) / n), n }; L.splice(p[1], 1); }
  return L.sort((a, b) => b.n - a.n).map(x => ({ hex: toHex(fromLab(x.c)), share: x.n / all })); };

/* The mean colour of a small square of points, mixed as light mixes (not as the stored numbers). Clear points do not count. Gives [r, g, b, part that is not clear] */
export const mean = px => { const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }, back = v => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055); let r = 0, g = 0, b = 0, a = 0, n = 0; for (let i = 0; i < px.length; i += 4) { const w = px[i + 3] / 255; r += lin(px[i]) * w; g += lin(px[i + 1]) * w; b += lin(px[i + 2]) * w; a += w; n++; } return a ? [Math.round(back(r / a)), Math.round(back(g / a)), Math.round(back(b / a)), a / n] : [0, 0, 0, 0]; };

/* A photo of w x h in a frame of W x H. v = { z: zoom (1 = it just fills the frame), x, y: the point of the photo in the middle of the frame, from 0 to 1 }.
   place() gives where the photo lies: [left, top, width, height] in the frame. hold() keeps the frame covered (min = 1) or lets the photo become smaller (min < 1) */
export const place = (w, h, W, H, v) => { const k = Math.max(W / w, H / h) * v.z, a = w * k, b = h * k; return [W / 2 - v.x * a, H / 2 - v.y * b, a, b]; };
export const hold = (w, h, W, H, v, min = 1, most = 8) => { const z = Math.max(min, Math.min(most, v.z)), k = Math.max(W / w, H / h) * z, a = w * k, b = h * k, one = (c, s, S) => s <= S ? 0.5 : Math.max(S / 2 / s, Math.min(1 - S / 2 / s, c)); return { z, x: one(v.x, a, W), y: one(v.y, b, H) }; };
/* the smallest zoom at which the whole photo is seen */
export const whole = (w, h, W, H) => Math.min(W / w, H / h) / Math.max(W / w, H / h);
/* moves by dx, dy (in the measure of the frame) & zooms by k around the point px, py, which stays under the finger */
export const move = (w, h, W, H, v, m) => { const f = Math.max(W / w, H / h), k0 = f * v.z, z = v.z * (m.k || 1), k = f * z, px = m.x == null ? W / 2 : m.x, py = m.y == null ? H / 2 : m.y, ix = v.x * w + (px - W / 2) / k0, iy = v.y * h + (py - H / 2) / k0; return { z, x: (ix - (px + (m.dx || 0) - W / 2) / k) / w, y: (iy - (py + (m.dy || 0) - H / 2) / k) / h }; };
/* 7 of 120 as "007": files stand in the right order in every list */
export const nr = (i, n) => String(i).padStart(String(n).length < 2 ? 2 : String(n).length, '0');
/* The lines of a text that fit into a width. wide(t) measures a text; signs(t) cuts a word that is too long alone (also Chinese & Japanese, which have no spaces) */
export const wrapped = (wide, signs, t, W) => String(t).split('\n').flatMap(p => { const L = []; let l = ''; for (const w of p.trim().split(/\s+/)) { const n = l ? l + ' ' + w : w; if (wide(n) <= W) { l = n; continue; } if (l) L.push(l); l = ''; for (const c of signs(w)) { if (l && wide(l + c) > W) { L.push(l); l = c; } else l += c; } } L.push(l); return L; });
/* A photo as a soft ground: made tiny first, so that all points melt into each other. Gives a small canvas that is drawn large. src may be any canvas */
export const softOf = (K, src, small) => { const c = K.canvas(40, 40), q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; const [x, y, a, b] = place(src.width, src.height, 40, 40, { z: 1.15, x: 0.5, y: 0.5 }); q.drawImage(small(src, Math.max(40, a), Math.max(40, b)), x, y, a, b); const m = K.canvas(9, 9), n = m.getContext('2d'); n.imageSmoothingQuality = 'high'; n.drawImage(c, 0, 0, 9, 9); q.globalAlpha = 0.75; q.drawImage(m, 0, 0, 40, 40); return c; };

/* An ICO file out of finished PNG pictures: parts = [{ size, bytes }]. Old programs want the sizes in this form, new browsers take PNG inside it */
export const icoOf = parts => { const n = parts.length, head = new Uint8Array(6 + 16 * n), v = new DataView(head.buffer); v.setUint16(2, 1, true); v.setUint16(4, n, true); let at = head.length; parts.forEach((p, i) => { const o = 6 + i * 16; head[o] = head[o + 1] = p.size > 255 ? 0 : p.size; v.setUint16(o + 4, 1, true); v.setUint16(o + 6, 32, true); v.setUint32(o + 8, p.bytes.length, true); v.setUint32(o + 12, at, true); at += p.bytes.length; }); const out = new Uint8Array(at); out.set(head); let q = head.length; for (const p of parts) { out.set(p.bytes, q); q += p.bytes.length; } return out; };
