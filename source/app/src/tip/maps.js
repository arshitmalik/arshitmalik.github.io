/* From the fields of a QR code to a map of distances: neighbours melt together like drops, the three eyes become sweets.
   One unit = one field; inside is negative. The middle stays free for the logo (error correction H carries it) */
import { N, grid } from './codes.js';
export const HOLE = 5.5, inHole = (x, y) => Math.abs(x - 20) < HOLE && Math.abs(y - 20) < HOLE, inEye = (x, y) => (x < 7 && y < 7) || (x > N - 8 && y < 7) || (x < 7 && y > N - 8);
const PX = 10, SIZE = (N + 2) * PX;
/* exact distances (Felzenszwalb & Huttenlocher) */
const line = (f, n, d, v, z) => { let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20; for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; d[q] = (q - r) * (q - r) + f[r]; } };
const far = (g, n) => { const f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1); for (let x = 0; x < n; x++) { for (let y = 0; y < n; y++) f[y] = g[y * n + x]; line(f, n, d, v, z); for (let y = 0; y < n; y++) g[y * n + x] = d[y]; } for (let y = 0; y < n; y++) { for (let x = 0; x < n; x++) f[x] = g[y * n + x]; line(f, n, d, v, z); for (let x = 0; x < n; x++) g[y * n + x] = d[x]; } return g; };
/* the drops as a drawing: used for the map & for the plain picture without WebGL. s = pixels of one field */
export const shapes = (c, k, s) => {
  const g = grid(k), on = (x, y) => x >= 0 && y >= 0 && x < N && y < N && !inHole(x, y) && !inEye(x, y) && g[y * N + x]; c.beginPath();
  const r = .5; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (on(x, y)) { const L = on(x - 1, y), R = on(x + 1, y), U = on(x, y - 1), D = on(x, y + 1), q = (a, b, e) => a || b ? 0 : r * s; c.roundRect(x * s, y * s, s + (R ? .6 : 0), s + (D ? .6 : 0), [q(L, U), q(R, U), q(R, D), q(L, D)]);
    /* a soft inner corner where two arms meet */
    for (const [a, b, dx, dy, X, Y] of [[R, D, 1, 1, x + 1, y + 1], [L, D, -1, 1, x, y + 1], [R, U, 1, -1, x + 1, y], [L, U, -1, -1, x, y]]) if (a && b && !on(x + dx, y + dy)) { const f = .30 * s; c.moveTo(X * s - dx * .5, Y * s - dy * .5); c.lineTo(X * s + dx * f, Y * s - dy * .5); c.quadraticCurveTo(X * s, Y * s, X * s - dx * .5, Y * s + dy * f); c.closePath(); } }
  c.fill('nonzero'); for (const [x, y] of [[0, 0], [N - 7, 0], [0, N - 7]]) { c.beginPath(); c.roundRect(x * s, y * s, 7 * s, 7 * s, 1.5 * s); c.roundRect((x + 1) * s, (y + 1) * s, 5 * s, 5 * s, .8 * s); c.fill('evenodd'); c.beginPath(); c.roundRect((x + 2) * s, (y + 2) * s, 3 * s, 3 * s, .75 * s); c.fill(); } };
export const distances = k => {
  const v = document.createElement('canvas'); v.width = v.height = SIZE; const c = v.getContext('2d', { willReadFrequently: true }); c.fillStyle = '#000'; c.save(); c.translate(PX, PX); shapes(c, k, PX); c.restore(); const a = c.getImageData(0, 0, SIZE, SIZE).data, n = SIZE * SIZE, I = new Float64Array(n), O = new Float64Array(n);
  for (let i = 0; i < n; i++) { const t = a[i * 4 + 3] / 255; O[i] = t > .99 ? 0 : t < .01 ? 1e9 : (Math.max(0, .5 - t)) ** 2; I[i] = t > .99 ? 1e9 : t < .01 ? 0 : (Math.max(0, t - .5)) ** 2; } far(O, SIZE); far(I, SIZE); const d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = Math.max(-1.4, Math.min(1.4, (Math.sqrt(O[i]) - Math.sqrt(I[i])) / PX));
  /* a little blur keeps the glass smooth */
  const e = new Float32Array(n); for (let q = 0; q < 2; q++) { for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) { const i = y * SIZE + x; e[i] = (d[i] * 2 + d[x ? i - 1 : i] + d[x < SIZE - 1 ? i + 1 : i]) / 4; } for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) { const i = y * SIZE + x; d[i] = (e[i] * 2 + e[y ? i - SIZE : i] + e[y < SIZE - 1 ? i + SIZE : i]) / 4; } } return [d, SIZE]; };
