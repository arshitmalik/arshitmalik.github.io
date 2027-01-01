/* Small helpers of the pay pages of Latin America & the Caribbean */
/* to cents, half up, as payrolls do. The tiny part stops 1.005 from falling to 1.00 */
export const r2 = x => Math.round(x * 100 + 1e-6) / 100;
/* a table as tax offices print it: [[up to, percent, minus], ...] -> x × percent − minus */
export const table = (x, T) => { if (!(x > 0)) return 0; const q = T.find(t => x <= t[0]) || T[T.length - 1]; return Math.max(0, x * q[1] / 100 - q[2]); };
/* the same table as bands for the eye: [[up to, percent], ...] */
export const asBands = T => T.map(t => [t[0], t[1]]);
/* a table with a fixed part: [[from, fixed, percent of what lies above], ...] */
export const fixed = (x, T) => { let t = 0; for (const [a, f, p] of T) { if (!(x > a)) break; t = f + (x - a) * p / 100; } return t; };
/* a number of a field that is never below 0 */
export const plus = v => Math.max(0, isFinite(v) ? +v : 0);
/* Some laws have steps: a little more pay & less reaches the person. L = the limits as pay of a year. Gives null, or the limit below this pay that leaves more, & the pay from which it is more again. calc(o, 1) must not call this again */
export const trap = (calc, o, L) => { const net = g => calc(Object.assign({}, o, { gross: g }), 1).net, now = net(o.gross); let at = 0, top = now + 1; for (const l of L) if (l < o.gross && net(l) > top) { at = l; top = net(l); } if (!at) return null; let a = o.gross, b = o.gross * 1.01; for (let i = 0; i < 60 && net(b) < top; i++) b = o.gross + (b - o.gross) * 1.6; for (let i = 0; i < 70; i++) { const m = (a + b) / 2; if (net(m) < top) a = m; else b = m; } return { at, net: top, from: b }; };
/* The years of a page, made from its rules Y = { 2026: {...} }. One more line in Y brings the whole page into the next year: the choice, the tables & the sentences. late = what to say when the newest year is over, too */
export const newest = Y => Math.max(...Object.keys(Y).map(Number));
export const span = (Y, late) => { const n = newest(Y), one = y => Object.assign({ year: String(y), from: y + '-01-01', to: y + '-12-31' }, y === n && late ? { after: 'These are the rules of ' + y + '. ' + late } : {}), q = one(n); return { years: Object.fromEntries(Object.keys(Y).map(y => [y, one(+y)])), year: q.year, from: q.from, to: q.to }; };
