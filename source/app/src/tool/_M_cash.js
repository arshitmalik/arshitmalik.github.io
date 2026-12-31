/* Payments at different times. F = [[time in years, money], ...], minus = you pay, plus = you get. All yearly rates at which everything together is worth exactly 0, also when there are two or more of them */
/* the worth of all payments at time 0 with a yearly rate as a decimal number */
export const npv = (F, r) => F.reduce((s, [t, c]) => s + c / Math.pow(1 + r, t), 0);
/* the same sign as the worth, but always between -1 & 1, so nothing can grow too large. u = ln(1 + rate) */
const tilt = (F, u) => { let m = -Infinity, a = 0, b = 0; for (const [t] of F) if (-u * t > m) m = -u * t; for (const [t, c] of F) { const w = Math.exp(-u * t - m); a += c * w; b += Math.abs(c) * w; } return b ? a / b : 0; };
/* how often the sign changes from one payment to the next (in the order of time): there cannot be more answers than that */
export const changes = F => { const D = new Map(); for (const [t, c] of F) D.set(t, (D.get(t) || 0) + c); let n = 0, s = 0; for (const t of [...D.keys()].sort((a, b) => a - b)) { const x = Math.sign(D.get(t)); if (x && s && x !== s) n++; if (x) s = x; } return n; };
/* all rates in percent a year, from small to large. Empty = there is none */
export const rates = F => {
  const n = changes(F); if (!n) return []; const T = Math.max(...F.map(q => q[0])) - Math.min(...F.map(q => q[0])); if (!(T > 0)) return []; const k = Math.max(0.02, 1 / T / 3), top = Math.asinh(Math.max(30, 60 / T) / k), N = n === 1 ? 160 : 3000, U = i => k * Math.sinh(-top + 2 * top * i / N), out = [], half = (a, b) => { let fa = tilt(F, a); for (let j = 0; j < 200; j++) { const m = (a + b) / 2; if (m === a || m === b) break; const fm = tilt(F, m); if (fm === 0) return m; if (fm < 0 === fa < 0) { a = m; fa = fm; } else b = m; } return (a + b) / 2; };
  let p = tilt(F, U(0)), q = tilt(F, U(1)); if (p === 0) out.push(U(0));
  for (let i = 2; i <= N + 1; i++) { if (q === 0) out.push(U(i - 1)); else if (p !== 0 && p < 0 !== q < 0) out.push(half(U(i - 2), U(i - 1))); if (i > N) break; const r = tilt(F, U(i)); /* the curve may touch zero without crossing it */ if (n > 1 && q !== 0 && p < 0 === q < 0 && r < 0 === q < 0 && Math.abs(q) <= Math.abs(p) && Math.abs(q) <= Math.abs(r)) { let a = U(i - 2), b = U(i); for (let j = 0; j < 120; j++) { const c = a + (b - a) / 3, d = b - (b - a) / 3; if (Math.abs(tilt(F, c)) < Math.abs(tilt(F, d))) b = d; else a = c; } const m = (a + b) / 2; if (Math.abs(tilt(F, m)) < 1e-13) out.push(m); } p = q; q = r; }
  return out.map(u => Math.expm1(u) * 100).filter((x, i, L) => isFinite(x) && (!i || Math.abs(x - L[i - 1]) > 1e-7 * (1 + Math.abs(x)))); };
/* the time after which the sum of all payments stays at 0 or above, with straight lines between two payments. NaN = never */
export const payback = F => { let s = 0, ans = NaN, was = 0; for (const [t, c] of F) { const b = s; s += c; if (b < 0 && s >= 0) ans = was + (t - was) * (-b / c); else if (s < 0) ans = NaN; else if (isNaN(ans)) ans = t; was = t; } return s >= -1e-9 ? ans : NaN; };
/* one rate that is always clear: money that you get is invested again at rate r until the end, money that you pay is counted back with r */
export const mirr = (F, r) => { const n = F[F.length - 1][0]; let a = 0, b = 0; for (const [t, c] of F) if (c > 0) a += c * Math.pow(1 + r, n - t); else b -= c / Math.pow(1 + r, t); return a > 0 && b > 0 && n > 0 ? (Math.pow(a / b, 1 / n) - 1) * 100 : NaN; };
